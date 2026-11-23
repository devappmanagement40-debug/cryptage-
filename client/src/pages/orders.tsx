import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { useQuery } from "@tanstack/react-query";
import { AlertCircle, Image as ImageIcon } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { getContent, rebrandText } from "@/lib/content";
import { useI18n } from "@/lib/i18n";
import { ProductOrderCard } from "@/components/product-order-card";
import { formatProductCardAmount } from "@/components/product-card-frame";

function isProductActive(product: any): boolean {
  return product.status === "active" && Number(product.daysRemaining) > 0;
}

function EmptyProductsIllustration() {
  return (
    <svg width="210" height="170" viewBox="0 0 210 170" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="orders-empty-silver" x1="0" x2="0" y1="0" y2="1">
          <stop stopColor="#f5f5f5" />
          <stop offset="1" stopColor="#969696" />
        </linearGradient>
      </defs>
      <path d="M18 103h42v-50H18v50Z" fill="url(#orders-empty-silver)" />
      <path d="M145 103h40V24h-40v79Z" fill="url(#orders-empty-silver)" />
      <path d="M184 103h19V43h-19v60Z" fill="url(#orders-empty-silver)" />
      <rect x="63" y="23" width="85" height="99" rx="2" fill="#fafafa" />
      <rect x="71" y="32" width="69" height="69" rx="2" fill="#fff" />
      <rect x="85" y="45" width="41" height="6" rx="2" fill="#e6e8eb" />
      <rect x="85" y="62" width="41" height="6" rx="2" fill="#e6e8eb" />
      <rect x="85" y="79" width="41" height="6" rx="2" fill="#e6e8eb" />
      <rect x="51" y="101" width="111" height="36" fill="#ebedf0" />
      <rect x="90" y="114" width="35" height="7" rx="2" fill="#fff" />
      <path d="M39 29c7-11 25-5 23 7-2 9-14 8-23 8-10 0-13-9 0-15Z" fill="url(#orders-empty-silver)" />
      <path d="M127 10c13-20 43-7 39 13-3 14-22 12-39 12-17 0-22-15 0-25Z" fill="url(#orders-empty-silver)" />
    </svg>
  );
}

export default function OrdersPage() {
  const { user } = useAuth();
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState<"active" | "completed">("active");

  const { data: userProducts = [], isLoading, isError, refetch } = useQuery<any[]>({
    queryKey: ["/api/user/products"],
    refetchInterval: 60_000,
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
  });

  const { data: settings } = useQuery<Record<string, string>>({
    queryKey: ["/api/settings"],
  });

  if (!user) return null;

  const headerTitle = getContent(settings, "content_orders_headerTitle", t.myProductsTitle);

  const filteredProducts = userProducts.filter((up: any) =>
    activeTab === "active" ? isProductActive(up) : !isProductActive(up)
  );

  return (
    <div className="flex flex-col min-h-screen" style={{ background: "#10121f" }}>
      <div className="sticky top-0 z-[80] shrink-0 bg-[#0d0d0d]">
        <header className="px-4 py-3 border-b border-white/20">
          <h1 className="text-lg font-semibold text-white text-center">{headerTitle}</h1>
        </header>

        <div className="flex border-b border-white/20">
          <button
            onClick={() => setActiveTab("active")}
            className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-medium transition-colors ${
              activeTab === "active"
                ? "text-white border-b-2 border-white"
                : "text-white/50"
            }`}
            data-testid="orders-tab-active"
          >
            <span className="w-2 h-2 rounded-full bg-white"></span>
            {t.ordersOngoing}
          </button>
          <button
            onClick={() => setActiveTab("completed")}
            className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-medium transition-colors ${
              activeTab === "completed"
                ? "text-white border-b-2 border-white"
                : "text-white/50"
            }`}
            data-testid="orders-tab-completed"
          >
            <span className={activeTab === "completed" ? "text-white" : "text-white/50"}>&#10003;</span>
            {t.ordersCompleted}
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pb-20 px-4 pt-4">
        {isError ? (
          <div
            className="rounded-xl border border-white/15 px-5 py-7 text-center"
            style={{ backgroundColor: "#101c49" }}
            role="alert"
            data-testid="orders-load-error"
          >
            <AlertCircle className="mx-auto mb-3 h-7 w-7 text-amber-300" aria-hidden="true" />
            <p className="text-sm font-semibold text-white">{t.errorOccurred}</p>
            <button
              type="button"
              onClick={() => void refetch()}
              className="mt-4 min-h-10 rounded-lg px-5 text-sm font-semibold text-white"
              style={{ background: "linear-gradient(135deg, #7041f2, #8c46df)" }}
              data-testid="button-retry-orders"
            >
              {t.retry}
            </button>
          </div>
        ) : isLoading ? (
          <div className="space-y-4">
            {Array(3).fill(0).map((_, i) => (
              <Skeleton key={i} className="h-32 w-full rounded-xl" />
            ))}
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="space-y-4">
            {filteredProducts.map((up: any) => {
              const productIsActive = isProductActive(up);
              const daysCompleted = (up.product?.cycleDays || 0) - (up.daysRemaining || 0);
              const totalEarned = Number(up.totalEarned ?? daysCompleted * Number(up.product?.dailyEarnings || 0));
              const purchaseDateTime = up.purchasedAt ? new Date(up.purchasedAt) : null;
              const purchaseDate = purchaseDateTime ? purchaseDateTime.toLocaleDateString() : '-';
              const purchaseTime = purchaseDateTime ? purchaseDateTime.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }) : '-';
              const cycleDays = Number(up.product?.cycleDays);
              const expirationDateTime = purchaseDateTime
                && Number.isFinite(purchaseDateTime.getTime())
                && Number.isSafeInteger(cycleDays)
                && cycleDays > 0
                ? new Date(purchaseDateTime.getTime() + cycleDays * 24 * 60 * 60 * 1000)
                : null;
              const expirationDate = expirationDateTime?.toLocaleDateString() ?? "-";
              const expirationTime = expirationDateTime
                ? expirationDateTime.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })
                : "";
              const product = up.productSnapshot ?? up.product ?? {
                price: "0",
                currency: "USDT",
                imageUrl: null,
                cardColor: null,
              };
              const productCurrency = "USDT";
              const details = [
                {
                  label: t.ordersDailyLbl,
                  value: <>{formatProductCardAmount(Number(product.dailyEarnings || 0))} <small>{productCurrency}</small></>,
                },
                {
                  label: t.ordersCycleLbl,
                  value: `${product.cycleDays || 0} ${t.ordersDaysLbl}`,
                },
                {
                  label: t.totalRevenue,
                  value: <>{formatProductCardAmount(Number(product.totalReturn || 0))} <small>{productCurrency}</small></>,
                },
                ...(productIsActive ? [{
                  label: t.ordersRemainingLbl,
                  value: `${up.daysRemaining || 0} ${t.ordersDaysLbl}`,
                }] : []),
                {
                  label: t.ordersTotalEarnedLbl,
                  value: <>{formatProductCardAmount(totalEarned)} <small>{productCurrency}</small></>,
                },
                {
                  label: t.ordersDateLbl,
                  value: purchaseDateTime ? `${purchaseDate} · ${purchaseTime}` : "-",
                  className: "diamant-order-date-row",
                },
                {
                  label: t.ordersExpirationLbl,
                  value: expirationDateTime ? `${expirationDate} · ${expirationTime}` : "-",
                  className: "diamant-order-date-row",
                },
              ];

              return (
                <ProductOrderCard
                  key={up.id}
                  product={product}
                  displayName={rebrandText(product.name || t.noProducts)}
                  details={details}
                  active={productIsActive}
                  statusLabel={productIsActive ? t.ordersOngoing : t.ordersStatusDone}
                  rootTestId={`order-card-${up.id}`}
                />
              );
            })}
          </div>
        ) : (
          <div
            className="flex min-h-[364px] flex-col items-center justify-center rounded-xl border px-5 py-8 text-center"
            style={{ backgroundColor: "#25283a", borderColor: "#278b79" }}
            data-testid="orders-empty-state"
          >
            <EmptyProductsIllustration />
            <p className="mt-5 text-[15px] font-semibold text-white">{t.ordersNone}</p>
          </div>
        )}
      </div>
    </div>
  );
}
