"use client";

import { useRef, useSyncExternalStore } from "react";
import { events, eventsCopy, type EventItem } from "@/content/events";
import { gsap } from "@/lib/gsap";
import { useDeferredGSAP } from "@/hooks/useDeferredGSAP";
import { fadeInSection, revealText } from "@/lib/animations";
import { MQ } from "@/lib/motion-config";
import { ChapterLabel } from "../ui/ChapterLabel";
import sec from "./sections.module.css";
import s from "./events.module.css";

const DAY = 86_400_000;

/**
 * Upcoming only (an event stays listed until its last day ends), soonest
 * first. `today` is null while rendering on the server and hydrating, so the
 * static HTML and the first browser render always match; the date filter then
 * applies in the browser.
 */
function upcoming(list: EventItem[], today: number | null) {
  return list
    .filter((e) => today === null || Date.parse(e.end ?? e.start) + DAY > today * DAY)
    .sort((a, b) => Date.parse(a.start) - Date.parse(b.start));
}
const noop = () => () => {};
const useToday = () =>
  useSyncExternalStore(
    noop,
    () => Math.floor(Date.now() / DAY),
    () => null,
  );

const fmt = (iso: string, opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-GB", { ...opts, timeZone: "UTC" }).format(new Date(iso));

function dateRange(e: EventItem) {
  if (!e.end || e.end === e.start) return fmt(e.start, { day: "numeric", month: "long", year: "numeric" });
  return `${fmt(e.start, { day: "numeric", month: "short" })} – ${fmt(e.end, { day: "numeric", month: "short", year: "numeric" })}`;
}

/**
 * The /events page: upcoming cohorts and events from content/events.ts.
 * With nothing scheduled it shows a "Loading now" placeholder state.
 * The list is filtered when the static site is built, and again in the
 * browser so past events disappear without a rebuild.
 */
export function Events() {
  const root = useRef<HTMLElement>(null);
  const list = upcoming(events, useToday());

  useDeferredGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        revealText(q("[data-anim='headline']")[0], { by: "lines" });
        const cards = q("[data-anim='card']");
        if (cards.length) fadeInSection(cards, q("[data-anim='list']")[0], { stagger: 0.1 });
      });
    },
    { scope: root },
  );

  return (
    <section id="events" ref={root} className={sec.section} tabIndex={-1} aria-labelledby="events-title">
      <header className={`container grid12 ${sec.head}`}>
        <div className={sec.headLabel}>
          <ChapterLabel text={eventsCopy.label} />
        </div>
        <h1 id="events-title" className={`h2 ${sec.headTitle}`} data-anim="headline">
          {eventsCopy.headline}
        </h1>
        <p className={`body ${sec.headAside}`}>{eventsCopy.intro}</p>
      </header>

      <div className={`container ${s.body}`}>
        {list.length === 0 ? (
          <div className={s.loading} aria-busy="true">
            <p className={s.status} role="status">
              <span className={s.pulse} aria-hidden="true" />
              <span className="label">{eventsCopy.loading}</span>
            </p>
            <p className={`body ${s.loadingText}`}>{eventsCopy.loadingText}</p>
            <ul className={s.grid} aria-hidden="true">
              {[0, 1, 2].map((i) => (
                <li key={i} className={`${s.card} ${s.skeleton}`}>
                  <span className={s.boneDate} />
                  <span className={s.boneTag} />
                  <span className={s.boneTitle} />
                  <span className={s.boneLine} />
                  <span className={s.boneLineShort} />
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <ul className={s.grid} data-anim="list">
            {list.map((e) => (
              <li key={`${e.start}-${e.title}`} className={s.card} data-anim="card">
                <article className={s.article}>
                  <p className={s.when}>
                    <span className={s.day}>{fmt(e.start, { day: "2-digit" })}</span>
                    <span className="label">
                      {fmt(e.start, { month: "short" })} {fmt(e.start, { year: "numeric" })}
                    </span>
                  </p>
                  <p className={s.meta}>
                    <span className={s.tag}>{e.kind}</span>
                    <span className="label muted">{e.format}</span>
                  </p>
                  <h2 className={s.title}>{e.title}</h2>
                  <p className={s.summary}>{e.summary}</p>
                  <p className={`label muted ${s.range}`}>
                    <time dateTime={e.start}>{dateRange(e)}</time>
                    {e.seats && <span> · {e.seats}</span>}
                  </p>
                  {e.cta && (
                    <a href={e.cta.href} className={s.cta} rel="noopener" target="_blank">
                      {e.cta.label} <span aria-hidden="true">↗</span>
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  )}
                </article>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
