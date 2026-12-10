import { ChevronLeft } from "lucide-react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useI18n } from "@/lib/i18n";
import { rebrandVisibleText } from "@/lib/brand-copy";
import { FloatingSupport } from "@/components/floating-support";
import profileDuo from "@/assets/bit-capital-profile-duo.webp";
import profileProfessional from "@/assets/bit-capital-profile-professional.webp";
import profileColleagues from "@/assets/bit-capital-profile-colleagues.webp";
import {
  AXIOM_PRESENTATION,
  DEFAULT_AXIOM_PRESENTATION_CONTENT,
  parseAxiomPresentationContent,
  type AxiomPresentationAccent,
  type AxiomPresentationBlock,
  type AxiomPresentationContent,
} from "@/lib/axiom-presentation";
import "./axiom-presentation.css";

const PROFILE_GALLERY_COPY = {
  fr: {
    title: "BIT CAPITAL en images",
    duo: "Visuel illustratif : deux personnes portant les couleurs de BIT CAPITAL.",
    professional: "Visuel illustratif : une professionnelle portant les couleurs de BIT CAPITAL.",
    colleagues: "Visuel illustratif : des collègues portant les couleurs de BIT CAPITAL.",
  },
  en: {
    title: "BIT CAPITAL in pictures",
    duo: "Illustrative image: two people wearing BIT CAPITAL colours.",
    professional: "Illustrative image: a professional wearing BIT CAPITAL colours.",
    colleagues: "Illustrative image: colleagues wearing BIT CAPITAL colours.",
  },
  ar: {
    title: "BIT CAPITAL بالصور",
    duo: "صورة توضيحية: شخصان يرتديان ألوان BIT CAPITAL.",
    professional: "صورة توضيحية: مهنية ترتدي ألوان BIT CAPITAL.",
    colleagues: "صورة توضيحية: زملاء يرتدون ألوان BIT CAPITAL.",
  },
  zh: {
    title: "BIT CAPITAL 图集",
    duo: "示意图片：两位身着 BIT CAPITAL 品牌服饰的人士。",
    professional: "示意图片：一位身着 BIT CAPITAL 品牌服饰的专业人士。",
    colleagues: "示意图片：几位身着 BIT CAPITAL 品牌服饰的同事。",
  },
  es: {
    title: "BIT CAPITAL en imágenes",
    duo: "Imagen ilustrativa: dos personas con los colores de BIT CAPITAL.",
    professional: "Imagen ilustrativa: una profesional con los colores de BIT CAPITAL.",
    colleagues: "Imagen ilustrativa: colegas con los colores de BIT CAPITAL.",
  },
  pt: {
    title: "BIT CAPITAL em imagens",
    duo: "Imagem ilustrativa: duas pessoas com as cores da BIT CAPITAL.",
    professional: "Imagem ilustrativa: uma profissional com as cores da BIT CAPITAL.",
    colleagues: "Imagem ilustrativa: colegas com as cores da BIT CAPITAL.",
  },
  de: {
    title: "BIT CAPITAL in Bildern",
    duo: "Symbolbild: zwei Personen in den Farben von BIT CAPITAL.",
    professional: "Symbolbild: eine Fachkraft in den Farben von BIT CAPITAL.",
    colleagues: "Symbolbild: Kolleginnen und Kollegen in den Farben von BIT CAPITAL.",
  },
  sw: {
    title: "BIT CAPITAL kwa picha",
    duo: "Picha ya mfano: watu wawili waliovaa rangi za BIT CAPITAL.",
    professional: "Picha ya mfano: mtaalamu aliyevaa rangi za BIT CAPITAL.",
    colleagues: "Picha ya mfano: wafanyakazi wenzake waliovaa rangi za BIT CAPITAL.",
  },
} as const;

const ACCENT_CLASS: Record<AxiomPresentationAccent, string> = {
  cyan: "axiom-presentation-accent--cyan",
  lime: "axiom-presentation-accent--lime",
  blue: "axiom-presentation-accent--blue",
};

function PresentationBlock({ block }: { block: AxiomPresentationBlock }) {
  if (block.type === "divider") {
    return <hr className="axiom-presentation-divider" />;
  }

  if (block.type === "image") {
    if (!block.url) return null;
    return (
      <figure className="axiom-presentation-image">
        <img
          src={block.url}
          alt={rebrandVisibleText(block.caption || "Image de présentation BIT CAPITAL")}
          loading="lazy"
        />
        {block.caption && <figcaption>{rebrandVisibleText(block.caption)}</figcaption>}
      </figure>
    );
  }

  if (block.type === "heading") {
    return (
      <h3 className={`axiom-presentation-section-title ${ACCENT_CLASS[block.accent]}`}>
        {rebrandVisibleText(block.title)}
      </h3>
    );
  }

  if (block.type === "benefit") {
    return (
      <section className="axiom-presentation-benefit">
        <h3 className={`axiom-presentation-section-title ${ACCENT_CLASS[block.accent]}`}>
          {rebrandVisibleText(block.title)}
        </h3>
        {block.text && <p>{rebrandVisibleText(block.text)}</p>}
      </section>
    );
  }

  return (
    <p className={block.type === "lead" ? "axiom-presentation-lead" : undefined}>
      {rebrandVisibleText(block.text)}
    </p>
  );
}

export default function AboutPage() {
  const { lang } = useI18n();
  const { data: savedContent } = useQuery<AxiomPresentationContent>({
    queryKey: ["/api/axiom-presentation"],
  });
  const copy = AXIOM_PRESENTATION[lang];
  const content = parseAxiomPresentationContent(
    savedContent ?? DEFAULT_AXIOM_PRESENTATION_CONTENT,
  )[lang];
  const pageTitle = rebrandVisibleText(content.pageTitle);
  const galleryCopy = PROFILE_GALLERY_COPY[lang];

  return (
    <main
      className="ielp-home-page axiom-home-page axiom-presentation-page"
      lang={lang}
      dir={lang === "ar" ? "rtl" : "ltr"}
    >
      <div className="ielp-home-shell axiom-home-shell axiom-presentation-shell">
        <header className="axiom-presentation-header">
          <Link
            href="/"
            className="axiom-presentation-back"
            aria-label={rebrandVisibleText(copy.backLabel)}
          >
            <ChevronLeft
              size={22}
              aria-hidden="true"
              className={lang === "ar" ? "rotate-180" : undefined}
            />
          </Link>
          <span className="axiom-presentation-header-title">{pageTitle}</span>
          <span className="axiom-presentation-header-spacer" aria-hidden="true" />
        </header>

        <article className="axiom-presentation-content">
          <section className="axiom-presentation-card" aria-label={pageTitle}>
            <h1>{pageTitle}</h1>
            <section className="axiom-profile-gallery" aria-label={galleryCopy.title}>
              <div className="axiom-profile-gallery-heading">
                <span className="axiom-profile-gallery-kicker">BIT CAPITAL</span>
                <h2>{galleryCopy.title}</h2>
              </div>
              <figure className="axiom-profile-photo axiom-profile-photo--duo">
                <img src={profileDuo} alt={galleryCopy.duo} loading="lazy" />
                <figcaption>{galleryCopy.duo}</figcaption>
              </figure>
              <figure className="axiom-profile-photo axiom-profile-photo--professional">
                <img src={profileProfessional} alt={galleryCopy.professional} loading="lazy" />
                <figcaption>{galleryCopy.professional}</figcaption>
              </figure>
              <figure className="axiom-profile-photo axiom-profile-photo--colleagues">
                <img src={profileColleagues} alt={galleryCopy.colleagues} loading="lazy" />
                <figcaption>{galleryCopy.colleagues}</figcaption>
              </figure>
            </section>
            <div className="axiom-presentation-copy">
              {content.blocks.map((block) => (
                <PresentationBlock key={block.id} block={block} />
              ))}
            </div>
          </section>
        </article>
      </div>
      <FloatingSupport placement="home" />
    </main>
  );
}
