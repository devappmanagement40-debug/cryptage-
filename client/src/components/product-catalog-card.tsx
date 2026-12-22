import { Loader2 } from "lucide-react";
import type { Product } from "@shared/schema";
import type { ProductCardCopy } from "@/lib/product-card-copy";
import type { Lang } from "@/lib/locale-types";
import { PLACEMENT_PAYOUT_COPY } from "@/lib/placement-payout-copy";
import { formatProductCardAmount, ProductCardFrame } from "@/components/product-card-frame";

function formatCatalogAmount(value: number) {
  return Number.isFinite(value)
    ? value.toLocaleString("en-US", { maximumFractionDigits: 2 })
    : "—";
}

interface ProductCatalogCardProps {
  product: Product;
  lang: Lang;
  displayName: string;
  labels: ProductCardCopy;
  actionLabel: string;
  onAction: () => void;
  onCardClick?: () => void;
  actionStatusLabel?: string;
  actionAriaLabel?: string;
  disabled?: boolean;
  blocked?: boolean;
  pending?: boolean;
  rootTestId?: string;
  actionTestId?: string;
}

export function ProductCatalogCard({
  product,
  lang,
  displayName,
  labels,
  actionLabel,
  onAction,
  onCardClick,
  actionStatusLabel,
  actionAriaLabel,
  disabled = false,
  blocked = false,
  pending = false,
  rootTestId,
  actionTestId,
}: ProductCatalogCardProps) {
  const isConfiguredForUsdt = product.currency === "USDT";
  const isPlacement = product.productType === "placement";
  const placementCopy = PLACEMENT_PAYOUT_COPY[lang];

  return (
    <ProductCardFrame
      product={product}
      displayName={displayName}
      catalogLayout
      onCardClick={onCardClick}
      rootTestId={rootTestId}
      details={
        <>
          <div><dt>{labels.term}</dt><dd>{product.cycleDays} {labels.days}</dd></div>
          {!isPlacement && (
            <div>
              <dt>{labels.daily}</dt>
              <dd>
                {isConfiguredForUsdt
                  ? product.dailyEarningsPercent != null
                    ? <>{formatProductCardAmount(Number(product.dailyEarningsPercent))}<small>%</small></>
                    : <>{formatProductCardAmount(Number(product.dailyEarnings))} <small>USDT</small></>
                  : "—"}
              </dd>
            </div>
          )}
          {isPlacement && (
            <div>
              <dt>{placementCopy.timingLabel}</dt>
              <dd>{placementCopy.timingValue}</dd>
            </div>
          )}
          {isPlacement && (
            <div>
              <dt>{product.maxPrice != null ? placementCopy.variableTotalLabel : placementCopy.totalLabel}</dt>
              <dd>
                {isConfiguredForUsdt
                  ? product.maxPrice != null
                    ? <>{formatProductCardAmount((Number(product.totalReturn) / Math.max(0.01, Number(product.price))) * 100)}<small>%</small></>
                    : <>{formatProductCardAmount(Number(product.totalReturn))} <small>USDT</small></>
                  : "—"}
              </dd>
            </div>
          )}
          <div className="bc-product-price-range">
            <dt>{labels.priceLabel}</dt>
            <dd>
              {isConfiguredForUsdt
                ? product.maxPrice != null
                  ? <>{formatCatalogAmount(Number(product.price))}–{formatCatalogAmount(Number(product.maxPrice))} <small>USDT</small></>
                  : <>{formatCatalogAmount(Number(product.price))} <small>USDT</small></>
                : "—"}
            </dd>
          </div>
        </>
      }
      footer={
        <>
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onAction();
          }}
          disabled={disabled}
          className={`diamant-invest-buy${blocked ? " is-disabled" : ""}`}
          aria-label={actionAriaLabel || `${actionLabel}: ${displayName}`}
          data-testid={actionTestId}
        >
          {pending
            ? <Loader2 size={19} className="animate-spin" />
            : actionStatusLabel || actionLabel}
        </button>
        </>
      }
    />
  );
}
