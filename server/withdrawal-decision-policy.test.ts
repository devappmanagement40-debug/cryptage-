import assert from "node:assert/strict";
import { test } from "node:test";
import { PgDialect } from "drizzle-orm/pg-core";
import {
  isPendingWithdrawalDecision,
  pendingWithdrawalPredicate,
} from "./withdrawal-decision-policy";

test("manual decisions are only eligible while a withdrawal is pending", () => {
  assert.equal(isPendingWithdrawalDecision("pending"), true);
  for (const status of ["approved", "rejected", "failed", "processing", "pending_2fa", "reconciling"]) {
    assert.equal(isPendingWithdrawalDecision(status), false, `${status} must not be manually decided`);
  }
});

test("manual decision SQL updates are conditioned on the same row still being pending", () => {
  const query = new PgDialect().sqlToQuery(pendingWithdrawalPredicate(42));
  assert.match(query.sql, /"withdrawals"\."id"\s*=\s*\$1/i);
  assert.match(query.sql, /"withdrawals"\."status"\s*=\s*\$2/i);
  assert.deepEqual(query.params, [42, "pending"]);
});

test("only one concurrent manual decision wins the pending transition", async () => {
  let status = "pending";
  const decide = async (nextStatus: "approved" | "rejected") => {
    await Promise.resolve();
    if (!isPendingWithdrawalDecision(status)) return undefined;
    status = nextStatus;
    return nextStatus;
  };

  const results = await Promise.all([decide("approved"), decide("rejected")]);
  const winners = results.filter((result) => result !== undefined);

  assert.equal(winners.length, 1);
  assert.ok(status === "approved" || status === "rejected");
});

test("terminal withdrawals cannot be changed by either manual decision", async () => {
  for (const initialStatus of ["approved", "rejected", "failed"]) {
    let status = initialStatus;
    const decide = async (nextStatus: "approved" | "rejected") => {
      await Promise.resolve();
      if (!isPendingWithdrawalDecision(status)) return undefined;
      status = nextStatus;
      return nextStatus;
    };

    const results = await Promise.all([decide("approved"), decide("rejected")]);
    assert.deepEqual(results, [undefined, undefined]);
    assert.equal(status, initialStatus);
  }
});
