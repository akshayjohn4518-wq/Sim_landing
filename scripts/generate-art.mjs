/**
 * SIMULACRUM — generative editorial art.
 *
 * Deterministic, seeded, monochrome compositions built from the brand's
 * isometric cube mark: monoliths, light planes, perspective grids, stairs.
 * Each composition renders in an "ink" (dark) and an "ivory" (light) variant
 * and is rasterised to WebP with sharp. next/image handles responsive sizes.
 *
 *   npm run art
 */
import sharp from "sharp";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const OUT = path.join(root, "public", "images");
const SVG_OUT = path.join(root, "public", "images", "svg");

/* ------------------------------------------------------------------ */
/* Palettes                                                            */
/* ------------------------------------------------------------------ */
const PALETTES = {
  // Bone + Oxide: espresso darks, bone lights; warm oxide only in light sources.
  ink: {
    name: "ink",
    bgTop: "#1A1512",
    bgBottom: "#0A0807",
    shadow: [10, 8, 7],
    lit: [104, 92, 82],
    edge: "#EDE6DA",
    edgeOpacity: 0.22,
    light: "#F6D9C6",
    accent: "#D9653F",
    line: "#EDE6DA",
    lineOpacity: 0.15,
    grain: 0.09,
    floorShadow: "#000000",
    vignette: 0.75,
  },
  ivory: {
    name: "ivory",
    bgTop: "#E2DACB",
    bgBottom: "#F1ECE3",
    shadow: [180, 168, 152],
    lit: [255, 251, 244],
    edge: "#15110E",
    edgeOpacity: 0.18,
    light: "#FFF6EE",
    accent: "#C2502E",
    line: "#15110E",
    lineOpacity: 0.12,
    grain: 0.07,
    floorShadow: "#8A7C6C",
    vignette: 0.26,
  },
};

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const mix = (p, t) => {
  const c = p.shadow.map((s, i) => Math.round(s + (p.lit[i] - s) * t));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
};
const pts = (arr) => arr.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
const COS30 = Math.cos(Math.PI / 6);

let uid = 0;
const id = (p) => `${p}${++uid}`;

/** Base: background gradient, defs (grain, blur, vignette). */
function frame(W, H, p, body, { vignette = p.vignette, grain = p.grain } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${p.bgTop}"/>
      <stop offset="1" stop-color="${p.bgBottom}"/>
    </linearGradient>
    <radialGradient id="vig" cx="50%" cy="48%" r="75%">
      <stop offset="0.55" stop-color="#000" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity="${vignette}"/>
    </radialGradient>
    <filter id="grain" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" stitchTiles="stitch"/>
      <feColorMatrix type="saturate" values="0"/>
    </filter>
    <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${Math.round(W / 90)}"/></filter>
    <filter id="softer" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${Math.round(W / 28)}"/></filter>
    <filter id="haze" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${Math.round(W / 220)}"/></filter>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  ${body}
  <rect width="${W}" height="${H}" fill="url(#vig)"/>
  <rect width="${W}" height="${H}" filter="url(#grain)" opacity="${grain}" style="mix-blend-mode:overlay"/>
</svg>`;
}

/** Isometric cube centred at (cx, cy) with "radius" s. Light from upper-left. */
function cube(cx, cy, s, p, { lit = 1, edges = true, core = false, opacity = 1 } = {}) {
  const w = s * COS30;
  const T = [cx, cy - s], UR = [cx + w, cy - s / 2], LR = [cx + w, cy + s / 2];
  const B = [cx, cy + s], LL = [cx - w, cy + s / 2], UL = [cx - w, cy - s / 2], C = [cx, cy];
  const gTop = id("gt"), gL = id("gl"), gR = id("gr");
  return `<g opacity="${opacity}">
    <defs>
      <linearGradient id="${gTop}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${mix(p, 0.95 * lit)}"/><stop offset="1" stop-color="${mix(p, 0.62 * lit)}"/>
      </linearGradient>
      <linearGradient id="${gL}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${mix(p, 0.55 * lit)}"/><stop offset="1" stop-color="${mix(p, 0.22 * lit)}"/>
      </linearGradient>
      <linearGradient id="${gR}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${mix(p, 0.28 * lit)}"/><stop offset="1" stop-color="${mix(p, 0.04)}"/>
      </linearGradient>
    </defs>
    <polygon points="${pts([T, UR, C, UL])}" fill="url(#${gTop})"/>
    <polygon points="${pts([UL, C, B, LL])}" fill="url(#${gL})"/>
    <polygon points="${pts([C, UR, LR, B])}" fill="url(#${gR})"/>
    ${edges ? `<g fill="none" stroke="${p.edge}" stroke-opacity="${p.edgeOpacity}" stroke-width="${Math.max(1, s / 160)}" stroke-linejoin="round">
      <polygon points="${pts([T, UR, LR, B, LL, UL])}"/><polyline points="${pts([UL, C, UR])}"/><line x1="${C[0]}" y1="${C[1]}" x2="${B[0]}" y2="${B[1]}"/>
    </g>` : ""}
    ${core ? `<circle cx="${cx}" cy="${cy}" r="${s * 0.34}" fill="${p.accent}" opacity="0.55" filter="url(#soft)"/>
      <circle cx="${cx}" cy="${cy}" r="${s * 0.125}" fill="${p.light}" opacity="0.95"/>` : ""}
  </g>`;
}

/** Soft elliptical floor shadow beneath an object. */
const floorShadow = (cx, cy, rx, ry, p, o = 0.6) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${p.floorShadow}" opacity="${o}" filter="url(#soft)"/>`;

/** Perspective floor grid converging to (vx, vy). */
function floorGrid(W, H, vx, vy, p, { cols = 28, rows = 18, opacity = 1 } = {}) {
  const m = id("fm"), g = id("fg");
  let lines = "";
  const spread = W * 2.2;
  for (let i = 0; i <= cols; i++) {
    const x = vx - spread / 2 + (spread * i) / cols;
    lines += `<line x1="${vx}" y1="${vy}" x2="${x.toFixed(1)}" y2="${H}"/>`;
  }
  for (let j = 1; j <= rows; j++) {
    const f = Math.pow(j / rows, 2.2);
    const y = vy + (H - vy) * f;
    lines += `<line x1="0" y1="${y.toFixed(1)}" x2="${W}" y2="${y.toFixed(1)}"/>`;
  }
  return `<defs>
      <linearGradient id="${g}" x1="0" y1="${vy}" x2="0" y2="${H}" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.35" stop-color="#fff" stop-opacity="0.6"/><stop offset="1" stop-color="#fff" stop-opacity="1"/>
      </linearGradient>
      <mask id="${m}"><rect x="0" y="${vy}" width="${W}" height="${H - vy}" fill="url(#${g})"/></mask>
    </defs>
    <g mask="url(#${m})" stroke="${p.line}" stroke-opacity="${p.lineOpacity * opacity}" stroke-width="${Math.max(1, W / 1800)}">${lines}</g>`;
}

/** Vertical shaft of light. */
function shaft(x, top, w, h, p, o = 0.35) {
  const g = id("sh");
  return `<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${p.light}" stop-opacity="${o}"/><stop offset="1" stop-color="${p.light}" stop-opacity="0"/>
    </linearGradient></defs>
    <polygon points="${pts([[x - w * 0.18, top], [x + w * 0.18, top], [x + w / 2, top + h], [x - w / 2, top + h]])}" fill="url(#${g})" filter="url(#haze)"/>`;
}

const glow = (cx, cy, r, p, o = 0.4, f = "softer") =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${p.light}" opacity="${o}" filter="url(#${f})"/>`;

const horizon = (W, y, p, o = 0.5) =>
  `<ellipse cx="${W / 2}" cy="${y}" rx="${W * 0.55}" ry="${W * 0.025}" fill="${p.light}" opacity="${o * 0.3}" filter="url(#softer)"/>
   <line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="${p.light}" stroke-opacity="${o}" stroke-width="${Math.max(1, W / 1400)}"/>`;

/* ------------------------------------------------------------------ */
/* Compositions                                                        */
/* ------------------------------------------------------------------ */
const COMPOSITIONS = {
  // Hero, Idea and Audience art now come from scripts/figures (npm run figures).
  /** Finale — a vast horizon with a single luminous volume in the distance. */
  finale: { w: 2560, h: 1440, draw: (W, H, p) => {
    const vy = H * 0.76;
    return [
      glow(W * 0.5, vy, W * 0.45, p, 0.22),
      horizon(W, vy, p, 0.6),
      floorGrid(W, H, W / 2, vy, p, { cols: 56, rows: 26 }),
      shaft(W * 0.5, 0, W * 0.08, vy, p, 0.25),
      cube(W * 0.5, vy - H * 0.05, H * 0.04, p, { core: true, lit: 0.9 }),
    ].join("");
  } },
};

/* ------------------------------------------------------------------ */
async function main() {
  await mkdir(OUT, { recursive: true });
  await mkdir(SVG_OUT, { recursive: true });
  const rendered = {};
  const variants = ["ink", "ivory"];
  for (const [name, comp] of Object.entries(COMPOSITIONS)) {
    for (const v of variants) {
      const p = PALETTES[v];
      uid = 0;
      rng(name.length * 977); // reserved for future stochastic detail
      const svg = frame(comp.w, comp.h, p, comp.draw(comp.w, comp.h, p));
      await writeFile(path.join(SVG_OUT, `${name}-${v}.svg`), svg);
      const buf = await sharp(Buffer.from(svg), { density: 72 }).webp({ quality: 82, effort: 5 }).toBuffer();
      rendered[`${name}-${v}`] = { buf, w: comp.w, h: comp.h };
      await writeFile(path.join(OUT, `${name}-${v}.webp`), buf);
      console.log(`✓ ${name}-${v}.webp`);
    }
  }
  // The Open Graph card is made by npm run figures, from Fig. 01.
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
