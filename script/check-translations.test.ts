import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import test from "node:test";
import { ADDITIONAL_TRANSLATIONS, translateAdditionalText, withAdditionalLocales } from "../client/src/lib/additional-locales";
import { I18N_CATALOG, LANGUAGES, localeForLang } from "../client/src/lib/i18n";
import { currentLocale, type AdditionalLang } from "../client/src/lib/locale-types";
import { faqCopy, faqItems } from "../client/src/pages/bit-capital-faq-content";
import { testimonialStories, storyRegions } from "../client/src/pages/bit-capital-testimonial-stories";
import {
  AXIOM_PRESENTATION_LANGUAGES,
  DEFAULT_AXIOM_PRESENTATION_CONTENT,
  parseAxiomPresentationContent,
} from "../shared/axiom-presentation-content";

const added: AdditionalLang[] = ["es", "pt", "de", "sw"];
const tokens = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();
const normalize = (text: string) => text.replace(/\s+/g, " ").trim();

test("the eight languages have flags and complete, nonempty main catalogs", () => {
  assert.equal(LANGUAGES.length, 8);
  assert.equal(new Set(LANGUAGES.map((language) => language.code)).size, 8);
  for (const language of LANGUAGES) {
    assert.ok(language.flag);
    assert.deepEqual(Object.keys(I18N_CATALOG[language.code]).sort(), Object.keys(I18N_CATALOG.fr).sort());
    for (const [key, value] of Object.entries(I18N_CATALOG[language.code])) {
      if (I18N_CATALOG.fr[key as keyof typeof I18N_CATALOG.fr].trim()) {
        assert.ok(value.trim(), `${language.code}: ${key}`);
      } else {
        assert.equal(value, "", `retired empty field ${key} must remain hidden`);
      }
    }
  }
});

test("additional dictionaries cover every extracted UI source and preserve placeholders", () => {
  execFileSync(process.execPath, ["script/extract-locale-sources.mjs"]);
  const sources: { text: string }[] = JSON.parse(readFileSync("/tmp/bit-capital-locale-sources.json", "utf8")).sources;
  for (const lang of added) {
    const dictionary = ADDITIONAL_TRANSLATIONS[lang];
    const missing = sources.filter(({ text }) => !(normalize(text) in dictionary));
    assert.deepEqual(missing, [], `${lang} missing interface sources`);
    for (const [source, translated] of Object.entries(dictionary)) {
      assert.ok(translated.trim(), `${lang}: ${source}`);
      assert.deepEqual(tokens(translated), tokens(source), `${lang}: ${source}`);
    }
  }
});

test("FAQ and all thirty testimonials have translations without changing names or IDs", () => {
  assert.equal(testimonialStories.length, 30);
  for (const lang of added) {
    assert.equal(faqItems[lang].length, faqItems.fr.length);
    assert.ok(faqCopy[lang].title);
    assert.deepEqual(faqItems[lang].map((item) => item.id), faqItems.fr.map((item) => item.id));
    for (const story of testimonialStories) {
      assert.ok(story.country[lang]);
      assert.ok(story.quote[lang]);
      assert.ok(storyRegions[story.region][lang]);
    }
  }
});

test("legacy dynamic UI templates keep numbers and untrusted interpolated values intact", () => {
  for (const lang of added) {
    const label = translateAdditionalText("Afficher {0}", lang);
    const rendered = translateAdditionalText("Afficher <ABC_123>", lang);
    assert.equal(rendered, label.replace("{0}", "<ABC_123>"));
    assert.equal(translateAdditionalText("Customer supplied ZXY987", lang), "Customer supplied ZXY987");
    assert.equal(translateAdditionalText("constructor", lang), "constructor");
    assert.equal(translateAdditionalText("__proto__", lang), "__proto__");
    assert.equal(translateAdditionalText("Maximum 1 retrait par jour", lang),
      translateAdditionalText("Maximum {0} retrait par jour", lang).replace("{0}", "1"));
    assert.equal(translateAdditionalText("Maximum 3 retraits par jour", lang),
      translateAdditionalText("Maximum {0} retraits par jour", lang).replace("{0}", "3"));
    const original = {
      fr: { show: (field: string) => `Afficher ${field}` },
      en: { show: (field: string) => `Show ${field}` },
      ar: { show: (field: string) => field },
      zh: { show: (field: string) => field },
    };
    const extended = withAdditionalLocales(original);
    assert.equal(extended[lang].show("ABC_123"), label.replace("{0}", "ABC_123"));
    assert.equal(extended.fr, original.fr);
  }
});

test("formatting follows each selected language without changing numeric values", () => {
  const saved = Object.getOwnPropertyDescriptor(globalThis, "document");
  try {
    for (const lang of added) {
      Object.defineProperty(globalThis, "document", { configurable: true, value: { documentElement: { lang } } });
      assert.equal(currentLocale(), localeForLang(lang));
      const parts = new Intl.NumberFormat(localeForLang(lang), { minimumFractionDigits: 2 }).formatToParts(1234.56);
      assert.equal(parts.find((part) => part.type === "fraction")?.value, "56");
    }
  } finally {
    if (saved) Object.defineProperty(globalThis, "document", saved);
    else Reflect.deleteProperty(globalThis, "document");
  }
});

test("old four-language presentation content remains readable and new languages are editable", () => {
  const old = structuredClone(DEFAULT_AXIOM_PRESENTATION_CONTENT) as Partial<typeof DEFAULT_AXIOM_PRESENTATION_CONTENT>;
  for (const lang of added) delete old[lang];
  old.fr!.pageTitle = "Présentation personnalisée";
  const expanded = parseAxiomPresentationContent(old);
  assert.equal(expanded.fr.pageTitle, old.fr!.pageTitle);
  for (const lang of AXIOM_PRESENTATION_LANGUAGES) assert.ok(expanded[lang].blocks.length);
  expanded.es.pageTitle = "Presentación personalizada";
  assert.equal(parseAxiomPresentationContent(expanded).es.pageTitle, "Presentación personalizada");
});
