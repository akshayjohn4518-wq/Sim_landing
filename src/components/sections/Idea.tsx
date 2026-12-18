"use client";

import { useRef } from "react";
import { idea } from "@/content/copy";
import { gsap, SplitText } from "@/lib/gsap";
import { useDeferredGSAP } from "@/hooks/useDeferredGSAP";
import { createPinnedSection, fadeInSection, fillWords, revealImage } from "@/lib/animations";
import { EASE, MQ } from "@/lib/motion-config";
import { ChapterLabel } from "../ui/ChapterLabel";
import { Art } from "../ui/Art";
import { FigureMotion } from "../ui/FigureMotion";
import s from "./idea.module.css";

export function Idea() {
  const root = useRef<HTMLElement>(null);

  useDeferredGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();
      const headline = q("[data-anim='headline']")[0];
      const [frameA, frameB] = q("[data-anim='frame']");
      const [imgA, imgB] = q("[data-anim='img']");

      // Desktop: pinned chapter. Words fill in, images settle, copy arrives.
      mm.add(MQ.desktop, () => {
        revealImage(frameA, { inner: imgA, trigger: root.current!, start: "top 70%" });
        revealImage(frameB, { from: "left", trigger: root.current!, start: "top 45%" });

        const split = SplitText.create(headline, { type: "words", aria: "auto" });
        const tl = createPinnedSection(root.current!, "+=140%");
        tl.fromTo(split.words, { opacity: 0.14 }, { opacity: 1, stagger: 0.12, duration: 0.6 }, 0)
          // Drift the whole figure, not the picture inside its frame (that would crop it).
          .fromTo(q("[data-anim='figA']"), { yPercent: 0 }, { yPercent: -6, duration: 1.6 }, 0)
          .fromTo(frameB, { yPercent: 25 }, { yPercent: -20, duration: 1.6 }, 0)
          .fromTo(q("[data-anim='body'] p"), { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, stagger: 0.15, duration: 0.4 }, 0.9)
          .to({}, { duration: 0.3 }); // hold before release
      });

      // Tablet / mobile: natural flow, scroll-linked fill, simple reveals.
      mm.add(`${MQ.tablet}, ${MQ.mobile}`, () => {
        fillWords(headline, headline, "top 85%", "bottom 45%");
        revealImage(frameA, { inner: imgA });
        revealImage(frameB, { inner: imgB, from: "left" });
        fadeInSection(q("[data-anim='body'] p"), q("[data-anim='body']")[0]);
      });

      mm.add(MQ.motion, () => {
        gsap.from(q("[data-anim='chapter']"), {
          autoAlpha: 0,
          x: -20,
          duration: 0.7,
          ease: EASE.out,
          scrollTrigger: { trigger: root.current, start: "top 80%", once: true },
        });
      });
    },
    { scope: root },
  );

  return (
    <section id="idea" ref={root} className={s.idea} tabIndex={-1} aria-labelledby="idea-title">
      <div className={`container grid12 ${s.stage}`}>
        <div className={s.top}>
          <ChapterLabel text={idea.chapter} />
        </div>

        <h2 id="idea-title" className={`h2 ${s.headline}`} data-anim="headline">
          {idea.headline}
        </h2>

        <div className={s.body} data-anim="body">
          {idea.steps.map((st, i) => (
            <p key={st.k} className={s.step}>
              <span className={`label ${s.stepK}`}>
                <span className={s.stepN}>{String(i + 1).padStart(2, "0")}</span> {st.k}
              </span>
              <span className={s.stepT}>{st.t}</span>
            </p>
          ))}
          <p className={s.bridge}>{idea.bridge}</p>
        </div>

        <figure className={s.figA} data-anim="figA">
          <div className={s.frameA} data-anim="frame">
            <div className={s.img} data-anim="img">
              <Art name="fig-gap" alt={idea.altA} sizes="(min-width: 1024px) 32vw, 90vw" />
              <FigureMotion name="fig-gap" />
            </div>
          </div>
          <figcaption className="label muted">{idea.figA}</figcaption>
        </figure>

        <figure className={s.figB}>
          <div className={s.frameB} data-anim="frame">
            <div className={s.img} data-anim="img">
              <Art name="fig-execution" alt={idea.altB} sizes="(min-width: 1024px) 26vw, 70vw" />
              <FigureMotion name="fig-execution" />
            </div>
          </div>
          <figcaption className="label muted">{idea.figB}</figcaption>
        </figure>
      </div>
    </section>
  );
}
