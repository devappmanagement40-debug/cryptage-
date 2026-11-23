import type { ProductType } from "./schema";

/**
 * Legacy catalog rows and purchase snapshots may still contain "all".
 * Treat those records as Stability without changing historical snapshots.
 */
export function normalizeProductType(value: unknown): ProductType {
  if (value === "wellness" || value === "activity" || value === "vip") return value;
  return "stability";
}

export function isVipProductType(value: unknown): boolean {
  const productType = normalizeProductType(value);
  return productType === "wellness" || productType === "vip";
}

export function requiresActiveStabilityProduct(value: unknown): boolean {
  const productType = normalizeProductType(value);
  return productType === "wellness" || productType === "activity";
}

export function ownsActiveStabilityProduct(
  holdings: ReadonlyArray<{ isActive: boolean; daysRemaining: number; productType: unknown }>,
): boolean {
  return holdings.some(
    (holding) =>
      holding.isActive &&
      holding.daysRemaining > 0 &&
      normalizeProductType(holding.productType) === "stability",
  );
}

export function canPurchaseProductType(
  productType: unknown,
  hasActiveStabilityProduct: boolean,
): boolean {
  return !requiresActiveStabilityProduct(productType) || hasActiveStabilityProduct;
}
