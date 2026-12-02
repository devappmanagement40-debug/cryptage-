import { ArrowLeft } from "lucide-react";
import { Link } from "wouter";
import { LanguagePicker } from "@/components/language-picker";
import { useI18n } from "@/lib/i18n";
import bitCapitalIcon from "@/assets/bit-capital-landing-icon.png";

export function AuthSceneBackground() {
  return (
    <div className="auth-screen__background" aria-hidden="true" />
  );
}

export function AuthBrand() {
  return (
    <header className="auth-brand" aria-label="BIT CAPITAL">
      <img className="auth-brand__logo" src={bitCapitalIcon} alt="" />
      <span className="auth-brand__name" data-no-static-translation>
        BIT <strong>CAPITAL</strong>
      </span>
    </header>
  );
}

export function AuthScene({
  children,
}: {
  children: React.ReactNode;
}) {
  const { t } = useI18n();

  return (
    <main className="auth-screen">
      <AuthSceneBackground />
      <LanguagePicker variant="auth" />
      <AuthBrand />
      <section className="auth-content">
        <Link
          href="/"
          className="auth-back"
          aria-label={t.back}
          data-testid="auth-back-to-landing"
        >
          <ArrowLeft size={17} aria-hidden="true" />
          <span>{t.back}</span>
        </Link>
        {children}
      </section>
    </main>
  );
}