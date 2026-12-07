import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { UsersRound, UserRoundPlus, UserPlus, RotateCw } from "lucide-react";
import type { Lang } from "@/lib/i18n";
import { localeForLang } from "@/lib/i18n";
import "./home-stats.css";

export interface HomeDashboardStats {
  teamRechargeTotal: number;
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
  { key: "teamRechargeTotal", icon: UsersRound, tone: "team" },
  { key: "newToday", icon: UserRoundPlus, tone: "new" },
  { key: "directPartners", icon: UserPlus, tone: "direct" },
] as const;

function useCountEntrance(value: number | undefined, fractionDigits: number) {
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
    const precision = 10 ** fractionDigits;
    const tick = (timestamp: number) => {
      if (start === undefined) start = timestamp;
      const progress = Math.min((timestamp - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayed(Math.round((from + (value - from) * eased) * precision) / precision);
      if (progress < 1) frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [fractionDigits, value]);

  return displayed;
}

function AnimatedNumber({
  value,
  lang,
  tone,
  isLoading,
  fractionDigits = 0,
  leadingPlus = false,
}: {
  value?: number;
  lang: Lang;
  tone: string;
  isLoading: boolean;
  fractionDigits?: number;
  leadingPlus?: boolean;
}) {
  const displayed = useCountEntrance(value, fractionDigits);
  if (value === undefined && !isLoading) {
    return <strong className="home-stats__value">—</strong>;
  }

  return (
    <strong className={`home-stats__value home-stats__value--${tone}${fractionDigits ? " home-stats__value--amount" : ""}`}>
      <bdi dir="ltr">
        {leadingPlus ? "+" : ""}
        {fractionDigits ? "USDT " : ""}
        {new Intl.NumberFormat(localeForLang(lang), {
          minimumFractionDigits: fractionDigits,
          maximumFractionDigits: fractionDigits,
        }).format(displayed ?? value ?? 0)}
      </bdi>
    </strong>
  );
}

export function HomeStats({ lang, labels }: HomeStatsProps) {
  const { data, isLoading, isError, refetch, isFetching } = useQuery<HomeDashboardStats>({
    queryKey: ["/api/home/member-stats"],
    staleTime: 60_000,
  });

  const labelFor = (key: (typeof STAT_ITEMS)[number]["key"]) => {
    if (key === "teamRechargeTotal") return labels.team;
    if (key === "newToday") return labels.newToday;
    return labels.direct;
  };

  return (
    <section className="home-stats" aria-label={`${labels.team} · ${labels.newToday} · ${labels.direct}`}>
      {STAT_ITEMS.map(({ key, icon: Icon, tone }) => {
        const value = data?.[key];
        const safeValue = typeof value === "number" && Number.isFinite(value) ? value : undefined;
        const fractionDigits = key === "teamRechargeTotal" ? 2 : 0;
        return (
          <article className="home-stats__card" key={key} aria-busy={isLoading}>
            <span className="home-stats__icon" aria-hidden="true">
              <Icon size={18} strokeWidth={2} />
            </span>
            <div className="home-stats__details">
              <span className="home-stats__label">{labelFor(key)}</span>
              <AnimatedNumber
                value={safeValue}
                lang={lang}
                tone={tone}
                isLoading={isLoading}
                fractionDigits={fractionDigits}
                leadingPlus={key === "newToday"}
              />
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
