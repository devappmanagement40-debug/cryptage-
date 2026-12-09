import type { ReactNode } from "react";
import { ChevronLeft } from "lucide-react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { DEFAULT_WITHDRAWAL_FEE_PERCENT } from "@shared/withdrawal-fees";
import {
  DEFAULT_MIN_DEPOSIT_USDT,
  DEFAULT_MIN_WITHDRAWAL_USDT,
  DEFAULT_MAX_WITHDRAWALS_PER_DAY,
  DEFAULT_WITHDRAWAL_END_HOUR,
  DEFAULT_WITHDRAWAL_START_HOUR,
} from "@shared/financial-settings";
import { getContent } from "@/lib/content";
import { DEFAULT_REFERRAL_COMMISSION_RATES } from "@shared/referral-commission-settings";
import "./rules-page.css";

function FaqItem({ question, children }: { question: string; children: ReactNode }) {
  return (
    <article className="ielp-rules-faq">
      <h3>{question}</h3>
      <div className="ielp-rules-copy">{children}</div>
    </article>
  );
}

function formatUsdtAmount(value: number): string {
  return `${value.toLocaleString("fr-FR", { maximumFractionDigits: 6 })} USDT`;
}

function settingAmount(value: string | undefined, fallback: string): number {
  const parsed = Number(value ?? fallback);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : Number(fallback);
}

function cleanSectionNumber(title: string): string {
  return title.replace(/^\s*\d+\s*[.):–—-]\s*/, "");
}

export default function RulesPage() {
  const { data: settings } = useQuery<Record<string, string>>({
    queryKey: ["/api/settings"],
  });

  const minDeposit = settings?.minDepositUsdt || DEFAULT_MIN_DEPOSIT_USDT;
  const minWithdrawal = settings?.minWithdrawalUsdt || DEFAULT_MIN_WITHDRAWAL_USDT;
  const withdrawalFees = settings?.withdrawalFees ?? String(DEFAULT_WITHDRAWAL_FEE_PERCENT);
  const withdrawalStartHour = settings?.withdrawalStartHour || DEFAULT_WITHDRAWAL_START_HOUR;
  const withdrawalEndHour = settings?.withdrawalEndHour || DEFAULT_WITHDRAWAL_END_HOUR;
  const maxWithdrawalsPerDay = settings?.maxWithdrawalsPerDay || DEFAULT_MAX_WITHDRAWALS_PER_DAY;
  const lv1 = settings?.level1Commission ?? DEFAULT_REFERRAL_COMMISSION_RATES.level1Commission;
  const lv2 = settings?.level2Commission ?? DEFAULT_REFERRAL_COMMISSION_RATES.level2Commission;
  const lv3 = settings?.level3Commission ?? DEFAULT_REFERRAL_COMMISSION_RATES.level3Commission;
  const lv4 = settings?.level4Commission ?? DEFAULT_REFERRAL_COMMISSION_RATES.level4Commission;

  const rPageTitle = getContent(settings, "content_rulespage_pageTitle", "Règles de la plateforme BIT CAPITAL");
  const rS1Title = getContent(settings, "content_rulespage_s1Title", "1. Utilisation des produits BIT CAPITAL");
  const rS1b1 = getContent(settings, "content_rulespage_s1b1", "Chaque produit affiche son prix, sa durée et ses conditions avant l'achat.");
  const rS1b2 = getContent(settings, "content_rulespage_s1b2", "Pour tout nouvel achat, les gains sont crédités automatiquement après chaque période complète de 24 h à compter de l’achat. Les achats antérieurs conservent leur calendrier de gains. Aucune collecte manuelle n’est nécessaire.");
  const rS1b3 = getContent(settings, "content_rulespage_s1b3", "Consultez les informations du produit avant de confirmer.");
  const productsTitle = getContent(settings, "content_rulespage_productsTitle", "Produits");
  const productsQuestion = getContent(settings, "content_rulespage_productsQuestion", "Comment choisir et acheter un produit ?");
  const productsAnswer = getContent(settings, "content_rulespage_productsAnswer", "Tous les produits sont regroupés dans une seule liste. Consultez le prix, la durée et les gains indiqués sur chaque fiche avant de confirmer votre achat.");
  const earningsQuestion = getContent(settings, "content_rulespage_earningsQuestion", "Quand les gains des produits sont-ils crédités ?");
  const earningsAnswer = getContent(settings, "content_rulespage_earningsAnswer", "Pour tout nouvel achat, les gains sont crédités automatiquement après chaque période complète de 24 h à compter de l’achat. Les achats antérieurs conservent leur calendrier de gains. Aucune collecte manuelle n’est nécessaire.");
  const balancesQuestion = getContent(settings, "content_rulespage_balancesQuestion", "Comment les soldes sont-ils utilisés ?");
  const balancesAnswer = getContent(settings, "content_rulespage_balancesAnswer", "Les achats utilisent d’abord le solde de dépôt, puis le solde des gains si nécessaire. Les retraits sont effectués depuis le solde des gains.");
  const rS2Title = getContent(settings, "content_rulespage_s2Title", "2. Dépôts et retraits");
  const depositQuestion = getContent(settings, "content_rulespage_depositQuestion", "Comment déposer des USDT ?");
  const depositAnswer = getContent(settings, "content_rulespage_depositAnswer", "Effectuez votre dépôt en USDT en utilisant exactement le réseau indiqué sur la page de dépôt pour l’adresse ou le QR code sélectionné. N’envoyez pas un autre actif ou depuis un réseau différent.");
  const withdrawalQuestion = getContent(settings, "content_rulespage_withdrawalQuestion", "Quelles sont les conditions de retrait ?");
  const withdrawalAnswer = getContent(settings, "content_rulespage_withdrawalAnswer", "Les retraits sont effectués en USDT BEP20 depuis le solde des gains. Les montants minimum, frais, horaires et limites par jour affichés ci-dessous suivent les réglages actuels.");
  const rS3Title = getContent(settings, "content_rulespage_s3Title", "3. Programme de parrainage");
  const referralQuestion = getContent(settings, "content_rulespage_referralQuestion", "Comment sont calculées les commissions de parrainage ?");
  const referralAnswer = getContent(settings, "content_rulespage_referralAnswer", "Les taux ci-dessous sont ceux configurés pour chaque niveau de parrainage et s’appliquent aux achats payants admissibles de vos filleuls. Consultez les conditions du programme; toute fraude ou création de comptes multiples peut entraîner une suspension.");
  const rS3b4 = getContent(settings, "content_rulespage_s3b4", "Toute fraude, tentative de manipulation ou utilisation de comptes multiples peut entraîner la suspension du compte.");
  const rS5Title = getContent(settings, "content_rulespage_s5Title", "4. Sécurité");
  const rS5b1 = getContent(settings, "content_rulespage_s5b1", "Chaque membre est responsable de la sécurité de son mot de passe et de ses moyens de paiement.");
  const rS5b2 = getContent(settings, "content_rulespage_s5b2", "Ne partagez jamais vos identifiants, codes de validation ou adresse de portefeuille.");
  const rS5b3 = getContent(settings, "content_rulespage_s5b3", "Le support officiel BIT CAPITAL ne vous demandera jamais votre mot de passe ni vos codes confidentiels.");

  return (
    <div className="ielp-rules-page flex min-h-screen flex-col">
      <header className="ielp-rules-header">
        <Link href="/account" className="ielp-rules-back" data-testid="button-back" aria-label="Retour à mon compte">
          <ChevronLeft aria-hidden="true" />
          <span>Retour</span>
        </Link>
        <h1>{rPageTitle}</h1>
        <span className="ielp-rules-header-spacer" aria-hidden="true" />
      </header>

      <main className="ielp-rules-content">
        <div className="ielp-rules-intro">
          <p className="ielp-rules-kicker">BIT CAPITAL <span>·</span> INFORMATIONS MEMBRES</p>
        </div>
        <section className="ielp-rules-section">
          <h2 className="ielp-rules-heading"><span className="ielp-rules-index">01</span>{cleanSectionNumber(rS1Title)}</h2>
          <ul className="ielp-rules-list">
            <li>{rS1b1}</li>
            <li>{rS1b2}</li>
            <li>{rS1b3}</li>
          </ul>
        </section>

        <section className="ielp-rules-section">
          <h2 className="ielp-rules-heading"><span className="ielp-rules-index">02</span>{productsTitle}</h2>
          <div className="ielp-rules-faq-stack">
            <FaqItem question={productsQuestion}><p>{productsAnswer}</p></FaqItem>
            <FaqItem question={earningsQuestion}><p>{earningsAnswer}</p></FaqItem>
            <FaqItem question={balancesQuestion}><p>{balancesAnswer}</p></FaqItem>
          </div>
        </section>

        <section className="ielp-rules-section">
          <h2 className="ielp-rules-heading"><span className="ielp-rules-index">03</span>{cleanSectionNumber(rS2Title)}</h2>
          <div className="ielp-rules-faq-stack">
            <FaqItem question={depositQuestion}>
              <p>{depositAnswer}</p>
              <p className="ielp-rules-financial">Minimum actuel : <strong>{formatUsdtAmount(settingAmount(minDeposit, DEFAULT_MIN_DEPOSIT_USDT))}</strong>.</p>
            </FaqItem>
            <FaqItem question={withdrawalQuestion}>
              <p>{withdrawalAnswer}</p>
              <ul className="ielp-rules-values">
                <li>Minimum actuel : {formatUsdtAmount(settingAmount(minWithdrawal, DEFAULT_MIN_WITHDRAWAL_USDT))}.</li>
                <li>Frais actuels : {Number(withdrawalFees).toLocaleString("fr-FR", { maximumFractionDigits: 2 })}% du montant demandé.</li>
                <li>Réseau : USDT BEP20.</li>
                <li>Horaires : {withdrawalStartHour}h00 – {withdrawalEndHour}h00.</li>
                <li>Maximum : {maxWithdrawalsPerDay} retrait(s) par jour et par utilisateur.</li>
              </ul>
            </FaqItem>
          </div>
        </section>

        <section className="ielp-rules-section">
          <h2 className="ielp-rules-heading"><span className="ielp-rules-index">04</span>{cleanSectionNumber(rS3Title)}</h2>
          <div className="ielp-rules-faq-stack">
            <FaqItem question={referralQuestion}>
              <p>{referralAnswer}</p>
              <ul className="ielp-rules-values ielp-rules-referral">
                <li>Niveau 1 : {lv1}%.</li>
                <li>Niveau 2 : {lv2}%.</li>
                <li>Niveau 3 : {lv3}%.</li>
                <li>Niveau 4 : {lv4}%.</li>
              </ul>
              <p className="mt-2">{rS3b4}</p>
            </FaqItem>
          </div>
        </section>

        <section className="ielp-rules-section">
          <h2 className="ielp-rules-heading"><span className="ielp-rules-index">05</span>{cleanSectionNumber(rS5Title)}</h2>
          <ul className="ielp-rules-list">
            <li>{rS5b1}</li>
            <li>{rS5b2}</li>
            <li>{rS5b3}</li>
          </ul>
        </section>
        <footer className="ielp-rules-footer">BIT CAPITAL</footer>
      </main>
    </div>
  );
}
