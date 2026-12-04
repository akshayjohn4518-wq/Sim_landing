"use client";

/**
 * Reusable motion primitives. Call these ONLY inside a useGSAP() callback (and
 * normally inside a gsap.matchMedia() condition) so that every tween, SplitText
 * and ScrollTrigger is recorded by the context and reverted on unmount,
 * breakpoint change or React Strict Mode double-invocation.
 */
import { gsap, ScrollTrigger, SplitText } from "./gsap";
import { DUR, EASE } from "./motion-config";

type Target = gsap.TweenTarget;
type El = Element | string;

const isHeading = (el: Element) => /^H[1-6]$/.test(el.tagName);

/**
 * Phones get a single-block reveal instead of SplitText: splitting text into
 * per-line/per-word nodes costs layout time on slower CPUs and the effect is
 * barely visible on a narrow screen.
 */
const isPhone = () => window.matchMedia("(max-width: 767.98px)").matches;

function blockReveal(el: Element, trigger: El, start: string, delay = 0, scroll = true) {
  return gsap.from(el, {
    y: 28,
    opacity: 0, // opacity (not autoAlpha): stays in the accessibility tree while hidden
    duration: 0.9,
    delay,
    ease: EASE.out,
    scrollTrigger: scroll ? { trigger, start, once: true } : undefined,
  });
}

/* ------------------------------------------------------------------ */
/* Text                                                                */
/* ------------------------------------------------------------------ */
export type RevealTextOptions = {
  /** Split granularity. Lines are masked, so they rise out of a clip. */
  by?: "lines" | "words" | "chars";
  trigger?: El;
  start?: string;
  delay?: number;
  stagger?: number;
  duration?: number;
  ease?: string;
  /** When false, the reveal plays immediately (e.g. above the fold). */
  scroll?: boolean;
  /** Called once the animation exists, e.g. to add it to a timeline. */
  onReady?: (tween: gsap.core.Tween) => void;
};

/** Masked line / word / char reveal. Re-splits automatically on resize. */
export function revealText(el: Element, opts: RevealTextOptions = {}) {
  const {
    by = "lines",
    trigger = el,
    start = "top 85%",
    delay = 0,
    stagger = by === "chars" ? 0.028 : by === "words" ? 0.045 : 0.09,
    duration = DUR.text,
    ease = EASE.expo,
    scroll = true,
    onReady,
  } = opts;

  if (isPhone()) return blockReveal(el, trigger, start, delay, scroll);

  const type = by === "lines" ? "lines" : by === "words" ? "lines,words" : "lines,words,chars";

  return SplitText.create(el, {
    type,
    mask: by === "chars" ? "words" : "lines",
    linesClass: "split-line",
    autoSplit: true,
    // aria-label is only valid on elements with a role (headings); elsewhere
    // the split text stays as real, readable text.
    aria: isHeading(el) ? "auto" : "none",
    onSplit(self) {
      gsap.set(el, { autoAlpha: 1 });
      const parts = by === "lines" ? self.lines : by === "words" ? self.words : self.chars;
      const tween = gsap.from(parts, {
        yPercent: 110,
        duration,
        ease,
        stagger,
        delay,
        scrollTrigger: scroll ? { trigger, start, once: true } : undefined,
      });
      onReady?.(tween);
      return tween;
    },
  });
}

/** Scroll-scrubbed word "fill": words go from muted to full ink. */
export function fillWords(el: Element, trigger: El, start = "top 75%", end = "bottom 40%") {
  if (isPhone()) return blockReveal(el, trigger, "top 88%");
  return SplitText.create(el, {
    type: "words",
    autoSplit: true,
    aria: isHeading(el) ? "auto" : "none",
    onSplit(self) {
      return gsap.fromTo(
        self.words,
        { opacity: 0.16 },
        {
          opacity: 1,
          ease: EASE.scrub,
          stagger: 0.1,
          scrollTrigger: { trigger, start, end, scrub: 0.6 },
        },
      );
    },
  });
}

/* ------------------------------------------------------------------ */
/* Images                                                              */
/* ------------------------------------------------------------------ */
export type RevealImageOptions = {
  inner?: Target;
  trigger?: El;
  start?: string;
  from?: "bottom" | "top" | "left" | "right";
  delay?: number;
  scroll?: boolean;
};

const CLIP_FROM = {
  bottom: "inset(100% 0% 0% 0%)",
  top: "inset(0% 0% 100% 0%)",
  left: "inset(0% 100% 0% 0%)",
  right: "inset(0% 0% 0% 100%)",
} as const;
export const CLIP_FULL = "inset(0% 0% 0% 0%)";

/** Mask wipe on the frame, counter-scale on the image inside. */
export function revealImage(frame: Element, opts: RevealImageOptions = {}) {
  const { inner, trigger = frame, start = "top 85%", from = "bottom", delay = 0, scroll = true } = opts;
  const tl = gsap.timeline({
    delay,
    scrollTrigger: scroll ? { trigger, start, once: true } : undefined,
  });
  tl.fromTo(frame, { clipPath: CLIP_FROM[from] }, { clipPath: CLIP_FULL, duration: DUR.image, ease: EASE.expo });
  if (inner) tl.fromTo(inner, { scale: 1.25 }, { scale: 1, duration: DUR.image + 0.3, ease: EASE.expo }, 0);
  return tl;
}

/* ------------------------------------------------------------------ */
/* Sections                                                            */
/* ------------------------------------------------------------------ */
export function fadeInSection(targets: Target, trigger: El, opts: { start?: string; y?: number; stagger?: number } = {}) {
  const { start = "top 82%", y = 36, stagger = 0.08 } = opts;
  return gsap.from(targets, {
    y,
    opacity: 0,
    duration: DUR.ui + 0.2,
    ease: EASE.out,
    stagger,
    scrollTrigger: { trigger, start, once: true },
  });
}

/**
 * Pins `trigger` for `length` (e.g. "+=150%") and returns a scrubbed timeline
 * whose total duration maps to the pinned distance.
 */
export function createPinnedSection(trigger: Element, length = "+=150%", opts: ScrollTrigger.Vars = {}) {
  return gsap.timeline({
    defaults: { ease: EASE.scrub },
    scrollTrigger: {
      trigger,
      start: "top top",
      end: length,
      pin: true,
      scrub: 0.8,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      ...opts,
    },
  });
}

/** Desktop-only horizontal track driven by vertical scroll. */
export function createHorizontalScroll(track: HTMLElement, trigger: Element) {
  const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
  return gsap.to(track, {
    x: () => -distance(),
    ease: EASE.scrub,
    scrollTrigger: {
      trigger,
      start: "top top",
      end: () => `+=${distance()}`,
      pin: true,
      scrub: 0.8,
      invalidateOnRefresh: true,
    },
  });
}

/** Scroll-linked drift. Positive yPercent moves the element down as you scroll. */
export function createParallax(target: Target, trigger: El, yPercent = -12, scale?: [number, number]) {
  return gsap.fromTo(
    target,
    { yPercent: -yPercent, ...(scale ? { scale: scale[0] } : {}) },
    {
      yPercent,
      ...(scale ? { scale: scale[1] } : {}),
      ease: EASE.scrub,
      scrollTrigger: { trigger, start: "top bottom", end: "bottom top", scrub: true },
    },
  );
}

/**
 * Independent breathing loop for one orb. Deterministic per index so the four
 * orbs never fall into sync. Only scale/opacity: orbs never travel.
 */
export function animateOrb(breath: Element, halo: Element, index: number) {
  const period = [4.2, 5.1, 3.7, 4.6][index % 4];
  const phase = [0, 1.3, 2.1, 0.7][index % 4];
  const tl = gsap.timeline({ repeat: -1, yoyo: true, defaults: { ease: "sine.inOut" } });
  tl.to(breath, { scale: 1.07, duration: period }, 0).to(halo, { opacity: 0.85, scale: 1.12, duration: period }, 0);
  tl.progress(phase / (period * 2));
  return tl;
}

export { ScrollTrigger };
