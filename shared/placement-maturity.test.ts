import assert from "node:assert/strict";
import test from "node:test";
import {
  calculatePlacementMaturityCreditCents,
  getPlacementMaturity,
  parsePlacementReturnProductId,
  placementReturnDescription,
} from "./placement-maturity";

const start = new Date("2026-01-01T12:00:00.000Z");

test("placement cannot be collected before its full term", () => {
  const result = getPlacementMaturity({
    purchasedAt: start,
    cycleDays: 3,
    now: new Date("2026-01-04T11:59:59.999Z"),
  });

  assert.ok(result);
  assert.equal(result.isMature, false);
  assert.equal(result.daysRemaining, 1);
  assert.equal(result.maturesAt.toISOString(), "2026-01-04T12:00:00.000Z");
});

test("placement becomes collectible exactly at the end of its term", () => {
  const result = getPlacementMaturity({
    purchasedAt: start,
    cycleDays: 3,
    now: new Date("2026-01-04T12:00:00.000Z"),
  });

  assert.ok(result);
  assert.equal(result.isMature, true);
  assert.equal(result.daysRemaining, 0);
});

test("invalid dates and durations cannot produce a maturity date", () => {
  assert.equal(getPlacementMaturity({
    purchasedAt: "not a date",
    cycleDays: 3,
    now: start,
  }), null);
  assert.equal(getPlacementMaturity({
    purchasedAt: start,
    cycleDays: 0,
    now: start,
  }), null);
  assert.equal(getPlacementMaturity({
    purchasedAt: start,
    cycleDays: 1.5,
    now: start,
  }), null);
});

test("placement return descriptions identify the exact purchase", () => {
  assert.equal(placementReturnDescription(42), "Capital récupéré — placement #42");
  assert.equal(parsePlacementReturnProductId(placementReturnDescription(42)), 42);
  assert.equal(parsePlacementReturnProductId("Capital récupéré — placement #0"), null);
  assert.equal(parsePlacementReturnProductId("Capital récupéré — placement #42 · autre"), null);
});

test("cycle-end placement credit adds principal and gains as exact cents", () => {
  assert.equal(calculatePlacementMaturityCreditCents({
    principalCents: 5_000,
    gainsCents: 1_234,
  }), 6_234);
  assert.throws(() => calculatePlacementMaturityCreditCents({
    principalCents: 5_000,
    gainsCents: Number.NaN,
  }));
});
