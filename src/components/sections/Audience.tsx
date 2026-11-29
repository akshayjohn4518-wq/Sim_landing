"use client";

import { useRef } from "react";
import { audience } from "@/content/copy";
import { gsap } from "@/lib/gsap";
import { useDeferredGSAP } from "@/hooks/useDeferredGSAP";
import { createParallax, fadeInSection, revealImage, revealText } from "@/lib/animations";
import { MQ } from "@/lib/motion-config";
import { ChapterLabel } from "../ui/ChapterLabel";
import { Art } from "../ui/Art";
import sec from "./sections.module.css";
import s from "./audience.module.css";

export function Audience() {
  const root = useRef<HTMLElement>(null);

  useDeferredGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();
      mm.add({ motion: MQ.motion, desktop: MQ.desktop }, (ctx) => {
        const { desktop } = ctx.conditions as { desktop: boolean };
        revealText(q("[data-anim='headline']")[0], { by: "lines" });
        q("[data-anim='half']").forEach((half, i) => {
          revealImage(half.querySelector("[data-anim='mask']")!, {
            inner: half.querySelector("[data-anim='img']")!,
            from: i === 0 ? "left" : "right",
            trigger: half,
            start: "top 80%",
          });
          fadeInSection(half.querySelectorAll("[data-anim='text']"), half, { start: "top 65%" });
          if (desktop) {
            // Opposing drift: the two halves slide past each other.
            createParallax(half.querySelector("[data-anim='img']")!, half, i === 0 ? 8 : -8, [1.12, 1.12]);
            createParallax(half, root.current!, i === 0 ? -4 : 6);
          }
        });
      });
    },
    { scope: root },
  );

  return (
    <section id="audience" ref={root} className={sec.section} tabIndex={-1} aria-labelledby="audience-title">
      <header className={`container grid12 ${sec.head}`}>
        <div className={sec.headLabel}>
          <ChapterLabel text={audience.chapter} />
        </div>
        <h2 id="audience-title" className={`h2 ${sec.headTitle}`} data-anim="headline">
          {audience.headline}
        </h2>
      </header>

      <div className={`container grid12 ${s.halves}`}>
        {audience.items.map((a, i) => (
          <article key={a.n} className={`${s.half} ${i === 0 ? s.left : s.right}`} data-anim="half">
            <div className={s.mask} data-anim="mask">
              <div className={s.img} data-anim="img">
                <Art name={a.image} alt={a.alt} sizes="(min-width: 1024px) 42vw, 92vw" />
              </div>
            </div>
            <div className={s.text}>
              <span className={s.index} data-anim="text" aria-hidden="true">
                {a.n}
              </span>
              <div className={s.textBody}>
                <h3 className={`h3 ${s.title}`} data-anim="text">
                  {a.title}
                </h3>
                <p className="body" data-anim="text">
                  {a.body}
                </p>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
