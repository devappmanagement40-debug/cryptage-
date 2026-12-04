import { localeForLang } from "@/lib/i18n";
import { useLocation } from "wouter";
import type { Lang } from "@/lib/i18n";
import { WalletCards } from "lucide-react";
import "./balance-action-card.css";

export interface BalanceActionCardProps {
  totalBalance: number;
  depositBalance: number;
  lang: Lang;
  labels: {
    totalBalance: string;
    depositBalance: string;
    title?: string;
    deposit: string;
    withdraw: string;
    actionsLabel: string;
  };
  testIdPrefix: string;
  className?: string;
  variant?: "standard" | "physical";
}

export function BalanceActionCard({
  totalBalance,
  depositBalance,
  lang,
  labels,
  testIdPrefix,
  className = "",
  variant = "standard",
}: BalanceActionCardProps) {
  const [, navigate] = useLocation();
  const formatBalance = (value: number) =>
    (Number.isFinite(value) ? value : 0).toLocaleString(localeForLang(lang), {
      maximumFractionDigits: 8,
    });
  const totalStat = (
    <div className="axiom-balance-card__stat axiom-balance-card__stat--total">
      <strong>{formatBalance(totalBalance)}</strong>
      <span>{labels.totalBalance}</span>
    </div>
  );
  const depositStat = (
    <div className="axiom-balance-card__stat axiom-balance-card__stat--deposit">
      <strong>{formatBalance(depositBalance)}</strong>
      <span>{labels.depositBalance}</span>
    </div>
  );
  const physicalStat = (value: number, label: string, modifier: string) => (
    <div className={`axiom-balance-card__physical-stat ${modifier}`}>
      <span>{label}</span>
      <strong>{formatBalance(value)}</strong>
    </div>
  );
  const actions = (
    <nav className="axiom-balance-card__actions" aria-label={labels.actionsLabel}>
      <button
        type="button"
        className="axiom-balance-card__action axiom-balance-card__action--deposit"
        onClick={() => navigate("/deposit")}
        data-testid={`${testIdPrefix}-shortcut-deposit`}
      >
        {labels.deposit}
      </button>
      <button
        type="button"
        className="axiom-balance-card__action axiom-balance-card__action--withdraw"
        onClick={() => navigate("/withdrawal")}
        data-testid={`${testIdPrefix}-shortcut-withdrawal`}
      >
        {labels.withdraw}
      </button>
    </nav>
  );

  if (variant === "physical") {
    return (
      <div className={`axiom-home-balance-card ${className}`.trim()}>
        <section
          className="axiom-balance-card__physical-face"
          aria-label={labels.title || labels.totalBalance}
        >
          <span className="axiom-balance-card__foil" aria-hidden="true" />
          <header className="axiom-balance-card__physical-heading">
            <span className="axiom-balance-card__chip" aria-hidden="true" />
            <div className="axiom-balance-card__brand">
              <span>BIT CAPITAL</span>
              <h2>{labels.title || labels.totalBalance}</h2>
            </div>
            <span className="axiom-balance-card__currency">USDT</span>
          </header>
          <div className="axiom-balance-card__physical-balances">
            {physicalStat(totalBalance, labels.totalBalance, "axiom-balance-card__physical-stat--total")}
            {physicalStat(depositBalance, labels.depositBalance, "axiom-balance-card__physical-stat--deposit")}
          </div>
          <span className="axiom-balance-card__microprint" aria-hidden="true">
            BUILDING WEALTH · CREATING VALUE
          </span>
        </section>
        {actions}
      </div>
    );
  }

  return (
    <section
      className={`axiom-balance-card ${className}`.trim()}
      aria-label={labels.title || labels.totalBalance}
    >
      {labels.title && (
        <header className="axiom-balance-card__heading">
          <span className="axiom-balance-card__heading-icon" aria-hidden="true">
            <WalletCards size={18} />
          </span>
          <h2>{labels.title}</h2>
          <span className="axiom-balance-card__currency">USDT</span>
        </header>
      )}
      {totalStat}
      {depositStat}
      {actions}
    </section>
  );
}
