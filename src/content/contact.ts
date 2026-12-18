/**
 * Everything on the /contact page. Edit here only.
 *
 * - `email` is used by both enquiry cards and the icon row.
 * - `phone` and `city` stay hidden while empty.
 * - A social link shows its icon only once its `url` is filled in.
 */
export type SocialKind = "email" | "instagram" | "linkedin" | "x" | "youtube";

export const contact = {
  email: "protocolanalytica@simulacrum.in",
  phone: "",
  city: "",

  label: "CONTACT",
  headline: "LET'S BUILD REAL WORK, TOGETHER.",
  intro:
    "Bring SIMULACRUM to your teams, your cohorts or your campus. Write to us with what you have in mind and we'll take it from there.",
  figureAlt:
    "Isometric drawing: an organization and a college, each with steps climbing to a letter on a lit tower, where a glowing cube lands as its seal.",

  cards: [
    {
      n: "01",
      tag: "For organizations",
      title: "Run real project programs",
      text: "Give your teams and cohorts a structured, simulated project environment, with the visibility to see how the work actually gets done.",
      points: ["Organisation workspaces with roles", "Multi-sprint projects, start to finish", "Workflow visibility, evidence over claims"],
      cta: "Email us",
      subject: "Organization enquiry: SIMULACRUM",
      body: "Hi SIMULACRUM team,\n\nName:\nOrganisation:\nTeam or cohort size:\nWhat we'd like to do:\n\n",
    },
    {
      n: "02",
      tag: "For partners and colleges",
      title: "Bring real work to your students",
      text: "Partner with us to give students project experience inside a working environment, before the work is real.",
      points: ["Project programs for your students", "Cohorts and events together, like Gear Recall", "A shared plan, built around your calendar"],
      cta: "Email us",
      subject: "Partnership enquiry: SIMULACRUM",
      body: "Hi SIMULACRUM team,\n\nName:\nInstitution:\nNumber of students:\nWhat we'd like to do:\n\n",
    },
  ],

  copy: "Copy email",
  copied: "Copied",

  nextLabel: "WHAT HAPPENS NEXT",
  next: [
    { t: "You write in", d: "Tell us who you are and what you'd like to run." },
    { t: "We talk it through", d: "We reply and set up a conversation about your goals." },
    { t: "We plan it together", d: "A program shaped around your people and timeline." },
  ],

  elsewhereLabel: "FIND US",
  social: [
    { kind: "email", label: "Email", url: "mailto:protocolanalytica@simulacrum.in" },
    { kind: "linkedin", label: "LinkedIn", url: "" },
    { kind: "instagram", label: "Instagram", url: "" },
  ] as { kind: SocialKind; label: string; url: string }[],
};

export const mailto = (to: string, subject: string, body: string) =>
  `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
