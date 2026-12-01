import { LanguagePicker } from "@/components/language-picker";
import { FloatingSupport } from "@/components/floating-support";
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
  return (
    <main className="auth-screen">
      <AuthSceneBackground />
      <LanguagePicker variant="auth" />
      <AuthBrand />
      <section className="auth-content">{children}</section>
      <FloatingSupport placement="auth" />
    </main>
  );
}