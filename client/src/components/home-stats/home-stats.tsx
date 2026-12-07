import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { UsersRound, UserRoundPlus, UserPlus, RotateCw } from "lucide-react";
import type { Lang } from "@/lib/i18n";
import { localeForLang } from "@/lib/i18n";
import "./home-stats.css";

export interface HomeDashboardStats {
  teamCount: number;
  newToday: number;
  directPartners: number;
}

interface HomeStatsLabels {
  team: string;
  newToday: string;
  direct: string;
  unavailable: string;
  retry: string;
}

interface HomeStatsProps {
  lang: Lang;
  labels: HomeStatsLabels;
}

const STAT_ITEMS = [
  { key: "teamCount", icon: UsersRound, tone: "team" },
  { key: "newToday", icon: UserRoundPlus, tone: "new" },
  { key: "directPartners", icon: UserPlus, tone: "direct" },
] as const;

function useCountEntrance(value: number | undefined) {
  const [displayed, setDisplayed] = useState<number | undefined>(undefined);

  useEffect(() => {
    if (value === undefined || !Number.isFinite(value)) {
      setDisplayed(undefined);
      return;
    }

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      setDisplayed(value);
      return;
    }

    let frame = 0;
    let start: number | undefined;
    const duration = 520;
    const from = 0;
    const tick = (timestamp: number) => {
      if (start === undefined) start = timestamp;
      const progress = Math.min((timestamp - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayed(Math.round(from + (value - from) * eased));
      if (progress < 1) frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [value]);

  return displayed;
}

function AnimatedNumber({
  value,
  lang,
  tone,
  isLoading,
}: {
  value?: number;
  lang: Lang;
  tone: string;
  isLoading: boolean;
}) {
  const displayed = useCountEntrance(value);
  if (value === undefined) {
    return isLoading
      ? <span className="home-stats__skeleton" aria-hidden="true" />
      : <strong className="home-stats__value">—</strong>;
  }

  return (
    <strong className={`home-stats__value home-stats__value--${tone}`}>
      {new Intl.NumberFormat(localeForLang(lang), { maximumFractionDigits: 0 }).format(displayed ?? 0)}
    </strong>
  );
}

export function HomeStats({ lang, labels }: HomeStatsProps) {
  const { data, isLoading, isError, refetch, isFetching } = useQuery<HomeDashboardStats>({
    queryKey: ["/api/home/member-stats"],
    staleTime: 60_000,
  });

  const labelFor = (key: (typeof STAT_ITEMS)[number]["key"]) => {
    if (key === "teamCount") return labels.team;
    if (key === "newToday") return labels.newToday;
    return labels.direct;
  };

  return (
    <section className="home-stats" aria-label={`${labels.team} · ${labels.newToday} · ${labels.direct}`}>
      {STAT_ITEMS.map(({ key, icon: Icon, tone }) => {
        const value = data?.[key];
        const safeValue = typeof value === "number" && Number.isFinite(value) ? value : undefined;
        return (
          <article className="home-stats__card" key={key} aria-busy={isLoading}>
            <span className="home-stats__icon" aria-hidden="true">
              <Icon size={18} strokeWidth={2} />
            </span>
            <div className="home-stats__details">
              <span className="home-stats__label">{labelFor(key)}</span>
            <AnimatedNumber value={safeValue} lang={lang} tone={tone} isLoading={isLoading} />
            </div>
            <span className={`home-stats__accent home-stats__accent--${tone}`} aria-hidden="true" />
          </article>
        );
      })}
      {isError && (
        <div className="home-stats__error" role="alert">
          <span>{labels.unavailable}</span>
          <button
            className="home-stats__retry"
            type="button"
            onClick={() => void refetch()}
            disabled={isFetching}
          >
            <RotateCw size={13} aria-hidden="true" />
            {" "}{labels.retry}
          </button>
        </div>
      )}
    </section>
  );
}
