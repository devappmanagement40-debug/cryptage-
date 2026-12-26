import { useEffect, useState } from "react";
import {
  getDefaultProductImage,
  isDefaultProductImageUrl,
} from "@shared/product-image-defaults";
import { getProductImageUrl } from "@/lib/product-visuals";

interface ProductVisualImageProps {
  src: string | null | undefined;
  name: string;
  className: string;
  loading?: "eager" | "lazy";
  preferDefaultPreview?: boolean;
}

export function ProductVisualImage({
  src,
  name,
  className,
  loading = "lazy",
  preferDefaultPreview = false,
}: ProductVisualImageProps) {
  const savedImageUrl = getProductImageUrl(src);
  const imageUrl = preferDefaultPreview && isDefaultProductImageUrl(savedImageUrl)
    ? getDefaultProductImage(name)
    : savedImageUrl || getDefaultProductImage(name);
  const [loadFailed, setLoadFailed] = useState(false);
  const resolvedImageUrl = loadFailed ? getDefaultProductImage(name) : imageUrl;

  useEffect(() => {
    setLoadFailed(false);
  }, [imageUrl, name]);

  return (
    <img
      src={resolvedImageUrl}
      alt={`Image de ${name}`}
      onError={() => setLoadFailed(resolvedImageUrl !== getDefaultProductImage(name))}
      className={className}
      loading={loading}
    />
  );
}
