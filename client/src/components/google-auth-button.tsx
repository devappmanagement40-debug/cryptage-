import type { Lang } from "@/lib/locale-types";
import { useI18n } from "@/lib/i18n";
import { useQuery } from "@tanstack/react-query";

type GoogleAuthMode = "login" | "register" | "link";

const labels: Record<Lang, Record<GoogleAuthMode, string>> = {
  fr: { login: "Continuer avec Google", register: "S’inscrire avec Google", link: "Associer Google" },
  en: { login: "Continue with Google", register: "Sign up with Google", link: "Connect Google" },
  ar: { login: "المتابعة باستخدام Google", register: "التسجيل باستخدام Google", link: "ربط Google" },
  zh: { login: "使用 Google 继续", register: "使用 Google 注册", link: "关联 Google" },
  es: { login: "Continuar con Google", register: "Registrarse con Google", link: "Vincular Google" },
  pt: { login: "Continuar com o Google", register: "Inscrever-se com o Google", link: "Vincular o Google" },
  de: { login: "Mit Google fortfahren", register: "Mit Google registrieren", link: "Google verbinden" },
  sw: { login: "Endelea na Google", register: "Jisajili kwa Google", link: "Unganisha Google" },
};

const genericErrors: Record<Lang, string> = {
  fr: "La connexion Google n’a pas abouti. Réessayez.",
  en: "Google sign-in did not complete. Please try again.",
  ar: "تعذر إكمال تسجيل الدخول عبر Google. حاول مرة أخرى.",
  zh: "Google 登录未完成，请重试。",
  es: "No se pudo completar el acceso con Google. Inténtalo de nuevo.",
  pt: "Não foi possível concluir o acesso com o Google. Tente novamente.",
  de: "Die Google-Anmeldung wurde nicht abgeschlossen. Bitte erneut versuchen.",
  sw: "Kuingia kwa Google hakukukamilika. Tafadhali jaribu tena.",
};

const errorMessages: Partial<Record<string, Partial<Record<Lang, string>>>> = {
  not_configured: {
    fr: "La connexion Google n’est pas configurée sur ce serveur.",
    en: "Google sign-in is not configured on this server.",
  },
  login_required: {
    fr: "Connectez-vous d’abord avec vos identifiants, puis associez Google dans Mon compte.",
    en: "Sign in with your existing credentials first, then connect Google from My account.",
  },
  link_required: {
    fr: "Cette adresse existe déjà. Connectez-vous avec vos identifiants, puis associez Google dans Mon compte.",
    en: "This email already has an account. Sign in with your existing credentials, then connect Google from My account.",
  },
  account_not_found: {
    fr: "Aucun compte Google n’est lié. Inscrivez-vous avec Google.",
    en: "No account is linked to this Google profile. Sign up with Google.",
  },
  account_suspended: {
    fr: "Ce compte est suspendu. Contactez l’assistance.",
    en: "This account is suspended. Contact support.",
  },
  email_ambiguous: {
    fr: "Cette adresse correspond à plusieurs comptes. Contactez l’assistance avant de lier Google.",
    en: "This email matches multiple accounts. Contact support before connecting Google.",
  },
  google_already_linked: {
    fr: "Ce compte Google est déjà associé à un autre compte.",
    en: "This Google profile is already connected to another account.",
  },
  email_unverified: {
    fr: "Google n’a pas confirmé cette adresse e-mail.",
    en: "Google did not verify this email address.",
  },
  database_migration_required: {
    fr: "La base de données doit d’abord recevoir la migration Google.",
    en: "The Google database migration must be applied before sign-in can be enabled.",
  },
  invalid_invite: {
    fr: "Le code d’invitation est invalide. Vérifiez le lien reçu puis recommencez.",
    en: "The invitation code is invalid. Check your invitation link and try again.",
  },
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

export function GoogleAuthButton({
  mode,
  invitationCode,
}: {
  mode: GoogleAuthMode;
  invitationCode?: string;
}) {
  const { lang } = useI18n();
  const statusQuery = useQuery<{ enabled: boolean; reason?: string }>({
    queryKey: ["/api/auth/google/status"],
    queryFn: async () => {
      const response = await fetch("/api/auth/google/status", { credentials: "include" });
      if (!response.ok) throw new Error("Google sign-in status unavailable");
      return response.json();
    },
    staleTime: 30_000,
  });
  const linkQuery = useQuery<{ enabled: boolean; linked: boolean; reason?: string }>({
    queryKey: ["/api/auth/google/link-status"],
    queryFn: async () => {
      const response = await fetch("/api/auth/google/link-status", { credentials: "include" });
      if (!response.ok) throw new Error("Google link status unavailable");
      return response.json();
    },
    enabled: mode === "link" && statusQuery.data?.enabled === true,
    staleTime: 30_000,
  });
  const query = new URLSearchParams(window.location.search);
  const errorCode = query.get("google_error")
    || (mode === "link" ? linkQuery.data?.reason : undefined)
    || statusQuery.data?.reason;
  const errorText = errorCode
    ? errorMessages[errorCode]?.[lang] ?? genericErrors[lang]
    : undefined;
  const enabled = statusQuery.data?.enabled === true;
  const linked = mode === "link" && linkQuery.data?.linked === true;
  const invite = invitationCode?.trim()
    || query.get("invite")
    || query.get("invitation_code")
    || query.get("ref")
    || "";
  const href = mode === "link"
    ? "/api/auth/google?mode=link"
    : mode === "register"
      ? `/api/auth/google?mode=register${invite ? `&invite=${encodeURIComponent(invite)}` : ""}`
      : "/api/auth/google?mode=login";
  const buttonLabel = linked
    ? (lang === "fr" ? "Compte Google associé" : "Google account connected")
    : labels[lang][mode];

  return (
    <div className="auth-google">
      {linked ? (
        <p className={`auth-google__linked${mode === "link" ? " auth-google__linked--account" : ""}`}>
          {buttonLabel}
        </p>
      ) : enabled ? (
        <a
          className="auth-google__button"
          href={href}
          aria-describedby={errorText ? "auth-google-error" : undefined}
          data-testid={`button-google-${mode}`}
        >
          <GoogleMark />
          <span>{labels[lang][mode]}</span>
        </a>
      ) : (
        <button
          type="button"
          className="auth-google__button"
          disabled
          data-testid={`button-google-${mode}`}
        >
          <GoogleMark />
          <span>{labels[lang][mode]}</span>
        </button>
      )}
      {errorText ? (
        <p
          className={`auth-google__hint${mode === "link" ? " auth-google__hint--account" : ""}`}
          id="auth-google-error"
          role="alert"
        >
          {errorText}
        </p>
      ) : !enabled && !statusQuery.isLoading ? (
        <p className={`auth-google__hint${mode === "link" ? " auth-google__hint--account" : ""}`}>
          {errorMessages.not_configured?.[lang] ?? errorMessages.not_configured?.en}
        </p>
      ) : null}
    </div>
  );
}
