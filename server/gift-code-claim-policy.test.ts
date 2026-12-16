import assert from "node:assert/strict";
import { test } from "node:test";
import {
  assertGiftCodeClaimable,
  claimGiftCodeInTransaction,
  resolveGiftCodeRewardAmount,
  type GiftCodeClaimRecord,
  type GiftCodeClaimTransaction,
} from "./gift-code-claim-policy";
import { giftCodeClaims } from "@shared/schema";
import { getTableConfig } from "drizzle-orm/pg-core";

const now = new Date("2026-12-16T12:00:00.000Z");

function code(overrides: Partial<GiftCodeClaimRecord> = {}): GiftCodeClaimRecord {
  return {
    id: 9,
    amount: "10.00",
    amountMin: null,
    amountMax: null,
    currency: "USDT",
    currentUses: 0,
    maxUses: 2,
    expiresAt: new Date("2026-12-17T12:00:00.000Z"),
    isActive: true,
    ...overrides,
  };
}

test("availability checks reject inactive, expired, and exhausted gift codes", () => {
  assert.doesNotThrow(() => assertGiftCodeClaimable(code(), now));
  assert.throws(() => assertGiftCodeClaimable(code({ isActive: false }), now), /n'est plus actif/);
  assert.throws(
    () => assertGiftCodeClaimable(code({ expiresAt: now }), now),
    /a expiré/,
  );
  assert.throws(
    () => assertGiftCodeClaimable(code({ currentUses: 2 }), now),
    /limite d'utilisation/,
  );
});

test("random gift rewards include both configured cent-precise endpoints", () => {
  const randomCode = code({ amountMin: "25.25", amountMax: "25.27" });
  const calls: number[][] = [];
  const low = resolveGiftCodeRewardAmount(randomCode, (min, max) => {
    calls.push([min, max]);
    return min;
  });
  const high = resolveGiftCodeRewardAmount(randomCode, (min, max) => max - 1);

  assert.equal(low, 25.25);
  assert.equal(high, 25.27);
  assert.deepEqual(calls, [[2525, 2528]]);
});

test("fixed gift rewards stay compatible and invalid random ranges fail closed", () => {
  assert.equal(resolveGiftCodeRewardAmount(code({ amount: "7.50" })), 7.5);
  assert.throws(
    () => resolveGiftCodeRewardAmount(code({ amountMin: "9.00", amountMax: "8.99" })),
    /invalides/,
  );
});

test("the database schema enforces one claim per member and code", () => {
  const indexes = getTableConfig(giftCodeClaims).indexes;
  const claimIndex = indexes.find(
    (index) => index.config.name === "gift_code_claims_code_user_unique_idx",
  );
  assert.ok(claimIndex?.config.unique);
  assert.deepEqual(
    claimIndex.config.columns.map((column) => column.name),
    ["gift_code_id", "user_id"],
  );
});

function createMemoryClaims(
  initialCode: GiftCodeClaimRecord,
  claims = new Set<string>(),
) {
  const state = {
    giftCode: { ...initialCode },
    claims,
    balances: new Map<number, number>(),
    rewards: [] as number[],
  };
  let lockTail = Promise.resolve();

  async function claim(userId: number) {
    const previous = lockTail;
    let release!: () => void;
    lockTail = new Promise<void>((resolve) => { release = resolve; });
    await previous;
    try {
      const tx: GiftCodeClaimTransaction = {
        async lockGiftCode(id) {
          return id === state.giftCode.id ? { ...state.giftCode } : undefined;
        },
        async lockUser() {
          return true;
        },
        async hasClaim(id, giftCodeId) {
          return state.claims.has(`${id}:${giftCodeId}`);
        },
        async insertClaim(id, giftCodeId) {
          const key = `${id}:${giftCodeId}`;
          if (state.claims.has(key)) return false;
          state.claims.add(key);
          return true;
        },
        async incrementUse(lockedCode, claimTime) {
          if (
            state.giftCode.currentUses !== lockedCode.currentUses ||
            !state.giftCode.isActive ||
            state.giftCode.currentUses >= state.giftCode.maxUses ||
            new Date(state.giftCode.expiresAt).getTime() <= claimTime.getTime()
          ) {
            return false;
          }
          state.giftCode.currentUses += 1;
          return true;
        },
        async creditUser(id, amount) {
          state.balances.set(id, (state.balances.get(id) || 0) + amount);
          return true;
        },
        async recordReward(_id, amount) {
          state.rewards.push(amount);
        },
      };
      return await claimGiftCodeInTransaction(tx, userId, state.giftCode.id, now, (min) => min);
    } finally {
      release();
    }
  }

  return { state, claim };
}

test("concurrent claims by one member produce one credit and one use", async () => {
  const { state, claim } = createMemoryClaims(code({ maxUses: 5 }));
  const results = await Promise.allSettled([claim(4), claim(4)]);

  assert.equal(results.filter((result) => result.status === "fulfilled").length, 1);
  assert.equal(state.giftCode.currentUses, 1);
  assert.equal(state.claims.size, 1);
  assert.equal(state.balances.get(4), 10);
  assert.equal(state.rewards.length, 1);
});

test("concurrent different members cannot exceed the configured use limit", async () => {
  const { state, claim } = createMemoryClaims(code({ maxUses: 1 }));
  const results = await Promise.allSettled([claim(4), claim(5)]);

  assert.equal(results.filter((result) => result.status === "fulfilled").length, 1);
  assert.equal(state.giftCode.currentUses, 1);
  assert.equal(state.rewards.length, 1);
});

test("expired claims do not insert, credit, or increment the counter", async () => {
  const { state, claim } = createMemoryClaims(
    code({ expiresAt: new Date("2026-12-16T11:59:59.999Z") }),
  );
  const result = await Promise.allSettled([claim(4)]);

  assert.equal(result[0].status, "rejected");
  assert.equal(state.giftCode.currentUses, 0);
  assert.equal(state.claims.size, 0);
  assert.equal(state.balances.size, 0);
  assert.equal(state.rewards.length, 0);
});
