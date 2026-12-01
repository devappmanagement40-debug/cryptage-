import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";
import {
  getCanonicalInitialUrl,
  internalPathFromLocation,
  toIndexPath,
} from "../client/src/lib/opaque-routes";
import { testimonialStories } from "../client/src/pages/bit-capital-testimonial-stories";

const languages = ["fr", "en", "ar", "zh", "es", "pt", "de", "sw"];
const read = (path: string) => readFileSync(path, "utf8");
const catalogs = Object.fromEntries(
  languages.map((language) => [
    language,
    JSON.parse(read(`client/src/pages/discover/locales/${language}.json`)),
  ]),
);

function leaves(value: unknown, prefix = ""): Record<string, string> {
  if (typeof value === "string") return { [prefix]: value };
  assert.ok(value && typeof value === "object", `${prefix} must contain editorial content`);
  return Object.fromEntries(
    Object.entries(value).flatMap(([key, child]) =>
      Object.entries(leaves(child, `${prefix}.${key}`)),
    ),
  );
}

test("Découvrir has complete, nonempty content in all eight supported languages", () => {
  const source = leaves(catalogs.fr);
  assert.ok(Object.keys(source).length > 100, "the full page must be localized");
  for (const language of languages) {
    const localized = leaves(catalogs[language]);
    assert.deepEqual(Object.keys(localized).sort(), Object.keys(source).sort(), language);
    for (const [key, text] of Object.entries(localized)) {
      assert.ok(text.trim(), `${language}: empty ${key}`);
      assert.doesNotMatch(text, /\b(?:TODO|TRANSLATE_ME)\b/, `${language}: placeholder ${key}`);
      assert.doesNotMatch(text, /\[L\d+\]/, `${language}: translation artifact ${key}`);
    }
    assert.equal(catalogs[language].network.levels.length, 4, language);
    assert.equal(catalogs[language].journey.steps.length, 4, language);
    assert.equal("risk" in catalogs[language].footer, false, `${language}: removed footer warning`);
    assert.equal("imageCaption" in catalogs[language].platform, false, `${language}: removed platform image caption`);
    assert.equal("imageCaption" in catalogs[language].hero, false, `${language}: removed hero image caption`);
    assert.equal("imageCaption" in catalogs[language].planning, false, `${language}: removed planning image caption`);
    assert.equal("imageCaption" in catalogs[language].network, false, `${language}: removed network image caption`);
    assert.ok(catalogs[language].markets.eyebrow && catalogs[language].markets.intro, `${language}: market ticker copy`);
    assert.ok(catalogs[language].testimonials.eyebrow && catalogs[language].testimonials.title && catalogs[language].testimonials.intro, `${language}: testimonials copy`);
    if (language !== "fr") {
      assert.notEqual(catalogs[language].hero.title, catalogs.fr.hero.title, language);
      assert.notEqual(catalogs[language].risk.body, catalogs.fr.risk.body, language);
    }
  }
  assert.equal(catalogs.ar.meta.direction, "rtl");
  for (const language of languages.filter((language) => language !== "ar")) {
    assert.equal(catalogs[language].meta.direction, "ltr", language);
  }
});

test("Découvrir keeps the four-level referral explanation separate from investment risk", () => {
  assert.match(catalogs.fr.network.body, /quatre niveaux/);
  assert.match(catalogs.fr.network.clarifier, /complémentaire/);
  assert.match(catalogs.fr.risk.body, /perdre tout ou partie du capital/);
  assert.match(catalogs.fr.risk.body, /Aucun rendement n’est garanti/);
  assert.doesNotMatch(JSON.stringify(catalogs), /\d+(?:[.,]\d+)?\s*%/);
  for (const section of ["hero", "planning", "platform", "network"]) {
    assert.ok(catalogs.fr[section].imageAlt.trim(), `${section} needs an image description`);
  }
});

test("Découvrir reuses live market quotes and the approved landing testimonials", () => {
  assert.equal(testimonialStories.length, 30);
  const page = read("client/src/pages/bit-capital-discover.tsx");
  const marketIndex = page.indexOf("<BitCapitalDiscoverMarketSection");
  const testimonialsIndex = page.indexOf("<BitCapitalDiscoverTestimonialsSection");
  const closingIndex = page.indexOf("bc-discover__closing");
  assert.ok(marketIndex >= 0 && testimonialsIndex > marketIndex);
  assert.ok(testimonialsIndex < closingIndex);
  const sections = read("client/src/pages/bit-capital-discover-market-stories.tsx");
  assert.match(sections, /BitCapitalMarketTicker lang=\{lang\}/);
  assert.match(sections, /testimonialStories\.map/);
  assert.match(sections, /storyRegions\[story\.region\]\[lang\]/);
  assert.match(sections, /countryFlagAssets\[assetPath\]/);
  assert.match(sections, /initialsFor\(story\.name\)/);
  assert.doesNotMatch(sections, /BitCapitalTestimonialAvatar|<img[^>]*avatar/i);
  assert.match(sections, /aria-hidden=\{isDuplicate\}/);
});

test("Découvrir supports direct links, refresh and invitation parameters", () => {
  const suffix = "?invite=EXAMPLE%2B42&lang=pt&utm_source=example";
  assert.equal(toIndexPath(`/discover${suffix}`), `/index/discover${suffix}`);
  assert.equal(
    getCanonicalInitialUrl({ pathname: "/discover", search: suffix, hash: "" }),
    `/index/discover${suffix}`,
  );
  assert.equal(
    internalPathFromLocation({ pathname: "/index/discover", search: suffix, hash: "" }),
    "/discover",
  );
  for (const path of ["/register", "/login"]) {
    assert.equal(toIndexPath(`${path}${suffix}`), `/index${path}${suffix}`);
  }
});

test("Découvrir remains public rather than using the guest-only or account-only wrapper", () => {
  const app = ts.createSourceFile("App.tsx", read("client/src/App.tsx"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const matches: ts.JsxElement[] = [];
  function visit(node: ts.Node) {
    if (ts.isJsxElement(node) && node.openingElement.tagName.getText(app) === "Route") {
      const path = node.openingElement.attributes.properties.find(
        (property) => ts.isJsxAttribute(property) && property.name.getText(app) === "path",
      );
      if (path && ts.isJsxAttribute(path) && path.initializer &&
          ts.isStringLiteral(path.initializer) && path.initializer.text === "/discover") {
        matches.push(node);
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(app);
  assert.equal(matches.length, 1);
  const route = matches[0].getText(app);
  assert.match(route, /<BitCapitalDiscoverPage\s*\/>/);
  assert.doesNotMatch(route, /<(?:PublicRoute|ProtectedRoute|AppLayout)\b/);
});

test("the landing only changes its discovery destination and the page has no financial writes", () => {
  const landing = read("client/src/pages/bit-capital-landing.tsx");
  assert.match(landing, /href=\{`\/discover\$\{invitationQuery\}`\}/);
  const page = read("client/src/pages/bit-capital-discover.tsx");
  assert.match(page, /data-no-static-translation/);
  assert.doesNotMatch(page, /<figcaption|bc-discover__photo-index|bc-discover__hero-index/);
  assert.match(page, /useSearch/);
  assert.match(page, /useTelegramSupportLink/);
  assert.doesNotMatch(page, /\b(?:useMutation|apiRequest|fetch)\s*\(/);
  assert.match(page, /discoveryCopy\[lang\]/);
});
