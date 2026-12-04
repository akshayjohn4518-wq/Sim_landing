"use client";

import { useRef, useState } from "react";
import { intelligence } from "@/content/copy";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useDeferredGSAP } from "@/hooks/useDeferredGSAP";
import { revealText } from "@/lib/animations";
import { EASE, MQ } from "@/lib/motion-config";
import { scrollToTarget } from "@/lib/scroll";
import { ChapterLabel } from "../ui/ChapterLabel";
import s from "./intelligence.module.css";

const ITEMS = intelligence.items;
/** Compact node labels for the map (full titles live in the list). */
const SHORT = ["CONTEXT", "AGENTS", "MEETINGS", "KNOWLEDGE", "ENGINEERING", "CONNECTED"];
const N = ITEMS.length;

/* Map geometry (SVG user units). Six capabilities on a ring around the project. */
const C = 300;
const R = 210;
const NODES = ITEMS.map((_, i) => {
  const a = (-90 + i * (360 / N)) * (Math.PI / 180);
  return { x: C + R * Math.cos(a), y: C + R * Math.sin(a), right: Math.cos(a) > 0.2, left: Math.cos(a) < -0.2 };
});

/**
 * 04 / THE INTELLIGENCE — what makes SIMULACRUM AI-native.
 * A map of the working environment: the project (brief, tickets, knowledge)
 * at the centre, six capabilities around it. Context flows along the active
 * link. Desktop pins the section and steps through the capabilities with
 * scroll; everywhere, the list is a keyboard/touch accordion.
 */
export function Intelligence() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const pin = useRef<ScrollTrigger | null>(null);
  const btns = useRef<(HTMLButtonElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);

  const set = (i: number) => {
    activeRef.current = i;
    setActive(i);
  };

  useDeferredGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();

      mm.add(MQ.motion, () => {
        revealText(q("[data-anim='headline']")[0], { by: "lines", start: "top 75%" });
        gsap.from(q("[data-anim='node']"), {
          autoAlpha: 0,
          scale: 0.6,
          transformOrigin: "50% 50%",
          duration: 0.9,
          ease: EASE.expo,
          stagger: 0.08,
          scrollTrigger: { trigger: stage.current, start: "top 70%", once: true },
        });
        gsap.from(q("[data-anim='link']"), {
          strokeDashoffset: 260,
          duration: 1.2,
          ease: EASE.out,
          stagger: 0.06,
          scrollTrigger: { trigger: stage.current, start: "top 70%", once: true },
        });
        // Flow animation runs only while the section is on screen.
        ScrollTrigger.create({
          trigger: root.current,
          start: "top bottom",
          end: "bottom top",
          toggleClass: { targets: root.current!, className: s.live },
        });
      });

      mm.add(MQ.desktop, () => {
        pin.current = ScrollTrigger.create({
          trigger: stage.current,
          start: "top top",
          end: `+=${N * 45}%`,
          pin: true,
          anticipatePin: 1,
          onUpdate(self) {
            const idx = Math.min(N - 1, Math.floor(self.progress * N));
            if (idx !== activeRef.current) set(idx);
          },
        });
        return () => {
          pin.current = null;
        };
      });
    },
    { scope: root },
  );

  const select = (i: number) => {
    const st = pin.current;
    if (st) scrollToTarget(st.start + (st.end - st.start) * ((i + 0.1) / N));
    else set(i);
  };

  const onKey = (e: React.KeyboardEvent) => {
    let i = active;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") i = (active + 1) % N;
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") i = (active - 1 + N) % N;
    else if (e.key === "Home") i = 0;
    else if (e.key === "End") i = N - 1;
    else return;
    e.preventDefault();
    btns.current[i]?.focus();
    select(i);
  };

  return (
    <section
      id="intelligence"
      ref={root}
      className={`scope-dark ${s.section}`}
      tabIndex={-1}
      aria-labelledby="intelligence-title"
    >
      <div ref={stage} className={s.stage}>
        <div className={`container grid12 ${s.grid}`}>
          <div className={s.label}>
            <ChapterLabel text={intelligence.chapter} />
          </div>

          <div className={s.copy}>
            <h2 id="intelligence-title" className={`h2 ${s.headline}`} data-anim="headline">
              {intelligence.headline}
            </h2>
            <p className={`body ${s.lede}`}>{intelligence.body}</p>

            <ol className={s.list} onKeyDown={onKey} aria-label="How intelligence works inside SIMULACRUM">
              {ITEMS.map((it, i) => (
                <li key={it.n} className={s.item} data-active={i === active}>
                  <button
                    ref={(el) => {
                      btns.current[i] = el;
                    }}
                    id={`intel-btn-${i}`}
                    type="button"
                    className={s.trigger}
                    aria-expanded={i === active}
                    aria-controls={`intel-panel-${i}`}
                    onClick={() => select(i)}
                  >
                    <span className={s.num}>{it.n}</span>
                    <span className={s.title}>{it.title}</span>
                  </button>
                  <div id={`intel-panel-${i}`} role="region" aria-labelledby={`intel-btn-${i}`} className={s.panel}>
                    <div className={s.panelInner}>
                      <p>{it.text}</p>
                      <p className={`label ${s.where}`}>
                        <span className={s.whereK}>{intelligence.whereLabel}</span>
                        <a
                          href={it.href}
                          onClick={(e) => {
                            e.preventDefault();
                            scrollToTarget(it.href, { focus: true });
                          }}
                        >
                          {it.where} <span aria-hidden="true">→</span>
                        </a>
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className={s.mapWrap} aria-hidden="true">
            <svg className={s.map} viewBox="-110 -30 820 660" role="presentation">
              <circle cx={C} cy={C} r={R} className={s.ring} />
              <circle cx={C} cy={C} r={R * 0.62} className={s.ringInner} />
              {NODES.map((n, i) => (
                <g key={`l${i}`} className={s.linkG} data-active={i === active}>
                  <line x1={n.x} y1={n.y} x2={C} y2={C} className={s.link} data-anim="link" />
                  <line x1={n.x} y1={n.y} x2={C} y2={C} className={s.flow} />
                </g>
              ))}
              <g data-anim="node">
                <rect x={C - 78} y={C - 78} width={156} height={156} className={s.core} transform={`rotate(45 ${C} ${C})`} />
                <text x={C} y={C - 14} className={s.coreTitle}>
                  {intelligence.center.title.toUpperCase()}
                </text>
                <text x={C} y={C + 12} className={s.coreLines}>
                  {intelligence.center.lines.join(" · ")}
                </text>
              </g>
              {NODES.map((n, i) => (
                <g
                  key={`n${i}`}
                  className={s.node}
                  data-active={i === active}
                  data-anim="node"
                  onClick={() => select(i)}
                >
                  <circle cx={n.x} cy={n.y} r={22} className={s.nodeHit} />
                  <circle cx={n.x} cy={n.y} r={i === active ? 9 : 6} className={s.nodeDot} />
                  <text
                    x={n.x + (n.right ? 18 : n.left ? -18 : 0)}
                    y={n.y + (n.right || n.left ? 4 : n.y < C ? -20 : 30)}
                    className={s.nodeLabel}
                    textAnchor={n.right ? "start" : n.left ? "end" : "middle"}
                  >
                    {ITEMS[i].n} {SHORT[i]}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
