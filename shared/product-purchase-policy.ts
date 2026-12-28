export const MAX_PRODUCT_UNITS_PER_PURCHASE = 100;

export function parseProductPurchaseQuantity(value: unknown): number {
  if (value === undefined || value === null) return 1;

  const quantity = typeof value === "number"
    ? value
    : typeof value === "string" && value.trim() !== ""
      ? Number(value)
      : Number.NaN;

  if (
    !Number.isSafeInteger(quantity) ||
    quantity < 1 ||
    quantity > MAX_PRODUCT_UNITS_PER_PURCHASE
  ) {
    throw new Error(
      `La quantité doit être un nombre entier entre 1 et ${MAX_PRODUCT_UNITS_PER_PURCHASE}.`,
    );
  }

  return quantity;
}

export function parseProductPurchaseLimit(value: unknown): number {
  if (value === undefined || value === null || (typeof value === "string" && value.trim() === "")) {
    return 0;
  }

  const limit = typeof value === "number"
    ? value
    : typeof value === "string"
      ? Number(value)
      : Number.NaN;

  if (!Number.isSafeInteger(limit) || limit < 0) {
    throw new Error("Le maximum d’achats doit être un entier positif ou 0.");
  }

  return limit;
}

export function getRemainingProductPurchaseLimit(maxOwned: number, purchasedCount: number): number | null {
  if (!Number.isSafeInteger(maxOwned) || maxOwned < 0) {
    throw new Error("Le maximum d’achats doit être un entier positif ou 0.");
  }
  if (!Number.isSafeInteger(purchasedCount) || purchasedCount < 0) {
    throw new Error("Le nombre d’achats effectués est invalide.");
  }

  return maxOwned === 0 ? null : Math.max(0, maxOwned - purchasedCount);
}

export function amountToXofCents(value: unknown): number {
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount < 0) {
    throw new Error("Montant du produit invalide.");
  }

  const cents = Math.round((amount + Number.EPSILON) * 100);
  if (!Number.isSafeInteger(cents)) {
    throw new Error("Montant du produit trop élevé.");
  }

  return cents;
}

export function getProductMaximumPriceCents(
  productType: "stability" | "placement",
  maximumPrice: unknown,
): number | null {
  if (productType === "placement" || maximumPrice === undefined || maximumPrice === null || maximumPrice === "") {
    return null;
  }
  return amountToXofCents(maximumPrice);
}

export function resolvePlacementPurchaseTerms(input: {
  dailyEarnings: unknown;
  totalReturn: unknown;
}): { dailyEarningsCents: number; totalReturnCents: number } {
  const dailyEarningsCents = amountToXofCents(input.dailyEarnings);
  const totalReturnCents = amountToXofCents(input.totalReturn);
  if (dailyEarningsCents <= 0 || totalReturnCents <= 0) {
    throw new Error("Les gains du placement doivent être positifs.");
  }
  return { dailyEarningsCents, totalReturnCents };
}

export function resolveProductPurchaseAmountCents(input: {
  minimumPriceCents: number;
  maximumPriceCents: number | null;
  requestedAmountCents?: number;
  quantity: number;
}): number {
  const { minimumPriceCents, maximumPriceCents, requestedAmountCents, quantity } = input;
  if (!Number.isSafeInteger(minimumPriceCents) || minimumPriceCents <= 0) {
    throw new Error("Le prix minimum du produit est mal configuré.");
  }
  if (maximumPriceCents === null) {
    if (requestedAmountCents !== undefined && requestedAmountCents !== minimumPriceCents) {
      throw new Error("Le prix du produit a changé. Rouvrez la fenêtre d'achat pour vérifier le nouveau montant.");
    }
    return minimumPriceCents;
  }
  if (!Number.isSafeInteger(maximumPriceCents) || maximumPriceCents <= minimumPriceCents) {
    throw new Error("La fourchette de prix de ce produit est mal configurée.");
  }
  if (quantity !== 1) {
    throw new Error("Une fourchette de prix doit être achetée en une seule quantité.");
  }
  if (requestedAmountCents === undefined) {
    throw new Error("Saisissez le montant de votre investissement.");
  }
  if (
    !Number.isSafeInteger(requestedAmountCents) ||
    requestedAmountCents < minimumPriceCents ||
    requestedAmountCents > maximumPriceCents
  ) {
    throw new Error("Le montant doit respecter la fourchette actuelle de ce produit.");
  }
  return requestedAmountCents;
}

export function calculateDailyEarningsCents(input: {
  investedAmountCents: number;
  dailyRateHundredths: number;
}): number {
  const { investedAmountCents, dailyRateHundredths } = input;
  if (!Number.isSafeInteger(investedAmountCents) || investedAmountCents <= 0) {
    throw new Error("Le montant investi doit être supérieur à zéro.");
  }
  if (!Number.isSafeInteger(dailyRateHundredths) || dailyRateHundredths <= 0) {
    throw new Error("Le taux journalier doit être supérieur à zéro.");
  }
  const roundedDailyCents =
    (BigInt(investedAmountCents) * BigInt(dailyRateHundredths) + BigInt(5_000)) / BigInt(10_000);
  if (roundedDailyCents <= BigInt(0) || roundedDailyCents > BigInt(Number.MAX_SAFE_INTEGER)) {
    throw new Error("Le gain journalier calculé est invalide.");
  }
  return Number(roundedDailyCents);
}

export function calculateProductTotalReturnCents(input: {
  cycleDays: number;
  dailyEarningsCents: number;
}): number {
  const { cycleDays, dailyEarningsCents } = input;
  if (!Number.isSafeInteger(cycleDays) || cycleDays <= 0) {
    throw new Error("La durée du produit doit être un nombre entier positif.");
  }
  if (!Number.isSafeInteger(dailyEarningsCents) || dailyEarningsCents <= 0) {
    throw new Error("Le gain journalier du produit doit être positif.");
  }

  const totalReturnCents = cycleDays * dailyEarningsCents;
  if (!Number.isSafeInteger(totalReturnCents) || totalReturnCents <= 0) {
    throw new Error("Le rendement total calculé est invalide.");
  }
  return totalReturnCents;
}

export function calculateCycleTotalReturnCents(input: {
  investedAmountCents: number;
  totalRateHundredths: number;
}): number {
  const { investedAmountCents, totalRateHundredths } = input;
  if (!Number.isSafeInteger(investedAmountCents) || investedAmountCents <= 0) {
    throw new Error("Le montant investi doit être supérieur à zéro.");
  }
  if (!Number.isSafeInteger(totalRateHundredths) || totalRateHundredths <= 0) {
    throw new Error("Le taux total du cycle doit être positif.");
  }
  const totalCents =
    (BigInt(investedAmountCents) * BigInt(totalRateHundredths) + BigInt(5_000)) / BigInt(10_000);
  if (totalCents <= BigInt(0) || totalCents > BigInt(Number.MAX_SAFE_INTEGER)) {
    throw new Error("Le gain total calculé est invalide.");
  }
  return Number(totalCents);
}

export function scaleCycleTotalReturnCents(input: {
  minimumTotalCents: number;
  minimumInvestmentCents: number;
  investmentCents: number;
}): number {
  const { minimumTotalCents, minimumInvestmentCents, investmentCents } = input;
  if (
    !Number.isSafeInteger(minimumTotalCents) || minimumTotalCents <= 0 ||
    !Number.isSafeInteger(minimumInvestmentCents) || minimumInvestmentCents <= 0 ||
    !Number.isSafeInteger(investmentCents) || investmentCents <= 0
  ) {
    throw new Error("Les paramètres du gain total sont invalides.");
  }
  const scaledTotal =
    (BigInt(minimumTotalCents) * BigInt(investmentCents) + BigInt(Math.floor(minimumInvestmentCents / 2))) /
    BigInt(minimumInvestmentCents);
  if (scaledTotal <= BigInt(0) || scaledTotal > BigInt(Number.MAX_SAFE_INTEGER)) {
    throw new Error("Le gain total calculé est invalide.");
  }
  return Number(scaledTotal);
}

export function calculateAverageCycleReturnCents(input: {
  cycleTotalCents: number;
  cycleDays: number;
}): number {
  const { cycleTotalCents, cycleDays } = input;
  if (!Number.isSafeInteger(cycleTotalCents) || cycleTotalCents <= 0) {
    throw new Error("Le gain total du cycle doit être positif.");
  }
  if (!Number.isSafeInteger(cycleDays) || cycleDays <= 0) {
    throw new Error("La durée du produit doit être un nombre entier positif.");
  }
  const average = (BigInt(cycleTotalCents) + BigInt(Math.floor(cycleDays / 2))) / BigInt(cycleDays);
  if (average > BigInt(Number.MAX_SAFE_INTEGER)) {
    throw new Error("Le gain journalier moyen est invalide.");
  }
  return Number(average);
}

export function getMaxAffordableProductQuantity(input: {
  unitPriceCents: number;
  availableBalanceCents: number;
  remainingProductLimit: number | null;
}): number {
  const { unitPriceCents, availableBalanceCents, remainingProductLimit } = input;
  if (
    !Number.isSafeInteger(unitPriceCents) ||
    unitPriceCents < 0 ||
    !Number.isSafeInteger(availableBalanceCents) ||
    availableBalanceCents < 0 ||
    (remainingProductLimit !== null &&
      (!Number.isSafeInteger(remainingProductLimit) || remainingProductLimit < 0))
  ) {
    return 0;
  }

  const affordable = unitPriceCents === 0
    ? MAX_PRODUCT_UNITS_PER_PURCHASE
    : Math.floor(availableBalanceCents / unitPriceCents);
  const productLimit = remainingProductLimit ?? MAX_PRODUCT_UNITS_PER_PURCHASE;

  return Math.max(
    0,
    Math.min(MAX_PRODUCT_UNITS_PER_PURCHASE, affordable, productLimit),
  );
}

export type PurchaseDebitAllocation = {
  totalPriceCents: number;
  depositDebitCents: number;
  earningsDebitCents: number;
  shortfallCents: number;
};

export function calculatePurchaseDebitAllocation(input: {
  unitPriceCents: number;
  quantity: number;
  depositBalanceCents: number;
  earningsBalanceCents: number;
}): PurchaseDebitAllocation | null {
  const { unitPriceCents, quantity, depositBalanceCents, earningsBalanceCents } = input;
  if (
    !Number.isSafeInteger(unitPriceCents) ||
    unitPriceCents < 0 ||
    !Number.isSafeInteger(quantity) ||
    quantity < 1 ||
    quantity > MAX_PRODUCT_UNITS_PER_PURCHASE ||
    !Number.isSafeInteger(depositBalanceCents) ||
    depositBalanceCents < 0 ||
    !Number.isSafeInteger(earningsBalanceCents) ||
    earningsBalanceCents < 0
  ) {
    return null;
  }

  const totalPriceCents = unitPriceCents * quantity;
  if (!Number.isSafeInteger(totalPriceCents)) return null;

  const depositDebitCents = Math.min(depositBalanceCents, totalPriceCents);
  const earningsNeededCents = totalPriceCents - depositDebitCents;
  const earningsDebitCents = Math.min(earningsBalanceCents, earningsNeededCents);

  return {
    totalPriceCents,
    depositDebitCents,
    earningsDebitCents,
    shortfallCents: earningsNeededCents - earningsDebitCents,
  };
}
