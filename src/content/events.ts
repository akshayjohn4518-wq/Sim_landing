/**
 * Upcoming events and cohorts shown in the EVENTS section.
 *
 * While this list is empty the section shows its "Loading now" state.
 * To publish one, add an entry below (newest last is fine — the section sorts
 * by start date and hides anything whose end date has passed), then push.
 *
 * Example:
 *   {
 *     kind: "Cohort",
 *     title: "Search Relevance Cohort",
 *     start: "2027-01-12",
 *     end: "2027-02-23",
 *     format: "Online",
 *     summary: "Six weeks inside a simulated engineering team, from brief to merged pull request.",
 *     seats: "Limited seats",
 *     cta: { label: "Apply", href: "https://..." },
 *   },
 */
export type EventItem = {
  kind: "Cohort" | "Event" | "Workshop" | "Info session";
  title: string;
  /** ISO dates, YYYY-MM-DD. `end` is optional for one-day events. */
  start: string;
  end?: string;
  /** e.g. "Online", "Bengaluru", "Hybrid". */
  format: string;
  summary: string;
  /** Optional short note such as "Limited seats" or "Applications open". */
  seats?: string;
  /** Optional link to register or learn more. */
  cta?: { label: string; href: string };
};

export const events: EventItem[] = [];

export const eventsCopy = {
  chapter: "08 / EVENTS",
  headline: "UPCOMING EVENTS AND COHORTS.",
  intro: "Cohorts, workshops and sessions where you can step inside SIMULACRUM.",
  loading: "Loading now",
  loadingText: "Upcoming events and cohorts are being scheduled. Check back soon.",
};
