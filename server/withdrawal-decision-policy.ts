import { and, eq } from "drizzle-orm";
import { withdrawals } from "@shared/schema";

export const PENDING_WITHDRAWAL_STATUS = "pending" as const;

export function isPendingWithdrawalDecision(status: string | null | undefined): boolean {
  return status === PENDING_WITHDRAWAL_STATUS;
}

export function pendingWithdrawalPredicate(id: number) {
  return and(
    eq(withdrawals.id, id),
    eq(withdrawals.status, PENDING_WITHDRAWAL_STATUS),
  );
}
