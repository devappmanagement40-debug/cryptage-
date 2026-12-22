export type ProductEarningsMode =
  | "daily_24h"
  | "legacy_explore_daily"
  | "legacy_cycle_end"
  | "placement_cycle_end_total";

export type ProductEarningsSettlementInput = {
  productType: unknown;
  earningsMode?: ProductEarningsMode;
  dailyEarnings: number;
  cyclesToAccrue: number;
  cycleTotalEarnings?: number;
  elapsedCyclesBefore?: number;
  totalCycleDays?: number;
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
  earningsMode?: ProductEarningsMode;
  previousTotal: number;
  previousPending: number;
  collectAtEnd: boolean;
}): number {
  if (earningsMode === "daily_24h") return previousPending;
  if (earningsMode === "placement_cycle_end_total") return previousPending;
  return collectAtEnd ? previousTotal : previousPending;
}

function isLegacyExploreType(productType: unknown): boolean {
  return productType === "stability" || productType === "all" || productType == null;
}

export function isDailyProductEarnings({
  productType,
  earningsMode,
}: Pick<ProductEarningsSettlementInput, "productType" | "earningsMode">): boolean {
  if (earningsMode === "daily_24h" || earningsMode === "legacy_explore_daily") return true;
  if (earningsMode === "legacy_cycle_end" || earningsMode === "placement_cycle_end_total") return false;
  return isLegacyExploreType(productType);
}

export function calculateProductEarningsSettlement({
  productType,
  earningsMode,
  dailyEarnings,
  cyclesToAccrue,
  cycleTotalEarnings,
  elapsedCyclesBefore,
  totalCycleDays,
  previousTotal,
  previousPending,
  cycleCompleted,
  collectAtEnd,
}: ProductEarningsSettlementInput): ProductEarningsSettlement {
  const isExplore = earningsMode === "legacy_explore_daily" ||
    (!earningsMode && isLegacyExploreType(productType));
  const isDaily = isDailyProductEarnings({ productType, earningsMode });
  let accrued: number;
  if (earningsMode === "placement_cycle_end_total") {
    if (
      !Number.isFinite(cycleTotalEarnings) ||
      Number(cycleTotalEarnings) <= 0 ||
      !Number.isSafeInteger(cyclesToAccrue) ||
      cyclesToAccrue < 0 ||
      !Number.isSafeInteger(elapsedCyclesBefore) ||
      !Number.isSafeInteger(totalCycleDays) ||
      Number(totalCycleDays) <= 0 ||
      Number(elapsedCyclesBefore) < 0 ||
      Number(elapsedCyclesBefore) > Number(totalCycleDays) ||
      Number(cyclesToAccrue) > Number(totalCycleDays) - Number(elapsedCyclesBefore)
    ) {
      throw new Error("Le total des gains du placement est invalide.");
    }
    const shouldBeCompleted =
      Number(elapsedCyclesBefore) + Number(cyclesToAccrue) >= Number(totalCycleDays);
    if (cycleCompleted !== shouldBeCompleted) {
      throw new Error("L’échéance du placement ne correspond pas à sa durée.");
    }
    const configuredTotalCents = Math.round(Number(cycleTotalEarnings) * 100);
    const previousTotalCents = Math.round(previousTotal * 100);
    if (
      !Number.isSafeInteger(configuredTotalCents) ||
      !Number.isSafeInteger(previousTotalCents) ||
      previousTotalCents < 0 ||
      previousTotalCents > configuredTotalCents
    ) {
      throw new Error("Les montants de fin de cycle du placement sont invalides.");
    }
    accrued = cycleCompleted
      ? (configuredTotalCents - previousTotalCents) / 100
      : 0;
  } else if (isDaily && cycleTotalEarnings !== undefined) {
    if (
      !Number.isFinite(cycleTotalEarnings) || cycleTotalEarnings <= 0 ||
      !Number.isSafeInteger(elapsedCyclesBefore) || !Number.isSafeInteger(totalCycleDays) ||
      Number(totalCycleDays) <= 0 ||
      Number(elapsedCyclesBefore) < 0 ||
      Number(elapsedCyclesBefore) > Number(totalCycleDays) ||
      !Number.isSafeInteger(cyclesToAccrue) || cyclesToAccrue < 0
    ) {
      throw new Error("Les conditions de rendement total du cycle sont invalides.");
    }
    const totalCents = Math.round(Number(cycleTotalEarnings) * 100);
    const cycleDays = Number(totalCycleDays);
    const elapsed = Number(elapsedCyclesBefore);
    const cycles = Math.min(Math.max(0, cyclesToAccrue), Math.max(0, cycleDays - elapsed));
    const denominator = BigInt(cycleDays);
    const roundedCumulativeCents = (completedCycles: number) =>
      (BigInt(totalCents) * BigInt(completedCycles) + denominator / BigInt(2)) / denominator;
    const accruedCents = roundedCumulativeCents(elapsed + cycles) - roundedCumulativeCents(elapsed);
    accrued = roundCurrency(Number(accruedCents) / 100);
  } else {
    accrued = roundCurrency(dailyEarnings * cyclesToAccrue);
  }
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
