import { useState } from "react";
import { currentLocale } from "@/lib/locale-types";
import { useAuth } from "@/lib/auth";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, ChevronLeft } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { rebrandText } from "@/lib/content";
import { useI18n } from "@/lib/i18n";
import { withAdditionalLocales } from "@/lib/additional-locales";
import { useLocation } from "wouter";
import { ProductOrderCard } from "@/components/product-order-card";
import { formatProductCardAmount } from "@/components/product-card-frame";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { PLACEMENT_PAYOUT_COPY } from "@/lib/placement-payout-copy";

type PlacementRecord = {
  id: number;
  status: "active" | "claimable" | "claimed";
  principalUsdt: string;
};

type OrdersTab = "active" | "expired";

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
  const { user, refreshUser } = useAuth();
  const { t, lang } = useI18n();
  const placementPayoutCopy = PLACEMENT_PAYOUT_COPY[lang];
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [selectedTab, setSelectedTab] = useState<OrdersTab>("active");

  const {
    data: userProducts = [],
    isLoading,
    isError,
    refetch,
  } = useQuery<any[]>({
    queryKey: ["/api/user/products"],
    refetchInterval: 60_000,
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
  });
  const {
    data: placementRecords = [],
    isError: isPlacementError,
    refetch: refetchPlacements,
  } = useQuery<PlacementRecord[]>({
    queryKey: ["/api/user/placements"],
    refetchInterval: 60_000,
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
  });

  const claimMutation = useMutation({
    mutationFn: async (placementId: number) => {
      const response = await apiRequest("POST", `/api/user/placements/${placementId}/claim`);
      return response.json() as Promise<{ success: true; amountUsdt: string }>;
    },
    onSuccess: async (result) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["/api/user/placements"] }),
        queryClient.invalidateQueries({ queryKey: ["/api/user/products"] }),
      ]);
      await refreshUser();
      toast({
        title: t.taskCompleted,
        description: `${formatProductCardAmount(Number(result.amountUsdt))} USDT`,
      });
    },
    onError: (error: Error) => {
      toast({ title: error.message || t.errorOccurred, variant: "destructive" });
    },
  });

  if (!user) return null;

  const headerTitle = withAdditionalLocales({
    fr: "Acquisition",
    en: "Acquisitions",
    ar: "مشترياتي",
    zh: "已购商品",
  })[lang];
  const expiredLabel = withAdditionalLocales({
    fr: "Expirés",
    en: "Expired",
    ar: "منتهية",
    zh: "已过期",
  })[lang];
  const placementsByPurchaseId = new Map(placementRecords.map((placement) => [placement.id, placement]));
  const activeProducts = userProducts.filter(isProductActive);
  const expiredProducts = userProducts.filter((product) => !isProductActive(product));
  const visibleProducts = selectedTab === "active" ? activeProducts : expiredProducts;

  return (
    <main className="flex min-h-screen flex-col bg-[#10121f]">
      <header className="sticky top-0 z-[80] flex h-[49px] shrink-0 items-center justify-center bg-[#004a99] text-white">
        <button
          type="button"
          onClick={() => navigate("/")}
          className="absolute left-3 flex h-10 w-10 items-center justify-center"
          aria-label={t.back}
        >
          <ChevronLeft className={lang === "ar" ? "rotate-180" : undefined} size={24} strokeWidth={2.2} />
        </button>
        <h1 className="text-[17px] font-medium">{headerTitle}</h1>
      </header>

      <div className="flex-1 px-[18px] pb-[92px] pt-[18px]">
        <div
          className="mb-4 grid grid-cols-2 gap-2 rounded-xl border border-white/10 bg-[#151a2b] p-1"
          role="tablist"
          aria-label={headerTitle}
        >
          {([
            ["active", t.ordersOngoing, activeProducts.length],
            ["expired", expiredLabel, expiredProducts.length],
          ] as const).map(([tab, label, count]) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={selectedTab === tab}
              onClick={() => setSelectedTab(tab)}
              className={`flex min-h-11 items-center justify-center gap-2 rounded-lg px-3 text-sm font-semibold transition-colors ${
                selectedTab === tab
                  ? "bg-[#245ea5] text-white shadow-sm"
                  : "text-slate-300 hover:bg-white/5"
              }`}
              data-testid={`orders-tab-${tab}`}
            >
              <span>{label}</span>
              <span className="rounded-full bg-black/20 px-2 py-0.5 text-xs" aria-label={`${count}`}>
                {count}
              </span>
            </button>
          ))}
        </div>

        {isPlacementError && (
          <div className="mb-4 flex items-center justify-between gap-3 rounded-lg border border-amber-400/30 bg-amber-950/30 px-3 py-2 text-sm text-amber-100" role="alert">
            <span>{t.errorOccurred}</span>
            <button
              type="button"
              className="shrink-0 font-semibold underline"
              onClick={() => void refetchPlacements()}
            >
              {t.retry}
            </button>
          </div>
        )}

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
        ) : visibleProducts.length > 0 ? (
          <div className="space-y-4">
            {visibleProducts.map((up: any) => {
              const productIsActive = isProductActive(up);
              const daysCompleted = (up.product?.cycleDays || 0) - (up.daysRemaining || 0);
              const product = up.productSnapshot ?? up.product ?? {
                name: "",
                price: "0",
                currency: "USDT",
                imageUrl: null,
                cardColor: null,
              };
              const isCycleEndPlacement = product.productType === "placement" &&
                product.earningsMode === "placement_cycle_end_total";
              const totalEarned = Number(up.totalEarned ?? (
                isCycleEndPlacement
                  ? Number(up.daysRemaining) <= 0 ? Number(product.totalReturn || 0) : 0
                  : daysCompleted * Number(product.dailyEarnings || 0)
              ));
              const purchaseDateTime = up.purchasedAt ? new Date(up.purchasedAt) : null;
              const purchaseDate = purchaseDateTime ? purchaseDateTime.toLocaleDateString(currentLocale()) : '-';
              const purchaseTime = purchaseDateTime ? purchaseDateTime.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }) : '-';
              const cycleDays = Number(up.product?.cycleDays);
              const expirationDateTime = purchaseDateTime
                && Number.isFinite(purchaseDateTime.getTime())
                && Number.isSafeInteger(cycleDays)
                && cycleDays > 0
                ? new Date(purchaseDateTime.getTime() + cycleDays * 24 * 60 * 60 * 1000)
                : null;
              const expirationDate = expirationDateTime?.toLocaleDateString(currentLocale()) ?? "-";
              const expirationTime = expirationDateTime
                ? expirationDateTime.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })
                : "";
              const placement = placementsByPurchaseId.get(up.id);
              const placementLabel = placement?.status === "claimable"
                ? t.taskClaimable
                : placement?.status === "claimed"
                  ? t.ordersStatusDone
                  : productIsActive
                    ? t.ordersStatusActive
                    : expiredLabel;
              const claimPending = claimMutation.isPending && claimMutation.variables === up.id;
              const productCurrency = "USDT";
              const details = [
                ...(product.productType === "placement"
                  ? [
                    {
                      label: placementPayoutCopy.dailyLabel,
                      value: <>{Number(product.dailyEarnings || 0).toLocaleString(currentLocale(), { minimumFractionDigits: 2, maximumFractionDigits: 6 })} <small>{productCurrency}</small></>,
                    },
                    {
                      label: placementPayoutCopy.timingLabel,
                      value: placementPayoutCopy.payoutSummary,
                    },
                  ]
                  : [{
                      label: t.ordersDailyLbl,
                      value: <>{Number(product.dailyEarnings || 0).toLocaleString(currentLocale(), { minimumFractionDigits: 2, maximumFractionDigits: 6 })} <small>{productCurrency}</small></>,
                    }]),
                {
                  label: t.ordersCycleLbl,
                  value: `${product.cycleDays || 0} ${t.ordersDaysLbl}`,
                },
                {
                  label: product.productType === "placement" ? placementPayoutCopy.totalLabel : t.totalRevenue,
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
                  statusLabel={placementLabel}
                  action={placement?.status === "claimable" ? (
                    <button
                      type="button"
                      className="min-h-8 rounded-md bg-[#245ea5] px-3 py-1 text-xs font-bold text-white transition-colors hover:bg-[#1d4f8d] disabled:cursor-wait disabled:opacity-60"
                      disabled={claimMutation.isPending}
                      onClick={() => claimMutation.mutate(up.id)}
                      aria-label={`${t.taskClaim}: ${rebrandText(product.name || t.noProducts)} · ${formatProductCardAmount(Number(placement.principalUsdt))} USDT`}
                      data-testid={`button-claim-placement-${up.id}`}
                    >
                      {claimPending ? t.taskWaiting : t.taskClaim}
                    </button>
                  ) : undefined}
                  rootTestId={`order-card-${up.id}`}
                />
              );
            })}
          </div>
        ) : (
          <div
            className="flex min-h-[364px] flex-col items-center justify-center rounded-xl border px-5 py-8 text-center"
            style={{ backgroundColor: "#25283a", borderColor: "#2c548b" }}
            data-testid="orders-empty-state"
          >
            <EmptyProductsIllustration />
            <p className="mt-5 text-[15px] font-semibold text-white">{t.ordersNone}</p>
          </div>
        )}
      </div>
    </main>
  );
}
