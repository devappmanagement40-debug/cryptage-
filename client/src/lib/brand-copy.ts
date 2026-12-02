const LEGACY_BRAND_PATTERN = /\b(?:Axiom(?:\s+Group)?|TGOOD|TGOOG|IELP|DIAMANT)\b/gi;

export function rebrandVisibleText(value: string): string {
  return value
    .replace(/\bd[’']\s*Axiom(?:\s+Group)?\b/gi, "de BIT CAPITAL")
    .replace(/(?:أكسيوم|اكسيوم)(?:\s+جروب)?/g, "BIT CAPITAL")
    .replace(LEGACY_BRAND_PATTERN, "BIT CAPITAL");
}
