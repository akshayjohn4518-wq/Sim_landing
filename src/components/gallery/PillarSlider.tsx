"use client";

import { useRef, useState } from "react";
import { pillars } from "@/content/copy";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useDeferredGSAP } from "@/hooks/useDeferredGSAP";
import { CLIP_FULL } from "@/lib/animations";
import { EASE, MQ } from "@/lib/motion-config";
import { scrollToTarget } from "@/lib/scroll";
import { Art } from "../ui/Art";
import s from "./pillars.module.css";

const ITEMS = pillars.items;
const N = ITEMS.length;
const HIDE_R = "inset(0% 0% 0% 100%)";
const HIDE_L = "inset(0% 100% 0% 0%)";

/**
 * Editorial chapter slider: main image + offset sub image + numbered copy +
 * thumbnail rail. Desktop pins the stage and lets scroll advance chapters;
 * thumbnails always work (on desktop they scroll to that chapter's position so
 * scroll and state never disagree). Keyboard: ←/→/Home/End on the rail.
 */
export function PillarSlider() {
  const root = useRef<HTMLDivElement>(null);
  const current = useRef(0);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const pin = useRef<ScrollTrigger | null>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const goRef = useRef<(i: number) => void>(() => {});
  const [active, setActive] = useState(0);

  useDeferredGSAP(
    (_ctx, contextSafe) => {
      const q = gsap.utils.selector(root);
      const goTo = contextSafe!((next: number) => {
        const prev = current.current;
        if (next === prev || next < 0 || next >= N || !root.current?.isConnected) return;
        current.current = next;
        setActive(next);

        tl.current?.progress(1).kill();

        const q = gsap.utils.selector(root);
        const slides = q("[data-slide]");
        const subs = q("[data-sub]");
        const titles = q("[data-title]");
        const descs = q("[data-desc]");
        const bars = q("[data-bar]");
        const dir = next > prev ? 1 : -1;
        const reduced = window.matchMedia(MQ.reduced).matches;

        // Anything not involved in this transition is parked hidden.
        [slides, subs].forEach((set) =>
          set.forEach((el, i) => {
            if (i !== prev && i !== next) gsap.set(el, { clipPath: HIDE_R, zIndex: 0 });
          }),
        );

        if (!pin.current) {
          bars.forEach((b, i) => gsap.to(b, { scaleX: i === next ? 1 : 0, duration: reduced ? 0 : 0.6, ease: EASE.out }));
          gsap.to(q("[data-flow]"), { scaleX: (next + 1) / N, duration: reduced ? 0 : 0.8, ease: EASE.out });
        }

        const numStack = q("[data-num-stack]");
        if (reduced) {
          gsap.set([slides[prev], subs[prev]], { clipPath: HIDE_R, zIndex: 0 });
          gsap.set([slides[next], subs[next]], { clipPath: CLIP_FULL, zIndex: 2 });
          gsap.set([titles[prev], descs[prev]], { autoAlpha: 0 });
          gsap.set([titles[next], descs[next]], { autoAlpha: 1, yPercent: 0, y: 0 });
          gsap.set(numStack, { yPercent: (-100 / N) * next });
          return;
        }

        const inner = (el: Element) => el.querySelector("[data-inner]");
        const t = gsap.timeline({ defaults: { ease: EASE.expo } });
        t.set([slides[prev], subs[prev]], { zIndex: 1 })
          .set([slides[next], subs[next]], { zIndex: 2 })
          // Main image: wipe in from the direction of travel, settle the scale.
          .fromTo(slides[next], { clipPath: dir > 0 ? HIDE_R : HIDE_L }, { clipPath: CLIP_FULL, duration: 1.25 }, 0)
          .fromTo(inner(slides[next]), { scale: 1.25, xPercent: 10 * dir }, { scale: 1, xPercent: 0, duration: 1.6 }, 0)
          .to(inner(slides[prev]), { xPercent: -14 * dir, scale: 1.06, duration: 1.25, ease: EASE.inOut }, 0)
          // Sub image follows a beat later.
          .fromTo(subs[next], { clipPath: dir > 0 ? HIDE_R : HIDE_L }, { clipPath: CLIP_FULL, duration: 1.1 }, 0.18)
          .fromTo(inner(subs[next]), { scale: 1.3 }, { scale: 1, duration: 1.4 }, 0.18)
          // Copy.
          .to(numStack, { yPercent: (-100 / N) * next, duration: 1.1 }, 0)
          .to(titles[prev], { yPercent: -105 * dir, autoAlpha: 0, duration: 0.7, ease: EASE.inOut }, 0)
          .fromTo(titles[next], { yPercent: 105 * dir, autoAlpha: 1 }, { yPercent: 0, duration: 1.1 }, 0.12)
          .to(descs[prev], { y: -16, autoAlpha: 0, duration: 0.45, ease: EASE.inOut }, 0)
          .fromTo(descs[next], { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.9, ease: EASE.out }, 0.3)
          // Tidy the outgoing layers.
          .set([slides[prev], subs[prev]], { clipPath: HIDE_R, zIndex: 0 })
          .set([inner(slides[prev]), inner(subs[prev])], { xPercent: 0, scale: 1 });
        tl.current = t;
      });
      goRef.current = goTo;
      const bars = q("[data-bar]");
      const flow = q("[data-flow]");
      const mm = gsap.matchMedia();

      mm.add(MQ.desktop, () => {
        pin.current = ScrollTrigger.create({
          trigger: root.current,
          start: "top top",
          end: `+=${N * 75}%`,
          pin: true,
          anticipatePin: 1,
          onUpdate(self) {
            const idx = Math.min(N - 1, Math.floor(self.progress * N));
            if (idx !== current.current) goTo(idx);
            const local = Math.min(1, self.progress * N - idx);
            bars.forEach((b, i) => gsap.set(b, { scaleX: i === idx ? local : 0 }));
            gsap.set(flow, { scaleX: self.progress });
          },
        });
        return () => {
          pin.current = null;
        };
      });

      mm.add(`${MQ.tablet}, ${MQ.mobile}, ${MQ.reduced}`, () => {
        bars.forEach((b, i) => gsap.set(b, { scaleX: i === current.current ? 1 : 0 }));
        gsap.set(flow, { scaleX: (current.current + 1) / N });
      });

      mm.add(MQ.motion, () => {
        gsap.from(q("[data-anim='stage-in']"), {
          opacity: 0,
          y: 40,
          duration: 1,
          ease: EASE.out,
          stagger: 0.08,
          scrollTrigger: { trigger: root.current, start: "top 75%", once: true },
        });
      });
    },
    { scope: root },
  );


  /** Thumbnail / keyboard selection. On pinned desktop, travel to the chapter. */
  const select = (i: number) => {
    const st = pin.current;
    if (st) {
      scrollToTarget(st.start + (st.end - st.start) * ((i + 0.08) / N));
    } else {
      goRef.current(i);
    }
  };

  const onKey = (e: React.KeyboardEvent) => {
    let i = active;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") i = (active + 1) % N;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") i = (active - 1 + N) % N;
    else if (e.key === "Home") i = 0;
    else if (e.key === "End") i = N - 1;
    else return;
    e.preventDefault();
    tabs.current[i]?.focus();
    select(i);
  };

  return (
    <div ref={root} className={s.stage}>
      <div className={`container grid12 ${s.grid}`}>
        {/* Images */}
        <div className={s.mainCol} data-anim="stage-in">
          <div className={s.main}>
            {ITEMS.map((p, i) => (
              <div
                key={p.n}
                className={s.layer}
                data-slide
                style={{ clipPath: i === 0 ? CLIP_FULL : HIDE_R, zIndex: i === 0 ? 2 : 0 }}
                aria-hidden={i !== active}
              >
                <div className={s.inner} data-inner>
                  <Art name={p.image} alt={p.alt} sizes="(min-width: 1024px) 58vw, 88vw" />
                </div>
              </div>
            ))}
            <span className={`label ${s.mainCaption}`} aria-hidden="true">
              FIG. {ITEMS[active].n} — {ITEMS[active].title}
            </span>
          </div>
          <div className={s.sub}>
            {ITEMS.map((p, i) => (
              <div
                key={p.n}
                className={s.layer}
                data-sub
                style={{ clipPath: i === 0 ? CLIP_FULL : HIDE_R, zIndex: i === 0 ? 2 : 0 }}
                aria-hidden={i !== active}
              >
                <div className={s.inner} data-inner>
                  <Art name={p.sub} alt={p.subAlt} sizes="(min-width: 1024px) 17vw, (min-width: 768px) 27vw, 100vw" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Copy */}
        <div className={s.info}>
          <div className={s.count} data-anim="stage-in" aria-hidden="true">
            <span className={s.numMask}>
              <span className={s.numStack} data-num-stack>
                {ITEMS.map((p) => (
                  <span key={p.n}>{p.n}</span>
                ))}
              </span>
            </span>
            <span className={`label muted ${s.of}`}>/ {String(N).padStart(2, "0")}</span>
          </div>

          <div className={s.stack} data-anim="stage-in">
            {ITEMS.map((p, i) => (
              <div
                key={p.n}
                id={`pillar-panel-${i}`}
                role="tabpanel"
                aria-labelledby={`pillar-tab-${i}`}
                aria-hidden={i !== active}
                inert={i !== active}
                className={s.panel}
              >
                <div className={s.titleMask}>
                  <h3 className={`h3 ${s.title}`} data-title style={{ visibility: i === 0 ? "visible" : "hidden" }}>
                    {p.title}
                  </h3>
                </div>
                <div className={s.desc} data-desc style={{ visibility: i === 0 ? "visible" : "hidden" }}>
                  <p className="body">{p.description}</p>
                  <ul className={s.points}>
                    {p.points.map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>
                  <p className={s.modules}>
                    <span className="label muted">{pillars.modulesLabel}</span>
                    {p.modules.map((m) => (
                      <span key={m} className={s.tag}>
                        {m}
                      </span>
                    ))}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className={s.flow} aria-hidden="true" data-anim="stage-in">
            <span className={`label ${s.flowLabel}`}>{pillars.flowLabel}</span>
            <span className={s.flowTrack}>
              <i data-flow />
            </span>
            <span className={s.flowSteps}>
              {ITEMS.map((p, i) => (
                <span key={p.n} className="label" data-on={i <= active}>
                  {p.title}
                </span>
              ))}
            </span>
          </div>

          <div
            className={s.thumbs}
            role="tablist"
            aria-label="Experience chapters"
            onKeyDown={onKey}
            data-anim="stage-in"
          >
            {ITEMS.map((p, i) => (
              <button
                key={p.n}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                id={`pillar-tab-${i}`}
                type="button"
                role="tab"
                aria-selected={i === active}
                aria-controls={`pillar-panel-${i}`}
                tabIndex={i === active ? 0 : -1}
                className={s.thumb}
                data-active={i === active}
                onClick={() => select(i)}
              >
                <span className={s.thumbImg}>
                  <Art name={p.image} alt="" sizes="160px" />
                </span>
                <span className={`label ${s.thumbLabel}`}>
                  <span className="muted">{p.n}</span> {p.title}
                </span>
                <span className={s.track} aria-hidden="true">
                  <i data-bar style={{ transform: `scaleX(${i === 0 ? 1 : 0})` }} />
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
