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
  /** Hero — a monolith cube with a luminous core over an endless floor. */
  hero: { w: 2560, h: 1440, draw: (W, H, p) => {
    const vy = H * 0.58;
    return [
      glow(W * 0.5, vy, W * 0.32, p, p.name === "ink" ? 0.16 : 0.5),
      horizon(W, vy, p, 0.35),
      floorGrid(W, H, W / 2, vy, p, { cols: 40, rows: 22 }),
      shaft(W * 0.5, 0, W * 0.34, H * 0.9, p, p.name === "ink" ? 0.12 : 0.45),
      floorShadow(W * 0.5, vy + H * 0.2, W * 0.16, H * 0.035, p, 0.75),
      cube(W * 0.5, H * 0.43, H * 0.25, p, { core: true }),
    ].join("");
  } },

  /** Idea A — a corridor of receding vertical planes with light between them. */
  "idea-corridor": { w: 1600, h: 2000, draw: (W, H, p) => {
    let out = glow(W * 0.5, H * 0.42, W * 0.28, p, p.name === "ink" ? 0.3 : 0.7);
    const n = 9;
    for (let i = n; i >= 1; i--) {
      const t = i / n, depth = Math.pow(t, 1.6);
      const h = H * (0.12 + 0.88 * depth), w = W * 0.07 * depth + 4;
      const off = W * 0.06 + W * 0.42 * depth;
      const top = H * 0.42 - h * 0.48;
      const shade = mix(p, 0.08 + 0.35 * (1 - t));
      out += `<rect x="${W / 2 - off - w}" y="${top}" width="${w}" height="${h}" fill="${shade}"/>`;
      out += `<rect x="${W / 2 + off}" y="${top}" width="${w}" height="${h}" fill="${mix(p, 0.03 + 0.2 * (1 - t))}"/>`;
    }
    out += floorGrid(W, H, W / 2, H * 0.42, p, { cols: 18, rows: 16, opacity: 0.7 });
    out += shaft(W * 0.5, 0, W * 0.2, H * 0.6, p, p.name === "ink" ? 0.18 : 0.5);
    return out;
  } },

  /** Idea B — isometric stairs ascending from shadow into light. */
  "idea-stairs": { w: 2400, h: 1600, draw: (W, H, p) => {
    const s = H * 0.056, w = s * COS30;
    const steps = 10;
    const x0 = W * 0.28, y0 = H * 0.9;
    const endX = x0 + steps * w, endY = y0 - steps * s * 1.5;
    let out = glow(endX, endY - s, W * 0.16, p, p.name === "ink" ? 0.35 : 0.75);
    out += shaft(endX, 0, W * 0.12, endY + s, p, p.name === "ink" ? 0.2 : 0.5);
    for (let i = 0; i < steps; i++) {
      for (let k = 3; k >= 0; k--) {
        const cx = x0 + i * w - k * w;
        const cy = y0 - i * s * 1.5 + k * s * 0.5;
        out += cube(cx, cy, s, p, { lit: 0.3 + 0.075 * i, edges: true });
      }
    }
    out += glow(endX, endY - s * 0.4, W * 0.01, p, 0.95, "haze");
    return out;
  } },

  /** Pillar 01 — LEARN: layered translucent planes of knowledge. */
  "pillar-learn": { w: 2400, h: 1600, draw: (W, H, p) => {
    let out = glow(W * 0.5, H * 0.3, W * 0.25, p, p.name === "ink" ? 0.22 : 0.6);
    out += floorGrid(W, H, W / 2, H * 0.62, p, { cols: 30, rows: 14, opacity: 0.8 });
    for (let i = 0; i < 7; i++) {
      const y = H * 0.66 - i * H * 0.07;
      const s = H * 0.42;
      const w = s * COS30;
      const cx = W / 2;
      const rhombus = [[cx, y - s / 2], [cx + w, y], [cx, y + s / 2], [cx - w, y]];
      out += `<polygon points="${pts(rhombus)}" fill="${mix(p, 0.25 + i * 0.1)}" fill-opacity="${0.22 + i * 0.06}" stroke="${p.edge}" stroke-opacity="${p.edgeOpacity * 1.2}" stroke-width="2"/>`;
    }
    out += glow(W / 2, H * 0.2, W * 0.015, p, 0.95, "haze");
    return out;
  } },

  /** Pillar 02 — COLLABORATE: separate volumes holding a shared light. */
  "pillar-collaborate": { w: 2400, h: 1600, draw: (W, H, p) => {
    const vy = H * 0.55;
    let out = glow(W * 0.5, vy - H * 0.05, W * 0.18, p, p.name === "ink" ? 0.4 : 0.8);
    out += horizon(W, vy, p, 0.22);
    out += floorGrid(W, H, W / 2, vy, p, { cols: 34, rows: 16 });
    const spots = [[0.27, 0.6, 0.15], [0.5, 0.5, 0.12], [0.73, 0.6, 0.15], [0.5, 0.75, 0.17]];
    for (const [x, y, s] of spots) {
      out += floorShadow(W * x, H * y + H * s * 1.05, W * s * 0.6, H * 0.025, p, 0.55);
    }
    for (const [x, y, s] of spots) out += cube(W * x, H * y, H * s, p);
    out += glow(W * 0.5, H * 0.6, W * 0.012, p, 0.95, "haze");
    return out;
  } },

  /** Pillar 03 — EXECUTE: a field of volumes, one row brought into light. */
  "pillar-execute": { w: 2400, h: 1600, draw: (W, H, p) => {
    let out = "";
    const s = H * 0.07, w = s * COS30;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const cx = W / 2 + (c - r) * w;
        const cy = H * 0.24 + (c + r) * s * 0.5;
        const active = r === 4;
        const height = active ? (c < 6 ? 3 : 1) : 1;
        for (let k = 0; k < height; k++) {
          out += cube(cx, cy - k * s, s, p, { lit: active ? 1 : 0.32, edges: true });
        }
      }
    }
    return glow(W * 0.5, H * 0.45, W * 0.3, p, p.name === "ink" ? 0.15 : 0.45) + out;
  } },

  /** Audience — Emerging talent: a small volume at the threshold of a vast doorway. */
  "audience-talent": { w: 1600, h: 2000, draw: (W, H, p) => {
    const vy = H * 0.7;
    const door = { x: W * 0.32, y: H * 0.12, w: W * 0.36, h: vy - H * 0.12 };
    const g = id("door");
    return [
      `<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.light}" stop-opacity="0.95"/><stop offset="1" stop-color="${p.light}" stop-opacity="0.7"/></linearGradient></defs>`,
      glow(W / 2, H * 0.4, W * 0.4, p, p.name === "ink" ? 0.2 : 0.5),
      `<rect x="${door.x}" y="${door.y}" width="${door.w}" height="${door.h}" fill="url(#${g})"/>`,
      // light spill on the floor
      `<polygon points="${pts([[door.x, vy], [door.x + door.w, vy], [W * 0.95, H], [W * 0.05, H]])}" fill="${p.light}" opacity="${p.name === "ink" ? 0.12 : 0.35}" filter="url(#haze)"/>`,
      floorGrid(W, H, W / 2, vy, p, { cols: 16, rows: 10, opacity: 0.6 }),
      floorShadow(W / 2, H * 0.86, W * 0.09, H * 0.012, p, 0.8),
      cube(W / 2, H * 0.82, H * 0.04, p, { lit: 0.6 }),
    ].join("");
  } },

  /** Audience — Organizations: a structured block of volumes, an architecture of work. */
  "audience-org": { w: 1600, h: 2000, draw: (W, H, p) => {
    let out = glow(W * 0.5, H * 0.15, W * 0.4, p, p.name === "ink" ? 0.2 : 0.55);
    const s = W * 0.06, w = s * COS30;
    for (let k = 0; k < 9; k++) {
      for (let r = 3; r >= 0; r--) {
        for (let c = 0; c < 4; c++) {
          const cx = W / 2 + (c - r) * w;
          const cy = H * 0.72 + (c + r) * s * 0.5 - k * s - 3 * s * 0.5;
          out += cube(cx, cy, s, p, { lit: 0.35 + k * 0.07, edges: true });
        }
      }
    }
    return out;
  } },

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

/** Sub images are tighter, rotated crops of the same worlds. */
const CROPS = {
  "pillar-learn-sub": { from: "pillar-learn", box: [0.36, 0.08, 0.28, 0.5] },
  "pillar-collaborate-sub": { from: "pillar-collaborate", box: [0.4, 0.33, 0.2, 0.5] },
  "pillar-execute-sub": { from: "pillar-execute", box: [0.34, 0.36, 0.28, 0.42] },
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
  for (const [name, crop] of Object.entries(CROPS)) {
    for (const v of variants) {
      const src = rendered[`${crop.from}-${v}`];
      const [x, y, w, h] = crop.box;
      const buf = await sharp(src.buf)
        .extract({ left: Math.round(src.w * x), top: Math.round(src.h * y), width: Math.round(src.w * w), height: Math.round(src.h * h) })
        .resize({ width: 1200 })
        .webp({ quality: 84 })
        .toBuffer();
      await writeFile(path.join(OUT, `${name}-${v}.webp`), buf);
      console.log(`✓ ${name}-${v}.webp (crop)`);
    }
  }
  // Open Graph card (dark).
  await sharp(rendered["hero-ink"].buf).resize(1200, 630, { fit: "cover" }).jpeg({ quality: 84 }).toFile(path.join(root, "src", "app", "opengraph-image.jpg"));
  console.log("✓ opengraph-image.jpg");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
