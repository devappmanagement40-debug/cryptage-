import { useEffect, useId, useState } from "react";
import { getProductCardColor } from "@shared/product-card-color";
import {
  DEFAULT_PRODUCT_IMAGE_URL,
  getProductPackLines,
  isDefaultProductImageUrl,
} from "@shared/product-image-defaults";
import { getProductImageUrl } from "@/lib/product-visuals";

interface ProductVisualImageProps {
  src: string | null | undefined;
  name: string;
  cardColor?: string | null;
  className?: string;
  loading?: "eager" | "lazy";
}

/** The Starter pack artwork, recolored with the product's editable color. */
function ProductPack({ name, color, className }: { name: string; color: string; className?: string }) {
  const filterId = `product-pack-${useId().replace(/:/g, "")}`;
  const lines = getProductPackLines(name);
  const fontSize = Math.min(44, ...lines.map((line) => 220 / (line.length * 0.68)));
  // Shadows stay dark, mid tones take the chosen color, highlights stay bright.
  const tones = (offset: number) => {
    const channel = parseInt(color.slice(offset, offset + 2), 16) / 255;
    return [0, channel * 0.45, channel, channel * 0.4 + 0.6, 1].join(" ");
  };

  return (
    <svg viewBox="130 72 460 590" role="img" aria-label={`Image de ${name}`} className={className}>
      <filter id={filterId} colorInterpolationFilters="sRGB">
        <feColorMatrix
          type="matrix"
          values="0.25 0.35 0.4 0 0  0.25 0.35 0.4 0 0  0.25 0.35 0.4 0 0  0 0 0 1 0"
        />
        <feComponentTransfer>
          <feFuncR type="table" tableValues={tones(1)} />
          <feFuncG type="table" tableValues={tones(3)} />
          <feFuncB type="table" tableValues={tones(5)} />
        </feComponentTransfer>
      </filter>
      <image href={DEFAULT_PRODUCT_IMAGE_URL} width="720" height="720" filter={`url(#${filterId})`} />
      <g fill="#fff" textAnchor="middle" fontFamily="Manrope, 'DM Sans', sans-serif" fontWeight="800">
        <text x="360" y="300" fontSize="17" opacity="0.8">BIT CAPITAL</text>
        {lines.map((line, index) => (
          <text key={index} x="360" y={352 + index * (fontSize + 8)} fontSize={fontSize}>{line}</text>
        ))}
      </g>
    </svg>
  );
}

export function ProductVisualImage({ src, name, cardColor, className, loading = "lazy" }: ProductVisualImageProps) {
  const imageUrl = getProductImageUrl(src);
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    setLoadFailed(false);
  }, [imageUrl]);

  if (!imageUrl || loadFailed || isDefaultProductImageUrl(imageUrl)) {
    return <ProductPack name={name} color={getProductCardColor(name, cardColor)} className={className} />;
  }

  return (
    <img
      src={imageUrl}
      alt={`Image de ${name}`}
      onError={() => setLoadFailed(true)}
      className={className}
      loading={loading}
    />
  );
}
