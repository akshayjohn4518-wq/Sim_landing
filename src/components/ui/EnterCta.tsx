"use client";

import { useRef } from "react";
import { site } from "@/config/site";
import { gsap, useGSAP } from "@/lib/gsap";
import { MQ } from "@/lib/motion-config";
import styles from "./ui.module.css";

export function Arrow({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="M4 12h15M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** "ENTER SIMULACRUM" — links to the production app. Magnetic on fine pointers. */
export function EnterCta({ label = "ENTER SIMULACRUM", className = "" }: { label?: string; className?: string }) {
  const ref = useRef<HTMLAnchorElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(`${MQ.desktop} and (pointer: fine)`, () => {
        const xTo = gsap.quickTo(el, "x", { duration: 0.6, ease: "power3.out" });
        const yTo = gsap.quickTo(el, "y", { duration: 0.6, ease: "power3.out" });
        const move = (e: PointerEvent) => {
          const r = el.getBoundingClientRect();
          xTo((e.clientX - (r.left + r.width / 2)) * 0.25);
          yTo((e.clientY - (r.top + r.height / 2)) * 0.35);
        };
        const leave = () => {
          xTo(0);
          yTo(0);
        };
        el.addEventListener("pointermove", move);
        el.addEventListener("pointerleave", leave);
        return () => {
          el.removeEventListener("pointermove", move);
          el.removeEventListener("pointerleave", leave);
        };
      });
    },
    { scope: ref },
  );

  return (
    <a ref={ref} href={site.appUrl} className={`${styles.cta} ${className}`} rel="noopener">
      <span className={styles.ctaLabel}>{label}</span>
      <span className={styles.ctaArrow}>
        <Arrow />
      </span>
    </a>
  );
}
