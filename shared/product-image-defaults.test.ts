import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  DEFAULT_PRODUCT_IMAGE_URL,
  getProductPackLines,
  isDefaultProductImageUrl,
} from "./product-image-defaults";

describe("default product pack", () => {
  it("applies to missing and retired automatic images, not custom ones", () => {
    assert.equal(isDefaultProductImageUrl(null), true);
    assert.equal(isDefaultProductImageUrl(DEFAULT_PRODUCT_IMAGE_URL), true);
    assert.equal(isDefaultProductImageUrl("/images/leader-salary/phone.webp"), true);
    assert.equal(isDefaultProductImageUrl("/images/bit-capital-starter.jpg"), false);
    assert.equal(isDefaultProductImageUrl("/uploads/custom.webp"), false);
  });

  it("fits the product name on the pack label", () => {
    assert.deepEqual(getProductPackLines("BIT CAPITAL MASTER"), ["MASTER"]);
    assert.deepEqual(getProductPackLines("VIP 6"), ["VIP 6"]);
    assert.equal(getProductPackLines("Placement Démo 30 jours").length, 2);
    assert.ok(getProductPackLines("x".repeat(100))[0].length <= 14);
  });
});
