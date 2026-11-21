import { LanguagePicker } from "@/components/language-picker";
import { FloatingSupport } from "@/components/floating-support";
import authGroupLogo from "@assets/IMG_20261121_052225_262_1795238687224.jpg";

export function AuthBrand() {
  return (
    <header className="auth-brand" aria-label="Axiom Group">
      <img className="auth-brand__logo" src={authGroupLogo} alt="Axiom Group" />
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
      <LanguagePicker variant="auth" />
      <AuthBrand />
      <section className="auth-content">{children}</section>
      <FloatingSupport placement="auth" />
    </main>
  );
}