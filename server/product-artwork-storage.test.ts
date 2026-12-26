import assert from "node:assert/strict";
import { mkdtemp, readFile, readdir, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, it } from "node:test";
import { isGeneratedProductArtwork, saveGeneratedProductArtwork } from "./product-artwork-storage";

describe("generated product artwork storage", () => {
  it("writes a safe SVG asset and returns its public upload URL", async () => {
    const directory = await mkdtemp(path.join(os.tmpdir(), "product-artwork-"));
    try {
      const saved = await saveGeneratedProductArtwork(directory, "Produit <Premium>", "#ba5b85");
      const svg = await readFile(saved.filePath, "utf8");

      assert.match(saved.url, /^\/uploads\/generated-product-[a-f0-9]{40}\.svg$/);
      assert.equal(isGeneratedProductArtwork(saved.url), true);
      assert.equal(isGeneratedProductArtwork("/uploads/generated-product-../../secrets.svg"), false);
      assert.match(svg, /Produit &lt;Premium&gt;/);
      assert.match(svg, /#ba5b85/);
      assert.equal((await readdir(directory)).length, 1);
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });
});
