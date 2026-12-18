"use client";

import { useRef } from "react";
import { gearRecall as g, events } from "@/content/events";
import { gsap } from "@/lib/gsap";
import { useDeferredGSAP } from "@/hooks/useDeferredGSAP";
import { fadeInSection, revealText } from "@/lib/animations";
import { MQ } from "@/lib/motion-config";
import { eventsCopy } from "@/content/events";
import { dateLabel } from "./dates";
import { registerLink } from "./register-link";
import { site } from "@/config/site";
import s from "./gear.module.css";

/* A sensor trace with one "strange" stretch and its look-alikes elsewhere.
   Deterministic, so the server and browser draw the same picture. */
const W = 1200;
const H = 220;
function trace(seed: number, amp: number, mid: number, sign: number) {
  // The same signature (a dip, then a sharp spike) at the strange moment and
  // its two look-alikes; calm, ordinary noise everywhere else.
  const sig = (x: number, c: number) => {
    const t = (x - c) / 14;
    return -0.55 * Math.exp(-((t + 1.6) ** 2)) + 1.25 * Math.exp(-(t ** 2) * 1.4) - 0.35 * Math.exp(-((t - 1.8) ** 2));
  };
  const pts: string[] = [];
  for (let x = 0; x <= W; x += 3) {
    const calm = Math.sin(x / (46 + seed * 9)) * 0.16 + Math.sin(x / (13 + seed * 2)) * 0.06;
    const odd = sig(x, 250) + sig(x, 700) * 0.92 + sig(x, 1030) * 0.96;
    pts.push(`${x},${(mid - (calm + odd * sign) * amp).toFixed(1)}`);
  }
  return pts.join(" ");
}
const LINES = [trace(1, 34, 62, 1), trace(2, 26, 118, -1), trace(3, 22, 172, 1)];

export function GearRecall() {
  const root = useRef<HTMLElement>(null);
  const ev = events.find((e) => e.id.startsWith("gear-recall"));
  const link = registerLink(ev);

  useDeferredGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        revealText(q("[data-anim='q']")[0], { by: "lines", start: "top 80%" });
        fadeInSection(q("[data-anim='fade']"), root.current!, { start: "top 70%", stagger: 0.12 });
      });
    },
    { scope: root },
  );

  return (
    <section id="gear-recall" ref={root} className={`scope-dark ${s.wrap}`} aria-labelledby="gr-title">
      <div className={`container ${s.inner}`}>
        <a href="/events/" className={`label ${s.back}`}>
          <span aria-hidden="true">←</span> {g.back}
        </a>
        <header className={s.hero}>
          <p className={`label ${s.label}`}>{g.label}</p>
          <h1 id="gr-title" className={s.name}>
            {g.name.toUpperCase()}
          </h1>
          <p className={s.subtitle}>{g.subtitle}</p>
          <div className={s.heroMeta}>
            <span className={`label ${s.dates}`}>
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                <rect x="1.5" y="2.5" width="13" height="12" rx="1.5" />
                <path d="M1.5 6.5h13M5 1v3M11 1v3" />
              </svg>
              {ev ? dateLabel(ev) : "Dates announced soon"}
            </span>
            {link ? (
              <a href={link.href} className={s.register} {...(link.external ? { target: "_blank", rel: "noopener" } : {})}>
                {eventsCopy.register} <span aria-hidden="true">{link.external ? "↗" : "→"}</span>
                <span className="sr-only"> for Gear Recall{link.external ? " (opens in a new tab)" : ""}</span>
              </a>
            ) : (
              <button type="button" className={s.register} disabled>
                {eventsCopy.registerSoon}
              </button>
            )}
          </div>
        </header>

        <p className={s.opener} data-anim="fade">
          {g.opener}
        </p>
        <div className={s.setup}>
          {g.setup.map((p) => (
            <p key={p} data-anim="fade">
              {p}
            </p>
          ))}
        </div>

        <figure className={s.figure} aria-hidden="true">
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className={s.svg}>
            <rect x="214" y="0" width="72" height={H} className={s.window} />
            <rect x="664" y="0" width="72" height={H} className={s.match} />
            <rect x="994" y="0" width="72" height={H} className={s.match} style={{ animationDelay: "0.35s" }} />
            {LINES.map((pts, i) => (
              <polyline key={i} points={pts} className={s.line} style={{ opacity: 1 - i * 0.25 }} />
            ))}
          </svg>
          <div className={s.marks}>
            <span className={`label ${s.markQ}`} style={{ left: "20.8%" }}>
              10 strange minutes
            </span>
            <span className={`label ${s.markM}`} style={{ left: "58.3%" }}>
              March
            </span>
            <span className={`label ${s.markM}`} style={{ left: "85.8%" }}>
              Another city
            </span>
          </div>
        </figure>

        <h2 className={s.question} data-anim="q">
          {g.question}
        </h2>

        <div className={`grid12 ${s.body}`}>
          <div className={s.story}>
            {g.twist.map((p, i) => (
              <p key={p} className={i === g.twist.length - 1 ? s.punch : undefined} data-anim="fade">
                {p}
              </p>
            ))}
            <p className={s.promise} data-anim="fade">
              {g.promise}
            </p>
            <p className={s.wider} data-anim="fade">
              {g.wider}
            </p>
          </div>

          <aside className={s.side} data-anim="fade">
            <dl className={s.facts}>
              {g.facts.map((f) => (
                <div key={f.k}>
                  <dt className="label muted">{f.k}</dt>
                  <dd>{f.v}</dd>
                </div>
              ))}
            </dl>
            <h3 className={s.subhead}>{g.leaveWithTitle}</h3>
            <ul className={s.list}>
              {g.leaveWith.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
            <h3 className={s.subhead}>{g.forYouTitle}</h3>
            <p className={s.small}>{g.forYou}</p>
            <p className={`${s.small} ${s.muted}`}>{g.needs}</p>
          </aside>
        </div>

        <div className={s.close} data-anim="fade">
          <p className={s.closer}>{g.closer}</p>
          <div className={s.closeActions}>
            {link ? (
              <a href={link.href} className={s.register} {...(link.external ? { target: "_blank", rel: "noopener" } : {})}>
                {eventsCopy.register} <span aria-hidden="true">{link.external ? "↗" : "→"}</span>
                <span className="sr-only"> for Gear Recall{link.external ? " (opens in a new tab)" : ""}</span>
              </a>
            ) : (
              <button type="button" className={s.register} disabled>
                {eventsCopy.registerSoon}
              </button>
            )}
            <p className="label muted">{g.tagline}</p>
            <a href={site.contactUrl} className={`label ${s.ask}`}>
              {g.questions} <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
