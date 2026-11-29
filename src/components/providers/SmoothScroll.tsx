"use client";

import { useEffect } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { setLenis } from "@/lib/scroll";

/**
 * Lenis smooth scrolling, driven by GSAP's ticker so ScrollTrigger and Lenis
 * share one clock. Only loaded (dynamic import) on devices with a fine pointer
 * and no reduced-motion preference — phones and tablets keep native momentum
 * scrolling and never download the library. Native scrolling is never hijacked:
 * keyboard, scrollbar and find-in-page all keep working.
 */
export function SmoothScroll() {
  useEffect(() => {
    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    window.addEventListener("load", refresh);

    const wantsSmooth =
      window.matchMedia("(pointer: fine)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let cancelled = false;
    let teardown: (() => void) | undefined;

    if (wantsSmooth) {
      import("lenis").then(({ default: Lenis }) => {
        if (cancelled) return;
        const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
        setLenis(lenis);
        lenis.on("scroll", ScrollTrigger.update);
        const raf = (time: number) => lenis.raf(time * 1000);
        gsap.ticker.add(raf);
        gsap.ticker.lagSmoothing(0);
        teardown = () => {
          gsap.ticker.remove(raf);
          gsap.ticker.lagSmoothing(500, 33);
          lenis.destroy();
          setLenis(null);
        };
      });
    }

    return () => {
      cancelled = true;
      window.removeEventListener("load", refresh);
      teardown?.();
    };
  }, []);

  return null;
}
