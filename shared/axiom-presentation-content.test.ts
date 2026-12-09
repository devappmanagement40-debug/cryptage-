import assert from "node:assert/strict";
import test from "node:test";
import {
  axiomPresentationContentSchema,
  DEFAULT_AXIOM_PRESENTATION_CONTENT,
  parseAxiomPresentationContent,
} from "./axiom-presentation-content";

test("accepts the localized BIT CAPITAL company profile defaults", () => {
  assert.equal(axiomPresentationContentSchema.safeParse(DEFAULT_AXIOM_PRESENTATION_CONTENT).success, true);
});

test("includes a complete long profile in all eight supported languages", () => {
  for (const [language, content] of Object.entries(DEFAULT_AXIOM_PRESENTATION_CONTENT)) {
    assert.equal(content.blocks.filter((block) => block.type === "lead").length, 1, language);
    assert.equal(content.blocks.filter((block) => block.type === "heading").length, 18, language);
    assert.equal(content.blocks.filter((block) => block.type === "paragraph").length, 18, language);
    const textLength = content.blocks.reduce((total, block) => {
      if (block.type === "lead" || block.type === "paragraph") return total + block.text.length;
      if (block.type === "heading") return total + block.title.length;
      return total;
    }, 0);
    assert.ok(textLength > 1000, `${language}: profile copy is too short`);
    assert.equal(
      JSON.stringify(content).toLowerCase().includes("axiom group"),
      false,
      language,
    );
  }
});

test("provides at least 10,000 body words across the eight languages", () => {
  const Segmenter = (Intl as any).Segmenter as new (
    locale: string,
    options: { granularity: "word" },
  ) => { segment: (input: string) => Iterable<{ isWordLike?: boolean }> };
  let totalWords = 0;

  for (const [language, content] of Object.entries(DEFAULT_AXIOM_PRESENTATION_CONTENT)) {
    const body = content.blocks
      .filter((block) => block.type === "lead" || block.type === "paragraph")
      .map((block) => block.text)
      .join(" ");
    const segmenter = new Segmenter(language, { granularity: "word" });
    totalWords += Array.from(segmenter.segment(body)).filter((segment) => segment.isWordLike).length;
  }

  assert.ok(totalWords >= 10_000, `expected at least 10,000 words, found ${totalWords}`);
});

test("accepts a locally uploaded image and rejects external image URLs", () => {
  const content = structuredClone(DEFAULT_AXIOM_PRESENTATION_CONTENT);
  content.fr.blocks.push({
    id: "factory-photo",
    type: "image",
    url: `/uploads/image-${"a".repeat(40)}.webp`,
    caption: "Photo de présentation",
  });
  assert.equal(axiomPresentationContentSchema.safeParse(content).success, true);

  content.fr.blocks[3] = {
    id: "factory-photo",
    type: "image",
    url: "https://example.com/photo.jpg",
    caption: "Photo externe",
  };
  assert.equal(axiomPresentationContentSchema.safeParse(content).success, false);
});

test("rejects duplicate block identifiers and more than twenty gallery images", () => {
  const duplicate = structuredClone(DEFAULT_AXIOM_PRESENTATION_CONTENT);
  duplicate.fr.blocks.push({ ...duplicate.fr.blocks[0] });
  assert.equal(axiomPresentationContentSchema.safeParse(duplicate).success, false);

  const tooManyImages = structuredClone(DEFAULT_AXIOM_PRESENTATION_CONTENT);
  for (let index = 0; index < 21; index += 1) {
    tooManyImages.fr.blocks.push({
      id: `image-${index}`,
      type: "image",
      url: `/uploads/image-${String(index).padStart(40, "0")}.jpg`,
      caption: "",
    });
  }
  assert.equal(axiomPresentationContentSchema.safeParse(tooManyImages).success, false);
});

test("falls back to default copy if saved JSON is invalid", () => {
  const parsed = parseAxiomPresentationContent("{not valid json");
  assert.deepEqual(parsed, DEFAULT_AXIOM_PRESENTATION_CONTENT);
});
