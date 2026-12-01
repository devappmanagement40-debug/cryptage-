export type BaseLang = "fr" | "en" | "ar" | "zh";
export type AdditionalLang = "es" | "pt" | "de" | "sw";
export type Lang = BaseLang | AdditionalLang;

export const LOCALE_BY_LANG: Record<Lang, string> = {
  fr: "fr-FR",
  en: "en-US",
  ar: "ar",
  zh: "zh-CN",
  es: "es-ES",
  pt: "pt-PT",
  de: "de-DE",
  sw: "sw-TZ",
};

/** For legacy formatters outside React components; follows the selected UI language. */
export function currentLocale(): string {
  const lang = typeof document === "undefined" ? "en" : document.documentElement.lang;
  return LOCALE_BY_LANG[lang as Lang] ?? LOCALE_BY_LANG.en;
}
