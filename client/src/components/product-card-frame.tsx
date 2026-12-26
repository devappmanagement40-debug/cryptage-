import { type ReactNode } from "react";
import type { Product } from "@shared/schema";
import { getProductCardColor } from "@shared/product-card-color";
import { ProductVisualImage } from "@/components/product-visual-image";
import "@/pages/products.css";

type ProductCardAppearance = Pick<Product, "imageUrl" | "cardColor"> & { name?: string | null };

interface ProductCardFrameProps {
  product: ProductCardAppearance;
  displayName: string;
  details: ReactNode;
  footer: ReactNode;
  catalogLayout?: boolean;
  compact?: boolean;
  onCardClick?: () => void;
  rootTestId?: string;
}

export function formatProductCardAmount(value: number) {
  return Number.isFinite(value)
    ? value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : "0.00";
}

export function ProductCardFrame({
  product,
  displayName,
  details,
  footer,
  catalogLayout = false,
  compact = false,
  onCardClick,
  rootTestId,
}: ProductCardFrameProps) {
  const productName = product.name?.trim() || displayName;
  const cardColor = getProductCardColor(productName, product.cardColor);

  return (
    <article
      className={`diamant-invest-product-card${catalogLayout ? " is-catalog" : ""}${compact ? " is-order-compact" : ""}${onCardClick ? " is-card-clickable" : ""}`}
      data-card-colored="true"
      style={{
        backgroundColor: catalogLayout
          ? `color-mix(in srgb, ${cardColor} 14%, #25283a)`
          : `color-mix(in srgb, ${cardColor} 38%, #f5f7ff)`,
        borderColor: catalogLayout
          ? `color-mix(in srgb, ${cardColor} 58%, #3f5a60)`
          : `color-mix(in srgb, ${cardColor} 62%, #7885ac)`,
        ...(catalogLayout ? {} : {
          borderInlineStartWidth: 5,
          borderInlineStartColor: cardColor,
        }),
      }}
      data-testid={rootTestId}
      onClick={onCardClick}
    >
      <div className={`diamant-invest-product-main${catalogLayout ? " is-catalog" : ""}`}>
        {catalogLayout && (
          <div
            className="diamant-invest-product-visual"
            style={{ borderColor: `color-mix(in srgb, ${cardColor} 65%, #3f5a60)` }}
          >
            <ProductVisualImage
              src={product.imageUrl}
              name={productName}
              cardColor={cardColor}
              className="h-full w-full object-contain"
            />
          </div>
        )}
        <div className="diamant-invest-product-copy">
          <div className="diamant-invest-product-title-row">
            {catalogLayout ? (
              <div className="diamant-invest-product-grade">
                <h3>
                  <span className="diamant-invest-product-name">{displayName}</span>
                </h3>
              </div>
            ) : (
              <h3>{displayName}</h3>
            )}
          </div>
          <dl>{details}</dl>
        </div>
        {!catalogLayout && (
          <div
            className="diamant-invest-product-visual"
            style={{ borderColor: `color-mix(in srgb, ${cardColor} 65%, #7784aa)` }}
          >
            <ProductVisualImage
              src={product.imageUrl}
              name={productName}
              cardColor={cardColor}
              className="h-full w-full object-contain"
            />
            <span>BIT CAPITAL</span>
          </div>
        )}
      </div>
      {catalogLayout && (
        <div className="diamant-invest-product-catalog-action">{footer}</div>
      )}
      {!catalogLayout && <div className="diamant-invest-product-footer">{footer}</div>}
    </article>
  );
}
