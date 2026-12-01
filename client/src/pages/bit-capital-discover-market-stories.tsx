import type { KeyboardEvent } from "react";
import type { Lang } from "@/lib/i18n";
import { BitCapitalMarketTicker } from "./bit-capital-market-ticker";
import { storyRegions, testimonialStories } from "./bit-capital-testimonial-stories";
import "./bit-capital-discover-market-stories.css";

const countryFlagAssets = import.meta.glob<string>(
  "./bit-capital-country-flags/*.svg",
  { eager: true, query: "?url", import: "default" },
);

type BitCapitalDiscoverMarketSectionProps = {
  lang: Lang;
  eyebrow: string;
  intro: string;
};

type BitCapitalDiscoverTestimonialsSectionProps = {
  lang: Lang;
  eyebrow: string;
  title: string;
  intro: string;
};

function CountryFlag({ code }: { code: string }) {
  const assetPath = `./bit-capital-country-flags/${code.toLowerCase()}.svg`;
  return <img className="bc-discover-stories__flag" src={countryFlagAssets[assetPath]} alt="" aria-hidden="true" />;
}

function initialsFor(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toLocaleUpperCase();
}

export function BitCapitalDiscoverMarketSection({ lang, eyebrow, intro }: BitCapitalDiscoverMarketSectionProps) {
  const direction = lang === "ar" ? "rtl" : "ltr";
  const onTickerKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const viewport = event.currentTarget.querySelector<HTMLElement>(".bit-capital-market-ticker__viewport");
    const amount = Math.max(230, Math.round((viewport?.clientWidth ?? 320) * 0.72));
    viewport?.scrollBy({
      left: event.key === "ArrowLeft" ? -amount : amount,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  };

  return (
    <section className="bc-discover-stories" lang={lang} dir={direction} aria-label={eyebrow}>
      <div className="bc-discover-stories__market">
        <div className="bc-discover-stories__market-inner">
          <div className="bc-discover-stories__market-copy">
            <p className="bc-discover-stories__eyebrow"><span aria-hidden="true" />{eyebrow}</p>
            <p className="bc-discover-stories__market-intro">{intro}</p>
          </div>
          <div
            className="bc-discover-stories__ticker-frame"
            role="region"
            tabIndex={0}
            aria-label={eyebrow}
            onKeyDown={onTickerKeyDown}
          >
            <BitCapitalMarketTicker lang={lang} />
          </div>
          <span className="bc-discover-stories__market-index" aria-hidden="true">01 <i /></span>
        </div>
      </div>

    </section>
  );
}

export function BitCapitalDiscoverTestimonialsSection({
  lang,
  eyebrow,
  title,
  intro,
}: BitCapitalDiscoverTestimonialsSectionProps) {
  const direction = lang === "ar" ? "rtl" : "ltr";
  const onCarouselKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const amount = Math.max(250, Math.round(event.currentTarget.clientWidth * 0.72));
    event.currentTarget.scrollBy({
      left: event.key === "ArrowLeft" ? -amount : amount,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  };

  return (
    <section className="bc-discover-stories" lang={lang} dir={direction}>
      <section className="bc-discover-stories__testimonials" aria-labelledby="bc-discover-stories-title">
        <div className="bc-discover-stories__testimonial-heading">
          <div className="bc-discover-stories__testimonial-copy">
            <p className="bc-discover-stories__eyebrow"><span aria-hidden="true" />{eyebrow}</p>
            <h2 id="bc-discover-stories-title">{title}</h2>
            <p className="bc-discover-stories__testimonial-intro">{intro}</p>
          </div>
          <span className="bc-discover-stories__testimonial-mark" aria-hidden="true">BIT <strong>CAPITAL</strong><i /></span>
        </div>

        <div
          className="bc-discover-stories__viewport"
          role="region"
          tabIndex={0}
          dir="ltr"
          aria-label={title}
          onKeyDown={onCarouselKeyDown}
        >
          <div className="bc-discover-stories__track" dir="ltr">
            {[false, true].map((isDuplicate) => (
              <div
                className="bc-discover-stories__set"
                key={isDuplicate ? "duplicate" : "original"}
                aria-hidden={isDuplicate}
              >
                {testimonialStories.map((story) => (
                  <article
                    className="bc-discover-stories__card"
                    key={`${isDuplicate ? "copy-" : ""}${story.name}`}
                    lang={lang}
                    dir={direction}
                  >
                    <div className="bc-discover-stories__person">
                      <span className="bc-discover-stories__monogram" aria-hidden="true">{initialsFor(story.name)}</span>
                      <div className="bc-discover-stories__identity">
                        <h3>{story.name}</h3>
                        <p className="bc-discover-stories__place">
                          <CountryFlag code={story.countryCode} />
                          <span>{story.country[lang]}</span>
                          <span aria-hidden="true">·</span>
                          <span>{storyRegions[story.region][lang]}</span>
                        </p>
                      </div>
                    </div>
                    <p className="bc-discover-stories__quote">{story.quote[lang]}</p>
                    <span className="bc-discover-stories__card-rule" aria-hidden="true" />
                  </article>
                ))}
              </div>
            ))}
          </div>
        </div>
        <div className="bc-discover-stories__rail" aria-hidden="true"><span /><i /></div>
      </section>
    </section>
  );
}
