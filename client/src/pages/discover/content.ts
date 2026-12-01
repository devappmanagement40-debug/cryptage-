import type { Lang } from "@/lib/locale-types";
import fr from "./locales/fr.json";
import en from "./locales/en.json";
import ar from "./locales/ar.json";
import zh from "./locales/zh.json";
import es from "./locales/es.json";
import pt from "./locales/pt.json";
import de from "./locales/de.json";
import sw from "./locales/sw.json";

export type DiscoveryCopy = typeof fr;

// Explicit catalogs keep this public page independent of the legacy DOM translator.
export const discoveryCopy: Record<Lang, DiscoveryCopy> = {
  fr,
  en,
  ar,
  zh,
  es,
  pt,
  de,
  sw,
};
