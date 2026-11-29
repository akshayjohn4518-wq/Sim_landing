"use client";

import type Lenis from "lenis";

let instance: Lenis | null = null;

export const setLenis = (l: Lenis | null) => {
  instance = l;
};
export const getLenis = () => instance;

const reduced = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Smooth-scroll to a selector, element or Y position; falls back to native scrolling. */
export function scrollToTarget(
  target: string | number | HTMLElement,
  opts: { offset?: number; immediate?: boolean; focus?: boolean } = {},
) {
  const { offset = 0, immediate = false, focus = false } = opts;
  const el =
    typeof target === "string" ? document.querySelector<HTMLElement>(target) : typeof target === "number" ? null : target;
  if (typeof target !== "number" && !el) return;

  const done = () => {
    if (focus && el) el.focus({ preventScroll: true });
  };

  // Absolute pixel target from the live scroll position (robust even if
  // something scrolled the window behind Lenis's back).
  const y = el ? el.getBoundingClientRect().top + window.scrollY + offset : (target as number);
  if (instance) {
    instance.scrollTo(y, {
      immediate: immediate || reduced(),
      duration: 1.4,
      force: true,
      onComplete: done,
    });
    return;
  }
  window.scrollTo({ top: y, behavior: immediate || reduced() ? "auto" : "smooth" });
  done();
}

/** Lock / unlock page scroll (mobile menu). */
export function lockScroll(lock: boolean) {
  if (instance) {
    if (lock) instance.stop();
    else instance.start();
  }
  document.documentElement.style.overflow = lock ? "hidden" : "";
}
