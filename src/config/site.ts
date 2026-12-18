/**
 * Central site configuration. Everything outward-facing lives here.
 * Override with environment variables (see .env.example).
 */
export type FooterLink = { label: string; href: string };

/**
 * The SIMULACRUM application. Every "ENTER SIMULACRUM" / "Enter" button goes
 * to its login page. Fixed here on purpose (no environment override), so a
 * stale hosting setting can't send visitors somewhere else.
 */
export const APP_ORIGIN = "https://app.simulacrum.in";

/**
 * Registration and payment happen in the app: each event has its own page
 * there (plan choice, details, Razorpay). `plan` preselects a plan, e.g.
 * "programme-12". The app keeps the plans and prices; keep them in step.
 */
export const appEventUrl = (slug: string, plan?: string) =>
  `${APP_ORIGIN}/events/${encodeURIComponent(slug)}${plan ? `?plan=${encodeURIComponent(plan)}` : ""}`;

export const site = {
  name: "SIMULACRUM",
  /** Parent company — restrained attribution only, never competing with SIMULACRUM. */
  parent: "Protocol Analytica",
  statement: "WE ARE THE FUTURE OF HIRING.",
  philosophy: "DON'T JUST LEARN THE FUTURE. EXPERIENCE IT.",
  description:
    "An AI-native environment where learning transforms into experience, and experience becomes the foundation for real work.",
  /** Target of every "ENTER SIMULACRUM" / "Enter" button. */
  appUrl: `${APP_ORIGIN}/login`,
  /** The application's own privacy policy page. */
  privacyUrl: `${APP_ORIGIN}/privacy`,
  /** The contact page ("Talk to us", footer "Contact"). NEXT_PUBLIC_CONTACT_URL can point it elsewhere. */
  contactUrl: process.env.NEXT_PUBLIC_CONTACT_URL?.trim() || "/contact/",
  /** Fill these in when the pages exist. Empty lists render nothing. */
  legal: [] as FooterLink[],
  social: [] as FooterLink[],
} as const;

export const navLinks = [
  { id: "idea", label: "Idea" },
  { id: "experience", label: "Experience" },
  { id: "intelligence", label: "Intelligence" },
  { id: "journey", label: "Journey" },
  { id: "organizations", label: "Organizations" },
] as const;

/** Separate pages (not landing-page sections): shown in the menu without a number. */
export const navPages = [
  { href: "/events/", label: "Events" },
  { href: "/contact/", label: "Contact" },
] as const;

/** On the landing page, section links scroll; elsewhere they go to "/#section". */
export const sectionHref = (id: string, onHome: boolean) => (onHome ? `#${id}` : `/#${id}`);
