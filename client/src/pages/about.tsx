import { ChevronLeft } from "lucide-react";
import { Link } from "wouter";
import { useI18n } from "@/lib/i18n";
import { AXIOM_PRESENTATION } from "@/lib/axiom-presentation";
import axiomGroupLogo from "@assets/generated_images/axiom-group-logo-transparent.png";
import "./axiom-presentation.css";

export default function AboutPage() {
  const { lang } = useI18n();
  const presentation = AXIOM_PRESENTATION[lang];

  return (
    <main
      className="ielp-home-page axiom-home-page axiom-presentation-page"
      lang={lang}
      dir={lang === "ar" ? "rtl" : "ltr"}
    >
      <div className="ielp-home-shell axiom-home-shell axiom-presentation-shell">
        <header className="ielp-home-header axiom-home-header axiom-presentation-header">
          <Link href="/" className="axiom-home-brand" aria-label="Axiom Group">
            <img src={axiomGroupLogo} alt="Axiom Group" />
          </Link>
          <Link href="/" className="axiom-presentation-back">
            <ChevronLeft
              size={18}
              aria-hidden="true"
              className={lang === "ar" ? "rotate-180" : undefined}
            />
            <span>{presentation.backLabel}</span>
          </Link>
        </header>

        <article className="axiom-presentation-content">
          <div className="axiom-presentation-card">
            <span className="axiom-presentation-eyebrow">AXIOM GROUP</span>
            <h1>{presentation.pageTitle}</h1>
            <div className="axiom-presentation-copy">
              {presentation.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </div>

          <Link href="/" className="axiom-presentation-home-button">
            <ChevronLeft
              size={18}
              aria-hidden="true"
              className={lang === "ar" ? "rotate-180" : undefined}
            />
            {presentation.backLabel}
          </Link>
        </article>
      </div>
    </main>
  );
}
