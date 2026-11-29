/**
 * Responsive image variants for the static export.
 * For every source WebP in public/images and public/product, writes
 * <name>-<w>w.webp at each width in WIDTHS (never upscaled). The custom
 * next/image loader (src/lib/image-loader.ts) picks the right one per screen.
 *   npm run variants    (run after `npm run art` / `npm run mockups`)
 */
import sharp from "sharp";
import { readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const WIDTHS = [400, 640, 1080, 1600, 2560];
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const dirs = ["public/images", "public/product"].map((d) => path.join(root, d));
const isVariant = /-\d+w\.webp$/;

let count = 0;
for (const dir of dirs) {
  for (const file of await readdir(dir)) {
    if (!file.endsWith(".webp") || isVariant.test(file)) continue;
    const src = path.join(dir, file);
    const { width: srcW } = await sharp(src).metadata();
    for (const w of WIDTHS) {
      const out = src.replace(/\.webp$/, `-${w}w.webp`);
      await sharp(src)
        .resize({ width: Math.min(w, srcW), withoutEnlargement: true })
        .webp({ quality: w <= 640 ? 72 : 78, effort: 5 })
        .toFile(out);
      count++;
    }
  }
}
console.log(`✓ ${count} variants written`);
