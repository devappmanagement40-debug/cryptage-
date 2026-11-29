import { useLocation, useSearch } from "wouter";
import { LANGUAGES, useI18n, type Lang } from "@/lib/i18n";
import { useTelegramSupportLink, openTelegramSupportLink } from "@/lib/telegram-support";
import { ArrowDown, ArrowRight, Check, ChevronDown, CircleHelp, Globe2, Landmark, Menu, Play, Send, Wallet, X, UsersRound, ReceiptText } from "lucide-react";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import bitCapitalIcon from "../assets/bit-capital-landing-icon.png";
import bitCapitalWordmark from "../assets/bit-capital-landing-wordmark.png";
import networkPhone from "../assets/bit-capital-network-phone.webp";
import "./bit-capital-landing.css";

const SAFE_HOME_VIDEO_URL = /^\/uploads\/home-videos\/home-video-[a-f0-9]{32}\.(?:mp4|webm)$/i;

const copy: Record<Lang, {
  ticker: string; signIn: string; join: string; eyebrow: string; title: string; titleAccent: string; intro: string;
  primary: string; how: string; video: string; closeVideo: string; illustrative: string; footerAbout: string;
  footerAccess: string; support: string; menu: string; closeMenu: string; language: string;
  overviewKicker: string; overviewTitle: string; overviewBody: string; productsTitle: string; productsBody: string;
  balancesTitle: string; balancesBody: string; activityTitle: string; activityBody: string; communityTitle: string;
  communityBody: string; stepsKicker: string; stepsTitle: string; step1: string; step1Body: string;
  step2: string; step2Body: string; step3: string; step3Body: string; horizonKicker: string; horizonTitle: string;
  horizonBody: string; horizonNote: string; riskTitle: string; riskBody: string; riskNote: string; explore: string;
  productsLabel: string; accountLabel: string; activityLabel: string; communityLabel: string; footerLegal: string;
}> = {
  en: {
    ticker: "Building wealth. Creating value.", signIn: "Sign in", join: "Create your account", eyebrow: "A clearer way to take part",
    title: "Your financial life,",
    titleAccent: "connected with purpose.",
    intro: "Explore investment products, keep track of your account, and stay close to the activity that matters — all in one member platform.",
    primary: "Explore membership", how: "Discover the platform", video: "Watch the video", closeVideo: "Close the video",
    illustrative: "Illustrative interface — not live account data", footerAbout: "A financial platform for members who want a clearer view of their next steps.",
    footerAccess: "Member sign in", support: "Contact support on Telegram", menu: "Open navigation", closeMenu: "Close navigation", language: "Choose language",
    overviewKicker: "A platform, not a promise", overviewTitle: "More visibility. More ways to participate.", overviewBody: "Bit Capital brings the practical parts of an investing journey together, so members can review products, manage account activity and connect with a wider community.",
    productsTitle: "Review investment products", productsBody: "Explore the products available on the platform and review their information before deciding whether they suit your goals and circumstances.",
    balancesTitle: "Manage your account balance", balancesBody: "Use the available deposit and withdrawal flows, and keep an eye on your account balance from your member account.",
    activityTitle: "Keep the details in view", activityBody: "Review transaction activity in one place, with an account experience designed to make your own activity easier to follow.",
    communityTitle: "Take part in a referral community", communityBody: "Share an invitation and connect with members through the platform’s referral community. Participation is optional; it is not a measure of investment performance.",
    stepsKicker: "A straightforward journey", stepsTitle: "From first look to ongoing account access.", step1: "Create your member account", step1Body: "Register to access the member platform and its available features.",
    step2: "Review before you decide", step2Body: "Look through product information and consider the associated risks and your own circumstances.",
    step3: "Manage activity in your account", step3Body: "Use available account flows and review transaction activity as you go.",
    horizonKicker: "An ambition for what comes next", horizonTitle: "A community built to connect millions.", horizonBody: "Our ambition is to make participation in a financial platform more connected and accessible for millions of members over time. That is a direction we are working toward — not a statement of current membership.", horizonNote: "The future is a goal, not a current user count.",
    riskTitle: "Investing involves risk.", riskBody: "The value of investments can go down as well as up, and you may get back less than you put in. Product information is not personal financial advice. Review the details carefully and make decisions based on your own circumstances.", riskNote: "No return is guaranteed. Past performance, where shown, is not a reliable guide to future results.",
    explore: "Explore", productsLabel: "Investment products", accountLabel: "Account & balance", activityLabel: "Transaction activity", communityLabel: "Referral community", footerLegal: "Investment values can fluctuate. Make decisions with care.",
  },
  fr: {
    ticker: "Construire la richesse. Créer de la valeur.", signIn: "Connexion", join: "Créer un compte", eyebrow: "Une approche plus claire de la participation",
    title: "Votre vie financière,",
    titleAccent: "connectée avec sens.",
    intro: "Découvrez les produits d’investissement, suivez votre compte et gardez un œil sur l’activité qui compte — sur une seule plateforme membre.",
    primary: "Découvrir la plateforme", how: "Découvrir son fonctionnement", video: "Voir la vidéo", closeVideo: "Fermer la vidéo",
    illustrative: "Interface illustrative — aucune donnée de compte en direct", footerAbout: "Une plateforme financière pour les membres qui souhaitent mieux voir leurs prochaines étapes.",
    footerAccess: "Accès membre", support: "Contacter le support sur Telegram", menu: "Ouvrir la navigation", closeMenu: "Fermer la navigation", language: "Choisir la langue",
    overviewKicker: "Une plateforme, pas une promesse", overviewTitle: "Plus de visibilité. Plus de façons de participer.", overviewBody: "Bit Capital rassemble les aspects pratiques d’un parcours d’investissement : consulter les produits, gérer l’activité du compte et rejoindre une communauté plus large.",
    productsTitle: "Consulter les produits d’investissement", productsBody: "Découvrez les produits disponibles sur la plateforme et prenez connaissance de leurs informations avant de décider s’ils correspondent à vos objectifs et à votre situation.",
    balancesTitle: "Gérer le solde de votre compte", balancesBody: "Utilisez les parcours de dépôt et de retrait disponibles et consultez le solde de votre compte membre.",
    activityTitle: "Garder les détails en vue", activityBody: "Consultez l’activité des transactions au même endroit, dans une interface conçue pour faciliter le suivi de vos propres opérations.",
    communityTitle: "Participer à une communauté de parrainage", communityBody: "Partagez une invitation et échangez avec les membres via la communauté de parrainage de la plateforme. La participation est facultative et ne mesure pas la performance d’un investissement.",
    stepsKicker: "Un parcours simple", stepsTitle: "De la première découverte au suivi du compte.", step1: "Créer votre compte membre", step1Body: "Inscrivez-vous pour accéder à la plateforme membre et à ses fonctionnalités disponibles.",
    step2: "Examiner avant de décider", step2Body: "Consultez les informations des produits, leurs risques éventuels et votre propre situation.",
    step3: "Gérer l’activité de votre compte", step3Body: "Utilisez les parcours de compte disponibles et consultez vos transactions au fil du temps.",
    horizonKicker: "Une ambition pour la suite", horizonTitle: "Une communauté qui vise à relier des millions de membres.", horizonBody: "Notre ambition est de rendre la participation à une plateforme financière plus connectée et accessible à des millions de membres au fil du temps. C’est un objectif vers lequel nous avançons, pas une déclaration sur le nombre actuel de membres.", horizonNote: "L’avenir est un objectif, pas un nombre actuel d’utilisateurs.",
    riskTitle: "Investir comporte des risques.", riskBody: "La valeur des investissements peut baisser comme augmenter, et vous pourriez récupérer moins que votre mise initiale. Les informations sur les produits ne constituent pas un conseil financier personnalisé. Examinez-les attentivement et décidez selon votre situation.", riskNote: "Aucun rendement n’est garanti. Les performances passées, lorsqu’elles sont présentées, ne préjugent pas des résultats futurs.",
    explore: "Découvrir", productsLabel: "Produits d’investissement", accountLabel: "Compte et solde", activityLabel: "Activité des transactions", communityLabel: "Communauté de parrainage", footerLegal: "La valeur des investissements peut fluctuer. Décidez avec prudence.",
  },
  ar: {
    ticker: "بناء الثروة. وخلق القيمة.", signIn: "تسجيل الدخول", join: "إنشاء حساب", eyebrow: "مشاركة أوضح في عالم المال",
    title: "حياتك المالية،",
    titleAccent: "مترابطة بهدف.",
    intro: "استكشف المنتجات الاستثمارية، وتابع حسابك، واطّلع على نشاطك المهم — كل ذلك عبر منصة واحدة للأعضاء.",
    primary: "اكتشف المنصة", how: "تعرّف على المنصة", video: "شاهد الفيديو", closeVideo: "إغلاق الفيديو",
    illustrative: "واجهة توضيحية — ليست بيانات حساب مباشرة", footerAbout: "منصة مالية للأعضاء الذين يرغبون في رؤية أوضح لخطواتهم التالية.",
    footerAccess: "دخول الأعضاء", support: "تواصل مع الدعم عبر Telegram", menu: "فتح قائمة التنقل", closeMenu: "إغلاق قائمة التنقل", language: "اختيار اللغة",
    overviewKicker: "منصة، لا وعود", overviewTitle: "رؤية أوضح. وطرق أكثر للمشاركة.", overviewBody: "تجمع Bit Capital الجوانب العملية لرحلة الاستثمار، ليتمكن الأعضاء من مراجعة المنتجات وإدارة نشاط الحساب والتواصل مع مجتمع أوسع.",
    productsTitle: "مراجعة المنتجات الاستثمارية", productsBody: "استكشف المنتجات المتاحة على المنصة وراجع معلوماتها قبل أن تقرر مدى ملاءمتها لأهدافك وظروفك.",
    balancesTitle: "إدارة رصيد حسابك", balancesBody: "استخدم مسارات الإيداع والسحب المتاحة، وتابع رصيد حسابك من خلال حساب العضو.",
    activityTitle: "متابعة التفاصيل", activityBody: "راجع نشاط المعاملات في مكان واحد، ضمن تجربة حساب تساعدك على متابعة نشاطك.",
    communityTitle: "المشاركة في مجتمع الإحالات", communityBody: "شارك دعوة وتواصل مع الأعضاء عبر مجتمع الإحالات في المنصة. المشاركة اختيارية، ولا تمثل مقياسًا لأداء الاستثمار.",
    stepsKicker: "خطوات واضحة", stepsTitle: "من الاستكشاف الأول إلى متابعة الحساب.", step1: "أنشئ حساب العضو", step1Body: "سجّل للوصول إلى منصة الأعضاء وميزاتها المتاحة.",
    step2: "راجع المعلومات قبل القرار", step2Body: "اطّلع على معلومات المنتجات ومخاطرها المحتملة وخذ ظروفك الخاصة في الحسبان.",
    step3: "أدر نشاط حسابك", step3Body: "استخدم مسارات الحساب المتاحة وراجع سجل المعاملات باستمرار.",
    horizonKicker: "طموحنا للمستقبل", horizonTitle: "مجتمع يطمح إلى ربط الملايين.", horizonBody: "نطمح إلى جعل المشاركة في منصة مالية أكثر ترابطًا وإتاحة لملايين الأعضاء بمرور الوقت. هذا توجه نعمل على تحقيقه، وليس وصفًا لعدد الأعضاء الحالي.", horizonNote: "المستقبل هدف نسعى إليه، وليس عددًا حاليًا للمستخدمين.",
    riskTitle: "الاستثمار ينطوي على مخاطر.", riskBody: "قد ترتفع قيمة الاستثمارات أو تنخفض، وقد تسترد مبلغًا أقل مما استثمرته. معلومات المنتجات ليست نصيحة مالية شخصية. راجع التفاصيل بعناية واتخذ قراراتك وفق ظروفك الخاصة.", riskNote: "لا توجد عوائد مضمونة. والأداء السابق، إن عُرض، لا يُعد مؤشرًا موثوقًا للنتائج المستقبلية.",
    explore: "استكشف", productsLabel: "المنتجات الاستثمارية", accountLabel: "الحساب والرصيد", activityLabel: "نشاط المعاملات", communityLabel: "مجتمع الإحالات", footerLegal: "قد تتغير قيمة الاستثمارات. اتخذ قراراتك بعناية.",
  },
  zh: {
    ticker: "积累财富，创造价值。", signIn: "登录", join: "创建账户", eyebrow: "更清晰地参与金融生活",
    title: "让你的财务生活，",
    titleAccent: "因目标而连接。",
    intro: "了解投资产品、管理账户，并持续关注重要活动——尽在一个会员平台。",
    primary: "了解会员平台", how: "探索平台功能", video: "观看视频", closeVideo: "关闭视频",
    illustrative: "界面仅作示意 — 并非实时账户数据", footerAbout: "为希望清晰了解下一步的会员打造的金融平台。",
    footerAccess: "会员登录", support: "通过 Telegram 联系支持", menu: "打开导航", closeMenu: "关闭导航", language: "选择语言",
    overviewKicker: "平台，而非承诺", overviewTitle: "更多了解，更多参与方式。", overviewBody: "Bit Capital 将投资旅程中的实用功能汇集一处，帮助会员查看产品、管理账户活动，并连接更广泛的社区。",
    productsTitle: "查看投资产品", productsBody: "了解平台上提供的产品信息，再结合自己的目标和实际情况判断是否适合。",
    balancesTitle: "管理账户余额", balancesBody: "使用现有的存款和提款流程，并在会员账户中查看账户余额。",
    activityTitle: "随时掌握账户动态", activityBody: "在一个地方查看交易活动，让自己的账户活动更容易追踪。",
    communityTitle: "参与推荐社区", communityBody: "分享邀请，与平台推荐社区中的会员建立联系。是否参与由你决定；推荐参与不代表投资表现。",
    stepsKicker: "清晰的使用流程", stepsTitle: "从初步了解，到持续管理账户。", step1: "创建会员账户", step1Body: "注册后即可进入会员平台并使用现有功能。",
    step2: "了解信息，再做决定", step2Body: "查看产品信息，考虑相关风险和自身实际情况。",
    step3: "在账户中管理活动", step3Body: "使用可用的账户流程，并持续查看交易活动。",
    horizonKicker: "面向未来的愿景", horizonTitle: "连接数百万会员的社区愿景。", horizonBody: "我们的愿景是随着时间推移，让数百万会员能够更紧密、更便捷地参与金融平台。这是我们努力迈向的方向，并非当前会员数量的说明。", horizonNote: "未来目标不是当前用户数量。",
    riskTitle: "投资涉及风险。", riskBody: "投资价值可能上涨也可能下跌，你收到的金额可能少于投入金额。产品信息不构成个人财务建议。请仔细阅读详情，并根据自身情况作出决定。", riskNote: "收益不作保证。即使展示过往表现，也不能可靠预示未来结果。",
    explore: "了解更多", productsLabel: "投资产品", accountLabel: "账户与余额", activityLabel: "交易活动", communityLabel: "推荐社区", footerLegal: "投资价值可能波动，请谨慎作出决定。",
  },
};

function NetworkLines({ pale = false }: { pale?: boolean }) {
  return <svg className={`bit-capital-network${pale ? " is-pale" : ""}`} viewBox="0 0 720 520" preserveAspectRatio="none" aria-hidden="true">
    <g fill="none" stroke="currentColor" strokeWidth="1"><path d="M-10 94 92 38l85 52 78-80 96 75 96-33 86 87 92-27 112 78M-10 350l104-71 86 43 69-96 115 61 87-111 106 70 90-28 82 62M37 520l75-101 85 27 60-84 89 34 93-100 95 64 90-88 105 32" /><path d="m92 38 2 241m83-189 72 136m102-61 6 122m90-155-5 144m177-57 13 113m-475 127 83-172m234 106 83-141" /></g>
    <g fill="currentColor"><circle cx="92" cy="38" r="4" /><circle cx="177" cy="90" r="3" /><circle cx="255" cy="10" r="4" /><circle cx="351" cy="85" r="3" /><circle cx="447" cy="52" r="4" /><circle cx="533" cy="139" r="3" /><circle cx="625" cy="112" r="4" /><circle cx="94" cy="279" r="4" /><circle cx="180" cy="322" r="3" /><circle cx="249" cy="226" r="4" /><circle cx="364" cy="287" r="3" /><circle cx="566" cy="317" r="4" /><circle cx="112" cy="419" r="4" /><circle cx="368" cy="396" r="3" /><circle cx="551" cy="335" r="3" /><circle cx="620" cy="247" r="4" /></g>
  </svg>;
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
  const { data: settings = {} } = useQuery<Record<string, string>>({ queryKey: ["/api/settings"] });
  const t = copy[lang];
  const direction = lang === "ar" ? "rtl" : "ltr";
  const invitationQuery = search ? `?${search.replace(/^\?/, "")}` : "";
  const registerHref = `/register${invitationQuery}`;
  const configuredVideoUrl = settings.homePresentationVideoUrl || "";
  const videoUrl = SAFE_HOME_VIDEO_URL.test(configuredVideoUrl) ? configuredVideoUrl : "";

  useEffect(() => {
    document.title = "Bit Capital | Building Wealth. Creating Value.";
    return () => { document.title = originalTitle.current; };
  }, []);
  useEffect(() => {
    if (!videoOpen) return;
    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") setVideoOpen(false); };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);
    return () => { document.body.style.overflow = previousOverflow; window.removeEventListener("keydown", closeOnEscape); };
  }, [videoOpen]);
  useEffect(() => {
    if (!languageOpen) return;
    const closeOnOutsideClick = (event: PointerEvent) => { if (!languageMenuRef.current?.contains(event.target as Node)) setLanguageOpen(false); };
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") setLanguageOpen(false); };
    document.addEventListener("pointerdown", closeOnOutsideClick);
    window.addEventListener("keydown", closeOnEscape);
    return () => { document.removeEventListener("pointerdown", closeOnOutsideClick); window.removeEventListener("keydown", closeOnEscape); };
  }, [languageOpen]);

  const onRegister = (event: MouseEvent<HTMLAnchorElement>) => { event.preventDefault(); navigate(registerHref); setMenuOpen(false); };
  const onLogin = (event: MouseEvent<HTMLAnchorElement>) => { event.preventDefault(); navigate(`/login${invitationQuery}`); setMenuOpen(false); };
  const scrollToSection = (event: MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    event.preventDefault();
    setMenuOpen(false);
    document.getElementById(sectionId)?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "start",
    });
  };
  const features = [
    { number: "01", icon: Landmark, title: t.productsTitle, body: t.productsBody, id: "products" },
    { number: "02", icon: Wallet, title: t.balancesTitle, body: t.balancesBody, id: "account" },
    { number: "03", icon: ReceiptText, title: t.activityTitle, body: t.activityBody, id: "activity" },
    { number: "04", icon: UsersRound, title: t.communityTitle, body: t.communityBody, id: "community" },
  ];

  return (
    <main className="bit-capital-landing" lang={lang} dir={direction}>
      <div className="bit-capital-ticker"><span className="bit-capital-ticker__dot" aria-hidden="true" /><span>{t.ticker}</span><span className="bit-capital-ticker__divider" aria-hidden="true" /><span className="bit-capital-ticker__brand">BIT CAPITAL</span></div>
      <header className="bit-capital-header">
        <a className="bit-capital-brand" href="/" aria-label="Bit Capital" onClick={(event) => { event.preventDefault(); navigate("/"); }}>
          <img src={bitCapitalIcon} alt="" /><span>BIT <strong>CAPITAL</strong></span>
        </a>
        <nav className={`bit-capital-nav${menuOpen ? " is-open" : ""}`} aria-label="Main navigation">
          <a className="bit-capital-nav__section" href="#products" onClick={(event) => scrollToSection(event, "products")}>{t.productsLabel}</a>
          <a className="bit-capital-nav__section" href="#community" onClick={(event) => scrollToSection(event, "community")}>{t.communityLabel}</a>
          <div className="bit-capital-language-wrap" ref={languageMenuRef}>
            <button className="bit-capital-language" type="button" aria-label={t.language} aria-haspopup="menu" aria-expanded={languageOpen} onClick={() => setLanguageOpen((open) => !open)}>
              <Globe2 size={16} aria-hidden="true" /><span>{LANGUAGES.find((language) => language.code === lang)?.shortLabel ?? "EN"}</span><ChevronDown size={13} aria-hidden="true" />
            </button>
            {languageOpen && <div className="bit-capital-language-menu" role="menu" aria-label={t.language}>{LANGUAGES.map((language) => <button key={language.code} type="button" role="menuitemradio" aria-checked={language.code === lang} onClick={() => { setLang(language.code); setLanguageOpen(false); setMenuOpen(false); }}><span>{language.nativeName}</span>{language.code === lang && <Check size={16} aria-hidden="true" />}</button>)}</div>}
          </div>
          <a href={`/login${invitationQuery}`} className="bit-capital-nav__login" onClick={onLogin}>{t.signIn}</a>
          <a href={registerHref} className="bit-capital-nav__join" onClick={onRegister}>{t.join}</a>
        </nav>
        <button className="bit-capital-menu-toggle" type="button" aria-label={menuOpen ? t.closeMenu : t.menu} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>{menuOpen ? <X size={21} /> : <Menu size={21} />}</button>
      </header>

      <section className="bit-capital-hero" aria-labelledby="bit-capital-title">
        <NetworkLines />
        <div className="bit-capital-hero__copy">
          <p className="bit-capital-eyebrow"><span />{t.eyebrow}</p>
          <h1 id="bit-capital-title">{t.title}<br /><span>{t.titleAccent}</span></h1>
          <p className="bit-capital-hero__intro">{t.intro}</p>
          <div className="bit-capital-hero__actions">
            <a className="bit-capital-button bit-capital-button--primary" href={registerHref} onClick={onRegister}>{t.primary}<ArrowRight size={18} aria-hidden="true" /></a>
            <a className="bit-capital-button bit-capital-button--outline" href="#overview" onClick={(event) => scrollToSection(event, "overview")}>{t.how}<ArrowDown size={16} aria-hidden="true" /></a>
          </div>
          {videoUrl && <a className="bit-capital-video-link" href={videoUrl} onClick={(event) => { event.preventDefault(); setVideoOpen(true); }}><span className="bit-capital-button__play"><Play size={12} fill="currentColor" aria-hidden="true" /></span>{t.video}</a>}
          <div className="bit-capital-hero__proof"><span className="bit-capital-proof-mark"><Check size={14} /></span><span>{t.overviewKicker}</span></div>
        </div>
        <figure className="bit-capital-artwork">
          <div className="bit-capital-artwork__frame"><span className="bit-capital-artwork__index">BIT CAPITAL / MEMBER PLATFORM</span><img src={networkPhone} alt="Illustration of a connected member platform interface" /></div>
          <figcaption>{t.illustrative}</figcaption>
        </figure>
        <div className="bit-capital-hero__side-note" aria-hidden="true"><span>BC</span><i /></div>
      </section>

      <section className="bit-capital-overview" id="overview" aria-labelledby="bit-capital-overview-title">
        <div className="bit-capital-section-meta"><span>01 / 04</span><span>{t.overviewKicker}</span></div>
        <div className="bit-capital-overview__layout">
          <h2 id="bit-capital-overview-title">{t.overviewTitle}</h2>
          <div className="bit-capital-overview__body"><p>{t.overviewBody}</p><a href="#products" className="bit-capital-text-link" onClick={(event) => scrollToSection(event, "products")}>{t.explore}<ArrowRight size={16} /></a></div>
        </div>
        <div className="bit-capital-capability-list">
          {features.map(({ number, icon: Icon, title, body, id }) => <article className="bit-capital-capability" id={id} key={number}>
            <div className="bit-capital-capability__top"><span>{number}</span><Icon size={22} strokeWidth={1.5} aria-hidden="true" /></div>
            <h3>{title}</h3><p>{body}</p>
          </article>)}
        </div>
      </section>

      <section className="bit-capital-journey" aria-labelledby="bit-capital-journey-title">
        <div className="bit-capital-journey__heading"><p className="bit-capital-eyebrow bit-capital-eyebrow--blue"><span />{t.stepsKicker}</p><h2 id="bit-capital-journey-title">{t.stepsTitle}</h2></div>
        <div className="bit-capital-steps">
          {[{ n: "01", title: t.step1, body: t.step1Body }, { n: "02", title: t.step2, body: t.step2Body }, { n: "03", title: t.step3, body: t.step3Body }].map((step) => <article className="bit-capital-step" key={step.n}>
            <span className="bit-capital-step__number">{step.n}</span><div><h3>{step.title}</h3><p>{step.body}</p></div><ArrowRight size={17} aria-hidden="true" />
          </article>)}
        </div>
      </section>

      <section className="bit-capital-horizon" id="community" aria-labelledby="bit-capital-horizon-title">
        <NetworkLines pale />
        <div className="bit-capital-horizon__content"><p className="bit-capital-eyebrow"><span />{t.horizonKicker}</p><h2 id="bit-capital-horizon-title">{t.horizonTitle}</h2><p className="bit-capital-horizon__body">{t.horizonBody}</p><span className="bit-capital-horizon__note"><CircleHelp size={16} />{t.horizonNote}</span></div>
        <div className="bit-capital-horizon__seal" aria-hidden="true"><span>BIT</span><span>CAPITAL</span><i /></div>
      </section>

      <section className="bit-capital-risk" aria-labelledby="bit-capital-risk-title">
        <div className="bit-capital-risk__symbol" aria-hidden="true">!</div><div><h2 className="bit-capital-risk__eyebrow" id="bit-capital-risk-title">{t.riskTitle}</h2><p className="bit-capital-risk__body">{t.riskBody}</p><p className="bit-capital-risk__note">{t.riskNote}</p></div>
      </section>

      <footer className="bit-capital-footer">
        <div className="bit-capital-footer__top">
          <div className="bit-capital-footer__brand"><img src={bitCapitalWordmark} alt="Bit Capital — Building Wealth. Creating Value." /></div>
          <p>{t.footerAbout}</p>
          <div className="bit-capital-footer__actions">
            <a className="bit-capital-footer__access" href={`/login${invitationQuery}`} onClick={onLogin}>{t.footerAccess}<ArrowRight size={16} aria-hidden="true" /></a>
            {supportLink && <a className="bit-capital-footer__support" href={supportLink} target="_blank" rel="noopener noreferrer">{t.support}<ArrowRight size={16} aria-hidden="true" /></a>}
          </div>
        </div>
        <div className="bit-capital-footer__bottom"><span>© {new Date().getFullYear()} Bit Capital</span><span>{t.footerLegal}</span><span>Building Wealth. Creating Value.</span></div>
      </footer>
      {supportLink && <button className="bit-capital-support" type="button" aria-label={t.support} onClick={() => openTelegramSupportLink(supportLink)}><Send size={20} aria-hidden="true" /><span>{t.support}</span></button>}
      {videoOpen && videoUrl && <div className="bit-capital-video-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setVideoOpen(false); }}>
        <section className="bit-capital-video-dialog" role="dialog" aria-modal="true" aria-label={t.video}><button className="bit-capital-video-close" type="button" aria-label={t.closeVideo} onClick={() => setVideoOpen(false)}><X size={22} aria-hidden="true" /></button><video src={videoUrl} controls autoPlay playsInline /></section>
      </div>}
    </main>
  );
}
