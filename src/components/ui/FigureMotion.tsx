"use client";

import { useId, useRef } from "react";
import data from "@/content/figure-motion.json";
import { gsap, useGSAP } from "@/lib/gsap";
import { MQ } from "@/lib/motion-config";
import s from "./figure-motion.module.css";

type Faces = { top: string; left: string; right: string };
type Fig = {
  W: number;
  H: number;
  cube?: Faces & { rx: number; ry: number; mid: number };
  hops?: number[][];
  lift?: number;
  glowR?: number;
  rest?: number;
  drops?: { hop: number; faces: Faces; fall: number }[];
  /** `hop`: the landing that lights it (default: its own position in the list). */
  tiles?: { heat: number; faces: Faces; hop?: number }[];
  /** Hops where a new cube sets off, when a figure has more than one route. */
  starts?: number[];
  beacon?: number[];
  links?: number[][];
};
export type FigureName = keyof typeof data;

/** Per-figure pacing: seconds per hop, pause after landing, hop height scale. */
type Pace = { hop: number; pause: number; lift?: number; hold: number; exit?: boolean };
const PACE: Record<string, Pace> = {
  "fig-environment": { hop: 0.75, pause: 0.7, hold: 0.4 },
  "fig-gap": { hop: 0.5, pause: 0.18, hold: 1.4, exit: true },
  "fig-execution": { hop: 0.6, pause: 0.35, lift: 1.5, hold: 1.6, exit: true },
  "fig-contact": { hop: 0.55, pause: 0.14, hold: 1, exit: true },
  "audience-talent": { hop: 0.36, pause: 0.06, hold: 0.8, exit: true },
};

/**
 * The oxide "you" cube, drawn over a figure (scripts/figures) and animated
 * hopping block to block toward its destination. Same viewBox as the image and
 * `slice`, so it lines up with the image's object-fit: cover at any size.
 * Plays only while on screen; with reduced motion it rests in place.
 */
export function FigureMotion({ name, ink = false }: { name: FigureName; ink?: boolean }) {
  const f = data[name] as Fig;
  const root = useRef<SVGSVGElement>(null);
  const id = useId().replace(/:/g, "");
  const rest = f.rest ?? 0;
  const at = f.hops?.[rest];

  useGSAP(
    () => {
      const svg = root.current!;
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const tl = f.hops ? hopTimeline(svg, f, PACE[name]) : signalTimeline(svg, f);
        // Play only while visible. The browser's own check, because some
        // figures sit inside pinned sections where scroll offsets mislead.
        const io = new IntersectionObserver(([e]) => (e.isIntersecting ? tl.play() : tl.pause()));
        io.observe(svg);
        return () => {
          io.disconnect();
          tl.kill();
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <svg
      ref={root}
      className={`${s.layer} ${ink ? s.ink : ""}`}
      viewBox={`0 0 ${f.W} ${f.H}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id={`g${id}`}>
          <stop offset="0" className={s.glowStop} stopOpacity="0.75" />
          <stop offset="0.45" className={s.glowStop} stopOpacity="0.22" />
          <stop offset="1" className={s.glowStop} stopOpacity="0" />
        </radialGradient>
        <filter id={`b${id}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>

      {f.tiles?.map((t, i) => (
        <g key={i} data-tile={t.hop ?? i} className={s[`h${t.heat}`]} opacity={(t.hop ?? i) <= rest ? 1 : 0}>
          <polygon points={t.faces.left} className={s.left} />
          <polygon points={t.faces.right} className={s.right} />
          <polygon points={t.faces.top} className={s.heat} />
        </g>
      ))}

      {f.drops?.map((d, i) => (
        <g key={i} data-drop={d.hop} data-fall={d.fall} opacity={d.hop <= rest ? 1 : 0}>
          <polygon points={d.faces.left} className={s.left} />
          <polygon points={d.faces.right} className={s.right} />
          <polygon points={d.faces.top} className={s.top} />
        </g>
      ))}

      {f.links?.map(([x, y], i) => (
        <circle key={i} data-signal={`${x},${y}`} cx={x} cy={y} r="4.5" className={s.signal} opacity="0" />
      ))}
      {f.beacon && <circle data-beacon cx={f.beacon[0]} cy={f.beacon[1]} r="40" className={s.ring} opacity="0" />}

      {f.cube && at && (
        <g data-mover transform={`translate(${at[0]} ${at[1]})`}>
          <ellipse cx="0" cy="0" rx={f.cube.rx} ry={f.cube.ry} className={s.shadow} filter={`url(#b${id})`} />
          <g data-body>
            <circle cx="0" cy={-f.cube.mid} r={f.glowR} fill={`url(#g${id})`} data-glow />
            <g className={s.edge} data-cube>
              <polygon points={f.cube.left} className={s.acL} />
              <polygon points={f.cube.right} className={s.acR} />
              <polygon points={f.cube.top} className={s.ac} />
            </g>
          </g>
        </g>
      )}
    </svg>
  );
}

function hopTimeline(svg: SVGSVGElement, f: Fig, pace: Pace = { hop: 0.55, pause: 0.3, hold: 1 }) {
  const hops = f.hops!;
  const mover = svg.querySelector<SVGGElement>("[data-mover]")!;
  const body = svg.querySelector<SVGGElement>("[data-body]")!;
  const glowEl = svg.querySelector<SVGCircleElement>("[data-glow]")!;
  const shape = svg.querySelector<SVGGElement>("[data-cube]")!;
  const tiles = gsap.utils.toArray<SVGGElement>(svg.querySelectorAll("[data-tile]"));
  const drops = gsap.utils.toArray<SVGGElement>(svg.querySelectorAll("[data-drop]"));
  const ring = svg.querySelector<SVGCircleElement>("[data-beacon]");
  const tileAt = (i: number) => tiles.find((t) => Number(t.dataset.tile) === i);
  const lift = (f.lift ?? 40) * (pace.lift ?? 1);

  const tl = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 0.5, defaults: { overwrite: "auto" } });
  // Start of each loop: back at the first block, path unlit, blocks not yet placed.
  tl.set(mover, { x: hops[0][0], y: hops[0][1], opacity: 1 });
  tl.set(shape, { scale: 1, transformOrigin: "50% 100%" });
  tl.set(glowEl, { scale: 1, transformOrigin: "50% 50%" });
  if (tiles.length) tl.set(tiles, { opacity: 0 });
  if (tileAt(0)) tl.set(tileAt(0)!, { opacity: 1 });
  if (drops.length) tl.set(drops, { opacity: 0 });
  tl.from(mover, { opacity: 0, duration: 0.35 });

  // A message has landed: a ring spreads from the destination.
  const arrive = () => {
    if (ring) tl.fromTo(ring, { attr: { r: 16 }, opacity: 0.9 }, { attr: { r: 110 }, opacity: 0, duration: 1, ease: "power2.out", immediateRender: false }, "<");
  };

  for (let i = 1; i < hops.length; i++) {
    if (f.starts?.includes(i)) {
      // This route is done: hold, fade, and set off again from the next start.
      tl.to(glowEl, { scale: 1.7, duration: 0.5, ease: "power2.out", yoyo: true, repeat: 1 });
      arrive();
      tl.to({}, { duration: pace.hold });
      tl.to(mover, { opacity: 0, duration: 0.4 });
      if (tiles.length) tl.to(tiles, { opacity: 0, duration: 0.4 }, "<");
      tl.set(mover, { x: hops[i][0], y: hops[i][1] });
      tl.to(mover, { opacity: 1, duration: 0.35 });
      continue;
    }
    for (const d of drops) {
      if (Number(d.dataset.drop) !== i) continue;
      tl.fromTo(d, { opacity: 0, y: -Number(d.dataset.fall) }, { opacity: 1, y: 0, duration: 0.4, ease: "power3.in" });
    }
    const [x, y] = hops[i];
    const climb = Math.max(0, hops[i - 1][1] - y); // going up: jump higher
    tl.to(mover, { x, y, duration: pace.hop, ease: "power1.inOut" });
    tl.to(body, { y: -(lift + climb * 0.35), duration: pace.hop / 2, ease: "power2.out", yoyo: true, repeat: 1 }, "<");
    // Land: a small squash, and the tile underfoot lights up.
    tl.to(shape, { scaleY: 0.84, scaleX: 1.1, duration: 0.07, ease: "power1.out", yoyo: true, repeat: 1 });
    if (tileAt(i)) tl.to(tileAt(i)!, { opacity: 1, duration: 0.2 }, "<");
    if (pace.pause) tl.to({}, { duration: pace.pause });
  }

  // Arrived: glow, hold, then fade away (or simply loop round).
  tl.to(glowEl, { scale: 1.7, duration: 0.5, ease: "power2.out", yoyo: true, repeat: 1 });
  arrive();
  tl.to({}, { duration: pace.hold });
  if (pace.exit) {
    tl.to(mover, { opacity: 0, duration: 0.5 });
    if (tiles.length || drops.length) tl.to([...tiles, ...drops], { opacity: 0, duration: 0.5 }, "<");
  }
  return tl;
}

function signalTimeline(svg: SVGSVGElement, f: Fig) {
  const [bx, by] = f.beacon!;
  const dots = gsap.utils.toArray<SVGCircleElement>(svg.querySelectorAll("[data-signal]"));
  const ring = svg.querySelector<SVGCircleElement>("[data-beacon]")!;
  const tl = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 0.4 });
  dots.forEach((d, i) => {
    const [x, y] = d.dataset.signal!.split(",").map(Number);
    const t = i * 0.45;
    tl.fromTo(d, { attr: { cx: x, cy: y }, opacity: 0 }, { attr: { cx: bx, cy: by }, opacity: 1, duration: 1.3, ease: "power1.in" }, t);
    tl.to(d, { opacity: 0, duration: 0.2 }, t + 1.2);
    tl.fromTo(ring, { attr: { r: 10 }, opacity: 0.9 }, { attr: { r: 70 }, opacity: 0, duration: 0.9, ease: "power2.out" }, t + 1.25);
  });
  return tl;
}
