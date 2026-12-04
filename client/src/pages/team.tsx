import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { CalendarDays, ChevronRight, Copy, Send, UsersRound } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { localeForLang, useI18n, type Lang } from "@/lib/i18n";
import { withAdditionalLocales } from "@/lib/additional-locales";
import { useToast } from "@/hooks/use-toast";
import { buildInvitationUrl } from "@/lib/opaque-routes";
import { LanguagePicker } from "@/components/language-picker";
import { FloatingSupport } from "@/components/floating-support";
import bitCapitalIcon from "@/assets/bit-capital-landing-icon.png";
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
    chooseDate: "Choisissez une date",
    clearDate: "Effacer la date",
    selectionPeriod: "Période de sélection",
    teamSize: "Taille de l'équipe",
    deposits: "Recharge d'équipe",
    withdrawals: "Retraits d'équipe",
    newMembers: "Nouveaux membres",
    rechargedMembers: "Membres rechargés",
    count: "Validés / total",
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
    chooseDate: "Choose a date",
    clearDate: "Clear date",
    selectionPeriod: "Selected period",
    teamSize: "Team size",
    deposits: "Team deposits",
    withdrawals: "Team withdrawals",
    newMembers: "New members",
    rechargedMembers: "Members who deposited",
    count: "Valid / total",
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
    chooseDate: "اختر تاريخًا",
    clearDate: "مسح التاريخ",
    selectionPeriod: "الفترة المحددة",
    teamSize: "حجم الفريق",
    deposits: "إيداعات الفريق",
    withdrawals: "سحوبات الفريق",
    newMembers: "أعضاء جدد",
    rechargedMembers: "الأعضاء الذين أودعوا",
    count: "الصالح / الإجمالي",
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
    chooseDate: "选择日期",
    clearDate: "清除日期",
    selectionPeriod: "所选期间",
    teamSize: "团队规模",
    deposits: "团队充值",
    withdrawals: "团队提现",
    newMembers: "新成员",
    rechargedMembers: "已充值成员",
    count: "有效 / 总计",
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
  { id: "x", label: "X", mark: "𝕏" },
  { id: "facebook", label: "Facebook", mark: "f" },
  { id: "telegram", label: "Telegram", mark: "" },
  { id: "linkedin", label: "LinkedIn", mark: "in" },
  { id: "whatsapp", label: "WhatsApp", mark: "☎" },
  { id: "instagram", label: "Instagram", mark: "◎" },
  { id: "tiktok", label: "TikTok", mark: "♪" },
  { id: "native", label: "Share", mark: "" },
] as const;

function formatMoney(value: unknown) {
  const amount = Number(value);
  return `USDT ${numberFormat.format(Number.isFinite(amount) ? amount : 0)}`;
}

function formatPercentage(value: unknown, lang: Lang) {
  if (value === undefined || value === null || value === "") return "—";
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "—";
  return `${amount.toLocaleString(localeForLang(lang), { maximumFractionDigits: 2 })}%`;
}

export default function TeamPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { lang } = useI18n();
  const [, navigate] = useLocation();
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
  const { data: settings } = useQuery<Record<string, string>>({
    queryKey: ["/api/settings"],
    refetchInterval: 15_000,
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
  const levelCommissions = [
    stats?.level1Commission || 0,
    stats?.level2Commission || 0,
    stats?.level3Commission || 0,
    stats?.level4Commission || 0,
  ];
  const levelCards = levelCounts.map((count, index) => ({
    level: index + 1,
    count,
    valid: levelValidCounts[index],
    bonus: levelCommissions[index],
  }));
  const referralRates = [
    { level: 1, value: settings?.level1Commission },
    { level: 2, value: settings?.level2Commission },
    { level: 3, value: settings?.level3Commission },
    { level: 4, value: settings?.level4Commission },
  ];
  const totalUsers = [
    allStats?.level1Count ?? stats?.level1Count ?? 0,
    allStats?.level2Count ?? stats?.level2Count ?? 0,
    allStats?.level3Count ?? stats?.level3Count ?? 0,
    allStats?.level4Count ?? stats?.level4Count ?? 0,
  ].reduce((total, count) => total + count, 0);
  const newMembers = levelCounts.reduce((total, count) => total + count, 0);
  const rechargedMembers = levelValidCounts.reduce((total, count) => total + count, 0);
  const displayedDate = selectedDate
    ? new Intl.DateTimeFormat(lang, { day: "numeric", month: "long", year: "numeric" })
      .format(new Date(`${selectedDate}T12:00:00`))
    : copy.selectionPeriod;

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
            aria-label="BIT CAPITAL accueil"
            onClick={(event) => {
              event.preventDefault();
              navigate("/");
            }}
          >
            <img src={bitCapitalIcon} alt="BIT CAPITAL" />
          </a>
          <div className="ielp-home-header__actions">
            <LanguagePicker variant="home" />
          </div>
        </header>

        <div className="ielp-team-content">
          <section className="ielp-team-invitation" aria-label={copy.invitationCode}>
            <p className="ielp-team-label">{copy.invitationCode}</p>
            <div className="ielp-team-code-row">
              <div className="ielp-team-code" data-testid="text-referral-code">{referralCode}</div>
              <button
                type="button"
                className="ielp-team-copy-button"
                onClick={() => void copyValue(referralCode, copy.copiedCode)}
                aria-label={`${copy.copy}: ${copy.invitationCode}`}
                data-testid="button-copy-code"
              >
                <Copy size={17} aria-hidden="true" />
              </button>
            </div>

            <div className="ielp-team-link-heading">
              <span>{copy.sharePrompt}</span>
            </div>
            <div className="ielp-team-link-row">
              <button
                type="button"
                className="ielp-team-link-value"
                onClick={() => void copyValue(referralLink, copy.copiedLink)}
                aria-label={`${copy.copy}: ${referralLink}`}
                data-testid="text-referral-link"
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
            <div className="ielp-home-socials ielp-team-socials" aria-label={copy.share}>
              {SOCIALS.map((social) => (
                <button
                  type="button"
                  key={social.id}
                  aria-label={social.label}
                  onClick={() => void shareTo(social.id)}
                >
                  {social.id === "telegram" ? (
                    <Send size={18} strokeWidth={2.3} aria-hidden="true" />
                  ) : social.id === "native" ? (
                    <UsersRound size={19} strokeWidth={1.8} aria-hidden="true" />
                  ) : (
                    <span className={`ielp-social-${social.id}`}>{social.mark}</span>
                  )}
                </button>
              ))}
            </div>
          </section>

          {isError && <p className="ielp-team-error" role="alert">{copy.statsUnavailable}</p>}

          <section className="ielp-team-stats-card" aria-label={copy.selectionPeriod}>
            <div className="ielp-team-period-row">
              <label className="ielp-team-date-selector">
                <CalendarDays size={20} strokeWidth={2.1} aria-hidden="true" />
                <span>
                  <strong>{copy.selectionPeriod}</strong>
                  {selectedDate && <small>{displayedDate}</small>}
                </span>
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
                  onClick={() => setSelectedDate("")}
                >
                  ×
                </button>
              )}
            </div>

            <div className="ielp-team-metrics-grid">
              <button
                type="button"
                className="ielp-team-metric ielp-team-metric--wide"
                onClick={() => navigate("/members")}
                data-testid="button-total-users"
              >
                <strong>{totalUsers.toLocaleString(localeForLang(lang))}</strong>
                <span>{copy.teamSize}</span>
              </button>
              <article className="ielp-team-metric ielp-team-metric--wide">
                <strong>{formatMoney(stats?.teamTotalDeposits)}</strong>
                <span>{copy.deposits}</span>
              </article>
              <article className="ielp-team-metric">
                <strong>{newMembers.toLocaleString(localeForLang(lang))}</strong>
                <span>{copy.newMembers}</span>
              </article>
              <article className="ielp-team-metric">
                <strong>{rechargedMembers.toLocaleString(localeForLang(lang))}</strong>
                <span>{copy.rechargedMembers}</span>
              </article>
              <article className="ielp-team-metric">
                <strong>{formatMoney(stats?.teamTotalWithdrawals)}</strong>
                <span>{copy.withdrawals}</span>
              </article>
            </div>
          </section>

          <section className="ielp-team-levels" aria-label={copy.teamSize}>
            {levelCards.map(({ level, count, valid, bonus }) => {
              const rate = referralRates.find((item) => item.level === level)?.value;
              return (
                <button
                  type="button"
                  className="ielp-team-level-card"
                  key={level}
                  onClick={() => navigate(`/team-details/${level}`)}
                  aria-label={`${copy.details}: ${copy.level} ${level}`}
                  data-testid={`button-team-level-${level}`}
                >
                  <span className="ielp-team-level-card__identity">
                    <span className="ielp-team-level-heading">
                      <span className="ielp-team-level-index" aria-hidden="true">
                        {String(level).padStart(2, "0")}
                      </span>
                      <span className="ielp-team-level-title">{copy.level} {level}</span>
                    </span>
                    <span className="ielp-team-level-meta">
                      <span className="ielp-team-level-meta-item">
                        <span>{copy.levelRevenue}</span>
                        <strong data-testid={`text-team-level-bonus-${level}`}>{formatMoney(bonus)}</strong>
                      </span>
                      <span className="ielp-team-level-meta-item" data-testid={`team-referral-rate-${level}`}>
                        <span>{copy.referralRates}</span>
                        <strong>{formatPercentage(rate, lang)}</strong>
                      </span>
                    </span>
                  </span>
                  <span className="ielp-team-level-count">
                    <span>{copy.count}</span>
                    <strong data-testid={`text-team-level-count-${level}`}>
                      {valid.toLocaleString(localeForLang(lang))}/{count.toLocaleString(localeForLang(lang))}
                    </strong>
                  </span>
                  <ChevronRight className="ielp-team-level-arrow" size={19} strokeWidth={2.3} aria-hidden="true" />
                </button>
              );
            })}
          </section>
        </div>
      </div>

      <FloatingSupport placement="home" />
    </main>
  );
}