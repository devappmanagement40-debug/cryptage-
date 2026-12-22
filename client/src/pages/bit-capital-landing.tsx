import { Link, useLocation, useSearch } from "wouter";
import { LANGUAGES, useI18n, type Lang } from "@/lib/i18n";
import { LanguageFlag } from "@/components/language-flag";
import { withAdditionalLocales } from "@/lib/additional-locales";
import { useTelegramSupportLink } from "@/lib/telegram-support";
import { SiTelegram } from "react-icons/si";
import { ArrowRight, Check, ChevronDown, Globe2, Menu, Share2, X } from "lucide-react";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import bitCapitalIcon from "../assets/bit-capital-landing-icon.png";
import bitCapitalWordmark from "../assets/bit-capital-landing-wordmark.png";
import heroArtwork from "@assets/generated_images/bit-capital-hero-art.webp";
import platformArtwork from "@assets/generated_images/bit-capital-platform-art.webp";
import communityArtwork from "@assets/generated_images/bit-capital-community-art.webp";
import { BitCapitalMarketTicker } from "./bit-capital-market-ticker";
import { storyRegions, testimonialStories } from "./bit-capital-testimonial-stories";
import { BitCapitalTestimonialAvatar } from "./bit-capital-testimonial-avatar";
import { faqCopy, faqItems, type BitCapitalFaqItem } from "./bit-capital-faq-content";
import "./bit-capital-landing.css";

const copy: Record<Lang, {
  signIn: string;
  join: string;
  eyebrow: string;
  title: string;
  titleAccent: string;
  intro: string;
  primary: string;
  how: string;
  artworkAlt: string;
  financialFreedom: string;
  sectionEyebrow: string;
  sectionTitle: string;
  sectionBody: string;
  testimonialTitle: string;
  footerAbout: string;
  footerAccess: string;
  support: string;
  menu: string;
  closeMenu: string;
  language: string;
}> = withAdditionalLocales({
  en: {
    signIn: "Sign in",
    join: "Join",
    eyebrow: "Online investing and network growth",
    title: "Invest online.",
    titleAccent: "Grow your network.",
    intro: "Bit Capital is an online investment app where you can explore available offers, follow your account and invite new partners.",
    primary: "Join for free",
    how: "See how it works",
    artworkAlt: "Abstract visual inspired by a connected financial landscape",
    financialFreedom: "Build your financial freedom with Bit Capital.",
    sectionEyebrow: "Investing and networking",
    sectionTitle: "Build your network with Bit Capital.",
    sectionBody: "Explore available investment offers, follow your account activity and share your referral link to invite new partners.",
    testimonialTitle: "Client testimonials",
    footerAbout: "An online investment app to manage your account and grow your network.",
    footerAccess: "Member access",
    support: "Contact support on Telegram",
    menu: "Open navigation",
    closeMenu: "Close navigation",
    language: "Choose language",
  },
  fr: {
    signIn: "Connexion",
    join: "S’inscrire",
    eyebrow: "Investissement en ligne, stratégie et réseau",
    title: "Donnez un cap",
    titleAccent: "à votre capital avec Bit Capital.",
    intro: "Découvrez des offres d’investissement en actions, en crypto-actifs et dans d’autres actifs. Suivez l’activité de votre compte, évaluez chaque offre et avancez selon vos objectifs financiers.",
    primary: "S’inscrire gratuitement",
    how: "Découvrir la plateforme",
    artworkAlt: "Illustration abstraite inspirée d’un paysage financier connecté",
    financialFreedom: "Construisez votre liberté financière avec Bit Capital.",
    sectionEyebrow: "Une approche claire de l’investissement",
    sectionTitle: "Faites de vos ambitions financières un projet concret.",
    sectionBody: "Bit Capital vous propose d’explorer des offres liées aux actions, aux crypto-actifs et à d’autres actifs, tout en suivant l’activité de votre compte. Vous pouvez également partager la plateforme grâce à un programme de parrainage à quatre niveaux, complémentaire à l’investissement. Examinez chaque offre, ses conditions et ses risques avant de décider : la valeur du capital peut varier et aucun rendement n’est garanti.",
    testimonialTitle: "Témoignages",
    footerAbout: "Une plateforme d’investissement en ligne pour explorer des offres, suivre votre compte et découvrir un programme de parrainage complémentaire.",
    footerAccess: "Accès membre",
    support: "Contacter le support sur Telegram",
    menu: "Ouvrir la navigation",
    closeMenu: "Fermer la navigation",
    language: "Choisir la langue",
  },
  ar: {
    signIn: "تسجيل الدخول",
    join: "إنشاء حساب",
    eyebrow: "الاستثمار عبر الإنترنت وتوسيع الشبكة",
    title: "استثمر عبر الإنترنت.",
    titleAccent: "وسّع شبكتك.",
    intro: "Bit Capital تطبيق للاستثمار عبر الإنترنت يتيح لك استعراض العروض المتاحة ومتابعة حسابك ودعوة شركاء جدد.",
    primary: "إنشاء حساب مجانًا",
    how: "شاهد كيف يعمل",
    artworkAlt: "تصميم تجريدي مستوحى من مشهد مالي مترابط",
    financialFreedom: "ابنِ حريتك المالية مع Bit Capital.",
    sectionEyebrow: "الاستثمار وبناء الشبكات",
    sectionTitle: "وسّع شبكتك مع Bit Capital.",
    sectionBody: "استعرض عروض الاستثمار المتاحة، وتابع نشاط حسابك، وشارك رابط الإحالة لدعوة شركاء جدد.",
    testimonialTitle: "شهادات العملاء",
    footerAbout: "تطبيق للاستثمار عبر الإنترنت لمتابعة حسابك وتوسيع شبكتك.",
    footerAccess: "دخول الأعضاء",
    support: "تواصل مع الدعم عبر Telegram",
    menu: "فتح قائمة التنقل",
    closeMenu: "إغلاق قائمة التنقل",
    language: "اختيار اللغة",
  },
  zh: {
    signIn: "登录",
    join: "注册",
    eyebrow: "在线投资与拓展人脉",
    title: "在线投资。",
    titleAccent: "拓展你的网络。",
    intro: "Bit Capital 是一款在线投资应用，可供你查看可用项目、跟踪账户并邀请新伙伴。",
    primary: "免费注册",
    how: "了解使用方式",
    artworkAlt: "以互联金融格局为灵感的抽象视觉",
    financialFreedom: "与 Bit Capital 一起构建你的财务自由。",
    sectionEyebrow: "投资与网络拓展",
    sectionTitle: "与 Bit Capital 一起拓展你的网络。",
    sectionBody: "查看可用的投资项目，跟踪账户动态，并分享推荐链接邀请新伙伴。",
    testimonialTitle: "客户见证",
    footerAbout: "一款帮助你管理账户并拓展人脉的在线投资应用。",
    footerAccess: "会员入口",
    support: "通过 Telegram 联系支持",
    menu: "打开导航",
    closeMenu: "关闭导航",
    language: "选择语言",
  },
});

const countryFlagAssets = import.meta.glob<string>(
  "./bit-capital-country-flags/*.svg",
  { eager: true, query: "?url", import: "default" },
);

type FaqShareState = {
  id: string;
  result: "shared" | "copied" | "error";
} | null;

function CountryFlag({ code }: { code: string }) {
  const assetPath = `./bit-capital-country-flags/${code.toLowerCase()}.svg`;
  return <img className="bit-capital-testimonial__flag" src={countryFlagAssets[assetPath]} alt="" aria-hidden="true" />;
}

function NetworkLines({ pale = false }: { pale?: boolean }) {
  return (
    <svg className={`bit-capital-network ${pale ? "is-pale" : ""}`} viewBox="0 0 720 520" preserveAspectRatio="none" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1">
        <path d="M-10 94 92 38l85 52 78-80 96 75 96-33 86 87 92-27 112 78M-10 350l104-71 86 43 69-96 115 61 87-111 106 70 90-28 82 62M37 520l75-101 85 27 60-84 89 34 93-100 95 64 90-88 105 32" />
        <path d="m92 38 2 241m83-189 72 136m102-61 6 122m90-155-5 144m177-57 13 113m-475 127 83-172m234 106 83-141" />
      </g>
      <g fill="currentColor">
        <circle cx="92" cy="38" r="4" /><circle cx="177" cy="90" r="3" /><circle cx="255" cy="10" r="4" />
        <circle cx="351" cy="85" r="3" /><circle cx="447" cy="52" r="4" /><circle cx="533" cy="139" r="3" />
        <circle cx="625" cy="112" r="4" /><circle cx="94" cy="279" r="4" /><circle cx="180" cy="322" r="3" />
        <circle cx="249" cy="226" r="4" /><circle cx="364" cy="287" r="3" /><circle cx="566" cy="317" r="4" />
        <circle cx="112" cy="419" r="4" /><circle cx="368" cy="396" r="3" /><circle cx="551" cy="335" r="3" />
        <circle cx="620" cy="247" r="4" />
      </g>
    </svg>
  );
}

export default function BitCapitalLandingPage() {
  const { lang, setLang } = useI18n();
  const [, navigate] = useLocation();
  const search = useSearch();
  const supportLink = useTelegramSupportLink();
  const [menuOpen, setMenuOpen] = useState(false);
  const [languageOpen, setLanguageOpen] = useState(false);
  const [faqShareState, setFaqShareState] = useState<FaqShareState>(null);
  const originalTitle = useRef(document.title);
  const languageMenuRef = useRef<HTMLDivElement>(null);
  const t = copy[lang];
  const direction = lang === "ar" ? "rtl" : "ltr";
  const invitationQuery = search ? `?${search.replace(/^\?/, "")}` : "";
  const registerHref = `/register${invitationQuery}`;
  const faqText = faqCopy[lang];

  useEffect(() => {
    document.title = "Bit Capital | Building Wealth. Creating Value.";
    return () => {
      document.title = originalTitle.current;
    };
  }, []);

  useEffect(() => {
    if (!languageOpen) return;
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!languageMenuRef.current?.contains(event.target as Node)) setLanguageOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLanguageOpen(false);
    };
    document.addEventListener("pointerdown", closeOnOutsideClick);
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [languageOpen]);

  const onRegister = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    navigate(registerHref);
  };
  const onLogin = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    navigate(`/login${invitationQuery}`);
  };
  const shareFaqAnswer = async (item: BitCapitalFaqItem) => {
    const text = `${faqText.heardLabel}: ${item.question}\n\n${faqText.concernLabel}: ${item.concern}\n\n${faqText.answerLabel}: ${item.answer}`;
    const url = `${window.location.origin}${window.location.pathname}#faq-${item.id}`;
    try {
      if (typeof navigator.share === "function") {
        await navigator.share({ title: item.question, text, url });
        setFaqShareState({ id: item.id, result: "shared" });
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(`${text}\n\n${url}`);
        setFaqShareState({ id: item.id, result: "copied" });
      } else {
        setFaqShareState({ id: item.id, result: "error" });
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setFaqShareState({ id: item.id, result: "error" });
    }
  };

  return (
    <main className="bit-capital-landing" lang={lang} dir={direction}>
      <header className="bit-capital-header">
        <a className="bit-capital-brand" href="/" aria-label="Bit Capital — accueil" onClick={(event) => { event.preventDefault(); navigate("/"); }}>
          <img src={bitCapitalIcon} alt="" />
          <span data-no-static-translation>BIT <strong>CAPITAL</strong></span>
        </a>
        <nav className={`bit-capital-nav${menuOpen ? " is-open" : ""}`} aria-label="Main navigation">
          <div className="bit-capital-language-wrap" ref={languageMenuRef}>
            <button
              className="bit-capital-language"
              type="button"
              aria-label={t.language}
              aria-haspopup="menu"
              aria-expanded={languageOpen}
              onClick={() => setLanguageOpen((open) => !open)}
            >
              <LanguageFlag
                countryCode={LANGUAGES.find((language) => language.code === lang)?.flagCountryCode ?? "gb"}
                className="h-4 w-[22px] rounded-[2px] object-cover"
              />
              <span>{LANGUAGES.find((language) => language.code === lang)?.shortLabel ?? "EN"}</span>
              <ChevronDown size={13} aria-hidden="true" />
            </button>
            {languageOpen && (
              <div className="bit-capital-language-menu" role="menu" aria-label={t.language}>
                {LANGUAGES.map((language) => (
                  <button
                    key={language.code}
                    type="button"
                    role="menuitemradio"
                    aria-checked={language.code === lang}
                    onClick={() => {
                      setLang(language.code);
                      setLanguageOpen(false);
                    }}
                  >
                    <span className="inline-flex items-center gap-2" data-no-static-translation>
                      <LanguageFlag
                        countryCode={language.flagCountryCode}
                        className="h-4 w-[22px] rounded-[2px] object-cover"
                      />
                      {language.nativeName}
                    </span>
                    {language.code === lang && <Check size={16} aria-hidden="true" />}
                  </button>
                ))}
              </div>
            )}
          </div>
          <a href={`/login${invitationQuery}`} className="bit-capital-nav__login" onClick={onLogin}>{t.signIn}</a>
        </nav>
        <a href={registerHref} className="bit-capital-header__join" onClick={onRegister}>{t.join}</a>
        <button
          className="bit-capital-menu-toggle"
          type="button"
          aria-label={menuOpen ? t.closeMenu : t.menu}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
      </header>

      <section className="bit-capital-hero" aria-labelledby="bit-capital-title">
        <NetworkLines />
        <div className="bit-capital-hero__copy">
          <p className="bit-capital-eyebrow"><span />{t.eyebrow}</p>
          <h1 id="bit-capital-title">{t.title}<br /><span>{t.titleAccent}</span></h1>
          <p className="bit-capital-hero__intro">{t.intro}</p>
          <div className="bit-capital-hero__actions">
            <a className="bit-capital-button bit-capital-button--primary" href={registerHref} onClick={onRegister}>
              {t.primary}<ArrowRight size={18} aria-hidden="true" />
            </a>
            <Link className="bit-capital-button bit-capital-button--outline" href={`/discover${invitationQuery}`}>{t.how}</Link>
          </div>
        </div>
        <figure className="bit-capital-artwork">
          <img src={heroArtwork} alt={t.artworkAlt} />
          <figcaption>{t.financialFreedom}</figcaption>
        </figure>
        <span className="bit-capital-hero__marker" aria-hidden="true"><i />{lang === "fr" ? "votre position" : lang === "ar" ? "موقعك" : lang === "zh" ? "您的位置" : "your position"}</span>
      </section>

      <section className="bit-capital-followup" id="community" aria-labelledby="bit-capital-followup-title">
        <NetworkLines pale />
        <div className="bit-capital-followup__inner">
          <BitCapitalMarketTicker lang={lang} />
          <p className="bit-capital-eyebrow bit-capital-eyebrow--blue"><span />{t.sectionEyebrow}</p>
          <h2 id="bit-capital-followup-title">{t.sectionTitle}</h2>
          <p>{t.sectionBody}</p>
          <div className="bit-capital-visuals" aria-hidden="true">
            <figure><img src={platformArtwork} alt="" loading="lazy" /></figure>
            <figure><img src={communityArtwork} alt="" loading="lazy" /></figure>
          </div>
          <section className="bit-capital-testimonials" aria-labelledby="bit-capital-testimonials-title">
            <div className="bit-capital-testimonials__heading">
              <div>
                <h3 id="bit-capital-testimonials-title">{t.testimonialTitle}</h3>
              </div>
            </div>
            <div className="bit-capital-testimonials__viewport" role="region" tabIndex={0} aria-label={t.testimonialTitle}>
              <div className="bit-capital-testimonials__track" dir="ltr">
                {[false, true].map((isDuplicate) => (
                  <div className="bit-capital-testimonials__set" key={isDuplicate ? "duplicate" : "original"} aria-hidden={isDuplicate}>
                    {testimonialStories.map((story, index) => (
                      <article
                        className="bit-capital-testimonial"
                        key={story.name}
                        lang={lang}
                        dir={lang === "ar" ? "rtl" : "ltr"}
                      >
                        <div className="bit-capital-testimonial__person">
                          <BitCapitalTestimonialAvatar variant={index} />
                          <div className="bit-capital-testimonial__identity">
                            <h4>{story.name}</h4>
                            <p className="bit-capital-testimonial__place">
                              <CountryFlag code={story.countryCode} />
                              <span>{story.country[lang]}</span> <span aria-hidden="true">·</span> {storyRegions[story.region][lang]}
                            </p>
                          </div>
                        </div>
                        <p className="bit-capital-testimonial__quote">{story.quote[lang]}</p>
                      </article>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      </section>

      <section className="bit-capital-faq" aria-labelledby="bit-capital-faq-title">
        <div className="bit-capital-faq__inner">
          <div className="bit-capital-faq__intro">
            <p className="bit-capital-eyebrow"><span />{faqText.eyebrow}</p>
            <h2 id="bit-capital-faq-title">{faqText.title}</h2>
            <p>{faqText.intro}</p>
          </div>
          <div className="bit-capital-faq__list">
            {faqItems[lang].map((item, index) => {
              const shareResult = faqShareState?.id === item.id ? faqShareState.result : null;
              const shareLabel = shareResult === "shared"
                ? faqText.sharedLabel
                : shareResult === "copied"
                  ? faqText.copiedLabel
                  : shareResult === "error"
                    ? faqText.shareErrorLabel
                    : faqText.shareLabel;
              return (
                <details className="bit-capital-faq__item" id={`faq-${item.id}`} key={item.id} open={index === 0}>
                  <summary>
                    <span className="bit-capital-faq__number">{String(index + 1).padStart(2, "0")}</span>
                    <span className="bit-capital-faq__question-wrap">
                      <span className="bit-capital-faq__heard">{faqText.heardLabel}</span>
                      <span className="bit-capital-faq__question">{item.question}</span>
                    </span>
                    <ChevronDown className="bit-capital-faq__chevron" size={20} aria-hidden="true" />
                  </summary>
                  <div className="bit-capital-faq__answer">
                    <div className="bit-capital-faq__concern">
                      <p>{faqText.concernLabel}</p>
                      <strong>{item.concern}</strong>
                    </div>
                    <div className="bit-capital-faq__response">
                      <p>{faqText.answerLabel}</p>
                      <p>{item.answer}</p>
                    </div>
                    <button className="bit-capital-faq__share" type="button" onClick={() => void shareFaqAnswer(item)}>
                      <Share2 size={16} aria-hidden="true" />
                      <span>{shareLabel}</span>
                    </button>
                  </div>
                </details>
              );
            })}
          </div>
        </div>
      </section>

      <footer className="bit-capital-footer">
        <div className="bit-capital-footer__top">
          <div className="bit-capital-footer__brand" data-no-static-translation>
            <img src={bitCapitalWordmark} alt="Bit Capital — Building Wealth. Creating Value." />
          </div>
          <p>{t.footerAbout}</p>
          <div className="bit-capital-footer__actions">
            <a className="bit-capital-footer__access" href={`/login${invitationQuery}`} onClick={onLogin}>
              {t.footerAccess}<ArrowRight size={16} aria-hidden="true" />
            </a>
            {supportLink && (
              <a className="bit-capital-footer__support" href={supportLink} target="_blank" rel="noopener noreferrer">
                <SiTelegram size={26} color="#24A1DE" aria-hidden="true" />
                <span>{t.support}</span><ArrowRight size={16} aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
        <div className="bit-capital-footer__bottom">
          <img className="bit-capital-footer__seal" src={bitCapitalIcon} alt="Bit Capital" />
          <span>© {new Date().getFullYear()} Bit Capital</span>
          <span data-no-static-translation>Building Wealth. Creating Value.</span>
        </div>
      </footer>

    </main>
  );
}
