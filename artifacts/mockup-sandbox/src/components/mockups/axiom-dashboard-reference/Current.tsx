import { useEffect, useState } from "react";
import {
  ChevronRight,
  Globe,
  House,
  Megaphone,
  Play,
  ShoppingBag,
  Star,
  UserRound,
  UsersRound,
} from "lucide-react";
import "./_group.css";

const COPY = {
  bannerLabel: "Bannière Axiom",
  announcement: "Annonces Axiom",
  videoTitle: "Présentation de la plateforme",
  videoPending: "La vidéo de présentation sera affichée ici après son téléversement.",
  videoError: "Cette vidéo ne peut pas être lue sur cet appareil.",
  communityTitle: "Liste des membres",
  partnersTitle: "Nos partenaires",
  totalBalance: "Solde total (USDT)",
  depositBalance: "Solde de recharge (USDT)",
  depositAction: "Recharger",
  withdrawAction: "Retirer",
  accountActions: "Actions du compte",
};

const ANNOUNCEMENT_MESSAGES = [
  "Un membre fictif a reçu 200 USDT",
  "Une membre fictive a reçu 80 USDT",
  "Un membre fictif a terminé une tâche",
  "Une membre fictive a reçu 50 USDT",
  "Un nouveau membre fictif a rejoint Axiom",
  "Un membre fictif a reçu 125 USDT",
  "Une membre fictive a terminé une tâche",
  "Un membre fictif a reçu 90 USDT",
  "Une membre fictive a parrainé un membre",
  "Un membre fictif a reçu 300 USDT",
];

const COMMUNITY_SAMPLE_AMOUNTS = [
  "$ 2 000,00",
  "$ 3 000,00",
  "$ 450,00",
  "$ 1 250,00",
  "$ 850,00",
  "$ 500,00",
  "$ 1 800,00",
  "$ 700,00",
];

const DEMO_COMMUNITY_MEMBERS = Array.from({ length: 60 }, (_, index) => ({
  contact: `Membre fictif ${String(index + 1).padStart(2, "0")}`,
  amount: COMMUNITY_SAMPLE_AMOUNTS[index % COMMUNITY_SAMPLE_AMOUNTS.length],
}));

const PARTNERS = [
  { name: "DEKRA ISO 45001", src: "/__mockup/images/dekra-iso-45001_1795345996606.png" },
  { name: "AEO Certification", src: "/__mockup/images/aeo-certification_1795345996669.png" },
  { name: "Qualianor RP Entreprise", src: "/__mockup/images/qualianor-mainco_1795345996715.jpg" },
  { name: "DEKRA ISO 14001", src: "/__mockup/images/dekra-iso-14001_1795345996763.png" },
  {
    name: "Dulux",
    src: "/__mockup/images/e00687d6d28aebc2774acdfa6f877473_1795345996816.png",
    wide: true,
  },
];

const PRESENTATION_EXCERPT =
  "Bienvenue sur la plateforme Axiom Group. Cette page présente les informations générales et les fonctionnalités accessibles depuis votre espace. " +
  "Parcourez les différentes rubriques pour découvrir les services disponibles et retrouver les informations utiles. " +
  "Chaque section vous guide vers les détails liés à ses fonctionnalités. Vous pouvez revenir à l’accueil à tout moment pour poursuivre votre navigation.";

const NAV_ITEMS = [
  { path: "/", label: "Maison", Icon: House },
  { path: "/orders", label: "Bien", Icon: ShoppingBag },
  { path: "/invest", label: "VIP", Icon: Star },
  { path: "/team", label: "Équipe", Icon: UsersRound },
  { path: "/account", label: "Moi", Icon: UserRound },
];

function LocalBannerCarousel() {
  const [current, setCurrent] = useState(0);
  const images = [
    "/__mockup/images/axiom-home-banner.jpg",
    "/__mockup/images/axiom-home-feature.jpg",
  ];

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCurrent((index) => (index + 1) % images.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [images.length]);

  return (
    <div className="axiom-home-carousel">
      {images.map((src, index) => (
        <div
          className="axiom-home-carousel__slide"
          key={src}
          style={{ opacity: index === current ? 1 : 0, zIndex: index === current ? 1 : 0 }}
        >
          <img src={src} alt={`banner-${index + 1}`} draggable={false} />
        </div>
      ))}
      <div className="axiom-home-carousel__dots" aria-hidden="true">
        {images.map((src, index) => (
          <span
            key={src}
            className={index === current ? "is-active" : ""}
          />
        ))}
      </div>
    </div>
  );
}

function LocalBalanceActionCard() {
  const totalBalance = 1250.75;
  const depositBalance = 500.25;
  const formatBalance = (value: number) =>
    value.toLocaleString("fr", { maximumFractionDigits: 8 });

  return (
    <section className="axiom-balance-card axiom-home-balance-card" aria-label={COPY.totalBalance}>
      <div className="axiom-balance-card__stat axiom-balance-card__stat--total">
        <strong>{formatBalance(totalBalance)}</strong>
        <span>{COPY.totalBalance}</span>
      </div>
      <div className="axiom-balance-card__stat axiom-balance-card__stat--deposit">
        <strong>{formatBalance(depositBalance)}</strong>
        <span>{COPY.depositBalance}</span>
      </div>
      <nav className="axiom-balance-card__actions" aria-label={COPY.accountActions}>
        <button type="button" className="axiom-balance-card__action axiom-balance-card__action--deposit">
          {COPY.depositAction}
        </button>
        <button type="button" className="axiom-balance-card__action axiom-balance-card__action--withdraw">
          {COPY.withdrawAction}
        </button>
      </nav>
    </section>
  );
}

function LocalAnnouncementModal() {
  // The production announcement dialog is intentionally inert in this extraction.
  return null;
}

function LocalFloatingSupport() {
  return (
    <button className="axiom-home-support" type="button" aria-label="Service client">
      <img
        src="/__mockup/images/axiom-asian-customer-service-avatar.jpg"
        alt="Service client"
        draggable={false}
      />
    </button>
  );
}

export function Current() {
  return (
    <div className="app-shell ielp-home-app-shell">
      <main
        className="ielp-home-page axiom-home-page"
        lang="fr"
        dir="ltr"
        data-testid="axiom-home-page"
      >
        <div className="ielp-home-shell axiom-home-shell">
          <header className="ielp-home-header axiom-home-header">
            <a
              className="axiom-home-brand"
              href="#home"
              aria-label="Axiom Group"
              onClick={(event) => event.preventDefault()}
            >
              <img src="/__mockup/images/axiom-group-logo-transparent.png" alt="Axiom Group" />
            </a>
            <div className="ielp-home-header__actions axiom-home-header__actions">
              <button
                className="axiom-home-language"
                type="button"
                aria-label="Choisir la langue"
              >
                <Globe size={28} aria-hidden="true" />
              </button>
            </div>
          </header>

          <div className="axiom-home-content">
            <section className="axiom-home-banner" aria-label={COPY.bannerLabel}>
              <LocalBannerCarousel />
            </section>

            <div className="axiom-home-announcement" role="region" aria-label={COPY.announcement}>
              <Megaphone size={18} aria-hidden="true" />
              <div className="axiom-home-announcement__viewport">
                <div
                  className="axiom-home-announcement__track"
                  aria-hidden="true"
                  style={{ animationDuration: `${ANNOUNCEMENT_MESSAGES.length * 4.2}s` }}
                >
                  {[false, true].map((isDuplicate) => (
                    <div
                      className="axiom-home-announcement__group"
                      key={isDuplicate ? "announcement-duplicate" : "announcement"}
                    >
                      {ANNOUNCEMENT_MESSAGES.map((message, index) => (
                        <span
                          className="axiom-home-announcement__item"
                          key={`${isDuplicate}-${index}`}
                        >
                          {message}
                        </span>
                      ))}
                    </div>
                  ))}
                </div>
                <span className="sr-only">{ANNOUNCEMENT_MESSAGES.join(". ")}</span>
              </div>
            </div>

            <LocalBalanceActionCard />

            <section className="axiom-home-profile" aria-labelledby="axiom-home-profile-title">
              <div className="axiom-home-profile__heading">
                <h2 id="axiom-home-profile-title">Profil de l’entreprise</h2>
                <a
                  className="axiom-home-profile__cta"
                  href="#about"
                  aria-label="Lire la présentation"
                  onClick={(event) => event.preventDefault()}
                >
                  <ChevronRight size={26} aria-hidden="true" />
                </a>
              </div>
              <p>{PRESENTATION_EXCERPT}</p>
            </section>

            <section className="axiom-home-video" aria-labelledby="axiom-home-video-title">
              <h2 id="axiom-home-video-title">{COPY.videoTitle}</h2>
              <div
                className="axiom-home-video__empty"
                role="status"
                style={{
                  backgroundImage:
                    'linear-gradient(rgba(5, 12, 23, .68), rgba(5, 12, 23, .78)), url("/__mockup/images/axiom-home-feature.jpg")',
                }}
              >
                <span className="axiom-home-video__play" aria-hidden="true">
                  <Play size={19} fill="currentColor" />
                </span>
                <span>{COPY.videoPending}</span>
              </div>
            </section>

            <section className="axiom-home-community" aria-labelledby="axiom-home-community-title">
              <h2 id="axiom-home-community-title">{COPY.communityTitle}</h2>
              <div
                className="axiom-home-community__list"
                role="region"
                aria-label={COPY.communityTitle}
                tabIndex={0}
              >
                <div
                  className="axiom-home-community__track"
                  style={{ animationDuration: `${DEMO_COMMUNITY_MEMBERS.length * 2.8}s` }}
                >
                  {[false, true].map((isDuplicate) => (
                    <div
                      className="axiom-home-community__sequence"
                      aria-hidden={isDuplicate || undefined}
                      key={isDuplicate ? "duplicate" : "original"}
                    >
                      {DEMO_COMMUNITY_MEMBERS.map((member, index) => (
                        <article
                          className="axiom-home-community__row"
                          key={`${isDuplicate ? "duplicate" : "member"}-${index}`}
                        >
                          <span className="axiom-home-community__icon" aria-hidden="true">
                            <img src="/__mockup/images/axiom-group-logo-transparent.png" alt="" />
                          </span>
                          <strong className="axiom-home-community__contact">{member.contact}</strong>
                          <span className="axiom-home-community__value">{member.amount}</span>
                        </article>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <section className="axiom-home-partners" aria-labelledby="axiom-home-partners-title">
              <h2 id="axiom-home-partners-title">{COPY.partnersTitle}</h2>
              <div className="axiom-home-partners__grid">
                {PARTNERS.map((partner) => (
                  <div
                    className={`axiom-home-partners__tile${partner.wide ? " axiom-home-partners__tile--wide" : ""}`}
                    key={partner.name}
                  >
                    <img src={partner.src} alt={partner.name} loading="lazy" decoding="async" />
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
        <LocalAnnouncementModal />
        <LocalFloatingSupport />
      </main>

      <nav className="bottom-nav fixed z-50 bottom-nav--axiom-home" aria-label="Navigation principale">
        <div className="bottom-nav__inner mx-auto flex h-full w-full items-stretch justify-around">
          {NAV_ITEMS.map(({ path, label, Icon }) => (
            <button
              key={path}
              type="button"
              className="bottom-nav__item--axiom-home"
              style={{ color: path === "/" ? "#a8cf3f" : "rgba(243, 243, 255, .78)" }}
              aria-current={path === "/" ? "page" : undefined}
            >
              <Icon size={25} strokeWidth={path === "/" ? 2.4 : 1.9} aria-hidden="true" />
              <span className="bottom-nav__label--ielp">{label}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
