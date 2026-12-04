"use client";

import { useRef } from "react";
import { gallery } from "@/content/copy";
import { gsap } from "@/lib/gsap";
import { useDeferredGSAP } from "@/hooks/useDeferredGSAP";
import { createParallax, revealImage, revealText } from "@/lib/animations";
import { EASE, MQ } from "@/lib/motion-config";
import { ChapterLabel } from "../ui/ChapterLabel";
import { ScreenshotFrame } from "../ui/ScreenshotFrame";
import { goToJourneyStage } from "@/lib/journey-bus";
import type { ProductShotKey } from "@/content/product";
import s from "./sections.module.css";

/** Where each module shows up in the 7-stage Journey (index into journey.stages). */
const JOURNEY_STAGE: Partial<Record<ProductShotKey, number>> = {
  kt: 1,
  meetings: 2,
  chat: 2,
  board: 3,
  sandbox: 5,
  repository: 6,
};

const SPANS = [s.g0, s.g1, s.g2, s.g3, s.g4, s.g5];
const FROM = ["bottom", "left", "bottom", "right", "bottom", "left"] as const;
const DRIFT = [-6, 10, -4, 8, -8, 6];

export function Gallery() {
  const root = useRef<HTMLElement>(null);

  useDeferredGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();

      mm.add({ motion: MQ.motion, desktop: MQ.desktop }, (ctx) => {
        const { desktop } = ctx.conditions as { desktop: boolean };
        revealText(q("[data-anim='headline']")[0], { by: "lines" });

        q("[data-anim='item']").forEach((item, i) => {
          const mask = item.querySelector("[data-anim='mask']")!;
          const inner = item.querySelector("[data-anim='inner']")!;
          revealImage(mask, { inner, from: desktop ? FROM[i] : "bottom", trigger: item, start: "top 88%" });
          gsap.from(item.querySelector("[data-anim='caption']"), {
            opacity: 0,
            y: 12,
            duration: 0.7,
            ease: EASE.out,
            delay: 0.35,
            scrollTrigger: { trigger: item, start: "top 88%", once: true },
          });
          if (desktop) createParallax(item, item, DRIFT[i]);
        });
      });
    },
    { scope: root },
  );

  return (
    <section id="environment" ref={root} className={s.section} tabIndex={-1} aria-labelledby="gallery-title">
      <header className={`container grid12 ${s.head}`}>
        <div className={s.headLabel}>
          <ChapterLabel text={gallery.chapter} />
        </div>
        <h2 id="gallery-title" className={`h2 ${s.headTitle}`} data-anim="headline">
          {gallery.headline}
        </h2>
        <p className={`body ${s.headAside}`}>{gallery.note}</p>
      </header>

      <ul className={`container grid12 ${s.gallery}`}>
        {gallery.items.map((g, i) => (
          <li key={g.key} className={`${s.gItem} ${SPANS[i]}`} data-anim="item">
            <div className={s.gMask} data-anim="mask">
              <div className={s.gInner} data-anim="inner">
                <ScreenshotFrame shot={g.key} sizes="(min-width: 1024px) 50vw, 100vw" />
              </div>
            </div>
            <div className={s.gCaption} data-anim="caption">
              <h3 className={s.gName}>
                <span className={s.gNum}>{String(i + 1).padStart(2, "0")}</span>
                {g.name}
              </h3>
              <p className={s.gText}>{g.text}</p>
              <a
                href="#journey"
                className={`label ${s.gLink}`}
                onClick={(e) => {
                  e.preventDefault();
                  goToJourneyStage(JOURNEY_STAGE[g.key] ?? 0);
                }}
              >
                See it in the journey <span aria-hidden="true">→</span>
              </a>
            </div>
          </li>
        ))}
      </ul>
      <div className={s.toneShift} aria-hidden="true" />
    </section>
  );
}
