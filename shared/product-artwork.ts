import { getProductCardColor } from "./product-card-color";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function getArtworkSeed(name: string): number {
  let hash = 2166136261;
  for (const character of name.trim().normalize("NFKC").toLowerCase()) {
    hash ^= character.codePointAt(0) ?? 0;
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function generateProductArtworkSvg(name: string, color: unknown): string {
  const productName = Array.from(name.trim()).slice(0, 48).join("") || "Produit";
  const accent = getProductCardColor(productName, color);
  const seed = getArtworkSeed(productName);
  const initials = productName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => Array.from(part)[0] || "")
    .join("")
    .toUpperCase();
  const label = escapeXml(productName);
  const mark = escapeXml(initials || "P");
  const rotation = (seed % 13) - 6;
  const motif = seed % 3;

  const centerArtwork = motif === 0
    ? `<path d="M256 100 352 156v112l-96 56-96-56V156z" fill="url(#object)" stroke="${accent}" stroke-width="3"/>
       <path d="m256 100 0 112 96-56m-96 56-96-56m96 56v112m0-112 96 56m-96-56-96 56" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3"/>
       <path d="m256 100 0 112 96-56m-96 56-96-56" fill="none" stroke="#fff" stroke-opacity=".72" stroke-width="2"/>`
    : motif === 1
    ? `<rect x="169" y="158" width="174" height="152" rx="22" fill="url(#object)" stroke="${accent}" stroke-width="3"/>
       <path d="M192 267h30v21h-30zm47-45h30v66h-30zm47-34h30v100h-30z" fill="${accent}" opacity=".9"/>
       <path d="M190 182h82" stroke="#fff" stroke-opacity=".58" stroke-width="5" stroke-linecap="round"/>`
    : `<circle cx="256" cy="230" r="94" fill="url(#object)" stroke="${accent}" stroke-width="3"/>
       <circle cx="256" cy="230" r="65" fill="none" stroke="#fff" stroke-opacity=".48" stroke-width="3"/>
       <path d="m256 149 20 60 62 21-62 20-20 62-20-62-62-20 62-21z" fill="${accent}" opacity=".9"/>
       <circle cx="256" cy="230" r="14" fill="#fff"/>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" role="img" aria-label="${label}">
  <defs>
    <linearGradient id="surface" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#202a3b"/>
      <stop offset="1" stop-color="#111827"/>
    </linearGradient>
    <linearGradient id="object" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${accent}" stop-opacity=".96"/>
      <stop offset="1" stop-color="#182236" stop-opacity=".92"/>
    </linearGradient>
    <radialGradient id="glow">
      <stop offset="0" stop-color="${accent}" stop-opacity=".32"/>
      <stop offset="1" stop-color="${accent}" stop-opacity="0"/>
    </radialGradient>
    <pattern id="grid" width="26" height="26" patternUnits="userSpaceOnUse">
      <path d="M26 0H0v26" fill="none" stroke="#fff" stroke-opacity=".035" stroke-width="1"/>
    </pattern>
    <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
      <feDropShadow dx="0" dy="18" stdDeviation="16" flood-color="#000" flood-opacity=".45"/>
    </filter>
  </defs>
  <rect width="512" height="512" rx="36" fill="url(#surface)"/>
  <rect x="14" y="14" width="484" height="484" rx="30" fill="url(#grid)" stroke="${accent}" stroke-opacity=".44" stroke-width="2"/>
  <circle cx="256" cy="222" r="178" fill="url(#glow)"/>
  <path d="M40 117h70M402 388h70M76 423h44M386 88h48" stroke="${accent}" stroke-opacity=".58" stroke-width="2"/>
  <g transform="rotate(${rotation} 256 232)" filter="url(#shadow)">
    ${centerArtwork}
  </g>
  <rect x="34" y="34" width="58" height="58" rx="16" fill="${accent}" fill-opacity=".18" stroke="${accent}" stroke-opacity=".8"/>
  <text x="63" y="72" text-anchor="middle" fill="#fff" font-family="system-ui, sans-serif" font-size="20" font-weight="750">${mark}</text>
  <path d="M34 420h444" stroke="#fff" stroke-opacity=".16"/>
  <text x="36" y="454" fill="#fff" font-family="system-ui, sans-serif" font-size="13" font-weight="700" letter-spacing="2.6">BIT CAPITAL</text>
  <text x="36" y="480" fill="#fff" fill-opacity=".72" font-family="system-ui, sans-serif" font-size="15">${label}</text>
</svg>`;
}

export function productArtworkDataUrl(name: string, color: unknown): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(generateProductArtworkSvg(name, color))}`;
}

export function isGeneratedProductArtworkUrl(imageUrl: unknown): imageUrl is string {
  return typeof imageUrl === "string" &&
    /^\/uploads\/generated-product-[a-f0-9]{40}\.svg$/i.test(imageUrl.trim());
}
