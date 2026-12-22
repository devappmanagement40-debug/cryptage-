import { useEffect, useRef, useState } from "react";
import { Link, useSearch } from "wouter";
import { ArrowDown, ArrowRight, Check, ChevronDown, Menu, ShieldCheck, X } from "lucide-react";
import { LANGUAGES, useI18n } from "@/lib/i18n";
import { LanguageFlag } from "@/components/language-flag";
import { toIndexPath } from "@/lib/opaque-routes";
import { useTelegramSupportLink } from "@/lib/telegram-support";
import { SiTelegram } from "react-icons/si";
import { discoveryCopy } from "./discover/content";
import {
  BitCapitalDiscoverMarketSection,
  BitCapitalDiscoverTestimonialsSection,
} from "./bit-capital-discover-market-stories";
import bitCapitalIcon from "../assets/bit-capital-landing-icon.png";
import heroImage from "../assets/discover/hero.webp";
import planningImage from "../assets/discover/planning.webp";
import technologyImage from "../assets/discover/technology.webp";
import conversationImage from "../assets/discover/conversation.webp";
import marketAssetImage from "@assets/generated_images/bit-capital-markets.webp";
import cryptoAssetImage from "@assets/generated_images/bit-capital-digital-assets.webp";
import otherAssetImage from "@assets/generated_images/bit-capital-investment.webp";
import "./bit-capital-discover.css";

const assetClassImages = [marketAssetImage, cryptoAssetImage, otherAssetImage] as const;

export default function BitCapitalDiscoverPage() {
  const { lang, setLang } = useI18n();
  const t = discoveryCopy[lang];
  const supportLink = useTelegramSupportLink();
  const search = useSearch();
  const [menuOpen, setMenuOpen] = useState(false);
  const [languageOpen, setLanguageOpen] = useState(false);
  const languageRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLElement>(null);
  const direction = lang === "ar" ? "rtl" : "ltr";
  const query = search ? `?${search.replace(/^\?/, "")}` : "";
  const homeHref = toIndexPath(`/${query}`);
  const loginHref = toIndexPath(`/login${query}`);
  const registerHref = toIndexPath(`/register${query}`);

  useEffect(() => {
    const previous = document.title;
    document.title = `${t.navigation.discover} | BIT CAPITAL`;
    return () => { document.title = previous; };
  }, [t.navigation.discover]);

  useEffect(() => {
    if (languageOpen) {
      languageRef.current?.querySelector<HTMLButtonElement>('[aria-checked="true"]')?.focus();
    }
  }, [languageOpen]);

  useEffect(() => {
    if (!languageOpen) return;
    const onPointer = (event: PointerEvent) => {
      if (!languageRef.current?.contains(event.target as Node)) setLanguageOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setLanguageOpen(false);
        languageRef.current?.querySelector<HTMLButtonElement>(".bc-discover__language-trigger")?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointer);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("keydown", onKey);
    };
  }, [languageOpen]);

  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".diamant-route-viewport");
    const elements = viewportRef.current?.querySelectorAll<HTMLElement>("[data-reveal]");
    if (!elements?.length) return;
    if (!("IntersectionObserver" in window)) {
      elements.forEach((element) => element.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { root, threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  const goToSection = (id: string) => {
    const element = viewportRef.current?.querySelector<HTMLElement>(`#${id}`);
    const root = document.querySelector<HTMLElement>(".diamant-route-viewport");
    if (!element || !root) return;
    const top = element.getBoundingClientRect().top - root.getBoundingClientRect().top + root.scrollTop;
    root.scrollTo({ top, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    setMenuOpen(false);
  };
  const goToTop = () => {
    const root = document.querySelector<HTMLElement>(".diamant-route-viewport");
    root?.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  return (
    <main className="bc-discover" lang={lang} dir={direction} ref={viewportRef} data-no-static-translation>
      <a className="bc-discover__skip" href="#bc-discover-main" onClick={(event) => {
        event.preventDefault();
        goToSection("bc-discover-main");
        viewportRef.current?.querySelector<HTMLElement>("#bc-discover-main")?.focus({ preventScroll: true });
      }}>{t.navigation.skip}</a>
      <header className="bc-discover__header">
        <Link className="bc-discover__brand" href={homeHref} aria-label={`BIT CAPITAL — ${t.navigation.home}`}>
          <img src={bitCapitalIcon} alt="" />
          <span>BIT <strong>CAPITAL</strong></span>
        </Link>
        <button className="bc-discover__menu-toggle" type="button" aria-label={menuOpen ? t.navigation.closeMenu : t.navigation.openMenu} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
        <nav className={`bc-discover__nav${menuOpen ? " is-open" : ""}`} aria-label={t.accessibility.mainNavigation}>
          <button className="bc-discover__nav-link" type="button" onClick={() => goToSection("bc-approach")}>{t.navigation.approach}</button>
          <button className="bc-discover__nav-link" type="button" onClick={() => goToSection("bc-offers")}>{t.navigation.offers}</button>
          <button className="bc-discover__nav-link" type="button" onClick={() => goToSection("bc-network")}>{t.navigation.referral}</button>
          <div className="bc-discover__language" ref={languageRef}>
            <button className="bc-discover__language-trigger" type="button" aria-label={t.navigation.chooseLanguage} aria-haspopup="menu" aria-expanded={languageOpen} onClick={() => setLanguageOpen((open) => !open)}>
              <LanguageFlag
                countryCode={LANGUAGES.find((item) => item.code === lang)?.flagCountryCode ?? "fr"}
                className="h-4 w-[22px] rounded-[2px] object-cover"
              />
              <span>{LANGUAGES.find((item) => item.code === lang)?.shortLabel ?? "FR"}</span>
              <ChevronDown size={14} aria-hidden="true" />
            </button>
            {languageOpen && <div className="bc-discover__language-menu" role="menu" aria-label={t.accessibility.languageMenu} onKeyDown={(event) => {
              const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>("button"));
              const current = buttons.indexOf(document.activeElement as HTMLButtonElement);
              let next: number | undefined;
              if (event.key === "ArrowDown") next = (current + 1) % buttons.length;
              if (event.key === "ArrowUp") next = (current - 1 + buttons.length) % buttons.length;
              if (event.key === "Home") next = 0;
              if (event.key === "End") next = buttons.length - 1;
              if (next !== undefined) { event.preventDefault(); buttons[next]?.focus(); }
              if (event.key === "Tab") setLanguageOpen(false);
            }}>
              {LANGUAGES.map((language) => <button key={language.code} lang={language.code} type="button" role="menuitemradio" aria-checked={language.code === lang} onClick={() => {
                setLang(language.code);
                setLanguageOpen(false);
                languageRef.current?.querySelector<HTMLButtonElement>(".bc-discover__language-trigger")?.focus();
              }}>
                <span className="inline-flex items-center gap-2">
                  <LanguageFlag
                    countryCode={language.flagCountryCode}
                    className="h-4 w-[22px] rounded-[2px] object-cover"
                  />
                  {language.nativeName}
                </span>
                {language.code === lang && <Check size={15} aria-hidden="true" />}
              </button>)}
            </div>}
          </div>
          <Link className="bc-discover__login" href={loginHref}>{t.navigation.login}</Link>
        </nav>
        <Link className="bc-discover__join" href={registerHref}>{t.navigation.register}<ArrowRight size={15} aria-hidden="true" /></Link>
      </header>

      <div id="bc-discover-main" tabIndex={-1}>
        <section className="bc-discover__hero" aria-labelledby="bc-hero-title">
          <div className="bc-discover__hero-image" role="img" aria-label={t.hero.imageAlt} style={{ backgroundImage: `url(${heroImage})` }} />
          <div className="bc-discover__hero-shade" />
          <div className="bc-discover__hero-grid" aria-hidden="true" />
          <div className="bc-discover__hero-copy" data-reveal>
            <p className="bc-discover__eyebrow bc-discover__eyebrow--light"><span />{t.hero.eyebrow}</p>
            <h1 id="bc-hero-title">{t.hero.title}<br /><em>{t.hero.titleAccent}</em></h1>
            <p className="bc-discover__hero-body">{t.hero.body}</p>
            <div className="bc-discover__hero-actions">
              <button type="button" className="bc-discover__button bc-discover__button--silver" onClick={() => goToSection("bc-offers")}>{t.hero.primary}<ArrowRight size={17} aria-hidden="true" /></button>
              <button type="button" className="bc-discover__text-link" onClick={() => goToSection("bc-approach")}>{t.hero.secondary}<ArrowDown size={15} aria-hidden="true" /></button>
            </div>
          </div>
          <button className="bc-discover__scroll-cue" type="button" onClick={() => goToSection("bc-approach")} aria-label={t.hero.scrollLabel}><span /><ArrowDown size={14} /></button>
        </section>

        <BitCapitalDiscoverMarketSection
          lang={lang}
          eyebrow={t.markets.eyebrow}
          intro={t.markets.intro}
        />

        <section className="bc-discover__approach bc-section" id="bc-approach" aria-labelledby="bc-approach-title">
          <div className="bc-discover__approach-marker" data-reveal><span>{t.intro.number}</span><i /></div>
          <div className="bc-discover__approach-content" data-reveal>
            <h2 id="bc-approach-title">{t.intro.title}</h2>
            <p>{t.intro.body}</p>
            <aside className="bc-discover__note"><span className="bc-discover__note-rule" /><div><strong>{t.intro.noteTitle}</strong><p>{t.intro.note}</p></div></aside>
          </div>
          <div className="bc-discover__approach-stamp" aria-hidden="true"><span>BIT</span><span>CAPITAL</span><i /></div>
        </section>

        <section className="bc-discover__assets bc-section" id="bc-offers" aria-labelledby="bc-assets-title">
          <div className="bc-discover__section-head" data-reveal>
            <p className="bc-discover__eyebrow"><span />{t.assetClasses.eyebrow}</p>
            <h2 id="bc-assets-title">{t.assetClasses.title}</h2>
            <p>{t.assetClasses.intro}</p>
          </div>
          <div className="bc-discover__asset-list">
            {t.assetClasses.items.map((item, index) => <article className="bc-discover__asset-row" key={item.index} data-reveal style={{ transitionDelay: `${index * 90}ms` }}>
              <img
                className="bc-discover__asset-image"
                src={assetClassImages[index] ?? marketAssetImage}
                alt={item.title}
                loading="lazy"
                decoding="async"
              />
              <span className="bc-discover__asset-index">{item.index}</span>
              <h3>{item.title}</h3><p>{item.body}</p><span className="bc-discover__asset-mark" aria-hidden="true">↗</span>
            </article>)}
          </div>
          <p className="bc-discover__fineprint">{t.assetClasses.footnote}</p>
        </section>

        <section className="bc-discover__read bc-section" aria-labelledby="bc-read-title">
          <div className="bc-discover__read-copy" data-reveal>
            <p className="bc-discover__eyebrow"><span />{t.offers.eyebrow}</p>
            <h2 id="bc-read-title">{t.offers.title}</h2>
            <p className="bc-discover__body">{t.offers.body}</p>
            <div className="bc-discover__offer-steps">
              {t.offers.steps.map((step, index) => <article key={step.title}>
                <span>0{index + 1}</span><div><h3>{step.title}</h3><p>{step.body}</p></div>
              </article>)}
            </div>
          </div>
          <aside className="bc-discover__offer-callout" data-reveal>
            <div className="bc-discover__callout-symbol" aria-hidden="true"><ShieldCheck size={25} strokeWidth={1.4} /></div>
            <p>{t.offers.callout}</p>
            <span>BIT CAPITAL <i /></span>
          </aside>
        </section>

        <section className="bc-discover__platform bc-section" aria-labelledby="bc-platform-title">
          <div className="bc-discover__platform-copy" data-reveal>
            <p className="bc-discover__eyebrow bc-discover__eyebrow--light"><span />{t.platform.eyebrow}</p>
            <h2 id="bc-platform-title">{t.platform.title}</h2>
            <p>{t.platform.body}</p>
            <div className="bc-discover__platform-features">
              {t.platform.features.map((feature, index) => <article key={feature.title}><span>0{index + 1}</span><div><h3>{feature.title}</h3><p>{feature.body}</p></div></article>)}
            </div>
          </div>
          <figure className="bc-discover__platform-photo" data-reveal>
            <img src={technologyImage} alt={t.platform.imageAlt} loading="lazy" />
          </figure>
        </section>

        <section className="bc-discover__journey bc-section" id="bc-journey" aria-labelledby="bc-journey-title">
          <div className="bc-discover__journey-head" data-reveal>
            <p className="bc-discover__eyebrow"><span />{t.journey.eyebrow}</p>
            <h2 id="bc-journey-title">{t.journey.title}</h2>
          </div>
          <div className="bc-discover__journey-steps">
            {t.journey.steps.map((step, index) => <article key={step.number} data-reveal style={{ transitionDelay: `${index * 80}ms` }}>
              <span className="bc-discover__step-number">{step.number}</span><div><h3>{step.title}</h3><p>{step.body}</p></div>
            </article>)}
          </div>
          <p className="bc-discover__journey-note">{t.journey.note}</p>
        </section>

        <section className="bc-discover__planning bc-section" aria-labelledby="bc-planning-title">
          <figure className="bc-discover__planning-photo" data-reveal>
            <img src={planningImage} alt={t.planning.imageAlt} loading="lazy" />
          </figure>
          <div className="bc-discover__planning-copy" data-reveal>
            <p className="bc-discover__eyebrow"><span />{t.planning.eyebrow}</p>
            <h2 id="bc-planning-title">{t.planning.title}</h2>
            <p className="bc-discover__body">{t.planning.body}</p>
            <ul>{t.planning.checklist.map((item) => <li key={item}><Check size={16} aria-hidden="true" /><span>{item}</span></li>)}</ul>
          </div>
        </section>

        <section className="bc-discover__network bc-section" id="bc-network" aria-labelledby="bc-network-title">
          <div className="bc-discover__network-head" data-reveal>
            <p className="bc-discover__eyebrow"><span />{t.network.eyebrow}</p>
            <h2 id="bc-network-title">{t.network.title}</h2>
            <p>{t.network.body}</p>
          </div>
          <figure className="bc-discover__network-photo" data-reveal>
            <img src={conversationImage} alt={t.network.imageAlt} loading="lazy" />
          </figure>
          <div className="bc-discover__levels" data-reveal>
            <h3>{t.network.levelsTitle}</h3>
            <div>{t.network.levels.map((level) => <article key={level.number}><span>{level.number}</span><i /><strong>{level.label}</strong></article>)}</div>
          </div>
          <aside className="bc-discover__network-note" data-reveal><span>!</span><div><h3>{t.network.clarifierTitle}</h3><p>{t.network.clarifier}</p></div></aside>
        </section>

        <section className="bc-discover__withdrawal bc-section" aria-labelledby="bc-withdrawal-title">
          <div className="bc-discover__withdrawal-copy" data-reveal>
            <p className="bc-discover__eyebrow"><span />{t.withdrawals.eyebrow}</p>
            <h2 id="bc-withdrawal-title">{t.withdrawals.title}</h2>
            <p>{t.withdrawals.body}</p>
          </div>
          <div className="bc-discover__security" data-reveal>
            <span className="bc-discover__security-icon"><ShieldCheck size={22} aria-hidden="true" /></span>
            <h3>{t.withdrawals.securityLabel}</h3>
            <ul>{t.withdrawals.securityItems.map((item) => <li key={item}><Check size={15} aria-hidden="true" />{item}</li>)}</ul>
          </div>
        </section>

        <section className="bc-discover__risk bc-section" aria-labelledby="bc-risk-title">
          <div className="bc-discover__risk-index" aria-hidden="true">09</div>
          <div data-reveal>
            <p className="bc-discover__eyebrow bc-discover__eyebrow--light"><span />{t.risk.eyebrow}</p>
            <h2 id="bc-risk-title">{t.risk.title}</h2>
            <p>{t.risk.body}</p>
            <button type="button" onClick={() => goToSection("bc-journey")}>{t.risk.link}<ArrowRight size={16} aria-hidden="true" /></button>
          </div>
        </section>

        <BitCapitalDiscoverTestimonialsSection
          lang={lang}
          eyebrow={t.testimonials.eyebrow}
          title={t.testimonials.title}
          intro={t.testimonials.intro}
        />

        <section className="bc-discover__closing bc-section" aria-labelledby="bc-closing-title">
          <p className="bc-discover__eyebrow" data-reveal><span />{t.closing.eyebrow}</p>
          <h2 id="bc-closing-title" data-reveal>{t.closing.title}</h2>
          <p className="bc-discover__closing-body" data-reveal>{t.closing.body}</p>
          <div className="bc-discover__closing-actions" data-reveal>
            <Link className="bc-discover__button bc-discover__button--blue" href={registerHref}>{t.closing.register}<ArrowRight size={16} aria-hidden="true" /></Link>
            <Link className="bc-discover__closing-login" href={loginHref}>{t.closing.login}</Link>
          </div>
        </section>
      </div>

      <footer className="bc-discover__footer">
        <div className="bc-discover__footer-top">
          <Link className="bc-discover__brand bc-discover__brand--footer" href={homeHref} aria-label={`BIT CAPITAL — ${t.navigation.home}`}>
            <img src={bitCapitalIcon} alt="" /><span>BIT <strong>CAPITAL</strong></span>
          </Link>
          <p className="bc-discover__footer-summary">{t.footer.summary}</p>
          <nav aria-label={t.accessibility.mainNavigation}>
            <button type="button" onClick={() => goToSection("bc-approach")}>{t.footer.discover}</button>
            <Link href={loginHref}>{t.footer.login}</Link>
            <Link href={registerHref}>{t.footer.register}</Link>
            {supportLink && <a className="bc-discover__support" href={supportLink} target="_blank" rel="noopener noreferrer"><SiTelegram size={17} aria-hidden="true" />{t.footer.support}</a>}
          </nav>
        </div>
        <div className="bc-discover__footer-bottom"><span>© {new Date().getFullYear()} {t.footer.copyright}</span><button type="button" onClick={goToTop}>{t.accessibility.backToTop}<ArrowRight size={14} aria-hidden="true" /></button></div>
      </footer>
    </main>
  );
}
