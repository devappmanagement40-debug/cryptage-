import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, Loader2, RefreshCw } from "lucide-react";
import { useLocation } from "wouter";
import { useI18n, type Lang } from "@/lib/i18n";
import { isUsdtRecord } from "@/lib/usdt-records";
import "./financial-history.css";

interface Withdrawal {
  id: number;
  amount: string;
  amountUsdt?: string | null;
  currency?: string | null;
  createdAt: string;
}

const COPY: Record<Lang, {
  back: string;
  empty: string;
  loadError: string;
  retry: string;
  withdrawal: string;
}> = {
  fr: {
    back: "Retour",
    empty: "Pas de données",
    loadError: "Impossible de charger l’historique des retraits.",
    retry: "Réessayer",
    withdrawal: "Retrait",
  },
  en: {
    back: "Back",
    empty: "No data",
    loadError: "Withdrawal history could not be loaded.",
    retry: "Retry",
    withdrawal: "Withdrawal",
  },
  ar: {
    back: "رجوع",
    empty: "لا توجد بيانات",
    loadError: "تعذر تحميل سجل السحوبات.",
    retry: "إعادة المحاولة",
    withdrawal: "سحب",
  },
  zh: {
    back: "返回",
    empty: "暂无数据",
    loadError: "无法加载提现记录。",
    retry: "重试",
    withdrawal: "提现",
  },
};

function formatRecordDate(value: string, lang: Lang) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  const locale = lang === "en" ? "en-US" : lang === "ar" ? "ar" : lang === "zh" ? "zh-CN" : "fr-FR";
  return new Intl.DateTimeFormat(locale, {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(date);
}

function formatRecordAmount(withdrawal: Withdrawal, lang: Lang) {
  const amount = Math.abs(Number(withdrawal.amountUsdt ?? withdrawal.amount));
  const locale = lang === "en" ? "en-US" : lang === "ar" ? "ar" : lang === "zh" ? "zh-CN" : "fr-FR";
  const formatted = (Number.isFinite(amount) ? amount : 0).toLocaleString(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 8,
  });
  return `-${formatted} USDT`;
}

export default function WithdrawalHistoryPage() {
  const { t, lang } = useI18n();
  const [, navigate] = useLocation();
  const copy = COPY[lang];
  const {
    data: withdrawals = [],
    isLoading,
    isError,
    refetch,
  } = useQuery<Withdrawal[]>({
    queryKey: ["/api/withdrawals/history"],
  });
  const visibleWithdrawals = withdrawals.filter(isUsdtRecord);

  return (
    <main className="financial-history-page" lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>
      <div className="financial-history-shell">
        <header className="financial-history-header">
          <button type="button" onClick={() => navigate("/withdrawal")} aria-label={copy.back} data-testid="button-back">
            <ChevronLeft size={25} strokeWidth={2} aria-hidden="true" />
          </button>
          <h1>{t.withdrawalHistory}</h1>
          <span aria-hidden="true" />
        </header>

        <section className="financial-history-panel" aria-label={t.withdrawalHistory}>
          <div className="financial-history-content" role="tabpanel" aria-live="polite">
            {isLoading ? (
              <div className="financial-history-loading" role="status">
                <Loader2 size={30} className="animate-spin" aria-hidden="true" />
              </div>
            ) : isError ? (
              <div className="financial-history-error" role="alert">
                <p>{copy.loadError}</p>
                <button type="button" onClick={() => void refetch()}>
                  <RefreshCw size={16} aria-hidden="true" />
                  {copy.retry}
                </button>
              </div>
            ) : visibleWithdrawals.length > 0 ? (
              <div className="financial-history-list">
                {visibleWithdrawals.map((withdrawal) => (
                  <article
                    className="financial-history-record financial-history-record--withdrawal"
                    key={withdrawal.id}
                    data-testid={`withdrawal-history-record-${withdrawal.id}`}
                  >
                    <div className="financial-history-record__text">
                      <p>{copy.withdrawal}</p>
                      <time dateTime={withdrawal.createdAt}>{formatRecordDate(withdrawal.createdAt, lang)}</time>
                    </div>
                    <p className="financial-history-record__amount">{formatRecordAmount(withdrawal, lang)}</p>
                  </article>
                ))}
              </div>
            ) : (
              <div className="financial-empty-state" data-testid="withdrawal-history-empty">
                <p>{copy.empty}</p>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}