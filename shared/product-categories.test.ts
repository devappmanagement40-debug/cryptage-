import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { normalizeProductType } from "./product-categories";

describe("product category normalization", () => {
  it("maps retired categories and missing values to Investment", () => {
    assert.equal(normalizeProductType("all"), "stability");
    assert.equal(normalizeProductType(undefined), "stability");
    assert.equal(normalizeProductType("unexpected"), "stability");
    assert.equal(normalizeProductType("wellness"), "stability");
    assert.equal(normalizeProductType("activity"), "stability");
    assert.equal(normalizeProductType("vip"), "stability");
  });

  it("preserves the dedicated Placement catalog", () => {
    assert.equal(normalizeProductType("placement"), "placement");
  });
});
