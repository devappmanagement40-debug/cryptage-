import { randomBytes } from "crypto";
import { mkdir, rename, unlink, writeFile } from "fs/promises";
import path from "path";
import { generateProductArtworkSvg, isGeneratedProductArtworkUrl } from "@shared/product-artwork";

export interface SavedProductArtwork {
  url: string;
  filePath: string;
}

export async function saveGeneratedProductArtwork(
  uploadsDirectory: string,
  name: string,
  color: string,
): Promise<SavedProductArtwork> {
  await mkdir(uploadsDirectory, { recursive: true });
  const filename = `generated-product-${randomBytes(20).toString("hex")}.svg`;
  const filePath = path.join(uploadsDirectory, filename);
  const temporaryPath = `${filePath}.${randomBytes(8).toString("hex")}.tmp`;

  try {
    await writeFile(temporaryPath, generateProductArtworkSvg(name, color), {
      encoding: "utf8",
      flag: "wx",
      mode: 0o644,
    });
    await rename(temporaryPath, filePath);
  } catch (error) {
    await unlink(temporaryPath).catch(() => undefined);
    throw error;
  }

  return { url: `/uploads/${filename}`, filePath };
}

export function isGeneratedProductArtwork(imageUrl: unknown): boolean {
  return isGeneratedProductArtworkUrl(imageUrl);
}

export async function removeGeneratedProductArtwork(filePath: string): Promise<void> {
  await unlink(filePath).catch(() => undefined);
}
