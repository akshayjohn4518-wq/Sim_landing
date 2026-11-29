"use client";

import { useRef } from "react";
import { intelligence } from "@/content/copy";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useDeferredGSAP } from "@/hooks/useDeferredGSAP";
import { animateOrb, createPinnedSection, revealText } from "@/lib/animations";
import { EASE, MQ } from "@/lib/motion-config";
import { ChapterLabel } from "../ui/ChapterLabel";
import s from "./intelligence.module.css";

/** Four fixed positions. The orbs never travel, touch, or connect. */
const ORBS = [
  { x: 17, y: 30, size: 8.5 },
  { x: 41, y: 50, size: 12 },
  { x: 63, y: 22, size: 6.5 },
  { x: 83, y: 44, size: 9.5 },
];

export function Intelligence() {
  const root = useRef<HTMLElement>(null);

  useDeferredGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const orbs = q("[data-orb]");
      const glows = q("[data-glow]");
      const mm = gsap.matchMedia();

      mm.add(MQ.motion, () => {
        // Independent breathing — always on, never synchronised.
        const loops = orbs.map((orb, i) =>
          animateOrb(orb.querySelector("[data-breath]")!, orb.querySelector("[data-halo]")!, i).pause(),
        );
        // Only breathe while the section is on screen — no idle work elsewhere.
        ScrollTrigger.create({
          trigger: root.current,
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => loops.forEach((l) => (self.isActive ? l.play() : l.pause())),
        });
        gsap.set(orbs, { opacity: 0.22, scale: 0.86 });
        gsap.set(glows, { opacity: 0 });
        revealText(q("[data-anim='headline']")[0], { by: "lines", start: "top 75%" });
      });

      const activate = (tl: gsap.core.Timeline, spacing: number) => {
        orbs.forEach((orb, i) => {
          const at = i * spacing;
          tl.to(orb, { opacity: 1, scale: 1, duration: spacing * 1.2, ease: EASE.out }, at)
            .to(glows[i], { opacity: 1, duration: spacing * 0.5, ease: EASE.out }, at)
            .to(glows[i], { opacity: 0.35, duration: spacing * 1.2, ease: EASE.inOut }, at + spacing * 0.6);
        });
        tl.from(q("[data-anim='body']"), { autoAlpha: 0, y: 24, duration: spacing, ease: EASE.out }, orbs.length * spacing * 0.8);
      };

      // Desktop: pinned void; scrolling wakes each orb in turn.
      mm.add(MQ.desktop, () => {
        const tl = createPinnedSection(root.current!.querySelector("[data-anim='stage']")!, "+=160%");
        activate(tl, 0.5);
        tl.to({}, { duration: 0.4 });
      });

      // Tablet / mobile: same sequence, played once on arrival.
      mm.add(`${MQ.tablet}, ${MQ.mobile}`, () => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top 55%", once: true } });
        activate(tl, 0.45);
      });
    },
    { scope: root },
  );

  return (
    <section
      id="intelligence"
      ref={root}
      className={`scope-dark ${s.section}`}
      tabIndex={-1}
      aria-labelledby="intelligence-title"
    >
      <div className={s.stage} data-anim="stage">
        <div className={s.void} aria-hidden="true">
          {ORBS.map((o, i) => (
            <div
              key={i}
              className={s.orb}
              data-orb
              style={{ left: `${o.x}%`, top: `${o.y}%`, ["--s" as string]: o.size }}
            >
              <div className={s.breath} data-breath>
                <span className={s.halo} data-halo />
                <span className={s.glow} data-glow />
                <span className={s.body} />
                <span className={s.core} />
              </div>
            </div>
          ))}
        </div>

        <div className={`container grid12 ${s.copy}`}>
          <div className={s.label}>
            <ChapterLabel text={intelligence.chapter} />
          </div>
          <h2 id="intelligence-title" className={`h2 ${s.headline}`} data-anim="headline">
            {intelligence.headline}
          </h2>
          <p className={`lead ${s.body2}`} data-anim="body">
            {intelligence.body}
          </p>
        </div>
      </div>
    </section>
  );
}
