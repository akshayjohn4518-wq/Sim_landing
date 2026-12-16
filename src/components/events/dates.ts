"use client";

import { useSyncExternalStore } from "react";
import type { EventItem } from "@/content/events";

/** Today as YYYY-MM-DD in the visitor's time zone. */
const localToday = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const noop = () => () => {};

/**
 * Today's date, or null while the static HTML renders and hydrates. Anything
 * that depends on "today" therefore appears only in the browser, so the
 * prebuilt page and the first browser render always match.
 */
export const useToday = () => useSyncExternalStore(noop, localToday, () => null);

export type Placed = { ongoing: EventItem[]; upcoming: EventItem[] };

/** Ongoing / upcoming / hidden, by date. Undated entries count as upcoming. */
export function place(list: EventItem[], today: string | null): Placed {
  const ongoing: EventItem[] = [];
  const upcoming: EventItem[] = [];
  for (const e of list) {
    if (!e.start || !today || e.start > today) upcoming.push(e);
    else if ((e.end ?? e.start) >= today) ongoing.push(e);
  }
  const byStart = (a: EventItem, b: EventItem) => (a.start ?? "9999").localeCompare(b.start ?? "9999");
  return { ongoing: ongoing.sort(byStart), upcoming: upcoming.sort(byStart) };
}

const fmt = (iso: string, opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-GB", { ...opts, timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));

export function dateLabel(e: EventItem) {
  if (!e.start) return e.dateNote ?? "Dates announced soon";
  if (!e.end || e.end === e.start) return fmt(e.start, { day: "numeric", month: "long", year: "numeric" });
  return `${fmt(e.start, { day: "numeric", month: "short" })} – ${fmt(e.end, { day: "numeric", month: "short", year: "numeric" })}`;
}
