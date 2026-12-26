export const DEFAULT_PRODUCT_IMAGE_URL = "/images/product-pack-template.jpg";

// Earlier automatic defaults that may already be saved on a product record.
const RETIRED_DEFAULT_PATTERN =
  /^(\/images\/leader-salary\/(phone|computer|motorcycle|toyota|tesla)\.webp|\/uploads\/generated-product-[^/]+\.svg)$/;

/** True when the product has no custom image and should use the branded pack. */
export function isDefaultProductImageUrl(imageUrl: unknown): boolean {
  if (typeof imageUrl !== "string" || !imageUrl.trim()) return true;
  const url = imageUrl.trim();
  return url === DEFAULT_PRODUCT_IMAGE_URL || RETIRED_DEFAULT_PATTERN.test(url);
}

/** Splits a product name into at most two short lines for the pack label. */
export function getProductPackLines(name: string): string[] {
  const label = name.replace(/^\s*bit\s*capital\s*/i, "").trim().toUpperCase() || "PRODUCT";
  const lines: string[] = [];
  for (const word of label.split(/\s+/)) {
    const last = lines[lines.length - 1];
    if (last !== undefined && `${last} ${word}`.length <= 12) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  const visible = lines.slice(0, 2);
  if (lines.length > 2) visible[1] = `${visible[1].slice(0, 11)}…`;
  return visible.map((line) => (line.length > 14 ? `${line.slice(0, 13)}…` : line));
}
