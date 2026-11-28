import { useMemo } from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Copy, Link2, UsersRound } from "lucide-react";
import { useI18n, type Lang } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { buildInvitationUrl } from "@/lib/opaque-routes";
import { LanguagePicker } from "@/components/language-picker";
import { FloatingSupport } from "@/components/floating-support";
import { BalanceActionCard } from "@/components/balance-action-card";
import HomeAnnouncementModal from "@/components/home-announcement-modal";
import BannerCarousel from "@/components/banner-carousel";
import { HOME_BANNER_DEFAULT_IMAGES } from "@/lib/banner-defaults";
import { parseBannerImages } from "@/lib/banner-images";
import axiomGroupLogo from "@assets/generated_images/axiom-group-logo-transparent.png";
import "./axiom-home.css";

type HomeCopy = {
  bannerLabel: string;
  dashboardKicker: string;
  dashboardTitle: string;
  dashboardSubtitle: string;
  totalBalance: string;
  depositBalance: string;
  depositAction: string;
  withdrawAction: string;
  accountActions: string;
  teamTitle: string;
  viewTeam: string;
  teamTotal: string;
  directReferrals: string;
  teamDeposits: string;
  teamWithdrawals: string;
  totalCommission: string;
  levels: string;
  level: string;
  validMembers: string;
  registeredMembers: string;
  statsUnavailable: string;
  referralTitle: string;
  copyLink: string;
  linkCopied: string;
  copyFailed: string;
  referralUnavailable: string;
};

const COPY: Record<Lang, HomeCopy> = {
  fr: {
    bannerLabel: "Tableau de bord Axiom",
    dashboardKicker: "AXIOM GROUP",
    dashboardTitle: "Tableau de bord",
    dashboardSubtitle: "Consultez vos soldes et votre équipe en un seul espace.",
    totalBalance: "Solde total (USDT)",
    depositBalance: "Solde de recharge (USDT)",
    depositAction: "Recharger",
    withdrawAction: "Retirer",
    accountActions: "Actions du compte",
    teamTitle: "Mon équipe",
    viewTeam: "Voir l’équipe",
    teamTotal: "Membres au total",
    directReferrals: "Partenaires directs",
    teamDeposits: "Recharges équipe",
    teamWithdrawals: "Retraits équipe",
    totalCommission: "Commissions totales",
    levels: "Niveaux de parrainage",
    level: "Niveau",
    validMembers: "validés",
    registeredMembers: "inscrits",
    statsUnavailable: "Les statistiques de l’équipe sont momentanément indisponibles.",
    referralTitle: "Votre lien de parrainage",
    copyLink: "Copier le lien",
    linkCopied: "Lien copié",
    copyFailed: "Impossible de copier le lien.",
    referralUnavailable: "Le lien de parrainage n’est pas disponible pour ce compte.",
  },
  en: {
    bannerLabel: "Axiom dashboard",
    dashboardKicker: "AXIOM GROUP",
    dashboardTitle: "Dashboard",
    dashboardSubtitle: "See your balances and team in one place.",
    totalBalance: "Total balance (USDT)",
    depositBalance: "Recharge balance (USDT)",
    depositAction: "Deposit",
    withdrawAction: "Withdraw",
    accountActions: "Account actions",
    teamTitle: "My team",
    viewTeam: "View team",
    teamTotal: "Total members",
    directReferrals: "Direct partners",
    teamDeposits: "Team deposits",
    teamWithdrawals: "Team withdrawals",
    totalCommission: "Total commissions",
    levels: "Referral levels",
    level: "Level",
    validMembers: "valid",
    registeredMembers: "registered",
    statsUnavailable: "Team statistics are temporarily unavailable.",
    referralTitle: "Your referral link",
    copyLink: "Copy link",
    linkCopied: "Link copied",
    copyFailed: "Could not copy the link.",
    referralUnavailable: "The referral link is not available for this account.",
  },
  ar: {
    bannerLabel: "لوحة تحكم Axiom",
    dashboardKicker: "مجموعة AXIOM",
    dashboardTitle: "لوحة التحكم",
    dashboardSubtitle: "اطّلع على أرصدتك وفريقك في مكان واحد.",
    totalBalance: "الرصيد الإجمالي (USDT)",
    depositBalance: "رصيد الإيداع (USDT)",
    depositAction: "إيداع",
    withdrawAction: "سحب",
    accountActions: "إجراءات الحساب",
    teamTitle: "فريقي",
    viewTeam: "عرض الفريق",
    teamTotal: "إجمالي الأعضاء",
    directReferrals: "الشركاء المباشرون",
    teamDeposits: "إيداعات الفريق",
    teamWithdrawals: "سحوبات الفريق",
    totalCommission: "إجمالي العمولات",
    levels: "مستويات الإحالة",
    level: "المستوى",
    validMembers: "مؤكد",
    registeredMembers: "مسجل",
    statsUnavailable: "إحصاءات الفريق غير متاحة مؤقتًا.",
    referralTitle: "رابط الإحالة الخاص بك",
    copyLink: "نسخ الرابط",
    linkCopied: "تم نسخ الرابط",
    copyFailed: "تعذر نسخ الرابط.",
    referralUnavailable: "رابط الإحالة غير متاح لهذا الحساب.",
  },
  zh: {
    bannerLabel: "Axiom 仪表板",
    dashboardKicker: "AXIOM GROUP",
    dashboardTitle: "仪表板",
    dashboardSubtitle: "在同一页面查看余额和团队信息。",
    totalBalance: "总余额 (USDT)",
    depositBalance: "充值余额 (USDT)",
    depositAction: "充值",
    withdrawAction: "提现",
    accountActions: "账户操作",
    teamTitle: "我的团队",
    viewTeam: "查看团队",
    teamTotal: "成员总数",
    directReferrals: "直接伙伴",
    teamDeposits: "团队充值",
    teamWithdrawals: "团队提现",
    totalCommission: "总佣金",
    levels: "推荐层级",
    level: "层级",
    validMembers: "有效",
    registeredMembers: "已注册",
    statsUnavailable: "团队统计暂时不可用。",
    referralTitle: "您的推荐链接",
    copyLink: "复制链接",
    linkCopied: "链接已复制",
    copyFailed: "无法复制链接。",
    referralUnavailable: "此账户暂时没有可用的推荐链接。",
  },
};

interface TeamStats {
  level1Count: number;
  level2Count: number;
  level3Count: number;
  level4Count: number;
  level1ValidCount: number;
  level2ValidCount: number;
  level3ValidCount: number;
  level4ValidCount: number;
  totalCommission: number;
  level1Commission: number;
  level2Commission: number;
  level3Commission: number;
  level4Commission: number;
  teamTotalDeposits: number;
  teamTotalWithdrawals: number;
}

function numericValue(value: unknown): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function formatMoney(value: unknown, lang: Lang): string {
  return numericValue(value).toLocaleString(lang, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function formatCount(value: unknown, lang: Lang): string {
  return numericValue(value).toLocaleString(lang);
}

export default function HomePage() {
  const { lang } = useI18n();
  const { user } = useAuth();
  const { toast } = useToast();
  const copy = COPY[lang];
  const { data: settings = {} } = useQuery<Record<string, string>>({
    queryKey: ["/api/settings"],
  });
  const {
    data: teamStats,
    isLoading: isTeamStatsLoading,
    isError: isTeamStatsError,
  } = useQuery<TeamStats>({
    queryKey: ["/api/team/stats"],
    staleTime: 60_000,
  });

  const bannerImages = useMemo(
    () => parseBannerImages(settings.axiomHomeBannerImages, HOME_BANNER_DEFAULT_IMAGES),
    [settings.axiomHomeBannerImages],
  );
  const referralCode = user?.referralCode || "";
  const referralLink = useMemo(() => {
    if (!referralCode || typeof window === "undefined") return "";
    return buildInvitationUrl(window.location.origin, referralCode);
  }, [referralCode]);

  const levels = [
    {
      level: 1,
      count: teamStats?.level1Count,
      valid: teamStats?.level1ValidCount,
      commission: teamStats?.level1Commission,
    },
    {
      level: 2,
      count: teamStats?.level2Count,
      valid: teamStats?.level2ValidCount,
      commission: teamStats?.level2Commission,
    },
    {
      level: 3,
      count: teamStats?.level3Count,
      valid: teamStats?.level3ValidCount,
      commission: teamStats?.level3Commission,
    },
    {
      level: 4,
      count: teamStats?.level4Count,
      valid: teamStats?.level4ValidCount,
      commission: teamStats?.level4Commission,
    },
  ];
  const totalTeam = levels.reduce((sum, item) => sum + numericValue(item.count), 0);

  async function copyReferralLink() {
    if (!referralLink) return;
    try {
      await navigator.clipboard.writeText(referralLink);
      toast({ title: copy.linkCopied });
    } catch {
      toast({ title: copy.copyFailed, variant: "destructive" });
    }
  }

  const totalBalance = Number(user?.totalEarningsUsdt);
  const depositBalance = Number(user?.balanceUsdt);

  return (
    <main
      className="ielp-home-page axiom-home-page axiom-dashboard-page"
      lang={lang}
      dir={lang === "ar" ? "rtl" : "ltr"}
      data-testid="axiom-dashboard-page"
    >
      <div className="ielp-home-shell axiom-home-shell axiom-dashboard-shell">
        <header className="ielp-home-header axiom-home-header axiom-dashboard-header">
          <a
            className="axiom-home-brand axiom-dashboard-brand"
            href="/"
            aria-label="Axiom Group"
          >
            <img src={axiomGroupLogo} alt="Axiom Group" />
          </a>
          <div className="ielp-home-header__actions axiom-home-header__actions">
            <LanguagePicker variant="home" />
          </div>
        </header>

        <div className="axiom-dashboard-content">
          <section className="axiom-home-banner axiom-dashboard-hero" aria-label={copy.bannerLabel}>
            <BannerCarousel
              images={bannerImages}
              height={224}
              autoPlayMs={4200}
              rounded
              overlay={
                <div className="axiom-dashboard-hero__copy">
                  <span>{copy.dashboardKicker}</span>
                  <h1>{copy.dashboardTitle}</h1>
                  <p>{copy.dashboardSubtitle}</p>
                </div>
              }
            />
          </section>

          <BalanceActionCard
            totalBalance={totalBalance}
            depositBalance={depositBalance}
            lang={lang}
            labels={{
              totalBalance: copy.totalBalance,
              depositBalance: copy.depositBalance,
              deposit: copy.depositAction,
              withdraw: copy.withdrawAction,
              actionsLabel: copy.accountActions,
            }}
            testIdPrefix="home"
            className="axiom-dashboard-balance-card"
          />

          <section className="axiom-dashboard-card axiom-dashboard-team" aria-labelledby="dashboard-team-title">
            <header className="axiom-dashboard-card__header">
              <div>
                <span className="axiom-dashboard-eyebrow">{copy.levels}</span>
                <h2 id="dashboard-team-title">{copy.teamTitle}</h2>
              </div>
              <Link className="axiom-dashboard-text-link" href="/team">
                {copy.viewTeam}
              </Link>
            </header>

            <div className="axiom-dashboard-team-summary">
              <article className="axiom-dashboard-team-total">
                <span className="axiom-dashboard-team-total__icon">
                  <UsersRound size={19} aria-hidden="true" />
                </span>
                <strong>{isTeamStatsLoading ? "…" : formatCount(totalTeam, lang)}</strong>
                <span>{copy.teamTotal}</span>
              </article>
              <article className="axiom-dashboard-stat">
                <span>{copy.directReferrals}</span>
                <strong>
                  {isTeamStatsLoading ? "…" : formatCount(teamStats?.level1Count, lang)}
                </strong>
              </article>
              <article className="axiom-dashboard-stat">
                <span>{copy.totalCommission}</span>
                <strong>
                  {isTeamStatsLoading ? "…" : `${formatMoney(teamStats?.totalCommission, lang)} USDT`}
                </strong>
              </article>
            </div>

            <div className="axiom-dashboard-levels" aria-label={copy.levels}>
              {levels.map(({ level, count, valid, commission }) => (
                <article className="axiom-dashboard-level" key={level}>
                  <span className={`axiom-dashboard-level__number axiom-dashboard-level__number--${level}`}>
                    {level}
                  </span>
                  <div className="axiom-dashboard-level__members">
                    <strong>{copy.level} {level}</strong>
                    <span>
                      {isTeamStatsLoading
                        ? "…"
                        : `${formatCount(valid, lang)} ${copy.validMembers} / ${formatCount(count, lang)} ${copy.registeredMembers}`}
                    </span>
                  </div>
                  <div className="axiom-dashboard-level__commission">
                    <strong>
                      {isTeamStatsLoading ? "…" : formatMoney(commission, lang)}
                    </strong>
                    <span>USDT</span>
                  </div>
                </article>
              ))}
            </div>

            {isTeamStatsError && (
              <p className="axiom-dashboard-error" role="status">
                {copy.statsUnavailable}
              </p>
            )}

            <div className="axiom-dashboard-team-totals">
              <div>
                <span>{copy.teamDeposits}</span>
                <strong>
                  {isTeamStatsLoading ? "…" : `${formatMoney(teamStats?.teamTotalDeposits, lang)} USDT`}
                </strong>
              </div>
              <div>
                <span>{copy.teamWithdrawals}</span>
                <strong>
                  {isTeamStatsLoading ? "…" : `${formatMoney(teamStats?.teamTotalWithdrawals, lang)} USDT`}
                </strong>
              </div>
            </div>
          </section>

          <section className="axiom-dashboard-card axiom-dashboard-referral" aria-labelledby="dashboard-referral-title">
            <div className="axiom-dashboard-card__header">
              <div className="axiom-dashboard-referral__heading">
                <span className="axiom-dashboard-referral__icon">
                  <Link2 size={19} aria-hidden="true" />
                </span>
                <div>
                  <span className="axiom-dashboard-eyebrow">AXIOM GROUP</span>
                  <h2 id="dashboard-referral-title">{copy.referralTitle}</h2>
                </div>
              </div>
              <Link className="axiom-dashboard-text-link" href="/team" aria-label={copy.viewTeam}>
                {copy.viewTeam}
              </Link>
            </div>

            {referralLink ? (
              <>
                <div className="axiom-dashboard-link-value" title={referralLink}>
                  {referralLink}
                </div>
                <button
                  className="axiom-dashboard-copy-button"
                  type="button"
                  onClick={() => void copyReferralLink()}
                  data-testid="home-copy-referral-link"
                >
                  <Copy size={17} aria-hidden="true" />
                  <span>{copy.copyLink}</span>
                </button>
              </>
            ) : (
              <p className="axiom-dashboard-empty">{copy.referralUnavailable}</p>
            )}
          </section>
        </div>
      </div>

      <HomeAnnouncementModal />
      <FloatingSupport placement="home" />
    </main>
  );
}
