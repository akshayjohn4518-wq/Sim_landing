"use client";

import { useEffect, useRef, useState } from "react";
import { journey } from "@/content/copy";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useDeferredGSAP } from "@/hooks/useDeferredGSAP";
import { CLIP_FULL, revealImage, revealText } from "@/lib/animations";
import { EASE, MQ } from "@/lib/motion-config";
import { scrollToTarget } from "@/lib/scroll";
import { JOURNEY_EVENT } from "@/lib/journey-bus";
import { ChapterLabel } from "../ui/ChapterLabel";
import { ScreenshotFrame } from "../ui/ScreenshotFrame";
import sec from "./sections.module.css";
import s from "./workspace.module.css";

const STAGES = journey.stages;
const N = STAGES.length;
const HIDE_B = "inset(100% 0% 0% 0%)";
const HIDE_T = "inset(0% 0% 100% 0%)";

/**
 * 05 / THE JOURNEY — how the tools work together, one ticket from onboarding
 * to delivery. Desktop: pinned, scroll steps through seven stages; the screen
 * swaps with a mask wipe and annotations point at what matters. Tablet/phone:
 * an accordion that renders only the open stage's screen.
 */
export function Workspace() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const current = useRef(0);
  const pin = useRef<ScrollTrigger | null>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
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

        const layers = gsap.utils.toArray<HTMLElement>("[data-ws-layer]", root.current);
        if (!layers.length || getComputedStyle(layers[0]).display === "none") return;
        tl.current?.progress(1).kill();
        layers.forEach((el, i) => {
          if (i !== prev && i !== next) gsap.set(el, { clipPath: HIDE_B, zIndex: 0 });
        });
        if (window.matchMedia(MQ.reduced).matches) {
          gsap.set(layers[prev], { clipPath: HIDE_B, zIndex: 0 });
          gsap.set(layers[next], { clipPath: CLIP_FULL, zIndex: 2 });
          return;
        }
        const dir = next > prev ? 1 : -1;
        const inner = (el: Element) => el.querySelector("[data-anim='frame-inner']");
        tl.current = gsap
          .timeline({ defaults: { ease: EASE.expo } })
          .set(layers[prev], { zIndex: 1 })
          .set(layers[next], { zIndex: 2 })
          .fromTo(layers[next], { clipPath: dir > 0 ? HIDE_B : HIDE_T }, { clipPath: CLIP_FULL, duration: 1.1 }, 0)
          .fromTo(inner(layers[next]), { scale: 1.1, yPercent: 5 * dir }, { scale: 1, yPercent: 0, duration: 1.3 }, 0)
          .to(inner(layers[prev]), { yPercent: -6 * dir, duration: 1.1, ease: EASE.inOut }, 0)
          .fromTo(
            layers[next].querySelectorAll("[data-note]"),
            { autoAlpha: 0, y: 10 },
            { autoAlpha: 1, y: 0, duration: 0.6, ease: EASE.out, stagger: 0.12 },
            0.55,
          )
          .set(layers[prev], { clipPath: HIDE_B, zIndex: 0 })
          .set(inner(layers[prev]), { yPercent: 0 });
      });
      goRef.current = goTo;

      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        revealText(q("[data-anim='headline']")[0], { by: "lines" });
      });

      mm.add(MQ.desktop, () => {
        revealImage(q("[data-anim='screen']")[0], { trigger: stage.current!, start: "top 70%" });
        const bars = q("[data-ws-bar]");
        pin.current = ScrollTrigger.create({
          trigger: stage.current,
          start: "top top",
          end: `+=${N * 45}%`,
          pin: true,
          anticipatePin: 1,
          onUpdate(self) {
            const idx = Math.min(N - 1, Math.floor(self.progress * N));
            if (idx !== current.current) goTo(idx);
            gsap.set(bars, { scaleY: self.progress });
          },
        });
        return () => {
          pin.current = null;
        };
      });

      mm.add(`${MQ.tablet}, ${MQ.mobile}`, () => {
        q("[data-anim='item']").forEach((el) =>
          gsap.from(el, {
            opacity: 0,
            y: 24,
            duration: 0.7,
            ease: EASE.out,
            scrollTrigger: { trigger: el, start: "top 90%", once: true },
          }),
        );
      });
    },
    { scope: root },
  );

  const select = (i: number) => {
    const st = pin.current;
    if (st) scrollToTarget(st.start + (st.end - st.start) * ((i + 0.08) / N));
    else goRef.current(i);
  };

  // Other sections (Environment) can open a specific stage.
  useEffect(() => {
    const onGo = (e: Event) => {
      const i = (e as CustomEvent<number>).detail;
      const st = pin.current;
      if (st) {
        scrollToTarget(st.start + (st.end - st.start) * ((i + 0.08) / N));
      } else {
        goRef.current(i);
        // After the accordion opens, bring that stage into view.
        window.setTimeout(() => {
          const el = document.getElementById(`ws-tab-${i}`);
          if (el) scrollToTarget(el, { offset: -96 });
        }, 60);
      }
    };
    window.addEventListener(JOURNEY_EVENT, onGo);
    return () => window.removeEventListener(JOURNEY_EVENT, onGo);
  }, []);

  const onKey = (e: React.KeyboardEvent) => {
    let i = active;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") i = (active + 1) % N;
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") i = (active - 1 + N) % N;
    else if (e.key === "Home") i = 0;
    else if (e.key === "End") i = N - 1;
    else return;
    e.preventDefault();
    tabs.current[i]?.focus();
    select(i);
  };

  return (
    <section id="journey" ref={root} className={sec.section} tabIndex={-1} aria-labelledby="journey-title">
      <header className={`container grid12 ${sec.head}`}>
        <div className={sec.headLabel}>
          <ChapterLabel text={journey.chapter} />
        </div>
        <h2 id="journey-title" className={`h2 ${sec.headTitle}`} data-anim="headline">
          {journey.headline}
        </h2>
        <p className={`body ${sec.headAside}`}>{journey.intro}</p>
      </header>

      <div ref={stage} className={s.stage}>
        <div className={`container grid12 ${s.grid}`}>
          <div className={s.listCol}>
            <span className={s.rail} aria-hidden="true">
              <i data-ws-bar />
            </span>
            <ol className={s.list} aria-label="The journey, stage by stage" onKeyDown={onKey}>
              {STAGES.map((st, i) => (
                <li key={st.n} className={s.item} data-active={i === active} data-done={i < active} data-anim="item">
                  <button
                    ref={(el) => {
                      tabs.current[i] = el;
                    }}
                    id={`ws-tab-${i}`}
                    type="button"
                    aria-expanded={i === active}
                    aria-controls={`ws-panel-${i}`}
                    className={s.tab}
                    onClick={() => select(i)}
                  >
                    <span className={`label ${s.num}`}>{st.n}</span>
                    <span className={s.title}>{st.title}</span>
                  </button>
                  <div id={`ws-panel-${i}`} role="region" aria-labelledby={`ws-tab-${i}`} className={s.panel}>
                    <div className={s.panelInner}>
                      <p className="body">{st.text}</p>
                      {/* Stacked (tablet/phone) layout only: the open stage's screen + its notes. */}
                      {i === active && (
                        <div className={s.inline}>
                          <div className={s.inlineFrame}>
                            <ScreenshotFrame shot={st.shot} sizes="100vw" />
                          </div>
                          <ul className={s.inlineNotes}>
                            {st.notes.map((n) => (
                              <li key={n.label} className="label">
                                {n.label}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className={s.screen} data-anim="screen" aria-hidden="true">
            {STAGES.map((st, i) => (
              <div
                key={st.n}
                className={s.layer}
                data-ws-layer
                style={{ clipPath: i === 0 ? CLIP_FULL : HIDE_B, zIndex: i === 0 ? 2 : 0 }}
              >
                <ScreenshotFrame shot={st.shot} sizes="(min-width: 1024px) 62vw, 100vw" />
                {st.notes.map((n, k) => (
                  <span
                    key={n.label}
                    className={s.note}
                    data-note
                    data-flip={n.x > 66}
                    style={{ left: `${n.x}%`, top: `${n.y}%` }}
                  >
                    <i className={s.noteDot}>{k + 1}</i>
                    <span className={s.noteLabel}>{n.label}</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
