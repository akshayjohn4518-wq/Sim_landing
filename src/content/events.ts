/**
 * The /events page: upcoming and ongoing cohorts and events.
 *
 * Each entry is placed automatically:
 *   - no `start` yet, or `start` in the future  → UPCOMING
 *   - today between `start` and `end`           → ONGOING (marked "Live now")
 *   - after `end` (or after `start` if no `end`) → hidden
 * Dated entries are also marked on the calendar.
 *
 * Registration: `register: { app: "<slug>" }` sends the button to that event's
 * page in the SIMULACRUM app (app.simulacrum.in/events/<slug>), where the
 * visitor picks a plan, fills in their details and pays with Razorpay. Or set
 * `register.href` to an outside form. Otherwise the button reads
 * "Registration opens soon".
 * If the list is empty, the page shows its "Loading now" placeholder.
 */
export type EventItem = {
  id: string;
  kind: "Cohort" | "Event" | "Workshop" | "Info session";
  title: string;
  subtitle?: string;
  /** ISO dates, YYYY-MM-DD. Leave out until confirmed. */
  start?: string;
  end?: string;
  /** Shown instead of dates while they aren't fixed. */
  dateNote?: string;
  summary: string;
  /** Short facts shown as chips, e.g. "3 weeks". */
  facts?: string[];
  register?: { href?: string; label?: string; /** The event's slug in the app. */ app?: string };
  /** Link to the event's own details page, e.g. "/events/gear-recall/". */
  more?: { href: string; label: string };
};

export const events: EventItem[] = [
  {
    id: "gear-recall-1",
    kind: "Cohort",
    title: "Gear Recall",
    subtitle: "Teach a machine to remember",
    // Confirmed: 3–23 January 2027.
    start: "2027-01-03",
    end: "2027-01-23",
    summary:
      "Build the search engine that answers engineering's oldest question: have we seen this before? Three weeks, alone, in Python.",
    facts: ["3 weeks", "Solo, in Python", "Intermediate", "Project 1"],
    register: { app: "gear-recall-jan-2027" },
    more: { href: "/events/gear-recall/", label: "Explore the project" },
  },
];

export const eventsCopy = {
  label: "EVENTS",
  headline: "EVENTS AND COHORTS.",
  intro: "Cohorts, workshops and sessions where you can step inside SIMULACRUM.",
  ongoing: "Ongoing",
  ongoingEmpty: "Nothing running right now. The first cohort starts soon.",
  upcoming: "Upcoming",
  upcomingEmpty: "No upcoming events yet. Check back soon.",
  live: "Live now",
  registerSoon: "Registration opens soon",
  register: "Register",
  loading: "Loading now",
  loadingText: "Upcoming events and cohorts are being scheduled. Check back soon.",
  calendar: "Calendar",
  calendarEmpty: "No dates scheduled yet",
};

/**
 * The teaser for the first cohort project. Deliberately a hook, not the
 * syllabus: it says what you'll build and leave with, not how it works.
 * Source: "Gear Recall: teach a machine to remember" (Protocol Analytica).
 */
export const gearRecall = {
  label: "THE FIRST PROJECT",
  name: "Gear Recall",
  subtitle: "Teach a machine to remember",
  back: "All events",
  questions: "Questions? Contact us",
  opener: "Somewhere tonight, a machine is trying to tell us something.",
  setup: [
    "Its voltage dips. Its current jumps. One part runs a little too warm. Fourteen readings every ten seconds, more than a hundred and twenty thousand a day, and almost nobody will ever look at them.",
    "Then one morning the machine stops, and an engineer asks the oldest question in engineering.",
  ],
  question: "HAVE WE SEEN THIS BEFORE?",
  twist: [
    "The answer is in there. It happened in March, on another machine, in another city. But nobody remembers March.",
    "In three weeks, you build the thing that does.",
  ],
  promise: "Point at ten strange minutes. Get back every moment that felt like this, before you finish your sentence.",
  wider:
    "It's the idea behind “songs like this one” and AI assistants that find the right page before they answer. Many people use it every day. Far fewer can build it.",
  facts: [
    { k: "Duration", v: "3 weeks" },
    { k: "Format", v: "Online, solo, in Python" },
    { k: "Level", v: "Intermediate" },
    { k: "Programme", v: "Project 1 of the 6- or 12-week programme" },
  ],
  leaveWithTitle: "You leave with",
  leaveWith: [
    "A search engine you built yourself, and know from the inside",
    "Your own benchmark: where it's right, where it's fast, where it fails",
    "Choices you made and defended, ready for an interview",
    "The foundation for the projects that follow",
  ],
  forYouTitle: "Is it for you?",
  forYou:
    "If you can write Python functions and loops and know the basics of NumPy, yes. You don't need any machine learning, vector databases or electronics. Each step teaches what it uses.",
  needs: "You'll need a laptop, a microphone for meetings and a stable connection.",
  closer: "The rest you find out on day one.",
  tagline: "Don't tell people you know AI. Show them what you built.",
};
