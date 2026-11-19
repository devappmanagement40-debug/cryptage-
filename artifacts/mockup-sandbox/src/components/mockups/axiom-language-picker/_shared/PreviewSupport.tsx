import { createContext, useContext, useState } from "react";

export type Lang = "fr" | "en" | "ar" | "zh";

export const LANGUAGES: { code: Lang; nativeName: string; flag: string }[] = [
  { code: "fr", nativeName: "Français", flag: "🇫🇷" },
  { code: "en", nativeName: "English", flag: "🇬🇧" },
  { code: "ar", nativeName: "العربية", flag: "🇸🇦" },
  { code: "zh", nativeName: "中文", flag: "🇨🇳" },
];

type PreviewI18n = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: { languageLabel: string; cancel: string };
};

const PreviewI18nContext = createContext<PreviewI18n | null>(null);

export function PreviewI18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Lang>("fr");
  const t = {
    languageLabel: lang === "fr" ? "Langue" : lang === "ar" ? "اللغة" : lang === "zh" ? "语言" : "Language",
    cancel: lang === "fr" ? "Fermer" : lang === "ar" ? "إغلاق" : lang === "zh" ? "关闭" : "Close",
  };

  return (
    <PreviewI18nContext.Provider value={{ lang, setLang, t }}>
      {children}
    </PreviewI18nContext.Provider>
  );
}

export function useI18n() {
  const context = useContext(PreviewI18nContext);
  if (!context) throw new Error("PreviewI18nProvider is required");
  return context;
}

export function AuthPreviewFrame({ children }: { children: React.ReactNode }) {
  return (
    <main className="language-picker-preview">
      {children}
      <header className="language-picker-preview__brand" aria-label="Axiom">
        <img className="language-picker-preview__logo" src="/__mockup/images/axiom-wordmark.png" alt="Axiom" />
      </header>
      <section className="language-picker-preview__form" aria-label="Aperçu du formulaire">
        <div className="language-picker-preview__field">+225&nbsp;&nbsp; Téléphone</div>
        <div className="language-picker-preview__field">Adresse e-mail</div>
        <div className="language-picker-preview__field">Mot de passe</div>
      </section>
    </main>
  );
}
