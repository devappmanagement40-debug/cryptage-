import { useState, type CSSProperties } from "react";
import { Link } from "wouter";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, BadgeCheck, CalendarClock, Check, CircleDollarSign, WalletCards } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { localeForLang, useI18n, type Lang } from "@/lib/i18n";
import { apiRequest } from "@/lib/queryClient";
import bitCapitalIcon from "@/assets/bit-capital-landing-icon.png";
import { LanguagePicker } from "@/components/language-picker";
import { FloatingSupport } from "@/components/floating-support";
import "./products.css";
import "./placements.css";

type PlacementStatus = "active" | "claimable" | "claimed";

type Placement = {
  id: number;
  productId: number;
  productName: string;
  imageUrl: string | null;
  cardColor: string | null;
  principalUsdt: string;
  purchasedAt: string;
  maturesAt: string;
  daysRemaining: number;
  status: PlacementStatus;
  claimedAt: string | null;
};

type PlacementCopy = {
  title: string;
  secure: string;
  invested: string;
  readyToClaim: string;
  positions: string;
  all: string;
  active: string;
  claimable: string;
  claimed: string;
  principal: string;
  purchased: string;
  maturity: string;
  remaining: string;
  days: string;
  day: string;
  claim: string;
  claiming: string;
  claimHint: string;
  claimedOn: string;
  claimSuccess: string;
  loadError: string;
  retry: string;
  emptyTitle: string;
  emptyFiltered: string;
  unknownDate: string;
  claimFailure: string;
};

const COPY: Record<Lang, PlacementCopy> = {
  fr: {
    title: "Mes placements",
    secure: "Compte membre sécurisé",
    invested: "Capital en placement",
    readyToClaim: "Disponible à réclamer",
    positions: "Placements",
    all: "Tous",
    active: "En cours",
    claimable: "À réclamer",
    claimed: "Réclamé",
    principal: "Capital",
    purchased: "Souscrit le",
    maturity: "Échéance",
    remaining: "Temps restant",
    days: "jours",
    day: "jour",
    claim: "Réclamer",
    claiming: "Traitement…",
    claimHint: "Crédité sur le solde des gains USDT",
    claimedOn: "Réclamé le",
    claimSuccess: "Réclamation confirmée",
    loadError: "Vos placements ne peuvent pas être chargés pour le moment.",
    retry: "Réessayer",
    emptyTitle: "Aucun placement pour le moment",
    emptyFiltered: "Aucun placement ne correspond à ce filtre.",
    unknownDate: "Date indisponible",
    claimFailure: "La réclamation n’a pas abouti. Veuillez réessayer.",
  },
  en: {
    title: "My placements",
    secure: "Secure member account",
    invested: "Capital on term",
    readyToClaim: "Ready to claim",
    positions: "Placements",
    all: "All",
    active: "Active",
    claimable: "Claimable",
    claimed: "Claimed",
    principal: "Principal",
    purchased: "Purchased",
    maturity: "Maturity",
    remaining: "Time remaining",
    days: "days",
    day: "day",
    claim: "Claim funds",
    claiming: "Processing…",
    claimHint: "Principal credited to your USDT earnings balance",
    claimedOn: "Claimed",
    claimSuccess: "Claim confirmed",
    loadError: "Your placements could not be loaded right now.",
    retry: "Try again",
    emptyTitle: "No placements yet",
    emptyFiltered: "No placements match this filter.",
    unknownDate: "Date unavailable",
    claimFailure: "The claim could not be completed. Please try again.",
  },
  ar: {
    title: "استثماراتي",
    secure: "حساب عضو آمن",
    invested: "رأس المال المستثمر",
    readyToClaim: "متاح للمطالبة",
    positions: "الاستثمارات",
    all: "الكل",
    active: "نشط",
    claimable: "متاح",
    claimed: "تمت المطالبة",
    principal: "رأس المال",
    purchased: "تاريخ الشراء",
    maturity: "الاستحقاق",
    remaining: "الوقت المتبقي",
    days: "أيام",
    day: "يوم",
    claim: "مطالبة بالأموال",
    claiming: "جارٍ المعالجة…",
    claimHint: "يُضاف رأس المال إلى رصيد أرباح USDT",
    claimedOn: "تاريخ المطالبة",
    claimSuccess: "تم تأكيد المطالبة",
    loadError: "تعذر تحميل استثماراتك في الوقت الحالي.",
    retry: "إعادة المحاولة",
    emptyTitle: "لا توجد استثمارات بعد",
    emptyFiltered: "لا توجد استثمارات تطابق هذا التصفية.",
    unknownDate: "التاريخ غير متاح",
    claimFailure: "تعذرت المطالبة. يرجى المحاولة مرة أخرى.",
  },
  zh: {
    title: "我的投资",
    secure: "安全会员账户",
    invested: "定期投资本金",
    readyToClaim: "可领取金额",
    positions: "笔投资",
    all: "全部",
    active: "进行中",
    claimable: "可领取",
    claimed: "已领取",
    principal: "本金",
    purchased: "购买日期",
    maturity: "到期日期",
    remaining: "剩余时间",
    days: "天",
    day: "天",
    claim: "领取资金",
    claiming: "处理中…",
    claimHint: "本金将计入您的 USDT 收益余额",
    claimedOn: "领取日期",
    claimSuccess: "领取已确认",
    loadError: "暂时无法加载您的投资。",
    retry: "重试",
    emptyTitle: "暂无投资",
    emptyFiltered: "没有符合此筛选条件的投资。",
    unknownDate: "日期不可用",
    claimFailure: "领取未能完成，请重试。",
  },
  es: {
    title: "Mis inversiones",
    secure: "Cuenta de miembro segura",
    invested: "Capital invertido",
    readyToClaim: "Disponible para reclamar",
    positions: "Inversiones",
    all: "Todas",
    active: "Activas",
    claimable: "Disponibles",
    claimed: "Reclamadas",
    principal: "Capital",
    purchased: "Compra",
    maturity: "Vencimiento",
    remaining: "Tiempo restante",
    days: "días",
    day: "día",
    claim: "Reclamar fondos",
    claiming: "Procesando…",
    claimHint: "El capital se abonará a tu saldo de ganancias en USDT",
    claimedOn: "Reclamada",
    claimSuccess: "Reclamación confirmada",
    loadError: "No se pudieron cargar tus inversiones ahora.",
    retry: "Reintentar",
    emptyTitle: "Aún no tienes inversiones",
    emptyFiltered: "Ninguna inversión coincide con este filtro.",
    unknownDate: "Fecha no disponible",
    claimFailure: "No se pudo completar la reclamación. Inténtalo de nuevo.",
  },
  pt: {
    title: "Meus investimentos",
    secure: "Conta de membro segura",
    invested: "Capital aplicado",
    readyToClaim: "Disponível para resgate",
    positions: "Investimentos",
    all: "Todos",
    active: "Ativos",
    claimable: "Disponíveis",
    claimed: "Resgatados",
    principal: "Capital",
    purchased: "Compra",
    maturity: "Vencimento",
    remaining: "Tempo restante",
    days: "dias",
    day: "dia",
    claim: "Resgatar valor",
    claiming: "Processando…",
    claimHint: "O capital será creditado no seu saldo de ganhos em USDT",
    claimedOn: "Resgatado em",
    claimSuccess: "Resgate confirmado",
    loadError: "Não foi possível carregar seus investimentos agora.",
    retry: "Tentar novamente",
    emptyTitle: "Nenhum investimento ainda",
    emptyFiltered: "Nenhum investimento corresponde a este filtro.",
    unknownDate: "Data indisponível",
    claimFailure: "Não foi possível concluir o resgate. Tente novamente.",
  },
  de: {
    title: "Meine Anlagen",
    secure: "Geschütztes Mitgliederkonto",
    invested: "Angelegtes Kapital",
    readyToClaim: "Zur Auszahlung bereit",
    positions: "Anlagen",
    all: "Alle",
    active: "Aktiv",
    claimable: "Auszahlbar",
    claimed: "Ausgezahlt",
    principal: "Kapital",
    purchased: "Abgeschlossen",
    maturity: "Fälligkeit",
    remaining: "Verbleibende Zeit",
    days: "Tage",
    day: "Tag",
    claim: "Betrag auszahlen",
    claiming: "Wird verarbeitet…",
    claimHint: "Das Kapital wird Ihrem USDT-Ertragsguthaben gutgeschrieben",
    claimedOn: "Ausgezahlt am",
    claimSuccess: "Auszahlung bestätigt",
    loadError: "Ihre Anlagen konnten gerade nicht geladen werden.",
    retry: "Erneut versuchen",
    emptyTitle: "Noch keine Anlagen",
    emptyFiltered: "Keine Anlage entspricht diesem Filter.",
    unknownDate: "Datum nicht verfügbar",
    claimFailure: "Die Auszahlung konnte nicht abgeschlossen werden. Bitte erneut versuchen.",
  },
  sw: {
    title: "Uwekezaji wangu",
    secure: "Akaunti salama ya mwanachama",
    invested: "Mtaji uliowekezwa",
    readyToClaim: "Tayari kudaiwa",
    positions: "Uwekezaji",
    all: "Zote",
    active: "Unaendelea",
    claimable: "Unaodaiwa",
    claimed: "Umelipwa",
    principal: "Mtaji",
    purchased: "Ulinunuliwa",
    maturity: "Ukomavu",
    remaining: "Muda uliobaki",
    days: "siku",
    day: "siku",
    claim: "Dai fedha",
    claiming: "Inachakatwa…",
    claimHint: "Mtaji utaongezwa kwenye salio lako la mapato ya USDT",
    claimedOn: "Imedaiwa",
    claimSuccess: "Dai limethibitishwa",
    loadError: "Uwekezaji wako hauwezi kupakiwa kwa sasa.",
    retry: "Jaribu tena",
    emptyTitle: "Bado hakuna uwekezaji",
    emptyFiltered: "Hakuna uwekezaji unaolingana na kichujio hiki.",
    unknownDate: "Tarehe haipatikani",
    claimFailure: "Dai halijakamilika. Tafadhali jaribu tena.",
  },
};

type Filter = "all" | PlacementStatus;

function formatAmount(amount: string | number, locale: string) {
  const value = Number(amount);
  return (Number.isFinite(value) ? value : 0).toLocaleString(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 8,
  });
}

function formatDate(value: string | null, locale: string, fallback: string) {
  if (!value) return fallback;
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? fallback
    : date.toLocaleDateString(locale, { year: "numeric", month: "short", day: "numeric" });
}

export default function PlacementsPage() {
  const { user, refreshUser } = useAuth();
  const { lang, t } = useI18n();
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<Filter>("all");
  const [notice, setNotice] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const copy = COPY[lang];
  const locale = localeForLang(lang);

  const { data: placements = [], isLoading, isError, refetch } = useQuery<Placement[]>({
    queryKey: ["/api/user/placements"],
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
  });

  const claimMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await apiRequest("POST", `/api/user/placements/${id}/claim`);
      return response.json() as Promise<{ success: true; amountUsdt: string }>;
    },
    onSuccess: async (result) => {
      await queryClient.invalidateQueries({ queryKey: ["/api/user/placements"] });
      await refreshUser();
      setNotice({
        type: "success",
        message: `${copy.claimSuccess} · ${formatAmount(result.amountUsdt, locale)} USDT`,
      });
    },
    onError: (error: Error) => {
      setNotice({ type: "error", message: error.message || copy.claimFailure });
    },
  });

  if (!user) return null;

  const activeCapital = placements
    .filter((placement) => placement.status === "active" || placement.status === "claimable")
    .reduce((total, placement) => total + (Number(placement.principalUsdt) || 0), 0);
  const claimableCapital = placements
    .filter((placement) => placement.status === "claimable")
    .reduce((total, placement) => total + (Number(placement.principalUsdt) || 0), 0);
  const visiblePlacements = filter === "all"
    ? placements
    : placements.filter((placement) => placement.status === filter);
  const statusLabel = (status: PlacementStatus) => {
    if (status === "claimable") return copy.claimable;
    if (status === "claimed") return copy.claimed;
    return copy.active;
  };

  return (
    <main className="ielp-home-page bc-catalog-page bit-placements" lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>
      <div className="ielp-home-shell diamant-invest-shell bc-catalog-shell">
        <header className="ielp-home-header diamant-invest-header bc-catalog-header">
          <Link className="diamant-invest-brand" href="/" aria-label="BIT CAPITAL">
            <img src={bitCapitalIcon} alt="BIT CAPITAL" />
          </Link>
          <div className="bc-member-note"><span>{copy.secure}</span></div>
          <div className="ielp-home-header__actions"><LanguagePicker variant="home" /></div>
        </header>

      <div className="bit-placements__content bc-catalog-content">
        <section className="bit-placements__intro" aria-labelledby="placements-title">
          <div>
            <h1 className="bit-placements__title" id="placements-title">{copy.title}</h1>
          </div>
        </section>

        {!isLoading && !isError && (
          <section className="bit-placements__summary" aria-label={copy.title}>
            <div className="bit-placements__metric">
              <span className="bit-placements__metric-label">{copy.invested}</span>
              <strong className="bit-placements__metric-value">
                {formatAmount(activeCapital, locale)} <small>USDT</small>
              </strong>
            </div>
            <div className="bit-placements__metric">
              <span className="bit-placements__metric-label">{copy.readyToClaim}</span>
              <strong className="bit-placements__metric-value">
                {formatAmount(claimableCapital, locale)} <small>USDT</small>
              </strong>
            </div>
            <div className="bit-placements__metric">
              <span className="bit-placements__metric-label">{copy.positions}</span>
              <strong className="bit-placements__metric-value">
                {placements.length.toLocaleString(locale)}
              </strong>
            </div>
          </section>
        )}

        {notice && (
          <div
            className={`bit-placements__notice bit-placements__notice--${notice.type}`}
            role={notice.type === "error" ? "alert" : "status"}
            aria-live="polite"
          >
            {notice.type === "success"
              ? <BadgeCheck size={18} aria-hidden="true" />
              : <AlertCircle size={18} aria-hidden="true" />}
            <span>{notice.message}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              aria-label={t.cancel}
              className="ms-auto rounded px-1 font-bold"
            >
              ×
            </button>
          </div>
        )}

        <section aria-label={copy.title}>
          {!isLoading && !isError && placements.length > 0 && (
            <div className="bit-placements__toolbar bc-catalog-intro">
              <div className="bit-placements__filters" role="group" aria-label={copy.title}>
                {(["all", "active", "claimable", "claimed"] as Filter[]).map((option) => (
                  <button
                    key={option}
                    type="button"
                    className="bit-placements__filter"
                    aria-pressed={filter === option}
                    onClick={() => setFilter(option)}
                  >
                    {option === "all" ? copy.all : statusLabel(option)}
                  </button>
                ))}
              </div>
            </div>
          )}

          {isLoading ? (
            <div className="bit-placements__list" role="status" aria-label={t.loading} aria-busy="true">
              {[0, 1, 2].map((item) => (
                <div className="bit-placements__skeleton" key={item}>
                  <div className="bit-placements__shimmer bit-placements__shimmer--image" />
                  <div className="bit-placements__shimmer-lines">
                    <div className="bit-placements__shimmer bit-placements__shimmer-line" />
                    <div className="bit-placements__shimmer bit-placements__shimmer-line" />
                    <div className="bit-placements__shimmer bit-placements__shimmer-line" />
                  </div>
                  <div className="bit-placements__shimmer bit-placements__shimmer--button" />
                </div>
              ))}
            </div>
          ) : isError ? (
            <div className="bit-placements__error" role="alert" data-testid="placements-load-error">
              <AlertCircle className="mx-auto mb-3" size={27} aria-hidden="true" />
              <h2>{copy.loadError}</h2>
              <button
                type="button"
                className="bit-placements__retry"
                onClick={() => void refetch()}
                data-testid="button-retry-placements"
              >
                {copy.retry}
              </button>
            </div>
          ) : placements.length === 0 ? (
            <div className="bit-placements__empty" data-testid="placements-empty-state">
              <div className="bit-placements__empty-mark"><WalletCards size={24} aria-hidden="true" /></div>
              <h2>{copy.emptyTitle}</h2>
            </div>
          ) : visiblePlacements.length === 0 ? (
            <div className="bit-placements__empty" data-testid="placements-filter-empty">
              <div className="bit-placements__empty-mark"><CircleDollarSign size={24} aria-hidden="true" /></div>
              <h2>{copy.emptyFiltered}</h2>
            </div>
          ) : (
            <div className="bit-placements__list bc-catalog-grid">
              {visiblePlacements.map((placement, index) => {
                const pending = claimMutation.isPending && claimMutation.variables === placement.id;
                const days = Math.max(0, Number(placement.daysRemaining) || 0);
                return (
                  <article
                    key={placement.id}
                    className="bit-placements__card diamant-invest-product-card is-catalog"
                    style={{
                      animationDelay: `${Math.min(index, 5) * 45}ms`,
                      "--placement-tint": placement.cardColor || "#e9edf3",
                    } as CSSProperties}
                    data-testid={`placement-card-${placement.id}`}
                  >
                    <div className="bit-placements__product-image">
                      {placement.imageUrl
                        ? <img src={placement.imageUrl} alt="" loading="lazy" />
                        : <span className="bit-placements__image-fallback" aria-hidden="true">B</span>}
                    </div>
                    <div className="bit-placements__product-info">
                      <div className="bit-placements__card-heading">
                        <h3 className="bit-placements__product-name">{placement.productName}</h3>
                        <span className={`bit-placements__status bit-placements__status--${placement.status}`}>
                          {placement.status === "claimed"
                            ? <Check size={12} aria-hidden="true" />
                            : placement.status === "claimable"
                              ? <CircleDollarSign size={12} aria-hidden="true" />
                              : <CalendarClock size={12} aria-hidden="true" />}
                          {statusLabel(placement.status)}
                        </span>
                      </div>
                      <dl className="bit-placements__detail-grid">
                        <div className="bit-placements__detail">
                          <dt>{copy.principal}</dt>
                          <dd className="bit-placements__principal">{formatAmount(placement.principalUsdt, locale)} USDT</dd>
                        </div>
                        <div className="bit-placements__detail">
                          <dt>{copy.purchased}</dt>
                          <dd>{formatDate(placement.purchasedAt, locale, copy.unknownDate)}</dd>
                        </div>
                        <div className="bit-placements__detail">
                          <dt>{placement.status === "claimed" ? copy.claimedOn : copy.maturity}</dt>
                          <dd>{formatDate(placement.status === "claimed" ? placement.claimedAt : placement.maturesAt, locale, copy.unknownDate)}</dd>
                        </div>
                        {placement.status === "active" && (
                          <div className="bit-placements__detail">
                            <dt>{copy.remaining}</dt>
                            <dd>{days} {days === 1 ? copy.day : copy.days}</dd>
                          </div>
                        )}
                      </dl>
                    </div>
                    {placement.status === "claimable" && (
                      <div className="bit-placements__action">
                          <button
                            type="button"
                            className="bit-placements__claim"
                            disabled={claimMutation.isPending}
                            onClick={() => {
                              setNotice(null);
                              claimMutation.mutate(placement.id);
                            }}
                            aria-label={`${copy.claim}: ${placement.productName}, ${formatAmount(placement.principalUsdt, locale)} USDT`}
                            data-testid={`button-claim-placement-${placement.id}`}
                          >
                            {pending ? copy.claiming : <><CircleDollarSign size={15} aria-hidden="true" />{copy.claim}</>}
                          </button>
                          <span className="bit-placements__claim-caption">{copy.claimHint}</span>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
        <FloatingSupport placement="home" />
      </div>
    </main>
  );
}
