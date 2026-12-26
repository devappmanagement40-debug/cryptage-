import { useEffect, useState } from "react";
import {
  isGeneratedProductArtworkUrl,
  productArtworkDataUrl,
} from "@shared/product-artwork";
import { getProductCardColor } from "@shared/product-card-color";
import { getProductImageUrl } from "@/lib/product-visuals";

interface ProductVisualImageProps {
  src: string | null | undefined;
  name: string;
  cardColor: string | null | undefined;
  className: string;
  loading?: "eager" | "lazy";
  preferGeneratedPreview?: boolean;
}

export function ProductVisualImage({
  src,
  name,
  cardColor,
  className,
  loading = "lazy",
  preferGeneratedPreview = false,
}: ProductVisualImageProps) {
  const imageUrl = getProductImageUrl(src);
  const color = getProductCardColor(name, cardColor);
  const [loadFailed, setLoadFailed] = useState(false);
  const showGeneratedPreview = !imageUrl ||
    loadFailed ||
    (preferGeneratedPreview && isGeneratedProductArtworkUrl(imageUrl));

  useEffect(() => {
    setLoadFailed(false);
  }, [imageUrl, name, color]);

  return (
    <img
      src={showGeneratedPreview ? productArtworkDataUrl(name, color) : imageUrl}
      alt={`Image de ${name}`}
      onError={() => setLoadFailed(true)}
      className={className}
      loading={loading}
    />
  );
}
