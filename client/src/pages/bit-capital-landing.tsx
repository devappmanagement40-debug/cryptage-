import { useLocation, useSearch } from "wouter";
import { LANGUAGES, useI18n, type Lang } from "@/lib/i18n";
import { useTelegramSupportLink, openTelegramSupportLink } from "@/lib/telegram-support";
import { ArrowRight, Check, ChevronDown, Globe2, Send, Menu, Play, X } from "lucide-react";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import bitCapitalIcon from "../assets/bit-capital-landing-icon.png";
import bitCapitalWordmark from "../assets/bit-capital-landing-wordmark.png";
import networkPhone from "../assets/bit-capital-network-phone.webp";
import "./bit-capital-landing.css";

const SAFE_HOME_VIDEO_URL = /^\/uploads\/home-videos\/home-video-[a-f0-9]{32}\.(?:mp4|webm)$/i;

const copy: Record<Lang, {
  ticker: string;
  signIn: string;
  join: string;
  eyebrow: string;
  title: string;
  titleAccent: string;
  intro: string;
  primary: string;
  how: string;
  video: string;
  closeVideo: string;
  illustrative: string;
  sectionEyebrow: string;
  sectionTitle: string;
  sectionBody: string;
  footerAbout: string;
  footerAccess: string;
  support: string;
  menu: string;
  closeMenu: string;
  language: string;
}> = {
  en: {
    ticker: "Building wealth. Creating value.",
    signIn: "Sign in",
    join: "Join for free",
    eyebrow: "A connected approach to opportunity",
    title: "Build with purpose.",
    titleAccent: "Stay connected to what’s next.",
    intro: "A community-led platform designed to bring people and opportunities closer together.",
    primary: "Join for free",
    how: "See how it works",
    video: "Watch the video",
    closeVideo: "Close the video",
    illustrative: "Illustrative interface — not live account data",
    sectionEyebrow: "A different perspective",
    sectionTitle: "Progress is built together.",
    sectionBody: "Bit Capital brings a connected community together around shared goals, useful tools and a clear view of what comes next.",
    footerAbout: "A connected community, built around opportunity.",
    footerAccess: "Member access",
    support: "Contact support on Telegram",
    menu: "Open navigation",
    closeMenu: "Close navigation",
    language: "Choose language",
  },
  fr: {
    ticker: "Construire la richesse. Créer de la valeur.",
    signIn: "Connexion",
    join: "S’inscrire gratuitement",
    eyebrow: "Une approche connectée des opportunités",
    title: "Construire avec sens.",
    titleAccent: "Rester connecté à la suite.",
    intro: "Une plateforme communautaire conçue pour rapprocher les personnes et les opportunités.",
    primary: "S’inscrire gratuitement",
    how: "Voir comment ça fonctionne",
    video: "Voir la vidéo",
    closeVideo: "Fermer la vidéo",
    illustrative: "Interface illustrative — aucune donnée de compte en direct",
    sectionEyebrow: "Un autre regard",
    sectionTitle: "Le progrès se construit ensemble.",
    sectionBody: "Bit Capital rassemble une communauté autour d’objectifs communs, d’outils utiles et d’une vision claire de la suite.",
    footerAbout: "Une communauté connectée, tournée vers les opportunités.",
    footerAccess: "Accès membre",
    support: "Contacter le support sur Telegram",
    menu: "Ouvrir la navigation",
    closeMenu: "Fermer la navigation",
    language: "Choisir la langue",
  },
  ar: {
    ticker: "بناء الثروة. وخلق القيمة.",
    signIn: "تسجيل الدخول",
    join: "إنشاء حساب مجانًا",
    eyebrow: "نهج مترابط للفرص",
    title: "نبني بهدف.",
    titleAccent: "ونبقى على اتصال بما هو قادم.",
    intro: "منصة مجتمعية مصممة لتقريب الأشخاص والفرص من بعضهم.",
    primary: "إنشاء حساب مجانًا",
    how: "شاهد كيف يعمل",
    video: "شاهد الفيديو",
    closeVideo: "إغلاق الفيديو",
    illustrative: "واجهة توضيحية — ليست بيانات حساب مباشرة",
    sectionEyebrow: "رؤية مختلفة",
    sectionTitle: "التقدم نبنيه معًا.",
    sectionBody: "تجمع Bit Capital مجتمعًا مترابطًا حول أهداف مشتركة وأدوات مفيدة ورؤية واضحة للخطوة التالية.",
    footerAbout: "مجتمع مترابط، ينطلق نحو الفرص.",
    footerAccess: "دخول الأعضاء",
    support: "تواصل مع الدعم عبر Telegram",
    menu: "فتح قائمة التنقل",
    closeMenu: "إغلاق قائمة التنقل",
    language: "اختيار اللغة",
  },
  zh: {
    ticker: "积累财富，创造价值。",
    signIn: "登录",
    join: "免费注册",
    eyebrow: "以连接方式探索机遇",
    title: "有目标地建设。",
    titleAccent: "与下一步保持连接。",
    intro: "一个以社区为核心的平台，旨在让人与机遇彼此靠近。",
    primary: "免费注册",
    how: "了解使用方式",
    video: "观看视频",
    closeVideo: "关闭视频",
    illustrative: "界面仅作示意 — 并非实时账户数据",
    sectionEyebrow: "不同的视角",
    sectionTitle: "进步，由携手共建。",
    sectionBody: "Bit Capital 将社区连接起来，围绕共同目标、实用工具和清晰的下一步展开协作。",
    footerAbout: "连接社区，共同探索机遇。",
    footerAccess: "会员入口",
    support: "通过 Telegram 联系支持",
    menu: "打开导航",
    closeMenu: "关闭导航",
    language: "选择语言",
  },
};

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
  const [videoOpen, setVideoOpen] = useState(false);
  const originalTitle = useRef(document.title);
  const languageMenuRef = useRef<HTMLDivElement>(null);
  const { data: settings = {} } = useQuery<Record<string, string>>({
    queryKey: ["/api/settings"],
  });
  const t = copy[lang];
  const direction = lang === "ar" ? "rtl" : "ltr";
  const invitationQuery = search ? `?${search.replace(/^\?/, "")}` : "";
  const registerHref = `/register${invitationQuery}`;
  const configuredVideoUrl = settings.homePresentationVideoUrl || "";
  const videoUrl = SAFE_HOME_VIDEO_URL.test(configuredVideoUrl) ? configuredVideoUrl : "";

  useEffect(() => {
    document.title = "Bit Capital | Building Wealth. Creating Value.";
    return () => {
      document.title = originalTitle.current;
    };
  }, []);

  useEffect(() => {
    if (!videoOpen) return;
    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setVideoOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [videoOpen]);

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

  return (
    <main className="bit-capital-landing" lang={lang} dir={direction}>
      <div className="bit-capital-ticker" aria-label={t.ticker}>
        <span className="bit-capital-ticker__dot" aria-hidden="true" />
        <span>{t.ticker}</span>
        <span className="bit-capital-ticker__divider" aria-hidden="true" />
        <span className="bit-capital-ticker__brand">BIT CAPITAL</span>
      </div>

      <header className="bit-capital-header">
        <a className="bit-capital-brand" href="/" aria-label="Bit Capital — accueil" onClick={(event) => { event.preventDefault(); navigate("/"); }}>
          <img src={bitCapitalIcon} alt="" />
          <span>BIT <strong>CAPITAL</strong></span>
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
              <Globe2 size={16} aria-hidden="true" />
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
                    <span>{language.nativeName}</span>
                    {language.code === lang && <Check size={16} aria-hidden="true" />}
                  </button>
                ))}
              </div>
            )}
          </div>
          <a href={`/login${invitationQuery}`} className="bit-capital-nav__login" onClick={onLogin}>{t.signIn}</a>
          <a href={registerHref} className="bit-capital-nav__join" onClick={onRegister}>{t.join}</a>
        </nav>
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
            <a className="bit-capital-button bit-capital-button--outline" href="#community">{t.how}</a>
            <a
              className="bit-capital-button bit-capital-button--video"
              href={videoUrl ? videoUrl : "#presentation"}
              onClick={(event) => {
                if (videoUrl) {
                  event.preventDefault();
                  setVideoOpen(true);
                }
              }}
            >
              <span className="bit-capital-button__play"><Play size={13} fill="currentColor" aria-hidden="true" /></span>
              {t.video}
            </a>
          </div>
        </div>
        <figure className="bit-capital-artwork" id="presentation">
          <img src={networkPhone} alt="Illustrative smartphone interface surrounded by connected portrait illustrations" />
          <figcaption>{t.illustrative}</figcaption>
        </figure>
        <span className="bit-capital-hero__marker" aria-hidden="true"><i />{lang === "fr" ? "votre position" : lang === "ar" ? "موقعك" : lang === "zh" ? "您的位置" : "your position"}</span>
      </section>

      <section className="bit-capital-followup" id="community" aria-labelledby="bit-capital-followup-title">
        <NetworkLines pale />
        <div className="bit-capital-followup__inner">
          <p className="bit-capital-eyebrow bit-capital-eyebrow--blue"><span />{t.sectionEyebrow}</p>
          <h2 id="bit-capital-followup-title">{t.sectionTitle}</h2>
          <p>{t.sectionBody}</p>
        </div>
      </section>

      <footer className="bit-capital-footer">
        <div className="bit-capital-footer__top">
          <div className="bit-capital-footer__brand">
            <img src={bitCapitalWordmark} alt="Bit Capital — Building Wealth. Creating Value." />
          </div>
          <p>{t.footerAbout}</p>
          <div className="bit-capital-footer__actions">
            <a className="bit-capital-footer__access" href={`/login${invitationQuery}`} onClick={onLogin}>
              {t.footerAccess}<ArrowRight size={16} aria-hidden="true" />
            </a>
            {supportLink && (
              <a className="bit-capital-footer__support" href={supportLink} target="_blank" rel="noopener noreferrer">
                {t.support}<ArrowRight size={16} aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
        <div className="bit-capital-footer__bottom">
          <span>© {new Date().getFullYear()} Bit Capital</span>
          <span>Building Wealth. Creating Value.</span>
        </div>
      </footer>

      {supportLink && (
        <button
          className="bit-capital-support"
          type="button"
          aria-label={t.support}
          onClick={() => openTelegramSupportLink(supportLink)}
        >
          <Send size={21} aria-hidden="true" />
          <span>{t.support}</span>
        </button>
      )}

      {videoOpen && videoUrl && (
        <div
          className="bit-capital-video-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setVideoOpen(false);
          }}
        >
          <section className="bit-capital-video-dialog" role="dialog" aria-modal="true" aria-label={t.video}>
            <button
              className="bit-capital-video-close"
              type="button"
              aria-label={t.closeVideo}
              onClick={() => setVideoOpen(false)}
            >
              <X size={22} aria-hidden="true" />
            </button>
            <video src={videoUrl} controls autoPlay playsInline />
          </section>
        </div>
      )}
    </main>
  );
}
