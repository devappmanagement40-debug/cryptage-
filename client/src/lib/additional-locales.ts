import spanish from "./locales/es.json";
import portuguese from "./locales/pt.json";
import german from "./locales/de.json";
import swahili from "./locales/sw.json";
import sourceAliases from "./locales/source-aliases.json";
import type { AdditionalLang, BaseLang, Lang } from "./locale-types";
import { rebrandVisibleText } from "./brand-copy";

export const ADDITIONAL_TRANSLATIONS: Record<AdditionalLang, Record<string, string>> = {
  es: spanish,
  pt: portuguese,
  de: german,
  sw: swahili,
};

export function isAdditionalLang(lang: Lang): lang is AdditionalLang {
  return lang === "es" || lang === "pt" || lang === "de" || lang === "sw";
}

const normalize = (text: string) => text.replace(/\s+/g, " ").trim();
const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Precompiled templates translate UI sentences containing runtime numbers without
// sending financial values, account information, or user text to a service.
const templates = Object.fromEntries(
  Object.entries(ADDITIONAL_TRANSLATIONS).map(([lang, dictionary]) => [
    lang,
    Object.entries(dictionary)
      .filter(([source]) => /\{\w+\}/.test(source) && /[A-Za-zÀ-ÿ]/.test(source.replace(/\{\w+\}/g, "")))
      .sort(([a], [b]) => b.replace(/\{\w+\}/g, "").length - a.replace(/\{\w+\}/g, "").length)
      .map(([source, translation]) => {
        const tokens = source.match(/\{\w+\}/g) ?? [];
        const parts = source.split(/\{\w+\}/g);
        return {
          pattern: new RegExp(`^${parts.map(escapeRegex).join("(.+?)")}$`, "u"),
          tokens,
          translation,
        };
      }),
  ]),
) as unknown as Record<AdditionalLang, { pattern: RegExp; tokens: string[]; translation: string }[]>;

export function translateAdditionalText(source: string, lang: AdditionalLang): string {
  const raw = normalize(source);
  const aliases = sourceAliases as Record<string, string>;
  const normalized = Object.hasOwn(aliases, raw) ? aliases[raw] : raw;
  const dictionary = ADDITIONAL_TRANSLATIONS[lang];
  const exact = Object.hasOwn(dictionary, normalized) ? dictionary[normalized] : undefined;
  if (exact !== undefined) return exact;
  for (const template of templates[lang]) {
    const match = template.pattern.exec(normalized);
    if (!match) continue;
    return template.translation.replace(/\{\w+\}/g, (token) =>
      match[template.tokens.indexOf(token) + 1] ?? token,
    );
  }
  return source;
}

function translateTree<T>(value: T, lang: AdditionalLang, key = ""): T {
  if (typeof value === "function") {
    return ((...args: unknown[]) =>
      rebrandVisibleText(translateAdditionalText(value(...args), lang))) as T;
  }
  if (typeof value === "string") {
    if (["id", "countryCode", "region"].includes(key) || !value.trim()) return value;
    const normalized = normalize(value);
    const translated = ADDITIONAL_TRANSLATIONS[lang][normalized];
    if (translated === undefined) {
      throw new Error(`Missing ${lang} interface translation: ${normalized}`);
    }
    return rebrandVisibleText(translated) as T;
  }
  if (Array.isArray(value)) return value.map((entry) => translateTree(entry, lang)) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([childKey, child]) =>
      [childKey, translateTree(child, lang, childKey)],
    )) as T;
  }
  return value;
}

function rebrandTree<T>(value: T): T {
  if (typeof value === "string") return rebrandVisibleText(value) as T;
  if (typeof value === "function") {
    return ((...args: unknown[]) => rebrandVisibleText(value(...args))) as T;
  }
  if (Array.isArray(value)) return value.map(rebrandTree) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, child]) => [key, rebrandTree(child)]),
    ) as T;
  }
  return value;
}

/** Extends existing page catalogs without changing any of the original locales. */
export function withAdditionalLocales<T>(base: Record<BaseLang, T>): Record<Lang, T> {
  const catalog = {
    ...base,
    es: translateTree(base.fr, "es"),
    pt: translateTree(base.fr, "pt"),
    de: translateTree(base.fr, "de"),
    sw: translateTree(base.fr, "sw"),
  };
  return Object.fromEntries(
    Object.entries(catalog).map(([lang, copy]) => [lang, rebrandTree(copy)]),
  ) as Record<Lang, T>;
}
