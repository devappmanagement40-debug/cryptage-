import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import {
  CalendarDays,
  ChartNoAxesCombined,
  ChevronRight,
  Copy,
  House,
  Layers,
  MessageSquare,
  UserRound,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import {
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaShareNodes,
  FaTelegram,
  FaTiktok,
  FaWhatsapp,
  FaXTwitter,
} from "react-icons/fa6";
import { useAuth } from "@/lib/auth";
import { localeForLang, useI18n, type Lang } from "@/lib/i18n";
import { withAdditionalLocales } from "@/lib/additional-locales";
import { useToast } from "@/hooks/use-toast";
import { buildInvitationUrl } from "@/lib/opaque-routes";
import { LanguagePicker } from "@/components/language-picker";
import bitCapitalIcon from "@/assets/bit-capital-landing-icon.png";
import { openTelegramSupportLink, useTelegramSupportLink } from "@/lib/telegram-support";
import "./team.css";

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

const COPY: Record<Lang, {
  invitationCode: string;
  sharePrompt: string;
  copy: string;
  copiedCode: string;
  copiedLink: string;
  copyFailed: string;
  share: string;
  commissionDetails: string;
  totalCommission: string;
  navigation: string;
  navHome: string;
  navLevels: string;
  navInvest: string;
  navTeam: string;
  navAccount: string;
  chooseDate: string;
  clearDate: string;
  selectionPeriod: string;
  teamSize: string;
  deposits: string;
  withdrawals: string;
  newMembers: string;
  rechargedMembers: string;
  count: string;
  levelRevenue: string;
  details: string;
  referralRates: string;
  level: string;
  statsUnavailable: string;
}> = withAdditionalLocales({
  fr: {
    invitationCode: "Code d'invitation :",
    sharePrompt: "Partagez votre lien et gagnez",
    copy: "Copie",
    copiedCode: "Code copié",
    copiedLink: "Lien copié",
    copyFailed: "La copie a échoué.",
    share: "Partager",
    commissionDetails: "Détails de la commission",
    totalCommission: "Commissions de référence",
    navigation: "Navigation principale",
    navHome: "Dashboard",
    navLevels: "Niveau",
    navInvest: "Investir",
    navTeam: "Mon équipe",
    navAccount: "Mon compte",
    chooseDate: "Choisissez une date",
    clearDate: "Effacer la date",
    selectionPeriod: "Période de sélection",
    teamSize: "Taille de l'équipe",
    deposits: "Dépôts d'équipe",
    withdrawals: "Retraits d'équipe",
    newMembers: "Nouveaux membres",
    rechargedMembers: "Membres rechargés",
    count: "Valide/Compter",
    levelRevenue: "Revenu total",
    details: "Détails",
    referralRates: "Pourcentage de commission",
    level: "Niveau",
    statsUnavailable: "Impossible de charger les statistiques de l'équipe.",
  },
  en: {
    invitationCode: "Invitation code:",
    sharePrompt: "Share your link and earn",
    copy: "Copy",
    copiedCode: "Code copied",
    copiedLink: "Link copied",
    copyFailed: "Copy failed.",
    share: "Share",
    commissionDetails: "Commission details",
    totalCommission: "Referral commissions",
    navigation: "Main navigation",
    navHome: "Home",
    navLevels: "Level",
    navInvest: "Invest",
    navTeam: "My team",
    navAccount: "My account",
    chooseDate: "Choose a date",
    clearDate: "Clear date",
    selectionPeriod: "Selected period",
    teamSize: "Team size",
    deposits: "Team deposits",
    withdrawals: "Team withdrawals",
    newMembers: "New members",
    rechargedMembers: "Members who deposited",
    count: "Valid/Count",
    levelRevenue: "Total revenue",
    details: "Details",
    referralRates: "Commission percentage",
    level: "Level",
    statsUnavailable: "Could not load team statistics.",
  },
  ar: {
    invitationCode: "رمز الدعوة:",
    sharePrompt: "شارك رابطك واكسب",
    copy: "نسخ",
    copiedCode: "تم نسخ الرمز",
    copiedLink: "تم نسخ الرابط",
    copyFailed: "تعذر النسخ.",
    share: "مشاركة",
    commissionDetails: "تفاصيل العمولة",
    totalCommission: "عمولات الإحالة",
    navigation: "التنقل الرئيسي",
    navHome: "الرئيسية",
    navLevels: "المستوى",
    navInvest: "استثمر",
    navTeam: "فريقي",
    navAccount: "حسابي",
    chooseDate: "اختر تاريخًا",
    clearDate: "مسح التاريخ",
    selectionPeriod: "الفترة المحددة",
    teamSize: "حجم الفريق",
    deposits: "إيداعات الفريق",
    withdrawals: "سحوبات الفريق",
    newMembers: "أعضاء جدد",
    rechargedMembers: "الأعضاء الذين أودعوا",
    count: "الصالح/الإجمالي",
    levelRevenue: "إجمالي الإيرادات",
    details: "التفاصيل",
    referralRates: "نسبة العمولة",
    level: "المستوى",
    statsUnavailable: "تعذر تحميل إحصاءات الفريق.",
  },
  zh: {
    invitationCode: "邀请码：",
    sharePrompt: "分享链接并赚取奖励",
    copy: "复制",
    copiedCode: "代码已复制",
    copiedLink: "链接已复制",
    copyFailed: "复制失败。",
    share: "分享",
    commissionDetails: "佣金详情",
    totalCommission: "推荐佣金",
    navigation: "主导航",
    navHome: "首页",
    navLevels: "级别",
    navInvest: "投资",
    navTeam: "我的团队",
    navAccount: "我的账户",
    chooseDate: "选择日期",
    clearDate: "清除日期",
    selectionPeriod: "所选期间",
    teamSize: "团队规模",
    deposits: "团队充值",
    withdrawals: "团队提现",
    newMembers: "新成员",
    rechargedMembers: "已充值成员",
    count: "有效/总计",
    levelRevenue: "总收入",
    details: "详情",
    referralRates: "佣金比例",
    level: "级别",
    statsUnavailable: "无法加载团队统计。",
  },
});

const numberFormat = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 2,
});

const SOCIALS = [
  { id: "x", label: "X", Icon: FaXTwitter },
  { id: "facebook", label: "Facebook", Icon: FaFacebookF },
  { id: "telegram", label: "Telegram", Icon: FaTelegram },
  { id: "linkedin", label: "LinkedIn", Icon: FaLinkedinIn },
  { id: "whatsapp", label: "WhatsApp", Icon: FaWhatsapp },
  { id: "instagram", label: "Instagram", Icon: FaInstagram },
  { id: "tiktok", label: "TikTok", Icon: FaTiktok },
  { id: "native", label: "Partager", Icon: FaShareNodes },
] as const;

function formatMoney(value: unknown) {
  const amount = Number(value);
  return `USDT ${numberFormat.format(Number.isFinite(amount) ? amount : 0)}`;
}

export default function TeamPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { lang, t } = useI18n();
  const [location, navigate] = useLocation();
  const supportLink = useTelegramSupportLink();
  const copy = COPY[lang];
  const [selectedDate, setSelectedDate] = useState("");
  const statsUrl = selectedDate
    ? `/api/team/stats?date=${encodeURIComponent(selectedDate)}`
    : "/api/team/stats";
  const { data: stats, isError } = useQuery<TeamStats>({
    queryKey: [statsUrl],
    staleTime: 60_000,
  });
  const { data: allStats } = useQuery<TeamStats>({
    queryKey: ["/api/team/stats"],
    staleTime: 60_000,
  });
  if (!user) return null;

  const referralCode = user.referralCode || "";
  const referralLink = buildInvitationUrl(window.location.origin, referralCode);
  const levelCounts = [
    stats?.level1Count || 0,
    stats?.level2Count || 0,
    stats?.level3Count || 0,
    stats?.level4Count || 0,
  ];
  const levelValidCounts = [
    stats?.level1ValidCount || 0,
    stats?.level2ValidCount || 0,
    stats?.level3ValidCount || 0,
    stats?.level4ValidCount || 0,
  ];
  const levelCards = levelCounts.map((count, index) => ({
    level: index + 1,
    count,
    valid: levelValidCounts[index],
  }));
  const totalUsers = [
    allStats?.level1Count ?? stats?.level1Count ?? 0,
    allStats?.level2Count ?? stats?.level2Count ?? 0,
    allStats?.level3Count ?? stats?.level3Count ?? 0,
    allStats?.level4Count ?? stats?.level4Count ?? 0,
  ].reduce((total, count) => total + count, 0);
  const displayedDate = selectedDate
    ? new Intl.DateTimeFormat(lang, { day: "numeric", month: "long", year: "numeric" })
      .format(new Date(`${selectedDate}T12:00:00`))
    : copy.selectionPeriod;
  const bottomNavigation: { label: string; path: string; Icon: LucideIcon }[] = [
    { label: copy.navHome, path: "/", Icon: House },
    { label: copy.navLevels, path: "/team-details", Icon: Layers },
    { label: copy.navInvest, path: "/invest", Icon: ChartNoAxesCombined },
    { label: copy.navTeam, path: "/team", Icon: UsersRound },
    { label: copy.navAccount, path: "/account", Icon: UserRound },
  ];
  const currentPath = location.split("?")[0];

  async function copyValue(value: string, message: string) {
    try {
      await navigator.clipboard.writeText(value);
      toast({ title: message });
    } catch {
      toast({ title: copy.copyFailed, variant: "destructive" });
    }
  }

  async function shareTo(target: string) {
    const encodedUrl = encodeURIComponent(referralLink);
    const encodedMessage = encodeURIComponent(copy.sharePrompt);
    const destinations: Record<string, string> = {
      x: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedMessage}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      telegram: `https://t.me/share/url?url=${encodedUrl}&text=${encodedMessage}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
      whatsapp: `https://wa.me/?text=${encodedMessage}%20${encodedUrl}`,
    };
    const destination = destinations[target];
    if (destination) {
      window.open(destination, "_blank", "noopener,noreferrer");
      return;
    }
    if (navigator.share) {
      try {
        await navigator.share({ title: "BIT CAPITAL", text: copy.sharePrompt, url: referralLink });
      } catch {
        // The user can dismiss the native share sheet without an error.
      }
      return;
    }
    await copyValue(referralLink, copy.copiedLink);
  }

  return (
    <main className="ielp-home-page ielp-team-page" lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>
      <div className="ielp-home-shell ielp-team-shell">
        <header className="ielp-home-header">
          <a
            className="ielp-home-brand ielp-team-brand"
            href="#/"
            aria-label={`${copy.navHome} BIT CAPITAL`}
            onClick={(event) => {
              event.preventDefault();
              navigate("/");
            }}
          >
            <img src={bitCapitalIcon} alt="BIT CAPITAL" />
            <strong>BIT CAPITAL</strong>
          </a>
          <div className="ielp-home-header__actions">
            <LanguagePicker variant="team" />
            <button
              type="button"
              className="ielp-home-chat-top ielp-team-chat-top"
              onClick={() => openTelegramSupportLink(supportLink)}
              disabled={!supportLink}
              aria-label={t.customerService}
              title={t.customerService}
            >
              <MessageSquare size={17} strokeWidth={2.1} aria-hidden="true" />
            </button>
          </div>
        </header>

        <div className="ielp-team-content">
          <section className="ielp-team-invitation" aria-label={copy.share}>
            <div className="ielp-team-link-row">
              <button
                type="button"
                className="ielp-team-link-value"
                onClick={() => void copyValue(referralLink, copy.copiedLink)}
                aria-label={`${copy.copy}: ${referralLink}`}
                data-testid="text-referral-link"
                dir="ltr"
              >
                {referralLink}
              </button>
              <button
                type="button"
                className="ielp-team-copy-button"
                onClick={() => void copyValue(referralLink, copy.copiedLink)}
                aria-label={`${copy.copy}: ${copy.copiedLink}`}
                data-testid="button-copy-link"
              >
                <Copy size={17} aria-hidden="true" />
              </button>
            </div>
            <div className="ielp-team-link-heading">
              <span>{copy.share}</span>
            </div>
            <div className="ielp-home-socials ielp-team-socials" aria-label={copy.share}>
              {SOCIALS.map((social) => (
                <button
                  type="button"
                  key={social.id}
                  aria-label={social.label}
                  onClick={() => void shareTo(social.id)}
                >
                  <social.Icon size={17} aria-hidden="true" />
                </button>
              ))}
            </div>
          </section>

          {isError && <p className="ielp-team-error" role="alert">{copy.statsUnavailable}</p>}

          <div className="ielp-team-date-row">
            <label className="ielp-team-date-selector">
              <CalendarDays size={18} strokeWidth={2.1} aria-hidden="true" />
              <span>{selectedDate ? displayedDate : copy.chooseDate}</span>
              <input
                type="date"
                value={selectedDate}
                onChange={(event) => setSelectedDate(event.target.value)}
                aria-label={copy.chooseDate}
                data-testid="input-team-date"
              />
            </label>
            {selectedDate && (
              <button
                type="button"
                className="ielp-team-date-clear"
                aria-label={copy.clearDate}
                onClick={(event) => {
                  event.preventDefault();
                  setSelectedDate("");
                }}
              >
                ×
              </button>
            )}
          </div>

          <section className="ielp-team-stats-card" aria-label={copy.commissionDetails}>
            <button
              type="button"
              className="ielp-team-stats-heading"
              onClick={() => navigate("/team-details")}
              aria-label={copy.commissionDetails}
            >
              <span>{copy.commissionDetails}</span>
              <ChevronRight size={17} strokeWidth={2.4} aria-hidden="true" />
            </button>
            <div className="ielp-team-metrics-grid">
              <button
                type="button"
                className="ielp-team-metric"
                onClick={() => navigate("/members")}
                data-testid="button-total-users"
              >
                <span>{copy.teamSize}</span>
                <strong>{totalUsers.toLocaleString(localeForLang(lang))}</strong>
              </button>
              <article className="ielp-team-metric">
                <span>{copy.totalCommission}</span>
                <strong>{formatMoney(stats?.totalCommission)}</strong>
              </article>
              <article className="ielp-team-metric">
                <span>{copy.deposits}</span>
                <strong>{formatMoney(stats?.teamTotalDeposits)}</strong>
              </article>
              <article className="ielp-team-metric">
                <span>{copy.withdrawals}</span>
                <strong>{formatMoney(stats?.teamTotalWithdrawals)}</strong>
              </article>
            </div>
          </section>

          <section className="ielp-team-levels" aria-label={copy.teamSize}>
            {levelCards.map(({ level, count, valid }) => (
              <button
                type="button"
                className="ielp-team-level-card"
                key={level}
                onClick={() => navigate(`/team-details/${level}`)}
                aria-label={`${copy.details}: ${copy.level} ${level}`}
                data-testid={`button-team-level-${level}`}
              >
                <span className="ielp-team-level-title">
                  <span aria-hidden="true">LEV</span> {level}
                </span>
                <span className="ielp-team-level-count">
                  <span>{copy.count}</span>
                  <strong data-testid={`text-team-level-count-${level}`}>
                    {valid.toLocaleString(localeForLang(lang))}/{count.toLocaleString(localeForLang(lang))}
                  </strong>
                </span>
                <ChevronRight className="ielp-team-level-arrow" size={18} strokeWidth={2.5} aria-hidden="true" />
              </button>
            ))}
          </section>
        </div>
      </div>

      <button
        type="button"
        className="ielp-team-support-fab"
        onClick={() => openTelegramSupportLink(supportLink)}
        disabled={!supportLink}
        aria-label={t.customerService}
        title={t.customerService}
        data-testid="button-team-support"
      >
        <img src={bitCapitalIcon} alt="" />
      </button>

      <nav className="ielp-team-bottom-nav" aria-label={copy.navigation}>
        {bottomNavigation.map(({ label, path, Icon }) => (
          <button
            type="button"
            key={path}
            className={currentPath === path ? "is-active" : ""}
            onClick={() => navigate(path)}
            aria-current={currentPath === path ? "page" : undefined}
          >
            <Icon size={19} strokeWidth={2.2} aria-hidden="true" />
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </main>
  );
}