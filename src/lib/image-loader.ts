/**
 * next/image loader for the static export (no image server).
 * Maps a requested width to the nearest pre-generated variant written by
 * scripts/make-variants.mjs, so phones download ~400–1080px files instead of
 * the 2560px desktop originals. Anything outside /images or /product passes
 * through untouched.
 */
const WIDTHS = [400, 640, 1080, 1600, 2560];

export default function imageLoader({ src, width }: { src: string; width: number; quality?: number }) {
  if (!/^\/(images|product)\/[^/]+\.webp$/.test(src)) return src;
  const w = WIDTHS.find((x) => x >= width) ?? WIDTHS[WIDTHS.length - 1];
  return src.replace(/\.webp$/, `-${w}w.webp`);
}
