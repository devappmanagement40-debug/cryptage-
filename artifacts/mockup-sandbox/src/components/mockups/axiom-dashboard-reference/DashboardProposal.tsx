import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Copy,
  House,
  Link2,
  ShoppingBag,
  Star,
  UsersRound,
  UserRound,
} from "lucide-react";
import "./DashboardProposal.css";

const NAV_ITEMS = [
  { href: "/", label: "Accueil", Icon: House, active: true },
  { href: "/orders", label: "Produits", Icon: ShoppingBag },
  { href: "/invest", label: "VIP", Icon: Star },
  { href: "/team", label: "Équipe", Icon: UsersRound },
  { href: "/account", label: "Compte", Icon: UserRound },
];

const LEVELS = [
  { level: 1, count: 0, valid: 0, commission: 0 },
  { level: 2, count: 0, valid: 0, commission: 0 },
  { level: 3, count: 0, valid: 0, commission: 0 },
  { level: 4, count: 0, valid: 0, commission: 0 },
];

function formatUsdt(value: number) {
  return value.toLocaleString("fr-FR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function DashboardProposal() {
  const totalBalance = 0;
  const rechargeBalance = 0;
  const teamTotal = LEVELS.reduce((sum, item) => sum + item.count, 0);
  const teamDeposits = 0;
  const teamWithdrawals = 0;
  const totalCommission = 0;

  return (
    <main className="axiom-proposal" lang="fr" data-testid="axiom-dashboard-proposal">
      <div className="ap-shell">
        <header className="ap-header">
          <a className="ap-brand" href="/" aria-label="Axiom Group — accueil">
            <img src="/__mockup/images/axiom-group-logo-transparent.png" alt="Axiom Group" />
          </a>
          <span className="ap-member-label">Espace membre</span>
        </header>

        <div className="ap-content">
          <section className="ap-welcome" aria-labelledby="ap-dashboard-title">
            <img
              className="ap-welcome-image"
              src="/__mockup/images/axiom-home-banner.jpg"
              alt=""
              draggable={false}
            />
            <div className="ap-welcome-overlay" />
            <div className="ap-welcome-copy">
              <span className="ap-eyebrow">AXIOM GROUP</span>
              <h1 id="ap-dashboard-title">Tableau de bord</h1>
              <p>Consultez vos soldes et votre équipe en un seul espace.</p>
            </div>
          </section>

          <section className="ap-balance-card" aria-labelledby="ap-balance-title">
            <div className="ap-balance-head">
              <div>
                <span className="ap-label-overline">MON COMPTE</span>
                <h2 id="ap-balance-title">Solde total</h2>
              </div>
              <span className="ap-currency">USDT</span>
            </div>
            <strong className="ap-balance-value">{formatUsdt(totalBalance)}</strong>
            <div className="ap-account-bottom">
              <div className="ap-recharge-balance">
                <span>Solde de recharge</span>
                <strong>{formatUsdt(rechargeBalance)} <small>USDT</small></strong>
              </div>
              <div className="ap-balance-actions">
                <a className="ap-action ap-action--deposit" href="/deposit">
                  <ArrowDownToLine size={16} aria-hidden="true" />
                  <span>Recharger</span>
                </a>
                <a className="ap-action ap-action--withdraw" href="/withdrawal">
                  <ArrowUpFromLine size={16} aria-hidden="true" />
                  <span>Retirer</span>
                </a>
              </div>
            </div>
          </section>

          <section className="ap-team-section" aria-labelledby="ap-team-title">
            <div className="ap-section-heading">
              <div>
                <span className="ap-label-overline">PARRAINAGE</span>
                <h2 id="ap-team-title">Mon équipe</h2>
              </div>
              <a className="ap-text-link" href="/team">Voir l’équipe</a>
            </div>

            <div className="ap-team-overview">
              <div className="ap-team-total">
                <span className="ap-team-total-icon"><UsersRound size={18} aria-hidden="true" /></span>
                <strong>{teamTotal.toLocaleString("fr-FR")}</strong>
                <span>Membres au total</span>
              </div>
              <div className="ap-team-facts">
                <div><span>Recharges équipe</span><strong>{formatUsdt(teamDeposits)} <small>USDT</small></strong></div>
                <div><span>Retraits équipe</span><strong>{formatUsdt(teamWithdrawals)} <small>USDT</small></strong></div>
                <div><span>Commissions totales</span><strong>{formatUsdt(totalCommission)} <small>USDT</small></strong></div>
              </div>
            </div>

            <div className="ap-levels" aria-label="Niveaux de parrainage">
              {LEVELS.map(({ level, count, valid, commission }) => (
                <article className="ap-level-row" key={level}>
                  <span className={`ap-level-index ap-level-index--${level}`}>{level}</span>
                  <div className="ap-level-name">
                    <strong>Niveau {level}</strong>
                    <span>{valid} validé / {count} inscrit</span>
                  </div>
                  <div className="ap-level-commission">
                    <strong>{formatUsdt(commission)}</strong>
                    <span>USDT</span>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="ap-referral-card" aria-labelledby="ap-referral-title">
            <div className="ap-referral-heading">
              <span className="ap-referral-icon"><Link2 size={18} aria-hidden="true" /></span>
              <div>
                <span className="ap-label-overline">INVITATION</span>
                <h2 id="ap-referral-title">Mon lien de parrainage</h2>
              </div>
            </div>
            <div className="ap-link-value">Lien personnel — aperçu</div>
            <button className="ap-copy-button" type="button" disabled aria-disabled="true">
              <Copy size={17} aria-hidden="true" />
              <span>Copier le lien</span>
            </button>
          </section>
        </div>
      </div>

      <nav className="ap-bottom-nav" aria-label="Navigation principale">
        {NAV_ITEMS.map(({ href, label, Icon, active }) => (
          <a
            key={href}
            className={`ap-nav-link${active ? " ap-nav-link--active" : ""}`}
            href={href}
            aria-current={active ? "page" : undefined}
          >
            <Icon strokeWidth={active ? 2.35 : 1.9} aria-hidden="true" />
            <span>{label}</span>
          </a>
        ))}
      </nav>
    </main>
  );
}
