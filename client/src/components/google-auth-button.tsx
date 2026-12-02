import type { Lang } from "@/lib/locale-types";
import { useI18n } from "@/lib/i18n";

type GoogleAuthMode = "login" | "register";

const labels: Record<Lang, Record<GoogleAuthMode, string>> = {
  fr: { login: "Continuer avec Google", register: "S’inscrire avec Google" },
  en: { login: "Continue with Google", register: "Sign up with Google" },
  ar: { login: "المتابعة باستخدام Google", register: "التسجيل باستخدام Google" },
  zh: { login: "使用 Google 继续", register: "使用 Google 注册" },
  es: { login: "Continuar con Google", register: "Registrarse con Google" },
  pt: { login: "Continuar com o Google", register: "Inscrever-se com o Google" },
  de: { login: "Mit Google fortfahren", register: "Mit Google registrieren" },
  sw: { login: "Endelea na Google", register: "Jisajili kwa Google" },
};

function GoogleMark() {
  return (
    <svg
      aria-hidden="true"
      className="auth-google__mark"
      viewBox="0 0 48 48"
      focusable="false"
    >
      <path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.6c3.9-3.6 6.1-8.8 6.1-15Z" />
      <path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.8l-6.6-5.1c-1.8 1.2-4.1 2-6.9 2-5.3 0-9.8-3.6-11.4-8.4H5.8v5.3A20 20 0 0 0 24 44Z" />
      <path fill="#FBBC05" d="M12.6 27.7a12 12 0 0 1 0-7.4V15H5.8a20 20 0 0 0 0 18Z" />
      <path fill="#EA4335" d="M24 11.9c3 0 5.7 1 7.8 3.1l5.9-5.9A19.7 19.7 0 0 0 24 4 20 20 0 0 0 5.8 15l6.8 5.3c1.6-4.8 6.1-8.4 11.4-8.4Z" />
    </svg>
  );
}

export function GoogleAuthButton({ mode }: { mode: GoogleAuthMode }) {
  const { lang, t } = useI18n();

  return (
    <div className="auth-google">
      <button
        type="button"
        className="auth-google__button"
        disabled
        aria-describedby="auth-google-coming-soon"
        data-testid={`button-google-${mode}`}
      >
        <GoogleMark />
        <span>{labels[lang][mode]}</span>
      </button>
      <p className="auth-google__hint" id="auth-google-coming-soon">
        {t.comingSoon}
      </p>
    </div>
  );
}
