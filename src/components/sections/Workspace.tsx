"use client";

import { useRef, useState } from "react";
import { workspace } from "@/content/copy";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useDeferredGSAP } from "@/hooks/useDeferredGSAP";
import { CLIP_FULL, revealImage, revealText } from "@/lib/animations";
import { EASE, MQ } from "@/lib/motion-config";
import { scrollToTarget } from "@/lib/scroll";
import { ChapterLabel } from "../ui/ChapterLabel";
import { ScreenshotFrame } from "../ui/ScreenshotFrame";
import sec from "./sections.module.css";
import s from "./workspace.module.css";

const ITEMS = workspace.items;
const N = ITEMS.length;
const HIDE_B = "inset(100% 0% 0% 0%)";
const HIDE_T = "inset(0% 0% 100% 0%)";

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

        // Only the large stage (desktop/tablet ≥1024) animates frames.
        const layers = gsap.utils.toArray<HTMLElement>("[data-ws-layer]", root.current);
        if (!layers.length) return;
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
          .fromTo(inner(layers[next]), { scale: 1.12, yPercent: 6 * dir }, { scale: 1, yPercent: 0, duration: 1.4 }, 0)
          .to(inner(layers[prev]), { yPercent: -8 * dir, duration: 1.1, ease: EASE.inOut }, 0)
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
          end: `+=${N * 55}%`,
          pin: true,
          anticipatePin: 1,
          onUpdate(self) {
            const idx = Math.min(N - 1, Math.floor(self.progress * N));
            if (idx !== current.current) goTo(idx);
            const local = Math.min(1, self.progress * N - idx);
            bars.forEach((b, i) => gsap.set(b, { scaleY: i === idx ? local : i < idx ? 1 : 0 }));
          },
        });
        return () => {
          pin.current = null;
        };
      });

      mm.add(`${MQ.tablet}, ${MQ.mobile}`, () => {
        q("[data-anim='item']").forEach((el) =>
          gsap.from(el, {
            autoAlpha: 0,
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
    <section id="workspace" ref={root} className={sec.section} tabIndex={-1} aria-labelledby="workspace-title">
      <header className={`container grid12 ${sec.head}`}>
        <div className={sec.headLabel}>
          <ChapterLabel text={workspace.chapter} />
        </div>
        <h2 id="workspace-title" className={`h2 ${sec.headTitle}`} data-anim="headline">
          {workspace.headline}
        </h2>
        <p className={`body ${sec.headAside}`}>{workspace.intro}</p>
      </header>

      <div ref={stage} className={s.stage}>
        <div className={`container grid12 ${s.grid}`}>
          <div className={s.list} role="group" aria-label="Workspace surfaces" onKeyDown={onKey}>
            {ITEMS.map((it, i) => (
              <div key={it.key} className={s.item} data-active={i === active} data-anim="item">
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
                  <span className={s.track} aria-hidden="true">
                    <i data-ws-bar style={{ transform: `scaleY(${i === 0 ? 1 : 0})` }} />
                  </span>
                  <span className={`label muted ${s.num}`}>{String(i + 1).padStart(2, "0")}</span>
                  <span className={s.title}>{it.title}</span>
                </button>
                <div id={`ws-panel-${i}`} role="region" aria-labelledby={`ws-tab-${i}`} className={s.panel}>
                  <div className={s.panelInner}>
                    <p className="body">{it.body}</p>
                    {/* Inline frame — stacked (mobile/tablet) layout only; only the open item renders one. */}
                    {i === active && (
                      <div className={s.inlineFrame}>
                        <ScreenshotFrame shot={it.key} sizes="100vw" />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className={s.screen} data-anim="screen" aria-hidden="true">
            {ITEMS.map((it, i) => (
              <div
                key={it.key}
                className={s.layer}
                data-ws-layer
                style={{ clipPath: i === 0 ? CLIP_FULL : HIDE_B, zIndex: i === 0 ? 2 : 0 }}
              >
                <ScreenshotFrame shot={it.key} sizes="(min-width: 1024px) 62vw, 100vw" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
