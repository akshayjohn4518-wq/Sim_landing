"use client";

/**
 * Cinematic theme switch: the new theme spreads out of the theme toggle like
 * ink, with a fluid, irregular, constantly-moving boundary.
 *
 * How it works
 * - The View Transitions API snapshots the page before/after the theme change.
 * - The *new* snapshot is revealed through a clip-path polygon: a blob whose
 *   radius is modulated by several drifting sine "ripples", so its edge looks
 *   like liquid spreading rather than a perfect circle. Each keyframe is a
 *   polygon with the same number of points, so the browser interpolates them
 *   smoothly — no per-frame JavaScript and no re-rendering of the page.
 * - The final radius is computed from the toggle position to the farthest
 *   viewport corner (plus the ripple depth), so every corner is covered on any
 *   screen size.
 *
 * Progressive enhancement: without View Transitions (or with reduced motion)
 * the theme simply changes — the toggle always works.
 */

const POINTS = 200; // boundary resolution (keeps the edge smooth at full size)
const FRAMES = 28; // keyframes (interpolated linearly in between)
const DURATION = 1050; // ms

type Origin = { x: number; y: number };

/** Slow-start, fast middle, soft landing — like ink taking hold, then flooding. */
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function blob(cx: number, cy: number, r: number, t: number, amp: number, seeds: number[]) {
  const pts: string[] = [];
  for (let i = 0; i < POINTS; i++) {
    const a = (i / POINTS) * Math.PI * 2;
    // Layered ripples drifting at different speeds → organic, non-repeating edge.
    const n =
      0.5 * Math.sin(3 * a + seeds[0] + t * 2.6) +
      0.3 * Math.sin(5 * a + seeds[1] - t * 3.9) +
      0.14 * Math.sin(9 * a + seeds[2] + t * 6.1) +
      0.06 * Math.sin(17 * a + seeds[3] - t * 8.7) +
      // fine "bleed" texture along the edge, like ink soaking into paper
      0.035 * Math.sin(37 * a + seeds[0] * 2 + t * 11.3) +
      0.02 * Math.sin(61 * a + seeds[1] * 3 - t * 14.9);
    const rr = Math.max(0, r * (1 + amp * n));
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(1)}px ${(cy + rr * Math.sin(a)).toFixed(1)}px`);
  }
  return `polygon(${pts.join(",")})`;
}

function inkKeyframes({ x, y }: Origin) {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const far = Math.hypot(Math.max(x, w - x), Math.max(y, h - y));
  const AMP = 0.16; // ripple depth while spreading
  // Even the deepest inward ripple must clear the farthest corner at the end.
  const end = (far / (1 - 0.06 * 1.1)) * 1.04; // 1.1 = max |ripple sum|
  const seeds = [0, 0, 0, 0].map(() => Math.random() * Math.PI * 2);

  const frames: Keyframe[] = [];
  for (let i = 0; i <= FRAMES; i++) {
    const p = i / FRAMES;
    const r = end * ease(p);
    // Edge is most liquid mid-flight and calms as the ink settles.
    const amp = i === FRAMES ? 0.06 : AMP * Math.sin(Math.PI * Math.min(1, p * 1.15)) + 0.06 * (1 - p);
    frames.push({ clipPath: blob(x, y, r, p * 3, amp, seeds), offset: p });
  }
  return frames;
}

type VT = { ready: Promise<void>; finished: Promise<void> };
type DocWithVT = Document & { startViewTransition?: (cb: () => void) => VT };

/**
 * Apply a theme change with the ink transition when possible.
 * `change` must synchronously update the DOM (e.g. set data-theme).
 */
export function transitionTheme(change: () => void, origin?: Origin) {
  const doc = document as DocWithVT;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!doc.startViewTransition || reduced || !origin) {
    change();
    return;
  }

  const root = document.documentElement;
  // Freeze CSS colour transitions so the new snapshot is captured in its
  // final state (otherwise the body would fade inside the ink).
  root.classList.add("theme-switching");

  let vt: VT;
  try {
    vt = doc.startViewTransition(change);
  } catch {
    change();
    root.classList.remove("theme-switching");
    return;
  }

  vt.ready
    .then(() => {
      root.animate(inkKeyframes(origin), {
        duration: DURATION,
        easing: "linear", // easing is baked into the keyframe radii
        fill: "both",
        pseudoElement: "::view-transition-new(root)",
      });
    })
    .catch(() => {
      /* transition skipped — theme is already applied */
    });

  vt.finished.finally(() => root.classList.remove("theme-switching"));
}
