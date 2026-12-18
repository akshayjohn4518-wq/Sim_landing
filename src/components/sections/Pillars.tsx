"use client";

import { useRef } from "react";
import { pillars } from "@/content/copy";
import { gsap } from "@/lib/gsap";
import { useDeferredGSAP } from "@/hooks/useDeferredGSAP";
import { revealText } from "@/lib/animations";
import { MQ } from "@/lib/motion-config";
import { ChapterLabel } from "../ui/ChapterLabel";
import { PillarSlider } from "../gallery/PillarSlider";
import s from "./sections.module.css";

export function Pillars() {
  const root = useRef<HTMLElement>(null);

  useDeferredGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const h = root.current!.querySelector("[data-anim='headline']")!;
        revealText(h, { by: "lines", start: "top 85%" });
      });
    },
    { scope: root },
  );

  return (
    <section id="experience" ref={root} className={s.section} tabIndex={-1} aria-labelledby="pillars-title">
      <header className={`container grid12 ${s.head}`}>
        <div className={s.headLabel}>
          <ChapterLabel text={pillars.chapter} />
        </div>
        <h2 id="pillars-title" className={`h2 ${s.headTitle}`} data-anim="headline">
          {pillars.headline}
        </h2>
      </header>
      <PillarSlider />
      <div className={s.toneShift} aria-hidden="true" />
    </section>
  );
}
