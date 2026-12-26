export const DEFAULT_PRODUCT_CARD_COLOR = "#f5f7ff";

const PRODUCT_CARD_COLOR_PATTERN = /^#[0-9a-f]{6}$/i;

function hashProductName(name: string): number {
  let hash = 2166136261;
  for (const character of name.trim().normalize("NFKC").toLowerCase()) {
    hash ^= character.codePointAt(0) ?? 0;
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function hslToHex(hue: number, saturation: number, lightness: number): string {
  const s = saturation / 100;
  const l = lightness / 100;
  const chroma = (1 - Math.abs(2 * l - 1)) * s;
  const section = hue / 60;
  const secondary = chroma * (1 - Math.abs((section % 2) - 1));
  const [red, green, blue] = section < 1
    ? [chroma, secondary, 0]
    : section < 2
    ? [secondary, chroma, 0]
    : section < 3
    ? [0, chroma, secondary]
    : section < 4
    ? [0, secondary, chroma]
    : section < 5
    ? [secondary, 0, chroma]
    : [chroma, 0, secondary];
  const offset = l - chroma / 2;
  return `#${[red, green, blue]
    .map((channel) => Math.round((channel + offset) * 255).toString(16).padStart(2, "0"))
    .join("")}`;
}

export function isValidProductCardColor(value: unknown): value is string {
  return typeof value === "string" && PRODUCT_CARD_COLOR_PATTERN.test(value);
}

/**
 * Assigns a repeatable, distinct starting color without storing product-to-color
 * mappings in source. Admins can replace the generated value at any time.
 */
export function getGeneratedProductCardColor(name: string): string {
  const hash = hashProductName(name || "product");
  return hslToHex(hash % 360, 58 + ((hash >>> 9) % 15), 48 + ((hash >>> 17) % 9));
}

export function getProductCardColor(name: string, value: unknown): string {
  return isValidProductCardColor(value)
    ? value.toLowerCase()
    : getGeneratedProductCardColor(name);
}

export function normalizeProductCardColor(value: unknown): string | null {
  if (value === undefined || value === null || value === "") return null;
  if (!isValidProductCardColor(value)) {
    throw new Error("La couleur doit être au format hexadécimal #RRGGBB");
  }
  return value.toLowerCase();
}
