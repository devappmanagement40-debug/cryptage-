import type { ReactNode } from "react";
import type { Product } from "@shared/schema";
import { ProductCardFrame } from "@/components/product-card-frame";

export interface ProductOrderCardDetail {
  label: string;
  value: ReactNode;
  className?: string;
}

interface ProductOrderCardProps {
  product: Pick<Product, "imageUrl" | "cardColor" | "name">;
  displayName: string;
  details: ProductOrderCardDetail[];
  statusLabel: string;
  active: boolean;
  action?: ReactNode;
  rootTestId?: string;
}

export function ProductOrderCard({
  product,
  displayName,
  details,
  statusLabel,
  active,
  action,
  rootTestId,
}: ProductOrderCardProps) {
  return (
    <ProductCardFrame
      product={product}
      displayName={displayName}
      compact
      rootTestId={rootTestId}
      details={details.map((detail) => (
        <div className={detail.className} key={detail.label}>
          <dt>{detail.label}</dt>
          <dd>{detail.value}</dd>
        </div>
      ))}
      footer={
        <div className={`flex w-full items-center gap-2 ${action ? "justify-between" : "justify-end"}`}>
          <span
            className={`diamant-order-status${active ? "" : " is-complete"}${action ? " ms-0" : ""}`}
            role="status"
          >
            {statusLabel}
          </span>
          {action}
        </div>
      }
    />
  );
}
