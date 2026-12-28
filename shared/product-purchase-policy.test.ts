import test from "node:test";
import assert from "node:assert/strict";
import {
  amountToXofCents,
  calculateAverageCycleReturnCents,
  calculateCycleTotalReturnCents,
  calculateDailyEarningsCents,
  calculatePurchaseDebitAllocation,
  calculateProductTotalReturnCents,
  getProductMaximumPriceCents,
  getMaxAffordableProductQuantity,
  getRemainingProductPurchaseLimit,
  MAX_PRODUCT_UNITS_PER_PURCHASE,
  parseProductPurchaseLimit,
  parseProductPurchaseQuantity,
  resolvePlacementPurchaseTerms,
  resolveProductPurchaseAmountCents,
  scaleCycleTotalReturnCents,
} from "./product-purchase-policy";

test("purchase quantity defaults to one for existing clients", () => {
  assert.equal(parseProductPurchaseQuantity(undefined), 1);
  assert.equal(parseProductPurchaseQuantity(null), 1);
});

test("purchase quantity accepts only safe positive integers within the per-request cap", () => {
  assert.equal(parseProductPurchaseQuantity(3), 3);
  assert.equal(parseProductPurchaseQuantity("4"), 4);
  for (const value of [0, -1, 1.5, Number.NaN, Number.MAX_SAFE_INTEGER, 101, ""]) {
    assert.throws(() => parseProductPurchaseQuantity(value));
  }
  assert.equal(parseProductPurchaseQuantity(MAX_PRODUCT_UNITS_PER_PURCHASE), 100);
});

test("per-user product purchase limits count completed purchases for the lifetime of the product", () => {
  assert.equal(parseProductPurchaseLimit(undefined), 0);
  assert.equal(parseProductPurchaseLimit(""), 0);
  assert.equal(parseProductPurchaseLimit("1"), 1);
  assert.equal(getRemainingProductPurchaseLimit(0, 50), null);
  assert.equal(getRemainingProductPurchaseLimit(1, 0), 1);
  assert.equal(getRemainingProductPurchaseLimit(1, 1), 0);
  assert.equal(getRemainingProductPurchaseLimit(3, 2), 1);
  assert.throws(() => parseProductPurchaseLimit("-1"));
  assert.throws(() => parseProductPurchaseLimit("1.5"));
  assert.throws(() => getRemainingProductPurchaseLimit(1, -1));
});

test("XOF values are converted to exact cents", () => {
  assert.equal(amountToXofCents("1250.25"), 125025);
  assert.throws(() => amountToXofCents("-1"));
  assert.throws(() => amountToXofCents("not-money"));
});

test("ranged purchases accept either inclusive boundary and variable amounts", () => {
  const range = { minimumPriceCents: 5_000, maximumPriceCents: 99_900, quantity: 1 };
  assert.equal(resolveProductPurchaseAmountCents({ ...range, requestedAmountCents: 5_000 }), 5_000);
  assert.equal(resolveProductPurchaseAmountCents({ ...range, requestedAmountCents: 52_550 }), 52_550);
  assert.equal(resolveProductPurchaseAmountCents({ ...range, requestedAmountCents: 99_900 }), 99_900);
});

test("ranged purchases require an amount inside the range and a single unit", () => {
  const range = { minimumPriceCents: 5_000, maximumPriceCents: 99_900, quantity: 1 };
  assert.throws(() => resolveProductPurchaseAmountCents(range), /Saisissez le montant/);
  assert.throws(() => resolveProductPurchaseAmountCents({ ...range, requestedAmountCents: 4_999 }));
  assert.throws(() => resolveProductPurchaseAmountCents({ ...range, requestedAmountCents: 99_901 }));
  assert.throws(() => resolveProductPurchaseAmountCents({ ...range, quantity: 2, requestedAmountCents: 5_000 }));
});

test("fixed-price products keep the old purchase behavior", () => {
  const fixed = { minimumPriceCents: 1_000, maximumPriceCents: null, quantity: 2 };
  assert.equal(resolveProductPurchaseAmountCents(fixed), 1_000);
  assert.throws(() => resolveProductPurchaseAmountCents({ ...fixed, requestedAmountCents: 1_001 }));
});

test("placement products always use a fixed purchase amount, even with legacy range data", () => {
  assert.equal(getProductMaximumPriceCents("placement", "99"), null);
  assert.equal(getProductMaximumPriceCents("placement", null), null);
  assert.equal(getProductMaximumPriceCents("stability", "99"), 9_900);
  assert.equal(getProductMaximumPriceCents("stability", null), null);
  assert.equal(resolveProductPurchaseAmountCents({
    minimumPriceCents: 5_000,
    maximumPriceCents: getProductMaximumPriceCents("placement", "99"),
    requestedAmountCents: 5_000,
    quantity: 2,
  }), 5_000);
  assert.throws(() => resolveProductPurchaseAmountCents({
    minimumPriceCents: 5_000,
    maximumPriceCents: getProductMaximumPriceCents("placement", "99"),
    requestedAmountCents: 9_900,
    quantity: 1,
  }));
});

test("placement daily display and cycle-end total remain independently configured", () => {
  assert.deepEqual(resolvePlacementPurchaseTerms({
    dailyEarnings: "3.50",
    totalReturn: "125.00",
  }), {
    dailyEarningsCents: 350,
    totalReturnCents: 12_500,
  });
  assert.throws(() => resolvePlacementPurchaseTerms({
    dailyEarnings: 0,
    totalReturn: "125.00",
  }));
});

test("daily percentage earnings scale from the confirmed investment amount", () => {
  assert.equal(calculateDailyEarningsCents({
    investedAmountCents: 5_000,
    dailyRateHundredths: amountToXofCents("2.5"),
  }), 125);
  assert.equal(calculateDailyEarningsCents({
    investedAmountCents: 5_000,
    dailyRateHundredths: amountToXofCents("2"),
  }), 100);
  assert.equal(calculateDailyEarningsCents({
    investedAmountCents: 100_000,
    dailyRateHundredths: amountToXofCents("5"),
  }), 5_000);
  assert.equal(calculateDailyEarningsCents({
    investedAmountCents: 1_000_000,
    dailyRateHundredths: amountToXofCents("8"),
  }), 80_000);
});

test("daily percentage earnings round half-up to cents and reject invalid inputs", () => {
  assert.equal(calculateDailyEarningsCents({ investedAmountCents: 25, dailyRateHundredths: 200 }), 1);
  assert.throws(() => calculateDailyEarningsCents({ investedAmountCents: 0, dailyRateHundredths: 200 }));
  assert.throws(() => calculateDailyEarningsCents({ investedAmountCents: 100, dailyRateHundredths: 0 }));
});

test("placement cycle totals scale from the configured percentage", () => {
  const minimumTotal = calculateCycleTotalReturnCents({
    investedAmountCents: 5_000,
    totalRateHundredths: amountToXofCents("30"),
  });
  assert.equal(minimumTotal, 1_500);
  assert.equal(scaleCycleTotalReturnCents({
    minimumTotalCents: minimumTotal,
    minimumInvestmentCents: 5_000,
    investmentCents: 12_345,
  }), 3_704);
  assert.equal(calculateAverageCycleReturnCents({ cycleTotalCents: 1_500, cycleDays: 200 }), 8);
  assert.throws(() => calculateCycleTotalReturnCents({
    investedAmountCents: 5_000,
    totalRateHundredths: 0,
  }));
});

test("paid products require a positive duration, daily gain, and safe total", () => {
  assert.equal(calculateProductTotalReturnCents({ cycleDays: 200, dailyEarningsCents: 125 }), 25_000);
  for (const cycleDays of [0, -1, 1.5, Number.NaN]) {
    assert.throws(() => calculateProductTotalReturnCents({ cycleDays, dailyEarningsCents: 125 }));
  }
  for (const dailyEarningsCents of [0, -1, 1.5, Number.NaN]) {
    assert.throws(() => calculateProductTotalReturnCents({ cycleDays: 20, dailyEarningsCents }));
  }
  assert.throws(() => calculateProductTotalReturnCents({
    cycleDays: Number.MAX_SAFE_INTEGER,
    dailyEarningsCents: 2,
  }));
});

test("selectable quantity respects both balance and remaining user limit", () => {
  assert.equal(getMaxAffordableProductQuantity({
    unitPriceCents: 250000,
    availableBalanceCents: 750000,
    remainingProductLimit: 5,
  }), 3);
  assert.equal(getMaxAffordableProductQuantity({
    unitPriceCents: 250000,
    availableBalanceCents: 2_000_000,
    remainingProductLimit: 2,
  }), 2);
  assert.equal(getMaxAffordableProductQuantity({
    unitPriceCents: 0,
    availableBalanceCents: 0,
    remainingProductLimit: null,
  }), MAX_PRODUCT_UNITS_PER_PURCHASE);
  assert.equal(getMaxAffordableProductQuantity({
    unitPriceCents: 100,
    availableBalanceCents: 10_000,
    remainingProductLimit: 0,
  }), 0);
});

test("multi-unit payment debits deposits before earnings", () => {
  assert.deepEqual(calculatePurchaseDebitAllocation({
    unitPriceCents: 250000,
    quantity: 3,
    depositBalanceCents: 500000,
    earningsBalanceCents: 400000,
  }), {
    totalPriceCents: 750000,
    depositDebitCents: 500000,
    earningsDebitCents: 250000,
    shortfallCents: 0,
  });
});

test("insufficient balance is reported without allocating unavailable earnings", () => {
  assert.deepEqual(calculatePurchaseDebitAllocation({
    unitPriceCents: 250000,
    quantity: 2,
    depositBalanceCents: 100000,
    earningsBalanceCents: 150000,
  }), {
    totalPriceCents: 500000,
    depositDebitCents: 100000,
    earningsDebitCents: 150000,
    shortfallCents: 250000,
  });
});
