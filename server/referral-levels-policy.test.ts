import assert from "node:assert/strict";
import test from "node:test";
import { countEligibleDirectReferrals } from "./task-rewards-policy";
import {
  findUsersWithUnknownReferralCodes,
  normalizeReferralCode,
  resolveReferralLevels,
  type ReferralLevelDataSource,
} from "./referral-levels-policy";

type Member = {
  id: number;
  referralCode: string;
  referredBy: string | null;
  isBanned: boolean;
  createdAt: Date;
};

const members: Member[] = [
  { id: 1, referralCode: "ROOT", referredBy: "old-delta", isBanned: false, createdAt: new Date("2026-01-01") },
  { id: 2, referralCode: "ALPHA", referredBy: "root", isBanned: false, createdAt: new Date("2026-01-02") },
  { id: 3, referralCode: "BRAVO", referredBy: "  OLD-ROOT  ", isBanned: false, createdAt: new Date("2026-01-03") },
  { id: 4, referralCode: "CHARLIE", referredBy: "alpha", isBanned: false, createdAt: new Date("2026-01-04") },
  { id: 5, referralCode: "DELTA", referredBy: "old-alpha", isBanned: false, createdAt: new Date("2026-01-05") },
  { id: 6, referralCode: "ECHO", referredBy: "legacy-bravo", isBanned: false, createdAt: new Date("2026-01-06") },
  { id: 7, referralCode: "FOXTROT", referredBy: "old-charlie", isBanned: false, createdAt: new Date("2026-01-07") },
  { id: 8, referralCode: "GOLF", referredBy: "old-delta", isBanned: true, createdAt: new Date("2026-01-08") },
  { id: 9, referralCode: "HOTEL", referredBy: "golf", isBanned: false, createdAt: new Date("2026-01-09") },
];

const aliases = [
  { userId: 1, aliasCode: "OLD-ROOT" },
  { userId: 2, aliasCode: "OLD-ALPHA" },
  { userId: 3, aliasCode: "LEGACY-BRAVO" },
  { userId: 4, aliasCode: "OLD-CHARLIE" },
  { userId: 5, aliasCode: "OLD-DELTA" },
];

function createDataSource(): ReferralLevelDataSource<Member> {
  return {
    async getAliases(userIds) {
      const parentIds = new Set(userIds);
      return aliases.filter((alias) => parentIds.has(alias.userId));
    },
    async getMembersReferredBy(codes) {
      const parentCodes = new Set(codes.map(normalizeReferralCode));
      return members.filter((member) => parentCodes.has(normalizeReferralCode(member.referredBy)));
    },
  };
}

test("referral levels resolve main codes and aliases without case sensitivity", async () => {
  const levels = await resolveReferralLevels(members[0], 4, createDataSource());

  assert.deepEqual(levels.map((level) => level.map((member) => member.id)), [
    [2, 3],
    [4, 5, 6],
    [7, 8],
    [9],
  ]);
});

test("team counts and task eligibility include alias-referred members exactly once", async () => {
  const levels = await resolveReferralLevels(members[0], 4, createDataSource());
  const [level1, level2, level3, level4] = levels;

  // Team stats use these level sizes for their four member counts.
  assert.deepEqual([level1.length, level2.length, level3.length, level4.length], [2, 3, 2, 1]);
  assert.equal(
    countEligibleDirectReferrals(level1, [3, 3, 4]),
    1,
  );
});

test("referral traversal stops cycles and excludes already-seen members", async () => {
  const levels = await resolveReferralLevels(members[0], 6, createDataSource());
  const allIds = levels.flatMap((level) => level.map((member) => member.id));

  assert.equal(allIds.includes(1), false);
  assert.equal(new Set(allIds).size, allIds.length);
  assert.deepEqual(allIds, [2, 3, 4, 5, 6, 7, 8, 9]);
});

test("invalid level depths return no levels", async () => {
  assert.deepEqual(await resolveReferralLevels(members[0], 0, createDataSource()), []);
});

test("les codes principaux correspondent sans tenir compte de la casse ni des espaces", () => {
  const accounts = [
    { id: 20, referredBy: "  root  " },
    { id: 21, referredBy: "UNKNOWN" },
  ];

  assert.deepEqual(
    findUsersWithUnknownReferralCodes(accounts, ["ROOT"]),
    [accounts[1]],
  );
});

test("les alias connus ne sont pas signalés comme introuvables", () => {
  const accounts = [
    { id: 30, referredBy: "  old-root " },
    { id: 31, referredBy: "OLD-UNKNOWN" },
  ];

  assert.deepEqual(
    findUsersWithUnknownReferralCodes(accounts, ["ROOT", "OLD-ROOT"]),
    [accounts[1]],
  );
});

test("les codes introuvables sont rapportés sans modifier leur valeur enregistrée", () => {
  const unknownAccount = { id: 40, referredBy: "  no-such-account " };
  const accounts = [
    unknownAccount,
    { id: 41, referredBy: "   " },
    { id: 42, referredBy: null },
  ];

  assert.deepEqual(
    findUsersWithUnknownReferralCodes(accounts, ["ROOT", "OLD-ROOT"]),
    [unknownAccount],
  );
  assert.equal(unknownAccount.referredBy, "  no-such-account ");
});
