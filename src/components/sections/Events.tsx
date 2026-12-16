"use client";

import { useRef } from "react";
import { events, eventsCopy } from "@/content/events";
import { gsap } from "@/lib/gsap";
import { useDeferredGSAP } from "@/hooks/useDeferredGSAP";
import { fadeInSection, revealText } from "@/lib/animations";
import { MQ } from "@/lib/motion-config";
import { ChapterLabel } from "../ui/ChapterLabel";
import { Calendar } from "../events/Calendar";
import { EventCard } from "../events/EventCard";
import { place, useToday } from "../events/dates";
import sec from "./sections.module.css";
import s from "../events/events.module.css";

/**
 * The /events page body: title with a small calendar, then ONGOING and
 * UPCOMING events from content/events.ts. With no events at all it shows
 * the "Loading now" placeholder instead.
 */
export function Events() {
  const root = useRef<HTMLElement>(null);
  const { ongoing, upcoming } = place(events, useToday());

  useDeferredGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        revealText(q("[data-anim='headline']")[0], { by: "lines" });
        const cards = q("[data-anim='card']");
        if (cards.length) fadeInSection(cards, q("[data-anim='lists']")[0], { stagger: 0.1 });
      });
    },
    { scope: root },
  );

  return (
    <section id="events" ref={root} className={sec.section} tabIndex={-1} aria-labelledby="events-title">
      <header className={`container grid12 ${sec.head} ${s.head}`}>
        <div className={sec.headLabel}>
          <ChapterLabel text={eventsCopy.label} />
        </div>
        <div className={s.headMain}>
          <h1 id="events-title" className="h2" data-anim="headline">
            {eventsCopy.headline}
          </h1>
          <p className="body">{eventsCopy.intro}</p>
        </div>
        <div className={s.headCal}>
          <Calendar events={events} />
        </div>
      </header>

      <div className={`container ${s.body}`} data-anim="lists">
        {events.length === 0 ? (
          <div className={s.loading} aria-busy="true">
            <p className={s.status} role="status">
              <span className={s.pulse} aria-hidden="true" />
              <span className="label">{eventsCopy.loading}</span>
            </p>
            <p className={`body ${s.loadingText}`}>{eventsCopy.loadingText}</p>
            <ul className={s.grid} aria-hidden="true">
              {[0, 1, 2].map((i) => (
                <li key={i} className={s.skeleton}>
                  <span className={s.boneTag} />
                  <span className={s.boneTitle} />
                  <span className={s.boneLine} />
                  <span className={s.boneLineShort} />
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <>
            <section className={s.group} aria-labelledby="ongoing-title">
              <h2 id="ongoing-title" className={`label ${s.groupTitle}`}>
                {eventsCopy.ongoing} <span className={s.count}>{ongoing.length}</span>
              </h2>
              {ongoing.length ? (
                <ul className={s.grid}>
                  {ongoing.map((e) => (
                    <li key={e.id} data-anim="card">
                      <EventCard e={e} live />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className={s.empty}>{eventsCopy.ongoingEmpty}</p>
              )}
            </section>

            <section className={s.group} aria-labelledby="upcoming-title">
              <h2 id="upcoming-title" className={`label ${s.groupTitle}`}>
                {eventsCopy.upcoming} <span className={s.count}>{upcoming.length}</span>
              </h2>
              {upcoming.length ? (
                <ul className={s.grid}>
                  {upcoming.map((e) => (
                    <li key={e.id} data-anim="card">
                      <EventCard e={e} />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className={s.empty}>{eventsCopy.upcomingEmpty}</p>
              )}
            </section>
          </>
        )}
      </div>
    </section>
  );
}
