const DEFAULT_PRODUCT_IMAGES = [
  {
    url: "/images/leader-salary/phone.webp",
    terms: ["phone", "telephone", "smartphone", "iphone", "samsung", "galaxy", "mobile"],
  },
  {
    url: "/images/leader-salary/computer.webp",
    terms: ["computer", "ordinateur", "laptop", "notebook", "pc"],
  },
  {
    url: "/images/leader-salary/motorcycle.webp",
    terms: ["motorcycle", "motorbike", "moto", "yamaha", "kawasaki", "suzuki"],
  },
  {
    url: "/images/leader-salary/tesla.webp",
    terms: ["tesla", "electric car", "voiture electrique"],
  },
  {
    url: "/images/leader-salary/toyota.webp",
    terms: ["toyota", "car", "voiture", "vehicle", "vehicule", "suv", "corolla", "rav4"],
  },
] as const;

function normalizeProductName(name: string): string {
  return name.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

function productNameHash(name: string): number {
  let hash = 2166136261;
  for (const character of normalizeProductName(name)) {
    hash ^= character.codePointAt(0) ?? 0;
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function getDefaultProductImage(name: string): string {
  const normalizedName = normalizeProductName(name);
  const matchingImage = DEFAULT_PRODUCT_IMAGES.find(({ terms }) =>
    terms.some((term) => normalizedName.includes(term)),
  );
  return matchingImage?.url ?? DEFAULT_PRODUCT_IMAGES[productNameHash(name) % DEFAULT_PRODUCT_IMAGES.length].url;
}

export function isDefaultProductImageUrl(imageUrl: unknown): imageUrl is string {
  return typeof imageUrl === "string" &&
    DEFAULT_PRODUCT_IMAGES.some(({ url }) => url === imageUrl.trim());
}
