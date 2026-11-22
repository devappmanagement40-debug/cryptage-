import { useState, useEffect, useMemo, useRef } from "react";
import { useAuth } from "@/lib/auth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Check, ChevronLeft, ChevronRight, Clock3, Eye, EyeOff, Loader2, Megaphone, WalletCards } from "lucide-react";
import { formatSettingPlaceholders, getContent } from "@/lib/content";
import { useLocation } from "wouter";
import { localeForLang, useI18n, type Lang } from "@/lib/i18n";
import {
  calculateUsdtWithdrawalPayoutAmounts,
  DEFAULT_WITHDRAWAL_FEE_PERCENT,
  parseUsdtWithdrawalAmount,
} from "@shared/withdrawal-fees";
import { DEFAULT_MIN_WITHDRAWAL_USDT } from "@shared/financial-settings";
import { getSafeWithdrawalErrorMessage } from "@/lib/withdrawal-errors";
import axiomGroupLogo from "@assets/generated_images/axiom-group-logo-transparent.png";
import bep20WithdrawalIcon from "@/assets/usdt-bep20-withdrawal-card.svg";
import "./withdrawal.css";

const WITHDRAWAL_COPY: Record<Lang, {
  accountTitle: string;
  methodTitle: string;
  amountTitle: string;
  amountPlaceholder: string;
  minMax: (min: string, max: string) => string;
  received: string;
  fee: string;
  rulesTitle: string;
  schedule: string;
  loadingWallets: string;
  selectAddress: string;
  addAddress: string;
  pinShow: string;
  pinHide: string;
  minimumRule: (min: string, currency: string) => string;
  dailyRule: string;
  feeRule: (fee: string) => string;
  scheduleRule: (days: string, hours: string) => string;
  addressRule: string;
  securityRule: string;
  weekdays: string;
  dayNames: string[];
}> = {
  fr: {
    accountTitle: "Compte de retrait",
    methodTitle: "Mode de retrait",
    amountTitle: "Montant du retrait",
    amountPlaceholder: "Quota",
    minMax: (min, max) => `Minimum ${min} USDT · Maximum ${max} USDT`,
    received: "Effectivement reçu",
    fee: "Frais estimés",
    rulesTitle: "Dernières règles de retrait",
    schedule: "Disponibilité",
    loadingWallets: "Chargement de vos adresses…",
    selectAddress: "Choisir une adresse USDT BEP20",
    addAddress: "Ajouter une adresse USDT BEP20",
    pinShow: "Afficher le code PIN",
    pinHide: "Masquer le code PIN",
    minimumRule: (min, currency) => `Montant minimum de retrait : ${min} ${currency}.`,
    dailyRule: "La fréquence des retraits suit les limites configurées sur votre compte.",
    feeRule: (fee) => `Frais de retrait configurés : ${fee} %. Le montant net est indiqué avant confirmation.`,
    scheduleRule: (days, hours) => `Les retraits sont disponibles ${days}, de ${hours}, selon les paramètres actuels.`,
    addressRule: "Vérifiez soigneusement votre adresse USDT BEP20 avant de confirmer.",
    securityRule: "Votre code PIN de retrait est requis pour autoriser la demande.",
    weekdays: "du lundi au vendredi",
    dayNames: ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"],
  },
  en: {
    accountTitle: "Withdrawal account",
    methodTitle: "Withdrawal method",
    amountTitle: "Withdrawal amount",
    amountPlaceholder: "Amount",
    minMax: (min, max) => `Minimum ${min} USDT · Maximum ${max} USDT`,
    received: "You will receive",
    fee: "Estimated fee",
    rulesTitle: "Latest withdrawal rules",
    schedule: "Availability",
    loadingWallets: "Loading your addresses…",
    selectAddress: "Select a USDT BEP20 address",
    addAddress: "Add a USDT BEP20 address",
    pinShow: "Show withdrawal PIN",
    pinHide: "Hide withdrawal PIN",
    minimumRule: (min, currency) => `Minimum withdrawal amount: ${min} ${currency}.`,
    dailyRule: "Withdrawal frequency follows the limits configured for your account.",
    feeRule: (fee) => `Configured withdrawal fee: ${fee}%. Your net amount is shown before confirmation.`,
    scheduleRule: (days, hours) => `Withdrawals are available ${days}, from ${hours}, under the current settings.`,
    addressRule: "Carefully check your USDT BEP20 address before confirming.",
    securityRule: "Your withdrawal PIN is required to authorize the request.",
    weekdays: "Monday to Friday",
    dayNames: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  },
  ar: {
    accountTitle: "حساب السحب",
    methodTitle: "طريقة السحب",
    amountTitle: "مبلغ السحب",
    amountPlaceholder: "المبلغ",
    minMax: (min, max) => `الحد الأدنى ${min} USDT · الحد الأقصى ${max} USDT`,
    received: "المبلغ الذي ستستلمه",
    fee: "الرسوم المقدرة",
    rulesTitle: "أحدث قواعد السحب",
    schedule: "أوقات الإتاحة",
    loadingWallets: "جارٍ تحميل عناوينك…",
    selectAddress: "اختر عنوان USDT BEP20",
    addAddress: "أضف عنوان USDT BEP20",
    pinShow: "إظهار رمز PIN",
    pinHide: "إخفاء رمز PIN",
    minimumRule: (min, currency) => `الحد الأدنى للسحب: ${min} ${currency}.`,
    dailyRule: "يتبع تكرار السحب الحدود المحددة لحسابك.",
    feeRule: (fee) => `رسوم السحب المحددة: ${fee}%. يظهر صافي المبلغ قبل التأكيد.`,
    scheduleRule: (days, hours) => `السحب متاح ${days} من ${hours} وفق الإعدادات الحالية.`,
    addressRule: "تحقق جيدًا من عنوان USDT BEP20 قبل التأكيد.",
    securityRule: "يلزم رمز PIN للسحب لتأكيد الطلب.",
    weekdays: "من الاثنين إلى الجمعة",
    dayNames: ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"],
  },
  zh: {
    accountTitle: "提现账户",
    methodTitle: "提现方式",
    amountTitle: "提现金额",
    amountPlaceholder: "金额",
    minMax: (min, max) => `最低 ${min} USDT · 最高 ${max} USDT`,
    received: "实际到账",
    fee: "预计手续费",
    rulesTitle: "最新提现规则",
    schedule: "可用时间",
    loadingWallets: "正在加载您的地址…",
    selectAddress: "选择 USDT BEP20 地址",
    addAddress: "添加 USDT BEP20 地址",
    pinShow: "显示提现 PIN",
    pinHide: "隐藏提现 PIN",
    minimumRule: (min, currency) => `最低提现金额：${min} ${currency}。`,
    dailyRule: "提现频率遵循您账户的当前设置。",
    feeRule: (fee) => `当前提现手续费：${fee}%。确认前会显示到账金额。`,
    scheduleRule: (days, hours) => `当前设置下，提现时间为${days}，${hours}。`,
    addressRule: "确认前请仔细核对您的 USDT BEP20 地址。",
    securityRule: "提交提现申请需要输入提现 PIN。",
    weekdays: "周一至周五",
    dayNames: ["周日", "周一", "周二", "周三", "周四", "周五", "周六"],
  },
};

interface WalletData {
  id: number;
  userId: number;
  accountName: string;
  accountNumber: string;
  paymentMethod: string;
  country: string;
  isDefault: boolean;
}

interface UserProduct {
  id: number;
  status: string;
}

export default function WithdrawalPage() {
  const { user, refreshUser } = useAuth();
  const { t, lang } = useI18n();
  const copy = WITHDRAWAL_COPY[lang];
  const locale = localeForLang(lang);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [amount, setAmount] = useState("");
  const [transactionPin, setTransactionPin] = useState("");
  const [showTransactionPin, setShowTransactionPin] = useState(false);
  const [resetAccountPassword, setResetAccountPassword] = useState("");
  const [newTransactionPin, setNewTransactionPin] = useState("");
  const [confirmTransactionPin, setConfirmTransactionPin] = useState("");
  const [forceTransactionPinReset, setForceTransactionPinReset] = useState(false);
  const [selectedWallet, setSelectedWallet] = useState<WalletData | null>(null);
  const withdrawalSubmissionLock = useRef(false);
  const [, navigate] = useLocation();

  const currency = "USDT";

  const {
    data: transactionPinStatus,
    isLoading: transactionPinStatusLoading,
    refetch: refetchTransactionPinStatus,
  } = useQuery<{ hasPin: boolean; resetRequired: boolean }>({
    queryKey: ["/api/auth/transaction-pin-status", user?.id],
    queryFn: async () => {
      const response = await fetch("/api/auth/transaction-pin-status", {
        credentials: "include",
        cache: "no-store",
      });
      if (!response.ok) throw new Error("Impossible de vérifier le PIN de retrait");
      return response.json();
    },
    enabled: Boolean(user?.id),
    staleTime: 0,
    refetchOnWindowFocus: true,
  });
  const needsTransactionPinReset = forceTransactionPinReset || Boolean(
    transactionPinStatus && (!transactionPinStatus.hasPin || transactionPinStatus.resetRequired),
  );

  const {
    data: withdrawalSettings,
    isLoading: withdrawalSettingsLoading,
    isError: withdrawalSettingsError,
  } = useQuery<{
    withdrawalEnabled: boolean;
    currency: "USDT";
    payoutConfigured: boolean;
    withdrawalStartHour: number;
    withdrawalEndHour: number;
    withdrawalDays: string;
    maxWithdrawalsPerDay: number;
    minWithdrawal: number;
    maxWithdrawal: number;
    withdrawalFees: number;
  }>({
    queryKey: ["/api/settings/withdrawal"],
    enabled: Boolean(user?.id),
    staleTime: 0,
    refetchOnMount: true,
  });

  const { data: allSettings } = useQuery<Record<string, string>>({
    queryKey: ["/api/settings"],
  });

  const minWithdrawal = withdrawalSettings?.minWithdrawal ?? Number(DEFAULT_MIN_WITHDRAWAL_USDT);
  const maxWithdrawal = withdrawalSettings?.maxWithdrawal ?? 1_000_000;
  const withdrawalFeePercent = withdrawalSettings?.withdrawalFees ?? DEFAULT_WITHDRAWAL_FEE_PERCENT;
  const withdrawalEnabled = withdrawalSettings?.withdrawalEnabled === true;
  const amountValue = amount.trim() ? Number(amount) : Number.NaN;
  const amountUsdtMicros = parseUsdtWithdrawalAmount(amount);
  const grossWithdrawalAmount = Number.isFinite(amountValue)
    && amountValue >= minWithdrawal
    && amountValue <= maxWithdrawal
    && amountUsdtMicros !== null
    ? amountValue
    : 0;
  let payoutEstimateUsdt: { fees: string; netAmount: string } | null = null;
  if (grossWithdrawalAmount > 0) {
    try {
      payoutEstimateUsdt = calculateUsdtWithdrawalPayoutAmounts(amount, withdrawalFeePercent);
    } catch {
      payoutEstimateUsdt = null;
    }
  }
  const payoutFee = Number(payoutEstimateUsdt?.fees || "0");
  const payoutNet = Number(payoutEstimateUsdt?.netAmount || "0");
  const rawEarningsBalance = Number(user?.totalEarningsUsdt ?? 0);
  const earningsBalance = Number.isFinite(rawEarningsBalance) ? Math.max(0, rawEarningsBalance) : 0;
  const withdrawalStartHour = withdrawalSettings?.withdrawalStartHour ?? 9;
  const withdrawalEndHour = withdrawalSettings?.withdrawalEndHour ?? 17;
  const withdrawalDaysRaw = withdrawalSettings?.withdrawalDays ?? "1,2,3,4,5";

  const allowedDayNums = withdrawalDaysRaw.split(",").map(d => parseInt(d.trim())).filter(n => !isNaN(n));
  const sortedAllowedDayNums = [...allowedDayNums].sort((a, b) => a - b);
  const isConsecutiveWeekdays = JSON.stringify(sortedAllowedDayNums) === JSON.stringify([1, 2, 3, 4, 5]);
  const daysLabel = isConsecutiveWeekdays
    ? copy.weekdays
    : sortedAllowedDayNums.map(day => copy.dayNames[day] ?? String(day)).join(", ");
  const formatHour = (hour: number) => `${String(Math.max(0, Math.min(23, Math.floor(hour)))).padStart(2, "0")}:00`;
  const scheduleHours = `${formatHour(withdrawalStartHour)}–${formatHour(withdrawalEndHour)}`;
  const formatUsdt = (value: number) => value.toLocaleString(locale, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 6,
  });

  const withdrawalWarningNoProduct = getContent(allSettings, "content_withdrawal_warningNoProduct", "You must have an active product to make a withdrawal.");

  const { data: wallets = [], isLoading: walletsLoading } = useQuery<WalletData[]>({
    queryKey: ["/api/wallets"],
    enabled: Boolean(user?.id),
    refetchOnWindowFocus: true,
  });
  const withdrawalWallets = useMemo(
    () => wallets.filter((wallet) =>
      wallet.paymentMethod === "USDT BEP20"
      && wallet.country.trim().toUpperCase() === user?.country?.trim().toUpperCase(),
    ),
    [wallets, user?.country],
  );

  const { data: userProducts = [] } = useQuery<UserProduct[]>({
    queryKey: ["/api/user/products"],
    enabled: Boolean(user?.id),
  });

  const hasActiveProduct = userProducts.some((p) => p.status === "active");

  const transactionPinResetMutation = useMutation({
    mutationFn: async (data: { accountPassword: string; newPin: string }) => {
      const response = await apiRequest("POST", "/api/auth/transaction-pin/reset", data);
      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        throw new Error(typeof result.message === "string" ? result.message : "");
      }
      return response.json();
    },
    onSuccess: async () => {
      setResetAccountPassword("");
      setNewTransactionPin("");
      setConfirmTransactionPin("");
      setForceTransactionPinReset(false);
      toast({ title: t.withdrawalPinResetSuccess });
      await Promise.all([refetchTransactionPinStatus(), refreshUser()]);
    },
    onError: (error: Error) => {
      toast({
        title: getSafeWithdrawalErrorMessage(error, "pin-reset", t.withdrawalPinIncorrect),
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    const savedWalletId = localStorage.getItem("selectedWalletId");
    if (savedWalletId && withdrawalWallets.length > 0) {
      const wallet = withdrawalWallets.find(w => w.id === parseInt(savedWalletId, 10));
      if (wallet) setSelectedWallet(wallet);
      localStorage.removeItem("selectedWalletId");
    }
  }, [withdrawalWallets]);

  useEffect(() => {
    if (selectedWallet && !withdrawalWallets.some((wallet) => wallet.id === selectedWallet.id)) {
      setSelectedWallet(null);
      return;
    }
    if (!selectedWallet && withdrawalWallets.length > 0) {
      const defaultWallet = withdrawalWallets.find(w => w.isDefault) || withdrawalWallets[0];
      setSelectedWallet(defaultWallet);
    }
  }, [withdrawalWallets, selectedWallet]);

  const withdrawMutation = useMutation({
    mutationFn: async (data: { amount: string; walletId: number; transactionPassword: string }) => {
      const response = await fetch("/api/withdrawals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      const responseBody: unknown = await response.json().catch(() => null);
      const result = responseBody && typeof responseBody === "object" && !Array.isArray(responseBody)
        ? responseBody as Record<string, unknown>
        : {};
      if (!response.ok) {
        const error = new Error(typeof result.message === "string" ? result.message : "") as Error & { code?: string };
        if (typeof result.code === "string") error.code = result.code;
        throw error;
      }
      return result;
    },
    onSuccess: async (data) => {
      toast({
        title: data?.payoutRequiresVerification ? t.withdrawalCreated : t.withdrawalSubmitted,
        description: data?.payoutRequiresVerification
          ? t.withdrawalCreatedDesc
          : t.withdrawalSubmittedDesc,
      });
      setAmount("");
      setTransactionPin("");
      setShowTransactionPin(false);
      await Promise.allSettled([
        refreshUser(),
        queryClient.invalidateQueries({ queryKey: ["/api/withdrawals/history"] }),
        queryClient.invalidateQueries({ queryKey: ["/api/history/all"] }),
      ]);
    },
    onError: (error: Error) => {
      const code = (error as Error & { code?: string }).code;
      if (code === "TRANSACTION_PIN_RESET_REQUIRED") {
        setTransactionPin("");
        setForceTransactionPinReset(true);
        void refetchTransactionPinStatus();
        return;
      }
      toast({
        title: getSafeWithdrawalErrorMessage(error, "request", t.withdrawalPinIncorrect),
        variant: "destructive",
      });
    },
  });

  const handleSubmit = () => {
    if (withdrawalSubmissionLock.current || withdrawMutation.isPending) return;
    if (!withdrawalSettings) {
      toast({
        title: "Impossible de vérifier les paramètres de retrait",
        description: "Réessayez lorsque les paramètres seront disponibles.",
        variant: "destructive",
      });
      return;
    }
    if (!withdrawalEnabled) {
      toast({ title: "Les retraits sont désactivés pour le moment.", variant: "destructive" });
      return;
    }
    if (!hasActiveProduct) {
      toast({ title: "Un produit actif est requis pour effectuer un retrait.", variant: "destructive" });
      return;
    }
    if (!amount.trim() || !Number.isFinite(amountValue) || amountValue <= 0) {
      toast({ title: t.invalidAmount, variant: "destructive" });
      return;
    }
    if (amountUsdtMicros === null) {
      toast({ title: "Montant de retrait invalide", description: "Utilisez au maximum 6 décimales pour le montant USDT.", variant: "destructive" });
      return;
    }
    if (amountValue < minWithdrawal) {
      toast({ title: "Montant inférieur au minimum autorisé", description: `${t.minAmountPrefix} ${minWithdrawal.toLocaleString("fr-FR", { maximumFractionDigits: 6 })} ${currency}`, variant: "destructive" });
      return;
    }
    if (amountValue > maxWithdrawal) {
      toast({ title: "Montant supérieur au maximum autorisé", description: `Maximum : ${maxWithdrawal.toLocaleString()} ${currency}`, variant: "destructive" });
      return;
    }
    if (amountValue > earningsBalance) {
      toast({ title: "Solde de gains insuffisant.", variant: "destructive" });
      return;
    }
    if (!selectedWallet) {
      toast({ title: "Aucun moyen de retrait sélectionné", description: "Ajoutez ou sélectionnez un compte de retrait.", variant: "destructive" });
      return;
    }
    if (withdrawalSettings?.payoutConfigured !== true) {
      toast({
        title: "Retraits USDT indisponibles",
        description: "Le traitement BEP20 n'est pas encore configuré.",
        variant: "destructive",
      });
      return;
    }
    if (!transactionPin) {
      toast({ title: "Saisissez votre code PIN de retrait.", variant: "destructive" });
      return;
    }
    withdrawalSubmissionLock.current = true;
    withdrawMutation.mutate({
      amount,
      walletId: selectedWallet.id,
      transactionPassword: transactionPin,
    }, {
      onSettled: () => {
        withdrawalSubmissionLock.current = false;
      },
    });
  };

  if (!user) return null;

  // Use admin instructions when configured, otherwise generate the defaults.
  const instructions = [
    getContent(allSettings, "content_withdrawal_instruction1", copy.minimumRule(formatUsdt(minWithdrawal), currency)),
    getContent(allSettings, "content_withdrawal_instruction2", copy.dailyRule),
    formatSettingPlaceholders(
      getContent(allSettings, "content_withdrawal_instruction3", copy.feeRule(formatUsdt(withdrawalFeePercent))),
      allSettings,
    ),
    getContent(allSettings, "content_withdrawal_instruction4", copy.scheduleRule(daysLabel, scheduleHours)),
    getContent(allSettings, "content_withdrawal_instruction5", copy.addressRule),
    getContent(allSettings, "content_withdrawal_instruction6", copy.securityRule),
  ];

  return (
    <main className="ielp-withdrawal-page axiom-withdrawal-page" dir={lang === "ar" ? "rtl" : "ltr"}>
      <header className="ielp-withdrawal-header axiom-withdrawal-header">
        <button
          type="button"
          onClick={() => navigate("/")}
          className="axiom-withdrawal-header__action"
          aria-label={t.back}
          data-testid="button-withdrawal-back"
        >
          <ChevronLeft size={25} strokeWidth={2.2} aria-hidden="true" />
        </button>
        <h1 className="axiom-withdrawal-header__title">{t.withdrawTitle}</h1>
        <button
          type="button"
          onClick={() => navigate("/withdrawal-history")}
          className="axiom-withdrawal-header__action"
          aria-label={t.withdrawalHistory}
          data-testid="button-withdrawal-history"
        >
          <Clock3 size={21} strokeWidth={2} aria-hidden="true" />
        </button>
      </header>

      <section className="ielp-withdrawal-content axiom-withdrawal-content">
        {walletsLoading && (
          <div className="axiom-withdrawal-loading" role="status">
            <Loader2 size={18} className="animate-spin" aria-hidden="true" />
            <span>{copy.loadingWallets}</span>
          </div>
        )}

        {transactionPinStatusLoading ? (
          <div className="axiom-withdrawal-card axiom-withdrawal-loading-card" role="status">
            <Loader2 size={22} className="animate-spin" aria-hidden="true" />
            <span>{t.loading}</span>
          </div>
        ) : needsTransactionPinReset ? (
          <form
            className="axiom-withdrawal-card axiom-withdrawal-pin-reset"
            onSubmit={(event) => {
              event.preventDefault();
              if (newTransactionPin !== confirmTransactionPin) {
                toast({ title: t.errPasswordMismatch, variant: "destructive" });
                return;
              }
              transactionPinResetMutation.mutate({
                accountPassword: resetAccountPassword,
                newPin: newTransactionPin,
              });
            }}
            data-testid="form-reset-withdrawal-pin"
          >
            <h2>{t.withdrawalPinResetTitle}</h2>
            <p className="axiom-withdrawal-muted">{t.withdrawalPinResetDescription}</p>

            <label htmlFor="pin-reset-account-password">{t.withdrawalPinResetAccountPassword}</label>
            <input
              id="pin-reset-account-password"
              type="password"
              autoComplete="current-password"
              value={resetAccountPassword}
              onChange={(event) => setResetAccountPassword(event.target.value)}
              placeholder={t.passwordPlaceholder}
              className="axiom-withdrawal-input"
              data-testid="input-pin-reset-account-password"
            />

            <label htmlFor="pin-reset-new">{t.withdrawalPinResetNew}</label>
            <input
              id="pin-reset-new"
              type="password"
              autoComplete="new-password"
              value={newTransactionPin}
              onChange={(event) => setNewTransactionPin(event.target.value)}
              placeholder={t.authPinLabel}
              maxLength={72}
              className="axiom-withdrawal-input"
              data-testid="input-pin-reset-new"
            />

            <label htmlFor="pin-reset-confirm">{t.withdrawalPinResetConfirm}</label>
            <input
              id="pin-reset-confirm"
              type="password"
              autoComplete="new-password"
              value={confirmTransactionPin}
              onChange={(event) => setConfirmTransactionPin(event.target.value)}
              placeholder={t.withdrawalPinResetConfirm}
              maxLength={72}
              className="axiom-withdrawal-input"
              data-testid="input-pin-reset-confirm"
            />

            <button
              type="submit"
              disabled={
                transactionPinResetMutation.isPending
                || !resetAccountPassword
                || !newTransactionPin
                || !confirmTransactionPin
              }
              className="axiom-withdrawal-submit"
              data-testid="button-save-withdrawal-pin"
            >
              {transactionPinResetMutation.isPending ? t.saving : t.withdrawalPinResetButton}
            </button>
          </form>
        ) : (
          <>
            <section className="axiom-withdrawal-card axiom-withdrawal-form" aria-labelledby="withdrawal-account-title">
              <div className="axiom-withdrawal-form__heading">
                <div>
                  <h2 id="withdrawal-account-title">{copy.accountTitle}</h2>
                  <p>{copy.schedule} · {daysLabel} · {scheduleHours}</p>
                </div>
                <img src={axiomGroupLogo} alt="" className="axiom-withdrawal-form__logo" />
              </div>

              <div className="axiom-withdrawal-balance">
                <span>{t.withdrawalEarningsBalance}</span>
                <strong data-testid="text-balance">{currency} {formatUsdt(earningsBalance)}</strong>
              </div>

              <div className="axiom-withdrawal-field">
                <span className="axiom-withdrawal-label">{copy.methodTitle}</span>
                <div className="axiom-withdrawal-method" aria-label="USDT BEP20">
                  <img src={bep20WithdrawalIcon} alt="" aria-hidden="true" />
                  <span>USDT BEP20</span>
                  <Check size={17} aria-hidden="true" />
                </div>
              </div>

              <div className="axiom-withdrawal-field">
                <label className="axiom-withdrawal-label" htmlFor="withdrawal-amount">{copy.amountTitle}</label>
                <div className="axiom-withdrawal-input-wrap">
                  <input
                    id="withdrawal-amount"
                    type="number"
                    min={minWithdrawal}
                    max={maxWithdrawal}
                    step="0.000001"
                    value={amount}
                    onChange={(event) => setAmount(event.target.value)}
                    placeholder={`${copy.amountPlaceholder} · ${formatUsdt(minWithdrawal)}–${formatUsdt(maxWithdrawal)}`}
                    className="axiom-withdrawal-input axiom-withdrawal-input--amount"
                    data-testid="input-withdrawal-amount"
                  />
                  <span className="axiom-withdrawal-input-wrap__suffix">{currency}</span>
                </div>
                <p className="axiom-withdrawal-hint">
                  {copy.minMax(formatUsdt(minWithdrawal), formatUsdt(maxWithdrawal))}
                </p>
              </div>

              <div className="axiom-withdrawal-field">
                <span className="axiom-withdrawal-label">{t.withdrawalAddressLabel}</span>
                {walletsLoading ? (
                  <div className="axiom-withdrawal-address axiom-withdrawal-address--loading" role="status">
                    <Loader2 size={18} className="animate-spin" aria-hidden="true" />
                    <span>{copy.loadingWallets}</span>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => navigate("/wallet?from=withdrawal")}
                    className="axiom-withdrawal-address"
                    aria-label={selectedWallet
                      ? `${t.withdrawalAddressLabel}: ${selectedWallet.accountNumber}`
                      : copy.addAddress}
                    data-testid="button-select-wallet"
                  >
                    <WalletCards size={20} aria-hidden="true" />
                    <span className={selectedWallet ? "axiom-withdrawal-address__value" : ""}>
                      {selectedWallet?.accountNumber || copy.addAddress}
                    </span>
                    <ChevronRight size={18} className="axiom-withdrawal-address__arrow" aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="axiom-withdrawal-field">
                <label className="axiom-withdrawal-label" htmlFor="withdrawal-transaction-pin">{t.authPinLabel}</label>
                <div className="axiom-withdrawal-input-wrap">
                  <input
                    id="withdrawal-transaction-pin"
                    type={showTransactionPin ? "text" : "password"}
                    autoComplete="off"
                    value={transactionPin}
                    onChange={(event) => setTransactionPin(event.target.value)}
                    placeholder={t.authPinLabel}
                    className="axiom-withdrawal-input axiom-withdrawal-input--pin"
                    data-testid="input-withdrawal-pin"
                  />
                  <button
                    type="button"
                    onClick={() => setShowTransactionPin((visible) => !visible)}
                    className="axiom-withdrawal-visibility"
                    aria-label={showTransactionPin ? copy.pinHide : copy.pinShow}
                    aria-pressed={showTransactionPin}
                  >
                    {showTransactionPin ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>
              </div>

              <div className="axiom-withdrawal-payout" data-testid="withdrawal-fee-estimate" aria-live="polite">
                <div>
                  <span>{copy.received}</span>
                  <strong>{currency} {formatUsdt(payoutNet)}</strong>
                </div>
                <p>
                  <span>{copy.fee} ({formatUsdt(withdrawalFeePercent)}%)</span>
                  <span>{currency} {formatUsdt(payoutFee)}</span>
                </p>
              </div>
            </section>

            {!withdrawalSettings && withdrawalSettingsLoading && (
              <div className="axiom-withdrawal-status" role="status">{t.loading}</div>
            )}
            {!withdrawalSettings && withdrawalSettingsError && (
              <div className="axiom-withdrawal-status axiom-withdrawal-status--error" role="alert">
                Impossible de charger les paramètres de retrait. Réessayez plus tard.
              </div>
            )}
            {withdrawalSettings && !withdrawalEnabled && (
              <div className="axiom-withdrawal-status axiom-withdrawal-status--error">
                Les retraits sont désactivés pour le moment.
              </div>
            )}
            {withdrawalSettings && withdrawalSettings.payoutConfigured !== true && (
              <div className="axiom-withdrawal-status axiom-withdrawal-status--error">
                Les retraits USDT BEP20 ne sont pas encore configurés.
              </div>
            )}

            <button
              onClick={handleSubmit}
              disabled={
                withdrawMutation.isPending
                || !withdrawalSettings
                || !withdrawalEnabled
                || withdrawalSettings.payoutConfigured !== true
              }
              aria-describedby={!hasActiveProduct ? "withdrawal-product-notice" : undefined}
              className="axiom-withdrawal-submit"
              data-testid="button-submit-withdrawal"
            >
              {withdrawMutation.isPending ? (
                <span className="axiom-withdrawal-submit__pending">
                  <Loader2 size={19} className="animate-spin" aria-hidden="true" />
                  {t.withdrawalSubmitting}
                </span>
              ) : t.confirm}
            </button>

            {!hasActiveProduct && (
              <p id="withdrawal-product-notice" className="sr-only">
                {withdrawalWarningNoProduct}
              </p>
            )}
          </>
        )}

        <section className="axiom-withdrawal-rules" aria-labelledby="withdrawal-rules-title">
          <h2 id="withdrawal-rules-title">
            <Megaphone size={20} aria-hidden="true" />
            {copy.rulesTitle}
          </h2>
          <div className="axiom-withdrawal-rules__list">
            {instructions.map((line, index) => (
              <p key={index}>
                <span aria-hidden="true">•</span>
                <span>{line}</span>
              </p>
            ))}
          </div>
        </section>
      </section>
    </main>
  );
}
