import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_PRODUCT_CARD_COLOR,
  getGeneratedProductCardColor,
  getProductCardColor,
  isValidProductCardColor,
  normalizeProductCardColor,
} from "./product-card-color";

describe("product card color", () => {
  it("keeps legacy unset colors null for name-derived fallback rendering", () => {
    assert.equal(DEFAULT_PRODUCT_CARD_COLOR, "#f5f7ff");
    assert.equal(normalizeProductCardColor(undefined), null);
    assert.equal(normalizeProductCardColor(""), null);
    assert.equal(normalizeProductCardColor(null), null);
  });

  it("accepts and normalizes six-digit hex colors", () => {
    assert.equal(isValidProductCardColor("#C35A9A"), true);
    assert.equal(normalizeProductCardColor("#C35A9A"), "#c35a9a");
  });

  it("rejects malformed or non-hex colors", () => {
    assert.equal(isValidProductCardColor("purple"), false);
    assert.equal(isValidProductCardColor("#fff"), false);
    assert.throws(() => normalizeProductCardColor("red"));
  });

  it("derives repeatable varied colors from product names and allows saved overrides", () => {
    const first = getGeneratedProductCardColor("Starter Growth");
    const second = getGeneratedProductCardColor("Premium Mobility");
    assert.equal(first, getGeneratedProductCardColor("Starter Growth"));
    assert.notEqual(first, second);
    assert.equal(isValidProductCardColor(first), true);
    assert.equal(getProductCardColor("Starter Growth", "#C35A9A"), "#c35a9a");
  });
});
