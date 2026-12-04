"use client";

import { useRef } from "react";
import { proof } from "@/content/copy";
import { gsap } from "@/lib/gsap";
import { useDeferredGSAP } from "@/hooks/useDeferredGSAP";
import { fadeInSection, revealText } from "@/lib/animations";
import { EASE, MQ } from "@/lib/motion-config";
import { ChapterLabel } from "../ui/ChapterLabel";
import sec from "./sections.module.css";
import s from "./proof.module.css";

/**
 * 07 / ONE PROJECT, END TO END — product proof without marketing claims.
 * Shows the real shape of a SIMULACRUM project (the seeded Kirana Kart
 * engagement): its brief, its size and its three sprints. No metrics,
 * customers or testimonials.
 */
export function Proof() {
  const root = useRef<HTMLElement>(null);

  useDeferredGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        revealText(q("[data-anim='headline']")[0], { by: "lines" });
        fadeInSection(q("[data-anim='fact']"), q("[data-anim='facts']")[0], { stagger: 0.1 });
        gsap.fromTo(
          q("[data-anim='track']"),
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 1.4,
            ease: EASE.inOut,
            scrollTrigger: { trigger: q("[data-anim='timeline']")[0], start: "top 80%", once: true },
          },
        );
        fadeInSection(q("[data-anim='sprint']"), q("[data-anim='timeline']")[0], { stagger: 0.15 });
      });
    },
    { scope: root },
  );

  return (
    <section id="proof" ref={root} className={sec.section} tabIndex={-1} aria-labelledby="proof-title">
      <header className={`container grid12 ${sec.head}`}>
        <div className={sec.headLabel}>
          <ChapterLabel text={proof.chapter} />
        </div>
        <h2 id="proof-title" className={`h2 ${sec.headTitle}`} data-anim="headline">
          {proof.headline}
        </h2>
        <p className={`body ${sec.headAside}`}>{proof.intro}</p>
      </header>

      <div className={`container grid12 ${s.body}`}>
        <div className={s.project}>
          <p className={`label ${s.client}`}>
            {proof.project.client} <span className={s.sep}>/</span> {proof.project.title}
          </p>
          <p className={s.brief}>&ldquo;{proof.project.brief}&rdquo;</p>
          <p className="label muted">The client brief</p>
        </div>

        <dl className={s.facts} data-anim="facts">
          {proof.facts.map((f) => (
            <div key={f.l} className={s.fact} data-anim="fact">
              <dt className="label muted">{f.l}</dt>
              <dd className={s.factV}>{f.v}</dd>
            </div>
          ))}
        </dl>

        <ol className={s.timeline} data-anim="timeline">
          <span className={s.track} aria-hidden="true">
            <i data-anim="track" />
          </span>
          {proof.sprints.map((sp) => (
            <li key={sp.n} className={s.sprint} data-anim="sprint">
              <span className={s.dot} aria-hidden="true" />
              <span className={`label ${s.sprintN}`}>{sp.n}</span>
              <span className={s.sprintT}>{sp.t}</span>
              <span className={s.sprintG}>{sp.g}</span>
            </li>
          ))}
        </ol>

        <p className={`label muted ${s.access}`}>{proof.access}</p>
      </div>
    </section>
  );
}
