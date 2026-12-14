import assert from "node:assert/strict";
import { test } from "node:test";
import {
  adminTaskCreateSchema,
  adminTaskUpdateSchema,
  taskPhysicalRewardReviewSchema,
} from "../shared/task-validation";
import {
  canClaimTask,
  countEligibleDirectReferrals,
  formatTaskRewardAmount,
  hasPhysicalRewardStock,
} from "./task-rewards-policy";

const validTask = {
  name: "Bonus palier 1",
  description: "3 filleuls actifs",
  requiredInvites: 3,
  rewardUsdt: "1000",
  sortOrder: 1,
};

test("a reward becomes claimable at the exact invite threshold", () => {
  assert.equal(canClaimTask(2, 3, false), false);
  assert.equal(canClaimTask(3, 3, false), true);
  assert.equal(canClaimTask(4, 3, false), true);
  assert.equal(canClaimTask(3, 3, true), false);
});

test("invalid invite counts cannot make a reward claimable", () => {
  assert.equal(canClaimTask(-1, 3, false), false);
  assert.equal(canClaimTask(3, 0, false), false);
  assert.equal(canClaimTask(2.5, 3, false), false);
});

test("physical prizes require available whole-unit stock before claiming", () => {
  assert.equal(hasPhysicalRewardStock(null, 0), true);
  assert.equal(hasPhysicalRewardStock("Phone", 1), true);
  assert.equal(hasPhysicalRewardStock("Phone", 0), false);
  assert.equal(hasPhysicalRewardStock("Phone", 1.5), false);
});

test("eligibility counts unique, non-banned direct referrals with active paid products", () => {
  assert.equal(
    countEligibleDirectReferrals(
      [
        { id: 10, isBanned: false },
        { id: 11, isBanned: true },
        { id: 12, isBanned: false },
      ],
      [10, 10, 11, 99],
    ),
    1,
  );
});

test("admin task validation accepts USDT rewards with up to eight decimal places", () => {
  assert.equal(adminTaskCreateSchema.safeParse({ ...validTask, rewardUsdt: "12.12345678" }).success, true);
  assert.equal(adminTaskCreateSchema.safeParse({ ...validTask, rewardUsdt: "0.00000001" }).success, true);
});

test("admin task validation rejects fractional invite counts and invalid money precision", () => {
  assert.equal(adminTaskCreateSchema.safeParse({ ...validTask, requiredInvites: "2.5" }).success, false);
  assert.equal(adminTaskCreateSchema.safeParse({ ...validTask, requiredInvites: 0 }).success, false);
  assert.equal(adminTaskCreateSchema.safeParse({ ...validTask, rewardUsdt: "1.123456789" }).success, false);
  assert.equal(adminTaskCreateSchema.safeParse({ ...validTask, rewardUsdt: "NaN" }).success, false);
});

test("updates require at least one supported field", () => {
  assert.equal(adminTaskUpdateSchema.safeParse({}).success, false);
  assert.equal(adminTaskUpdateSchema.safeParse({ id: 99 }).success, false);
  assert.equal(adminTaskUpdateSchema.safeParse({ isActive: false }).success, true);
});

test("physical rewards are optional and require a positive stock when configured", () => {
  assert.equal(adminTaskCreateSchema.safeParse(validTask).success, true);
  assert.equal(adminTaskCreateSchema.safeParse({
    ...validTask,
    physicalRewardName: "Téléphone",
    physicalRewardImageUrl: "/uploads/phone.webp",
    physicalRewardStock: "3",
  }).success, true);
  assert.equal(adminTaskCreateSchema.safeParse({
    ...validTask,
    physicalRewardName: "Téléphone",
    physicalRewardStock: "0",
  }).success, false);
  assert.equal(adminTaskCreateSchema.safeParse({
    ...validTask,
    physicalRewardStock: "3",
  }).success, false);
});

test("physical reward review accepts only administrative approval decisions", () => {
  assert.equal(taskPhysicalRewardReviewSchema.safeParse({ status: "approved" }).success, true);
  assert.equal(taskPhysicalRewardReviewSchema.safeParse({ status: "rejected", note: "Stock indisponible" }).success, true);
  assert.equal(taskPhysicalRewardReviewSchema.safeParse({ status: "pending" }).success, false);
  assert.equal(taskPhysicalRewardReviewSchema.safeParse({ status: "approved", unexpected: true }).success, false);
});

test("reward ledger amounts preserve USDT precision up to eight decimals", () => {
  assert.equal(formatTaskRewardAmount(1000), "1000.00");
  assert.equal(formatTaskRewardAmount(0.1), "0.10");
  assert.equal(formatTaskRewardAmount(12.35), "12.35");
  assert.equal(formatTaskRewardAmount(1.12345678), "1.12345678");
  assert.throws(() => formatTaskRewardAmount(1.123456789));
});
