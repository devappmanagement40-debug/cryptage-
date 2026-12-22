import { useState, type ReactNode } from "react";
import { Link } from "wouter";
import { useMutation, useQuery } from "@tanstack/react-query";
import { AlertTriangle, CircleHelp, Image as ImageIcon, Loader2, Minus, Plus, RefreshCw } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useI18n, type Lang } from "@/lib/i18n";
import { withAdditionalLocales } from "@/lib/additional-locales";
import { LanguagePicker } from "@/components/language-picker";
import { FloatingSupport } from "@/components/floating-support";
import { ProductCatalogCard } from "@/components/product-catalog-card";
import { PLACEMENT_PAYOUT_COPY } from "@/lib/placement-payout-copy";
import { PRODUCT_CARD_COPY } from "@/lib/product-card-copy";
import { getProductImageUrl } from "@/lib/product-visuals";
import { rebrandText } from "@/lib/content";
import type { Product } from "@shared/schema";
import {
  amountToXofCents,
  calculateAverageCycleReturnCents,
  calculateDailyEarningsCents,
  calculatePurchaseDebitAllocation,
  getMaxAffordableProductQuantity,
  scaleCycleTotalReturnCents,
} from "@shared/product-purchase-policy";
import bitCapitalIcon from "@/assets/bit-capital-landing-icon.png";
import "./products.css";

const INVEST_COPY: Record<Lang, {
  genericProduct: string; soldOut: string; unavailable: string;
  purchaseHint: string; multipleHint: string; purchaseLimit: string; unlimitedPurchases: string;
  quantity: string; maxQuantity: string; increaseQuantity: string; decreaseQuantity: string;
  purchaseLimitReached: string; totalAmount: string; unitPrice: string; paymentBreakdown: string;
  depositBalance: string; earningsBalance: string; loading: string; retry: string;
}> = withAdditionalLocales({
  fr: {
    ...PRODUCT_CARD_COPY.fr, genericProduct: "Produit",
    soldOut: "Épuisé", unavailable: "Bientôt disponible",
    purchaseHint: "Les gains sont crédités selon les conditions affichées pour ce produit.",
    multipleHint: "Vous pouvez acheter plusieurs unités de ce produit.",
    purchaseLimit: "Maximum d’achats par membre : {0}", unlimitedPurchases: "Illimité",
    quantity: "Quantité", maxQuantity: "Maximum pour cet achat : {0}", increaseQuantity: "Augmenter la quantité",
    decreaseQuantity: "Réduire la quantité", purchaseLimitReached: "Vous avez atteint la limite d’achats configurée pour ce produit.",
    totalAmount: "Total à payer", unitPrice: "Prix unitaire : {0} {1}", paymentBreakdown: "Répartition du paiement",
    depositBalance: "Solde des dépôts", earningsBalance: "Solde des gains", loading: "Chargement des produits", retry: "Réessayer",
  },
  en: {
    ...PRODUCT_CARD_COPY.en, genericProduct: "Product",
    soldOut: "Sold out", unavailable: "Unavailable",
    purchaseHint: "Earnings are credited according to the terms shown for this product.",
    multipleHint: "You can purchase multiple units of this product.",
    purchaseLimit: "Maximum purchases per member: {0}", unlimitedPurchases: "Unlimited",
    quantity: "Quantity", maxQuantity: "Maximum for this order: {0}", increaseQuantity: "Increase quantity",
    decreaseQuantity: "Decrease quantity", purchaseLimitReached: "You have reached the configured purchase limit for this product.",
    totalAmount: "Total to pay", unitPrice: "Unit price: {0} {1}", paymentBreakdown: "Payment breakdown",
    depositBalance: "Deposit balance", earningsBalance: "Earnings balance", loading: "Loading products", retry: "Try again",
  },
  ar: {
    ...PRODUCT_CARD_COPY.ar, genericProduct: "منتج",
    soldOut: "نفد المخزون", unavailable: "غير متاح",
    purchaseHint: "تُضاف الأرباح وفق الشروط الموضحة لهذا المنتج.",
    multipleHint: "يمكنك شراء وحدات متعددة من هذا المنتج.",
    purchaseLimit: "الحد الأقصى للمشتريات لكل عضو: {0}", unlimitedPurchases: "غير محدود",
    quantity: "الكمية", maxQuantity: "الحد الأقصى لهذا الطلب: {0}", increaseQuantity: "زيادة الكمية",
    decreaseQuantity: "تقليل الكمية", purchaseLimitReached: "لقد وصلت إلى حد الشراء المحدد لهذا المنتج.",
    totalAmount: "الإجمالي المطلوب", unitPrice: "سعر الوحدة: {0} {1}", paymentBreakdown: "تفاصيل الدفع",
    depositBalance: "رصيد الإيداعات", earningsBalance: "رصيد الأرباح", loading: "جارٍ تحميل المنتجات", retry: "إعادة المحاولة",
  },
  zh: {
    ...PRODUCT_CARD_COPY.zh, genericProduct: "产品",
    soldOut: "已售罄", unavailable: "暂不可用",
    purchaseHint: "收益将按照此产品显示的条款入账。",
    multipleHint: "您可以购买此产品的多个单位。",
    purchaseLimit: "每位成员最多购买：{0}", unlimitedPurchases: "不限",
    quantity: "数量", maxQuantity: "本次订单最多：{0}", increaseQuantity: "增加数量",
    decreaseQuantity: "减少数量", purchaseLimitReached: "您已达到此产品设置的购买上限。",
    totalAmount: "应付总额", unitPrice: "单价：{0} {1}", paymentBreakdown: "支付明细",
    depositBalance: "存款余额", earningsBalance: "收益余额", loading: "正在加载产品", retry: "重试",
  },
});

const VIP_BUY_COPY: Record<Lang, string> = {
  fr: "Acheter",
  en: "Buy",
  ar: "شراء",
  zh: "购买",
  es: "Comprar",
  pt: "Comprar",
  de: "Kaufen",
  sw: "Nunua",
};

const PLACEMENT_CATALOG_TITLE: Record<Lang, string> = {
  fr: "Placements",
  en: "Placements",
  ar: "الاستثمارات",
  zh: "定期投资",
  es: "Inversiones a plazo",
  pt: "Investimentos a prazo",
  de: "Laufzeitinvestitionen",
  sw: "Uwekezaji wa muda",
};

type ProductWithOwnership = Product & { isOwned?: boolean; ownedCount?: number };
type CatalogCopy = {
  range: string; amount: string; amountHelp: string; invalidAmount: string; outOfRange: string;
  chooseAmount: string; confirmPurchase: string; cancel: string; amountPlaceholder: string;
  purchased: string; formatError: string;
};

const CATALOG_COPY: Record<Lang, CatalogCopy> = {
  fr: { range: "Fourchette de montant", amount: "Montant à investir", amountHelp: "Saisissez un montant en USDT, avec deux décimales maximum.", invalidAmount: "Entrez un montant valide avec au maximum deux décimales.", outOfRange: "Le montant doit être compris entre {min} et {max} USDT.", chooseAmount: "Choisissez un montant dans la fourchette du produit.", confirmPurchase: "Confirmer l’achat", cancel: "Annuler", amountPlaceholder: "Montant en USDT", purchased: "Achat effectué", formatError: "Montant invalide" },
  en: { range: "Investment range", amount: "Investment amount", amountHelp: "Enter an amount in USDT, up to two decimal places.", invalidAmount: "Enter a valid amount with no more than two decimal places.", outOfRange: "The amount must be between {min} and {max} USDT.", chooseAmount: "Choose an amount within this product’s range.", confirmPurchase: "Confirm purchase", cancel: "Cancel", amountPlaceholder: "Amount in USDT", purchased: "Purchase complete", formatError: "Invalid amount" },
  ar: { range: "نطاق الاستثمار", amount: "مبلغ الاستثمار", amountHelp: "أدخل مبلغًا بعملة USDT، بحد أقصى منزلتين عشريتين.", invalidAmount: "أدخل مبلغًا صالحًا بحد أقصى منزلتين عشريتين.", outOfRange: "يجب أن يكون المبلغ بين {min} و{max} USDT.", chooseAmount: "اختر مبلغًا ضمن نطاق هذا المنتج.", confirmPurchase: "تأكيد الشراء", cancel: "إلغاء", amountPlaceholder: "المبلغ بعملة USDT", purchased: "اكتمل الشراء", formatError: "مبلغ غير صالح" },
  zh: { range: "投资金额范围", amount: "投资金额", amountHelp: "输入 USDT 金额，最多保留两位小数。", invalidAmount: "请输入有效金额，最多保留两位小数。", outOfRange: "金额须介于 {min} 至 {max} USDT 之间。", chooseAmount: "请选择此产品范围内的金额。", confirmPurchase: "确认购买", cancel: "取消", amountPlaceholder: "USDT 金额", purchased: "购买完成", formatError: "金额无效" },
  es: { range: "Rango de inversión", amount: "Importe de inversión", amountHelp: "Introduce un importe en USDT, con un máximo de dos decimales.", invalidAmount: "Introduce un importe válido con un máximo de dos decimales.", outOfRange: "El importe debe estar entre {min} y {max} USDT.", chooseAmount: "Elige un importe dentro del rango del producto.", confirmPurchase: "Confirmar compra", cancel: "Cancelar", amountPlaceholder: "Importe en USDT", purchased: "Compra completada", formatError: "Importe no válido" },
  pt: { range: "Faixa de investimento", amount: "Valor do investimento", amountHelp: "Insira um valor em USDT, com até duas casas decimais.", invalidAmount: "Insira um valor válido com no máximo duas casas decimais.", outOfRange: "O valor deve estar entre {min} e {max} USDT.", chooseAmount: "Escolha um valor dentro da faixa do produto.", confirmPurchase: "Confirmar compra", cancel: "Cancelar", amountPlaceholder: "Valor em USDT", purchased: "Compra concluída", formatError: "Valor inválido" },
  de: { range: "Investitionsspanne", amount: "Investitionsbetrag", amountHelp: "Betrag in USDT eingeben, mit höchstens zwei Nachkommastellen.", invalidAmount: "Gib einen gültigen Betrag mit höchstens zwei Nachkommastellen ein.", outOfRange: "Der Betrag muss zwischen {min} und {max} USDT liegen.", chooseAmount: "Wähle einen Betrag innerhalb der Produktspanne.", confirmPurchase: "Kauf bestätigen", cancel: "Abbrechen", amountPlaceholder: "Betrag in USDT", purchased: "Kauf abgeschlossen", formatError: "Ungültiger Betrag" },
  sw: { range: "Kiwango cha uwekezaji", amount: "Kiasi cha uwekezaji", amountHelp: "Weka kiasi cha USDT, hadi nafasi mbili za desimali.", invalidAmount: "Weka kiasi halali chenye nafasi zisizozidi mbili za desimali.", outOfRange: "Kiasi lazima kiwe kati ya {min} na {max} USDT.", chooseAmount: "Chagua kiasi ndani ya kiwango cha bidhaa hii.", confirmPurchase: "Thibitisha ununuzi", cancel: "Ghairi", amountPlaceholder: "Kiasi cha USDT", purchased: "Ununuzi umekamilika", formatError: "Kiasi si sahihi" },
};

function formatMoney(value: number) {
  return Number.isFinite(value) ? value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "0.00";
}
function formatAverageMoney(value: number) {
  return Number.isFinite(value) ? value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 6 }) : "0.00";
}
function safeUsdtCents(value: number): number | null {
  try { return amountToXofCents(value); } catch { return null; }
}
function safeDailyEarningsCents(investedAmountCents: number, dailyRateHundredths: number): number | null {
  try { return calculateDailyEarningsCents({ investedAmountCents, dailyRateHundredths }); } catch { return null; }
}
function safePlacementTotalCents(product: ProductWithOwnership, amountCents: number, quantity: number): number | null {
  try {
    const minimumCents = safeUsdtCents(Number(product.price));
    const configuredTotalCents = safeUsdtCents(Number(product.totalReturn));
    if (minimumCents === null || configuredTotalCents === null) return null;
    const unitTotalCents = product.maxPrice == null
      ? configuredTotalCents
      : scaleCycleTotalReturnCents({
          minimumTotalCents: configuredTotalCents,
          minimumInvestmentCents: minimumCents,
          investmentCents: amountCents,
        });
    return unitTotalCents * quantity;
  } catch {
    return null;
  }
}

export default function ProductsPage({
  vipOnly = false,
  catalogSection = "stability",
  children,
}: {
  vipOnly?: boolean;
  catalogSection?: "stability" | "placement";
  children?: ReactNode;
}) {
  const { user, refreshUser } = useAuth();
  const { toast } = useToast();
  const { t, lang } = useI18n();
  const copy = INVEST_COPY[lang];
  const local = CATALOG_COPY[lang];
  const [confirmProduct, setConfirmProduct] = useState<ProductWithOwnership | null>(null);
  const [purchaseQuantity, setPurchaseQuantity] = useState(1);
  const [rangeAmount, setRangeAmount] = useState("");
  const [rangeAttempted, setRangeAttempted] = useState(false);

  const productsEndpoint = vipOnly
    ? "/api/vip-products"
    : catalogSection === "placement"
      ? "/api/products?catalog=placement"
      : "/api/products";
  const productsQuery = useQuery<ProductWithOwnership[]>({ queryKey: [productsEndpoint] });
  const products = productsQuery.data ?? [];

  const purchaseMutation = useMutation({
    mutationFn: async ({ productId, quantity, expectedUnitPriceCents }: { productId: number; quantity: number; expectedUnitPriceCents: number }) => {
      const response = await apiRequest("POST", `/api/products/${productId}/purchase`, { quantity, expectedUnitPriceCents });
      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.message || t.errorOccurred);
      }
      return response.json();
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      void queryClient.invalidateQueries({ queryKey: ["/api/products?catalog=placement"] });
      void queryClient.invalidateQueries({ queryKey: ["/api/vip-products"] });
      void queryClient.invalidateQueries({ queryKey: ["/api/user/products"] });
      refreshUser();
      closePurchase();
      toast({ title: t.purchaseSuccess, description: t.purchaseSuccessDescription });
    },
    onError: (error: Error) => {
      closePurchase();
      toast({ title: error.message || t.errorOccurred, variant: "destructive" });
    },
  });

  if (!user) return null;

  const depositBalance = Number(user.balanceUsdt) || 0;
  const earningsBalance = Number(user.totalEarningsUsdt) || 0;
  const depositBalanceCents = safeUsdtCents(Math.max(0, depositBalance)) ?? 0;
  const earningsBalanceCents = safeUsdtCents(Math.max(0, earningsBalance)) ?? 0;
  const availableBalanceCents = depositBalanceCents + earningsBalanceCents;
  const productIsRange = !!confirmProduct && confirmProduct.maxPrice != null;
  const amountCents = /^\d+(?:\.\d{1,2})?$/.test(rangeAmount.trim()) ? Math.round(Number(rangeAmount) * 100) : null;
  const rangeMinCents = confirmProduct ? safeUsdtCents(Number(confirmProduct.price)) : null;
  const rangeMaxCents = confirmProduct?.maxPrice != null ? safeUsdtCents(Number(confirmProduct.maxPrice)) : null;
  const rangeValid = productIsRange && amountCents !== null && rangeMinCents !== null && rangeMaxCents !== null &&
    amountCents >= rangeMinCents && amountCents <= rangeMaxCents;
  const fixedUnitPriceCents = confirmProduct && !productIsRange ? safeUsdtCents(Number(confirmProduct.price)) : null;
  const selectedUnitCents = productIsRange ? (rangeValid ? amountCents : null) : fixedUnitPriceCents;
  const selectedQuantity = productIsRange ? 1 : purchaseQuantity;
  const dailyRateHundredths = confirmProduct?.dailyEarningsPercent == null
    ? null
    : safeUsdtCents(Number(confirmProduct.dailyEarningsPercent));
  const selectedPlacementTotalCents = confirmProduct?.productType === "placement" && selectedUnitCents !== null
    ? safePlacementTotalCents(confirmProduct, selectedUnitCents, selectedQuantity)
    : null;
  const selectedDailyEarningsCents = confirmProduct?.productType === "placement" && selectedPlacementTotalCents !== null && confirmProduct
    ? (() => {
        try {
          return calculateAverageCycleReturnCents({
            cycleTotalCents: selectedPlacementTotalCents,
            cycleDays: confirmProduct.cycleDays,
          });
        } catch {
          return null;
        }
      })()
    : productIsRange
    ? rangeValid && amountCents !== null && dailyRateHundredths !== null
      ? safeDailyEarningsCents(amountCents, dailyRateHundredths)
      : null
    : confirmProduct
      ? (safeUsdtCents(Number(confirmProduct.dailyEarnings)) ?? 0) * selectedQuantity
      : null;
  const selectedTotalReturnCents = confirmProduct?.productType === "placement"
    ? selectedPlacementTotalCents
    : productIsRange && selectedDailyEarningsCents !== null && confirmProduct
    ? selectedDailyEarningsCents * confirmProduct.cycleDays
    : confirmProduct
      ? (safeUsdtCents(Number(confirmProduct.totalReturn)) ?? 0) * selectedQuantity
      : null;
  const selectedDailyReturnAmount = confirmProduct?.productType === "placement" && selectedTotalReturnCents !== null && confirmProduct
    ? selectedTotalReturnCents / 100 / Math.max(1, confirmProduct.cycleDays)
    : selectedDailyEarningsCents === null
      ? null
      : selectedDailyEarningsCents / 100;
  const allocation = selectedUnitCents !== null ? calculatePurchaseDebitAllocation({
    unitPriceCents: selectedUnitCents,
    quantity: selectedQuantity,
    depositBalanceCents,
    earningsBalanceCents,
  }) : null;
  const configuredLimit = Math.max(0, Number(confirmProduct?.maxOwned) || 0);
  const ownedCount = Math.max(0, Number(confirmProduct?.ownedCount) || 0);
  const remainingLimit = configuredLimit > 0 ? Math.max(0, configuredLimit - ownedCount) : null;
  const maxSelectableQuantity = fixedUnitPriceCents !== null ? getMaxAffordableProductQuantity({
    unitPriceCents: fixedUnitPriceCents,
    availableBalanceCents,
    remainingProductLimit: remainingLimit,
  }) : 0;
  const productLimitReached = remainingLimit === 0;
  const validation = rangeAttempted && productIsRange
    ? amountCents === null
      ? local.invalidAmount
      : !rangeValid
        ? local.outOfRange.replace("{min}", formatMoney((rangeMinCents ?? 0) / 100)).replace("{max}", formatMoney((rangeMaxCents ?? 0) / 100))
        : ""
    : "";

  function closePurchase() {
    setConfirmProduct(null);
    setPurchaseQuantity(1);
    setRangeAmount("");
    setRangeAttempted(false);
  }
  function openPurchase(product: ProductWithOwnership) {
    setPurchaseQuantity(1);
    setRangeAmount("");
    setRangeAttempted(false);
    setConfirmProduct(product);
  }
  function submitPurchase() {
    if (!confirmProduct) return;
    if (productIsRange && !rangeValid) {
      setRangeAttempted(true);
      return;
    }
    if (selectedUnitCents === null || !allocation || allocation.shortfallCents > 0 ||
      (productIsRange ? productLimitReached : !maxSelectableQuantity || purchaseQuantity > maxSelectableQuantity || productLimitReached)) return;
    purchaseMutation.mutate({
      productId: confirmProduct.id,
      quantity: selectedQuantity,
      expectedUnitPriceCents: selectedUnitCents,
    });
  }

  const displayName = (product: Product) => rebrandText(product.name);
  const placementPayoutCopy = PLACEMENT_PAYOUT_COPY[lang];
  const depositDebit = allocation?.depositDebitCents ?? 0;
  const earningsDebit = allocation?.earningsDebitCents ?? 0;
  const shortfall = allocation?.shortfallCents ?? 0;
  const isRtl = lang === "ar";

  return (
    <main className="ielp-home-page diamant-invest-page bc-catalog-page" lang={lang} dir={isRtl ? "rtl" : "ltr"}>
      <div className="ielp-home-shell diamant-invest-shell bc-catalog-shell">
        <header className="ielp-home-header diamant-invest-header bc-catalog-header">
          <Link className="diamant-invest-brand" href="/" aria-label="BIT CAPITAL">
            <img src={bitCapitalIcon} alt="BIT CAPITAL" />
          </Link>
          <div className="bc-member-note"><span>{lang === "fr" ? "Espace membre sécurisé" : lang === "ar" ? "منطقة أعضاء آمنة" : lang === "zh" ? "安全会员专区" : lang === "es" ? "Área segura para miembros" : lang === "pt" ? "Área segura para membros" : lang === "de" ? "Sicherer Mitgliederbereich" : lang === "sw" ? "Eneo salama la wanachama" : "Secure member area"}</span></div>
          <div className="ielp-home-header__actions"><LanguagePicker variant="home" /></div>
        </header>

        <div className="bc-catalog-content">
          <section className="bc-catalog-intro" aria-labelledby="product-catalog-title">
            <h1 id="product-catalog-title">
              {catalogSection === "placement" ? PLACEMENT_CATALOG_TITLE[lang] : t.products}
            </h1>
          </section>
          <section className="bc-catalog-grid" aria-labelledby="product-catalog-title">
            {productsQuery.isLoading ? (
              <div className="bc-catalog-loading" aria-label={copy.loading} aria-busy="true">
                {[0, 1, 2, 3, 4, 5].map((item) => <div className="bc-catalog-skeleton" key={item}><i /><span /><span /><b /></div>)}
              </div>
            ) : productsQuery.isError ? (
              <div className="diamant-invest-state bc-catalog-state">
                <CircleHelp size={29} aria-hidden="true" /><p>{t.errorOccurred}</p>
                <button type="button" onClick={() => void productsQuery.refetch()}><RefreshCw size={15} aria-hidden="true" />{copy.retry}</button>
              </div>
            ) : products.length === 0 ? (
              <div className="diamant-invest-state bc-catalog-state"><CircleHelp size={29} aria-hidden="true" /><p>{t.noProducts}</p></div>
            ) : products.filter((product) => !product.isFree).map((product, index) => {
              const stock = Math.min(100, Math.max(0, Number(product.stockPercentage) || 0));
              const blocked = !product.isActive || stock >= 100 || !!product.isUnavailable;
              const status = !product.isActive
                ? copy.unavailable
                : product.isUnavailable
                  ? copy.unavailable
                  : stock >= 100
                    ? copy.soldOut
                    : undefined;
              const name = displayName(product) || `${copy.genericProduct} ${index + 1}`;
              return <ProductCatalogCard
                key={product.id}
                product={product}
                lang={lang}
                displayName={name}
                labels={PRODUCT_CARD_COPY[lang]}
                actionLabel={VIP_BUY_COPY[lang]}
                actionStatusLabel={status}
                actionAriaLabel={`${status ?? VIP_BUY_COPY[lang]}: ${name}`}
                onAction={() => openPurchase(product)}
                onCardClick={!blocked && !purchaseMutation.isPending ? () => openPurchase(product) : undefined}
                disabled={blocked || purchaseMutation.isPending}
                blocked={blocked}
                pending={purchaseMutation.isPending && purchaseMutation.variables?.productId === product.id}
                rootTestId={`product-card-${product.id}`}
                actionTestId={`button-purchase-${product.id}`}
              />;
            })}
          </section>
          {children}
        </div>
        <FloatingSupport placement="home" />

        <Dialog open={!!confirmProduct} onOpenChange={(open) => { if (!open) closePurchase(); }}>
          {confirmProduct && (
            <DialogContent className="diamant-purchase-dialog bc-purchase-dialog">
              <DialogTitle className="sr-only">{t.investConfirmDesc} — {displayName(confirmProduct)}</DialogTitle>
              <div className="diamant-purchase-dialog__visual">
                {getProductImageUrl(confirmProduct.imageUrl)
                  ? <img src={getProductImageUrl(confirmProduct.imageUrl)!} alt={displayName(confirmProduct)} />
                  : <div className="bc-product-image-empty"><ImageIcon size={40} aria-hidden="true" /></div>}
              </div>
              <div className="diamant-purchase-dialog__body">
                <div className="diamant-purchase-dialog__heading">
                  <div><span>BIT CAPITAL / {copy.totalAmount}</span><h2>{displayName(confirmProduct)}</h2></div>
                  <strong data-testid="purchase-total">{formatMoney((allocation?.totalPriceCents ?? 0) / 100)}<small> USDT</small></strong>
                </div>
                <p className="diamant-purchase-dialog__hint">{copy.purchaseHint}</p>
                {productIsRange ? (
                  <div className="bc-range-entry">
                    <label htmlFor="product-range-amount">{local.amount}</label>
                    <div className="bc-range-input-wrap">
                      <input
                        id="product-range-amount"
                        type="text"
                        inputMode="decimal"
                        autoComplete="off"
                        value={rangeAmount}
                        onChange={(event) => { setRangeAmount(event.target.value); setRangeAttempted(false); }}
                        onBlur={() => { if (rangeAmount) setRangeAttempted(true); }}
                        aria-invalid={!!validation}
                        aria-describedby={validation ? "range-amount-error" : "range-amount-help"}
                        placeholder={`${formatMoney((rangeMinCents ?? 0) / 100)} – ${formatMoney((rangeMaxCents ?? 0) / 100)}`}
                        data-testid="input-product-range-amount"
                      />
                      <span>USDT</span>
                    </div>
                    <p id={validation ? "range-amount-error" : "range-amount-help"} className={validation ? "bc-range-error" : "bc-range-help"} role={validation ? "alert" : undefined}>
                      {validation || local.amountHelp}
                    </p>
                    <div className="bc-range-bounds"><span>{local.range}</span><strong>{formatMoney((rangeMinCents ?? 0) / 100)} – {formatMoney((rangeMaxCents ?? 0) / 100)} USDT</strong></div>
                  </div>
                ) : (
                  <>
                    <p className="diamant-purchase-dialog__hint diamant-purchase-dialog__hint--subtle">
                      {copy.unitPrice.replace("{0}", formatMoney(Number(confirmProduct.price))).replace("{1}", "USDT")}
                    </p>
                    <p className="diamant-purchase-dialog__hint diamant-purchase-dialog__hint--subtle">{copy.multipleHint}</p>
                    <p className="diamant-purchase-dialog__hint diamant-purchase-dialog__hint--subtle" data-testid="purchase-limit">
                      {copy.purchaseLimit.replace("{0}", configuredLimit > 0 ? String(configuredLimit) : copy.unlimitedPurchases)}
                    </p>
                    {maxSelectableQuantity > 0 && (
                      <div className="diamant-purchase-quantity" data-testid="purchase-quantity-control">
                        <div className="diamant-purchase-quantity__heading"><span>{copy.quantity}</span><small>{copy.maxQuantity.replace("{0}", String(maxSelectableQuantity))}</small></div>
                        <div className="diamant-purchase-quantity__controls">
                          <button type="button" aria-label={copy.decreaseQuantity} onClick={() => setPurchaseQuantity((quantity) => Math.max(1, quantity - 1))} disabled={purchaseMutation.isPending || purchaseQuantity <= 1}><Minus size={16} aria-hidden="true" /></button>
                          <output aria-live="polite" data-testid="purchase-quantity-value">{purchaseQuantity}</output>
                          <button type="button" aria-label={copy.increaseQuantity} onClick={() => setPurchaseQuantity((quantity) => Math.min(maxSelectableQuantity, quantity + 1))} disabled={purchaseMutation.isPending || purchaseQuantity >= maxSelectableQuantity}><Plus size={16} aria-hidden="true" /></button>
                        </div>
                      </div>
                    )}
                    {productLimitReached && <div className="diamant-purchase-alert" role="alert"><AlertTriangle size={17} aria-hidden="true" /><p>{copy.purchaseLimitReached}</p></div>}
                  </>
                )}
                {shortfall > 0 && <div className="diamant-purchase-alert" role="alert"><AlertTriangle size={17} aria-hidden="true" /><p>{t.investInsufficient.replace("{0}", `${formatMoney(shortfall / 100)} USDT`)}</p></div>}
                <div className="diamant-payment-breakdown">
                  <p>{copy.paymentBreakdown}</p>
                  <div><span>{copy.depositBalance}</span><strong>−{formatMoney(depositDebit / 100)} USDT</strong></div>
                  {earningsDebit > 0 && <div><span>{copy.earningsBalance}</span><strong>−{formatMoney(earningsDebit / 100)} USDT</strong></div>}
                </div>
                <div className="diamant-purchase-stats">
                  {[
                    { value: `${Number(confirmProduct.cycleDays)} ${t.ordersDaysLbl}`, label: t.duration },
                    ...(confirmProduct.productType === "placement"
                      ? [{ value: placementPayoutCopy.timingValue, label: placementPayoutCopy.timingLabel }]
                      : [{ value: `${formatAverageMoney(selectedDailyReturnAmount ?? 0)} USDT`, label: t.dailyRevenue }]),
                    {
                      value: `${formatMoney((selectedTotalReturnCents ?? 0) / 100)} USDT`,
                      label: confirmProduct.productType === "placement" ? placementPayoutCopy.totalLabel : t.totalRevenue,
                    },
                  ].map((stat) => <div key={stat.label}><strong>{stat.value}</strong><span>{stat.label}</span></div>)}
                </div>
                {confirmProduct.productType === "placement" && (
                  <p className="mt-3 rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-xs leading-relaxed text-white/75" data-testid="placement-payout-notice">
                    {placementPayoutCopy.notice}
                  </p>
                )}
              </div>
              <div className="diamant-purchase-actions">
                <button type="button" onClick={closePurchase} data-testid="button-cancel-purchase">{local.cancel}</button>
                <button
                  type="button"
                  onClick={submitPurchase}
                  disabled={purchaseMutation.isPending || selectedUnitCents === null || !allocation || shortfall > 0 ||
                    (productIsRange ? !rangeValid || productLimitReached : !maxSelectableQuantity || purchaseQuantity > maxSelectableQuantity || productLimitReached)}
                  data-testid="button-confirm-purchase"
                >
                  {purchaseMutation.isPending && <Loader2 size={17} className="animate-spin" aria-hidden="true" />}
                  {productIsRange ? local.confirmPurchase : t.confirm}
                </button>
              </div>
            </DialogContent>
          )}
        </Dialog>
      </div>
    </main>
  );
}
