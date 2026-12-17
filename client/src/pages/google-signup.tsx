import { useEffect, useRef, useState, type FormEvent } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { AuthScene } from "@/components/auth-scene";
import { CountrySelector } from "@/components/country-selector";
import { fetchAuthCountries, type CountryOption } from "@/lib/countries";
import { useAuth } from "@/lib/auth";
import { useI18n, type Lang } from "@/lib/i18n";

type PendingGoogleSignup = {
  email: string;
  fullName: string;
  invitationCode: string;
};

const COPY: Record<Lang, {
  title: string;
  description: string;
  email: string;
  name: string;
  country: string;
  chooseCountry: string;
  invitation: string;
  submit: string;
  submitting: string;
  existingAccount: string;
  signIn: string;
  restart: string;
  pendingError: string;
}> = {
  fr: {
    title: "Terminer l’inscription",
    description: "Choisissez votre pays pour créer votre compte BIT CAPITAL.",
    email: "Adresse e-mail Google",
    name: "Nom",
    country: "Pays",
    chooseCountry: "Choisir un pays",
    invitation: "Code d’invitation (facultatif)",
    submit: "Créer mon compte",
    submitting: "Création…",
    existingAccount: "Vous avez déjà un compte ? Connectez-vous d’abord, puis associez Google depuis Mon compte.",
    signIn: "Se connecter",
    restart: "Recommencer l’inscription",
    pendingError: "La validation Google a expiré. Recommencez l’inscription.",
  },
  en: {
    title: "Finish signing up",
    description: "Choose your country to create your BIT CAPITAL account.",
    email: "Google email",
    name: "Name",
    country: "Country",
    chooseCountry: "Choose a country",
    invitation: "Invitation code (optional)",
    submit: "Create my account",
    submitting: "Creating…",
    existingAccount: "Already have an account? Sign in first, then connect Google from My account.",
    signIn: "Sign in",
    restart: "Start sign-up again",
    pendingError: "Google verification expired. Start sign-up again.",
  },
  ar: {
    title: "أكمل التسجيل",
    description: "اختر بلدك لإنشاء حساب BIT CAPITAL.",
    email: "بريد Google الإلكتروني",
    name: "الاسم",
    country: "البلد",
    chooseCountry: "اختر البلد",
    invitation: "رمز الدعوة (اختياري)",
    submit: "إنشاء حسابي",
    submitting: "جارٍ الإنشاء…",
    existingAccount: "لديك حساب بالفعل؟ سجّل الدخول أولاً، ثم اربط Google من حسابي.",
    signIn: "تسجيل الدخول",
    restart: "ابدأ التسجيل من جديد",
    pendingError: "انتهت صلاحية التحقق من Google. ابدأ التسجيل من جديد.",
  },
  zh: {
    title: "完成注册",
    description: "选择国家/地区以创建 BIT CAPITAL 账户。",
    email: "Google 邮箱",
    name: "姓名",
    country: "国家/地区",
    chooseCountry: "选择国家/地区",
    invitation: "邀请码（可选）",
    submit: "创建账户",
    submitting: "正在创建…",
    existingAccount: "已有账户？请先登录，然后在“我的账户”中关联 Google。",
    signIn: "登录",
    restart: "重新开始注册",
    pendingError: "Google 验证已过期，请重新注册。",
  },
  es: {
    title: "Terminar el registro",
    description: "Elige tu país para crear tu cuenta de BIT CAPITAL.",
    email: "Correo de Google",
    name: "Nombre",
    country: "País",
    chooseCountry: "Elegir país",
    invitation: "Código de invitación (opcional)",
    submit: "Crear mi cuenta",
    submitting: "Creando…",
    existingAccount: "¿Ya tienes una cuenta? Inicia sesión primero y conecta Google desde Mi cuenta.",
    signIn: "Iniciar sesión",
    restart: "Empezar el registro de nuevo",
    pendingError: "La verificación de Google ha caducado. Empieza el registro de nuevo.",
  },
  pt: {
    title: "Concluir cadastro",
    description: "Escolha seu país para criar sua conta BIT CAPITAL.",
    email: "E-mail do Google",
    name: "Nome",
    country: "País",
    chooseCountry: "Escolher país",
    invitation: "Código de convite (opcional)",
    submit: "Criar minha conta",
    submitting: "Criando…",
    existingAccount: "Já tem uma conta? Entre primeiro e conecte o Google em Minha conta.",
    signIn: "Entrar",
    restart: "Começar o cadastro novamente",
    pendingError: "A verificação do Google expirou. Comece o cadastro novamente.",
  },
  de: {
    title: "Registrierung abschließen",
    description: "Wähle dein Land, um dein BIT-CAPITAL-Konto zu erstellen.",
    email: "Google-E-Mail",
    name: "Name",
    country: "Land",
    chooseCountry: "Land auswählen",
    invitation: "Einladungscode (optional)",
    submit: "Konto erstellen",
    submitting: "Wird erstellt…",
    existingAccount: "Du hast bereits ein Konto? Melde dich zuerst an und verbinde Google unter Mein Konto.",
    signIn: "Anmelden",
    restart: "Registrierung erneut starten",
    pendingError: "Die Google-Bestätigung ist abgelaufen. Starte die Registrierung erneut.",
  },
  sw: {
    title: "Kamilisha usajili",
    description: "Chagua nchi yako ili kuunda akaunti ya BIT CAPITAL.",
    email: "Barua pepe ya Google",
    name: "Jina",
    country: "Nchi",
    chooseCountry: "Chagua nchi",
    invitation: "Msimbo wa mwaliko (hiari)",
    submit: "Fungua akaunti yangu",
    submitting: "Inafungua…",
    existingAccount: "Tayari una akaunti? Ingia kwanza, kisha unganisha Google kwenye Akaunti yangu.",
    signIn: "Ingia",
    restart: "Anza usajili tena",
    pendingError: "Uthibitishaji wa Google umeisha. Anza usajili tena.",
  },
};

async function fetchPendingSignup(): Promise<PendingGoogleSignup> {
  const response = await fetch("/api/auth/google/pending-signup", { credentials: "include" });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.message || "Google verification expired");
  return body;
}

export default function GoogleSignupPage() {
  const [, navigate] = useLocation();
  const { lang, t } = useI18n();
  const { refreshUser } = useAuth();
  const copy = COPY[lang];
  const [country, setCountry] = useState("");
  const [invitationCode, setInvitationCode] = useState("");
  const [countryPickerOpen, setCountryPickerOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const countryButtonRef = useRef<HTMLButtonElement>(null);

  const pendingQuery = useQuery({
    queryKey: ["/api/auth/google/pending-signup"],
    queryFn: fetchPendingSignup,
    retry: false,
    staleTime: 0,
  });
  const countriesQuery = useQuery<CountryOption[]>({
    queryKey: ["/api/auth/countries"],
    queryFn: fetchAuthCountries,
  });
  const countries = countriesQuery.data ?? [];

  useEffect(() => {
    if (pendingQuery.data?.invitationCode) {
      setInvitationCode(pendingQuery.data.invitationCode);
    }
  }, [pendingQuery.data?.invitationCode]);

  const selectedCountry = countries.find((item) => item.code === country);

  const completeSignup = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");
    if (!country) {
      setErrorMessage(copy.chooseCountry);
      return;
    }
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/auth/google/complete-signup", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ country, invitationCode }),
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(body.message || t.errorOccurred);
      await refreshUser();
      navigate("/");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : t.errorOccurred);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthScene>
      <form className="auth-form auth-register-form" onSubmit={completeSignup} noValidate>
        <div>
          <h1 className="google-signup-title">{copy.title}</h1>
          <p className="google-signup-description">{copy.description}</p>
        </div>

        {pendingQuery.data ? (
          <>
            <label className="google-signup-field">
              <span>{copy.name}</span>
              <div className="auth-input">
                <input value={pendingQuery.data.fullName} readOnly aria-label={copy.name} />
              </div>
            </label>
            <label className="google-signup-field">
              <span>{copy.email}</span>
              <div className="auth-input">
                <input value={pendingQuery.data.email} readOnly type="email" aria-label={copy.email} />
              </div>
            </label>
            <div className="google-signup-field">
              <span>{copy.country}</span>
              <button
                ref={countryButtonRef}
                className="auth-country-select"
                type="button"
                onClick={() => setCountryPickerOpen(true)}
                disabled={countriesQuery.isLoading || countries.length === 0}
                aria-haspopup="dialog"
                aria-expanded={countryPickerOpen}
              >
                {selectedCountry?.name ?? copy.chooseCountry}
              </button>
            </div>
            <label className="google-signup-field">
              <span>{copy.invitation}</span>
              <div className="auth-input">
                <input
                  value={invitationCode}
                  onChange={(event) => setInvitationCode(event.target.value.toUpperCase())}
                  autoComplete="off"
                  maxLength={80}
                  aria-label={copy.invitation}
                />
              </div>
            </label>
            {errorMessage && <p className="auth-form-error" role="alert">{errorMessage}</p>}
            {countriesQuery.isError && (
              <p className="auth-form-error" role="alert">{t.errorOccurred}</p>
            )}
            <button
              className="auth-submit"
              type="submit"
              disabled={isSubmitting || countriesQuery.isLoading || countries.length === 0}
            >
              {isSubmitting ? copy.submitting : copy.submit}
            </button>
          </>
        ) : (
          <div>
            <p className="auth-form-error" role="alert">
              {pendingQuery.isError ? copy.pendingError : t.loading}
            </p>
            {pendingQuery.isError && (
              <button className="google-signup-restart" type="button" onClick={() => navigate("/register")}>
                {copy.restart}
              </button>
            )}
          </div>
        )}

        <p className="google-signup-existing">
          {copy.existingAccount}{" "}
          <button type="button" onClick={() => navigate("/login")}>{copy.signIn}</button>
        </p>
      </form>
      <CountrySelector
        countries={countries}
        open={countryPickerOpen}
        onClose={() => setCountryPickerOpen(false)}
        onSelect={(code) => {
          setCountry(code);
          setCountryPickerOpen(false);
        }}
        selectedCode={country}
        triggerRef={countryButtonRef}
      />
    </AuthScene>
  );
}
