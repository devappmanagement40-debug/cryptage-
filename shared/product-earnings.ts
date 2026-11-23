import { normalizeProductType } from "./product-categories";

export type ProductEarningsSettlementInput = {
  productType: unknown;
  earningsMode?: "daily_24h";
  dailyEarnings: number;
  cyclesToAccrue: number;
  previousTotal: number;
  previousPending: number;
  cycleCompleted: boolean;
  collectAtEnd: boolean;
};

export type ProductEarningsSettlement = {
  accrued: number;
  totalEarned: number;
  pendingEarnings: number;
  payout: number;
  isExplore: boolean;
  isDaily: boolean;
};

const roundCurrency = (value: number) => Number(value.toFixed(2));

export function getUnpaidProductEarnings({
  earningsMode,
  previousTotal,
  previousPending,
  collectAtEnd,
}: {
  earningsMode?: "daily_24h";
  previousTotal: number;
  previousPending: number;
  collectAtEnd: boolean;
}): number {
  if (earningsMode === "daily_24h") return previousPending;
  return collectAtEnd ? previousTotal : previousPending;
}

export function calculateProductEarningsSettlement({
  productType,
  earningsMode,
  dailyEarnings,
  cyclesToAccrue,
  previousTotal,
  previousPending,
  cycleCompleted,
  collectAtEnd,
}: ProductEarningsSettlementInput): ProductEarningsSettlement {
  const isExplore = normalizeProductType(productType) === "stability";
  const isDaily = earningsMode === "daily_24h" || isExplore;
  const accrued = roundCurrency(dailyEarnings * cyclesToAccrue);
  const totalEarned = roundCurrency(previousTotal + accrued);

  if (isDaily) {
    // New daily purchases have already paid previousTotal; only release
    // pending amounts if any. Legacy Explore keeps its rollout catch-up rule.
    const previouslyUnpaid = earningsMode === "daily_24h"
      ? previousPending
      : collectAtEnd
        ? Math.max(previousTotal, previousPending)
        : previousPending;

    return {
      accrued,
      totalEarned,
      pendingEarnings: 0,
      payout: roundCurrency(previouslyUnpaid + accrued),
      isExplore,
      isDaily,
    };
  }

  const pendingEarnings = collectAtEnd
    ? previousPending
    : roundCurrency(previousPending + accrued);

  return {
    accrued,
    totalEarned,
    pendingEarnings,
    payout: cycleCompleted
      ? collectAtEnd
        ? totalEarned
        : pendingEarnings
      : 0,
    isExplore,
    isDaily,
  };
}
