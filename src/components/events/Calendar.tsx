"use client";

import { useState } from "react";
import type { EventItem } from "@/content/events";
import { eventsCopy } from "@/content/events";
import { useToday } from "./dates";
import s from "./calendar.module.css";

const WEEK = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const iso = (y: number, m: number, d: number) => `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
const monthName = (y: number, m: number) =>
  new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(y, m, 1)));

/**
 * A small month calendar. Marks today and every day covered by a dated event;
 * undated events don't appear until their dates are set. Rendered only in the
 * browser (it depends on today's date); the static HTML holds a quiet shell.
 */
export function Calendar({ events }: { events: EventItem[] }) {
  const today = useToday();
  // null = automatic: this month, or the month of the next dated event if
  // nothing falls in this month.
  const [picked, setOffset] = useState<number | null>(null);
  const dated = events.filter((e) => e.start);

  if (!today) return <div className={`${s.cal} ${s.shell}`} aria-hidden="true" />;

  const [ty, tm] = today.split("-").map(Number);
  const thisMonth = today.slice(0, 7);
  const inThisMonth = dated.some((e) => e.start!.slice(0, 7) <= thisMonth && (e.end ?? e.start!).slice(0, 7) >= thisMonth);
  const next = dated.map((e) => e.start!).filter((d) => d > today).sort()[0];
  const auto = !inThisMonth && next ? (+next.slice(0, 4) - ty) * 12 + (+next.slice(5, 7) - tm) : 0;
  const offset = picked ?? auto;
  const first = new Date(Date.UTC(ty, tm - 1 + offset, 1));
  const y = first.getUTCFullYear();
  const m = first.getUTCMonth();
  const days = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  const lead = (first.getUTCDay() + 6) % 7; // Monday first

  const eventsOn = (day: string) => dated.filter((e) => day >= e.start! && day <= (e.end ?? e.start!));
  const cells: (string | null)[] = [...Array(lead).fill(null), ...Array.from({ length: days }, (_, i) => iso(y, m, i + 1))];
  const weeks: (string | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7).concat(Array(7).fill(null)).slice(0, 7));

  return (
    <div className={s.cal}>
      <div className={s.head}>
        <p className="label">{eventsCopy.calendar}</p>
        <div className={s.nav}>
          <button type="button" className={s.navBtn} onClick={() => setOffset(offset - 1)} aria-label="Previous month">
            ‹
          </button>
          <p className={s.month} aria-live="polite">
            {monthName(y, m)}
          </p>
          <button type="button" className={s.navBtn} onClick={() => setOffset(offset + 1)} aria-label="Next month">
            ›
          </button>
        </div>
      </div>
      <table className={s.grid}>
        <caption className="sr-only">{monthName(y, m)}</caption>
        <thead>
          <tr>
            {WEEK.map((d) => (
              <th key={d} scope="col" className={s.wd}>
                {d}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((w, wi) => (
            <tr key={wi}>
              {w.map((day, di) => {
                if (!day) return <td key={di} />;
                const on = eventsOn(day);
                const label = on.length ? `${day}: ${on.map((e) => e.title).join(", ")}` : undefined;
                return (
                  <td key={di}>
                    <span
                      className={s.day}
                      data-today={day === today}
                      data-event={on.length > 0}
                      title={label}
                      aria-label={label}
                      aria-current={day === today ? "date" : undefined}
                    >
                      {Number(day.slice(8))}
                    </span>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className={`label muted ${s.foot}`}>
        {dated.length ? (
          <>
            <i className={s.dot} aria-hidden="true" /> Event days
          </>
        ) : (
          eventsCopy.calendarEmpty
        )}
      </p>
    </div>
  );
}
