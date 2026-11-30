import { useLocation, useSearch } from "wouter";
import { LANGUAGES, useI18n, type Lang } from "@/lib/i18n";
import { useTelegramSupportLink } from "@/lib/telegram-support";
import { ArrowRight, Check, ChevronDown, Globe2, Menu, Pause, Play, X } from "lucide-react";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import bitCapitalIcon from "../assets/bit-capital-landing-icon.png";
import bitCapitalWordmark from "../assets/bit-capital-landing-wordmark.png";
import networkPhone from "../assets/bit-capital-network-phone.webp";
import profile1 from "../assets/testimonials/bit-capital-profile-1.webp";
import profile2 from "../assets/testimonials/bit-capital-profile-2.webp";
import profile3 from "../assets/testimonials/bit-capital-profile-3.webp";
import profile4 from "../assets/testimonials/bit-capital-profile-4.webp";
import profile5 from "../assets/testimonials/bit-capital-profile-5.webp";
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
  testimonialEyebrow: string;
  testimonialTitle: string;
  testimonialDisclosure: string;
  pauseTestimonials: string;
  resumeTestimonials: string;
  testimonials: { name: string; quote: string }[];
  footerAbout: string;
  footerAccess: string;
  support: string;
  menu: string;
  closeMenu: string;
  language: string;
}> = {
  en: {
    signIn: "Sign in",
    join: "Join",
    eyebrow: "Online investing and network growth",
    title: "Invest online.",
    titleAccent: "Grow your network.",
    intro: "Bit Capital is an online investment app where you can explore available offers, follow your account and invite new partners.",
    primary: "Join for free",
    how: "See how it works",
    artworkAlt: "Illustration of the Bit Capital member platform",
    financialFreedom: "Build your financial freedom with Bit Capital.",
    sectionEyebrow: "Investing and networking",
    sectionTitle: "Build your network with Bit Capital.",
    sectionBody: "Explore available investment offers, follow your account activity and share your referral link to invite new partners.",
    testimonialEyebrow: "A closer look",
    testimonialTitle: "Designed for everyday clarity.",
    testimonialDisclosure: "Fictional examples: these names, portraits and quotes are invented and do not represent real Bit Capital customers.",
    pauseTestimonials: "Pause testimonials",
    resumeTestimonials: "Resume testimonials",
    testimonials: [
      { name: "Amina Koné", quote: "I find offers and my account information in one place." },
      { name: "Daniel Brooks", quote: "The invitation link makes it easier to share the platform with my network." },
      { name: "Mei Lin", quote: "I appreciate being able to review my account information clearly." },
      { name: "Arjun Patel", quote: "I can easily share the app with people in my network." },
      { name: "Camila Reyes", quote: "The navigation helps me quickly find the sections I need." },
    ],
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
    eyebrow: "Investissement en ligne et développement du réseau",
    title: "Investissez en ligne.",
    titleAccent: "Développez votre réseau.",
    intro: "Bit Capital est une application d’investissement en ligne pour consulter les offres disponibles, suivre votre compte et inviter de nouveaux partenaires.",
    primary: "S’inscrire gratuitement",
    how: "Voir comment ça fonctionne",
    artworkAlt: "Illustration de la plateforme membre Bit Capital",
    financialFreedom: "Construisez votre liberté financière avec Bit Capital.",
    sectionEyebrow: "Investissement et réseau",
    sectionTitle: "Faites grandir votre réseau avec Bit Capital.",
    sectionBody: "Consultez les offres d’investissement disponibles, suivez l’activité de votre compte et partagez votre lien de parrainage pour inviter de nouveaux partenaires.",
    testimonialEyebrow: "Au quotidien",
    testimonialTitle: "Une expérience pensée pour la clarté.",
    testimonialDisclosure: "Exemples fictifs : ces noms, portraits et citations sont inventés et ne représentent pas de vrais clients de Bit Capital.",
    pauseTestimonials: "Mettre les témoignages en pause",
    resumeTestimonials: "Reprendre les témoignages",
    testimonials: [
      { name: "Amina Koné", quote: "Je retrouve les offres et les informations de mon compte au même endroit." },
      { name: "Daniel Brooks", quote: "Le lien d’invitation simplifie le partage de la plateforme avec mon réseau." },
      { name: "Mei Lin", quote: "J’apprécie de pouvoir consulter clairement les informations de mon compte." },
      { name: "Arjun Patel", quote: "Je peux partager facilement l’application avec les personnes de mon réseau." },
      { name: "Camila Reyes", quote: "La navigation m’aide à retrouver rapidement les sections utiles." },
    ],
    footerAbout: "Une application d’investissement en ligne pour suivre votre compte et développer votre réseau.",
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
    artworkAlt: "رسم توضيحي لمنصة أعضاء Bit Capital",
    financialFreedom: "ابنِ حريتك المالية مع Bit Capital.",
    sectionEyebrow: "الاستثمار وبناء الشبكات",
    sectionTitle: "وسّع شبكتك مع Bit Capital.",
    sectionBody: "استعرض عروض الاستثمار المتاحة، وتابع نشاط حسابك، وشارك رابط الإحالة لدعوة شركاء جدد.",
    testimonialEyebrow: "نظرة أقرب",
    testimonialTitle: "تجربة واضحة للاستخدام اليومي.",
    testimonialDisclosure: "أمثلة خيالية: هذه الأسماء والصور والاقتباسات مختلقة ولا تمثل عملاء حقيقيين لدى Bit Capital.",
    pauseTestimonials: "إيقاف الشهادات مؤقتًا",
    resumeTestimonials: "استئناف الشهادات",
    testimonials: [
      { name: "Amina Koné", quote: "أجد العروض ومعلومات حسابي في مكان واحد." },
      { name: "Daniel Brooks", quote: "يسهّل رابط الدعوة مشاركة المنصة مع شبكتي." },
      { name: "Mei Lin", quote: "أقدّر إمكانية الاطلاع بوضوح على معلومات حسابي." },
      { name: "Arjun Patel", quote: "يمكنني مشاركة التطبيق بسهولة مع الأشخاص في شبكتي." },
      { name: "Camila Reyes", quote: "تساعدني سهولة التنقل في الوصول سريعًا إلى الأقسام المفيدة." },
    ],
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
    artworkAlt: "Bit Capital 会员平台示意图",
    financialFreedom: "与 Bit Capital 一起构建你的财务自由。",
    sectionEyebrow: "投资与网络拓展",
    sectionTitle: "与 Bit Capital 一起拓展你的网络。",
    sectionBody: "查看可用的投资项目，跟踪账户动态，并分享推荐链接邀请新伙伴。",
    testimonialEyebrow: "进一步了解",
    testimonialTitle: "让日常使用更清晰。",
    testimonialDisclosure: "虚构示例：这些姓名、肖像和引言均为虚构，不代表 Bit Capital 的真实客户。",
    pauseTestimonials: "暂停示例轮播",
    resumeTestimonials: "继续示例轮播",
    testimonials: [
      { name: "Amina Koné", quote: "我可以在同一处查看可用项目和账户信息。" },
      { name: "Daniel Brooks", quote: "邀请链接让与人脉分享平台变得更简单。" },
      { name: "Mei Lin", quote: "我喜欢账户信息清晰易查。" },
      { name: "Arjun Patel", quote: "我可以轻松地与人脉中的伙伴分享应用。" },
      { name: "Camila Reyes", quote: "清晰的导航帮助我快速找到需要的板块。" },
    ],
    footerAbout: "一款帮助你管理账户并拓展人脉的在线投资应用。",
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
  const [testimonialsPaused, setTestimonialsPaused] = useState(false);
  const originalTitle = useRef(document.title);
  const languageMenuRef = useRef<HTMLDivElement>(null);
  const t = copy[lang];
  const direction = lang === "ar" ? "rtl" : "ltr";
  const invitationQuery = search ? `?${search.replace(/^\?/, "")}` : "";
  const registerHref = `/register${invitationQuery}`;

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

  return (
    <main className="bit-capital-landing" lang={lang} dir={direction}>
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
            <a className="bit-capital-button bit-capital-button--outline" href="#community">{t.how}</a>
          </div>
        </div>
        <figure className="bit-capital-artwork">
          <img src={networkPhone} alt={t.artworkAlt} />
          <figcaption>{t.financialFreedom}</figcaption>
        </figure>
        <span className="bit-capital-hero__marker" aria-hidden="true"><i />{lang === "fr" ? "votre position" : lang === "ar" ? "موقعك" : lang === "zh" ? "您的位置" : "your position"}</span>
      </section>

      <section className="bit-capital-followup" id="community" aria-labelledby="bit-capital-followup-title">
        <NetworkLines pale />
        <div className="bit-capital-followup__inner">
          <p className="bit-capital-eyebrow bit-capital-eyebrow--blue"><span />{t.sectionEyebrow}</p>
          <h2 id="bit-capital-followup-title">{t.sectionTitle}</h2>
          <p>{t.sectionBody}</p>
          <section className={`bit-capital-testimonials${testimonialsPaused ? " is-paused" : ""}`} aria-labelledby="bit-capital-testimonials-title">
            <div className="bit-capital-testimonials__heading">
              <div>
                <p className="bit-capital-eyebrow bit-capital-eyebrow--blue"><span />{t.testimonialEyebrow}</p>
                <h3 id="bit-capital-testimonials-title">{t.testimonialTitle}</h3>
              </div>
              <button
                className="bit-capital-testimonials__toggle"
                type="button"
                aria-label={testimonialsPaused ? t.resumeTestimonials : t.pauseTestimonials}
                aria-pressed={testimonialsPaused}
                onClick={() => setTestimonialsPaused((paused) => !paused)}
              >
                {testimonialsPaused ? <Play size={15} aria-hidden="true" /> : <Pause size={15} aria-hidden="true" />}
                <span>{testimonialsPaused ? t.resumeTestimonials : t.pauseTestimonials}</span>
              </button>
            </div>
            <p className="bit-capital-testimonials__disclosure" id="bit-capital-testimonials-disclosure">{t.testimonialDisclosure}</p>
            <div className="bit-capital-testimonials__viewport" role="region" tabIndex={0} aria-label={t.testimonialTitle} aria-describedby="bit-capital-testimonials-disclosure">
              <div className="bit-capital-testimonials__track" dir="ltr">
                {[false, true].map((isDuplicate) => (
                  <div className="bit-capital-testimonials__set" key={isDuplicate ? "duplicate" : "original"} aria-hidden={isDuplicate}>
                    {t.testimonials.map((testimonial, index) => (
                      <article
                        className="bit-capital-testimonial"
                        key={testimonial.name}
                        lang={lang}
                        dir={lang === "ar" ? "rtl" : "ltr"}
                      >
                        <div className="bit-capital-testimonial__person">
                          <img
                            src={[profile1, profile2, profile3, profile4, profile5][index]}
                            alt=""
                            loading="lazy"
                          />
                          <h4>{testimonial.name}</h4>
                        </div>
                        <p>“{testimonial.quote}”</p>
                        <span className="bit-capital-testimonial__mark" aria-hidden="true">“</span>
                      </article>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </section>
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
          <img className="bit-capital-footer__seal" src={bitCapitalIcon} alt="Bit Capital" />
          <span>© {new Date().getFullYear()} Bit Capital</span>
          <span>Building Wealth. Creating Value.</span>
        </div>
      </footer>

    </main>
  );
}
