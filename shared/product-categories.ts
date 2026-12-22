import type { ProductType } from "./schema";

/** Preserve the dedicated Placement catalog while folding retired categories into Investment. */
export function normalizeProductType(value: unknown): ProductType {
  if (value === "placement") return "placement";
  return "stability";
}
