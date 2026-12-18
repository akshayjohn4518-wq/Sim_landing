"use client";

import { useRef } from "react";
import { hero } from "@/content/copy";
import { site } from "@/config/site";
import { gsap, useGSAP } from "@/lib/gsap";
import { revealText } from "@/lib/animations";
import { EASE, MQ } from "@/lib/motion-config";
import { scrollToTarget } from "@/lib/scroll";
import { Art } from "../ui/Art";
import { FigureMotion } from "../ui/FigureMotion";
import { EnterCta } from "../ui/EnterCta";
import s from "./hero.module.css";

export function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();

      mm.add({ motion: MQ.motion, desktop: MQ.desktop }, (ctx) => {
        const { desktop } = ctx.conditions as { desktop: boolean };

        // 1. The intro (wordmark, definition, labels) is pure CSS — server-rendered
        //    and animated without waiting for hydration. See hero.module.css.

        // 2. The cinematic frame expands to full-bleed as it scrolls into place.
        const media = q("[data-anim='media']")[0];
        const img = q("[data-anim='media-img']")[0];
        gsap
          .timeline({
            defaults: { ease: EASE.scrub },
            scrollTrigger: { trigger: media, start: "top bottom", end: desktop ? "top 8%" : "top 25%", scrub: 0.6 },
          })
          .fromTo(
            media,
            { clipPath: desktop ? "inset(16% 24% 16% 24%)" : "inset(8% 6% 8% 6%)" },
            { clipPath: "inset(0% 0% 0% 0%)" },
          )
          .fromTo(img, { scale: 1.35 }, { scale: 1 }, 0);

        // 3. Figure caption + intro copy.
        // Phones see the intro in the first screen, so it animates in CSS (no JS
        // wait, better LCP). Larger screens reveal it on scroll.
        if (!window.matchMedia("(max-width: 767.98px)").matches) {
          revealText(q("[data-anim='intro']")[0], { by: "lines", trigger: q("[data-anim='intro']")[0], start: "top 88%" });
        }

        if (desktop) {
          // Wordmark recedes as you leave the first screen.
          gsap.to(q("[data-anim='word-wrap']"), {
            yPercent: 18,
            opacity: 0.25,
            ease: EASE.scrub,
            scrollTrigger: { trigger: root.current, start: "top top", end: "40% top", scrub: true },
          });
        }
      });
    },
    { scope: root },
  );

  return (
    <section id="top" ref={root} className={s.hero} tabIndex={-1} aria-labelledby="hero-title">
      <div className={`container ${s.first}`}>
        <div className={s.meta}>
          <p className="label" data-intro="meta">
            {hero.label}
          </p>
          <p className={`label ${s.statement}`} data-intro="meta">
            {site.statement}
          </p>
        </div>

        <div className={s.wordWrap} data-anim="word-wrap">
          <h1 id="hero-title" className={`display ${s.word}`} aria-label={hero.word}>
            {hero.word.split("").map((c, i) => (
              <span key={i} className={s.charMask} aria-hidden="true">
                <span className={s.char} style={{ animationDelay: `${0.2 + i * 0.045}s` }}>
                  {c}
                </span>
              </span>
            ))}
          </h1>
        </div>

        <div className={`grid12 ${s.definition}`}>
          <div className={s.class}>
            <p className="label" data-intro="meta">
              {hero.classification}
            </p>
            <p className={`label muted ${s.pron}`} data-intro="meta" lang="en-fonipa">
              {hero.pronunciation}
            </p>
          </div>
          <div className={s.defCol}>
            <p className={s.defText} data-intro="def">
              <span className={s.defNum} aria-hidden="true">
                1.
              </span>
              {hero.definition}
            </p>
            <div className={s.ctaRow} data-intro="cta">
              <EnterCta label={hero.primaryCta} className={s.primary} />
              <a
                href="#environment"
                className={s.secondary}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToTarget("#environment", { focus: true });
                }}
              >
                {hero.secondaryCta}
                <span aria-hidden="true">→</span>
              </a>
            </div>
            <p className={`label muted ${s.parent}`} data-intro="cta">
              {hero.parent}
            </p>
          </div>
          <a
            href="#idea"
            className={s.cue}
            data-intro="cue"
            aria-label="Scroll to the idea"
            onClick={(e) => {
              e.preventDefault();
              scrollToTarget("#idea", { focus: true });
            }}
          >
            <span className="label">Scroll</span>
            <span className={s.cueLine} aria-hidden="true">
              <i />
            </span>
          </a>
        </div>
      </div>

      <div className={`container grid12 ${s.introRow}`}>
        <p className={`lead ${s.intro}`} data-anim="intro">
          {hero.intro}
        </p>
      </div>

      <figure className={s.mediaWrap}>
        <div className={s.media} data-anim="media">
          <div className={s.mediaImg} data-anim="media-img">
            <Art
              name="fig-environment"
              inkOnly
              priority
              // Fills the screen with object-fit: cover, so on tall screens it is
              // wider than the viewport (16:9 of the height).
              sizes="(max-aspect-ratio: 16/9) 178vh, 100vw"
              alt="An isometric workspace floating in the dark: a ticket board, a repository branch, a stack of knowledge and a meeting table, all linked to a single lit cube at the centre."
            />
            <FigureMotion name="fig-environment" ink />
          </div>
          <figcaption className={`label ${s.caption}`}>{hero.figure}</figcaption>
        </div>
      </figure>
    </section>
  );
}
