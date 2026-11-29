"use client";

import { useRef } from "react";
import { finale } from "@/content/copy";
import { site } from "@/config/site";
import { gsap } from "@/lib/gsap";
import { useDeferredGSAP } from "@/hooks/useDeferredGSAP";
import { fadeInSection, revealText } from "@/lib/animations";
import { EASE, MQ } from "@/lib/motion-config";
import { scrollToTarget } from "@/lib/scroll";
import { Art } from "../ui/Art";
import { EnterCta } from "../ui/EnterCta";
import { LogoMark } from "../ui/Logo";
import s from "./finale.module.css";

export function Finale() {
  const root = useRef<HTMLElement>(null);

  useDeferredGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        // Slow, continuous push-in on the horizon while the section is on screen.
        gsap.fromTo(
          q("[data-anim='bg']"),
          { scale: 1.22, yPercent: -6 },
          {
            scale: 1,
            yPercent: 6,
            ease: EASE.scrub,
            scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom bottom", scrub: true },
          },
        );
        q("[data-anim='line']").forEach((el, i) =>
          revealText(el, { by: "words", trigger: q("[data-anim='lines']")[0], start: "top 70%", delay: i * 0.25 }),
        );
        fadeInSection(q("[data-anim='cta']"), q("[data-anim='lines']")[0], { start: "top 55%" });
      });
    },
    { scope: root },
  );

  const year = new Date().getFullYear();

  return (
    <section id="enter" ref={root} className={`scope-dark ${s.finale}`} tabIndex={-1} aria-labelledby="finale-title">
      <div className={s.bgMask} aria-hidden="true">
        <div className={s.bg} data-anim="bg">
          <Art name="finale" inkOnly alt="" sizes="100vw" />
        </div>
        <div className={s.shade} />
      </div>

      <div className={`container ${s.content}`}>
        <h2 id="finale-title" className={s.lines} data-anim="lines">
          <span className={`display ${s.line1}`} data-anim="line">
            {finale.line1}
          </span>
          <span className={`display ${s.line2}`} data-anim="line">
            {finale.line2}
          </span>
        </h2>
        <div className={s.ctaRow} data-anim="cta">
          <EnterCta label={finale.cta} />
          <p className="label muted">{site.statement}</p>
        </div>
      </div>

      <footer className={`container ${s.footer}`}>
        <div className={s.footBrand}>
          <LogoMark size={20} />
          <span className="label">SIMULACRUM</span>
        </div>
        <nav aria-label="Footer" className={s.footLinks}>
          {site.contactUrl && (
            <a className="label" href={site.contactUrl}>
              Contact
            </a>
          )}
          {[...site.legal, ...site.social].map((l) => (
            <a key={l.href} className="label" href={l.href}>
              {l.label}
            </a>
          ))}
          <button
            type="button"
            className="label"
            onClick={() => scrollToTarget("#top", { focus: true })}
          >
            Back to top ↑
          </button>
        </nav>
        <p className="label muted">© {year} SIMULACRUM</p>
      </footer>
    </section>
  );
}
