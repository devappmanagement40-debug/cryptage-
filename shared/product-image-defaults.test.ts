import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { getDefaultProductImage, isDefaultProductImageUrl } from "./product-image-defaults";

describe("default product images", () => {
  it("reuses the existing 3D image that matches the product name", () => {
    assert.equal(getDefaultProductImage("Téléphone premium"), "/images/leader-salary/phone.webp");
    assert.equal(getDefaultProductImage("Ordinateur"), "/images/leader-salary/computer.webp");
    assert.equal(getDefaultProductImage("Moto sport"), "/images/leader-salary/motorcycle.webp");
    assert.equal(getDefaultProductImage("Voiture Tesla"), "/images/leader-salary/tesla.webp");
    assert.equal(getDefaultProductImage("Toyota SUV"), "/images/leader-salary/toyota.webp");
  });

  it("chooses a stable existing 3D image when no type name matches", () => {
    const image = getDefaultProductImage("BIT CAPITAL STARTER");
    assert.equal(image, getDefaultProductImage("BIT CAPITAL STARTER"));
    assert.equal(isDefaultProductImageUrl(image), true);
    assert.equal(isDefaultProductImageUrl("/uploads/custom-image.webp"), false);
  });
});
