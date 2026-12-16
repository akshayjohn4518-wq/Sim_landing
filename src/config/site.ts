/**
 * Central site configuration. Everything outward-facing lives here.
 * Override with environment variables (see .env.example).
 */
export type FooterLink = { label: string; href: string };

const DEFAULT_APP_URL = "https://simulacrum-web-sg.onrender.com";
const appUrl = (process.env.NEXT_PUBLIC_APP_URL?.trim() || DEFAULT_APP_URL).replace(/\/+$/, "");

export const site = {
  name: "SIMULACRUM",
  /** Parent company — restrained attribution only, never competing with SIMULACRUM. */
  parent: "Protocol Analytica",
  statement: "WE ARE THE FUTURE OF HIRING.",
  philosophy: "DON'T JUST LEARN THE FUTURE. EXPERIENCE IT.",
  description:
    "An AI-native environment where learning transforms into experience, and experience becomes the foundation for real work.",
  /** Production application — target of "ENTER SIMULACRUM". */
  appUrl,
  /** The application's own privacy policy page. */
  privacyUrl: `${appUrl}/privacy`,
  /** Contact link (mailto: or https:). Empty hides every "Talk to us" link. */
  contactUrl: process.env.NEXT_PUBLIC_CONTACT_URL?.trim() || "",
  /** Fill these in when the pages exist. Empty lists render nothing. */
  legal: [] as FooterLink[],
  social: [] as FooterLink[],
} as const;

export const navLinks = [
  { id: "idea", label: "Idea" },
  { id: "experience", label: "Experience" },
  { id: "environment", label: "Environment" },
  { id: "intelligence", label: "Intelligence" },
  { id: "journey", label: "Journey" },
  { id: "organizations", label: "Organizations" },
] as const;

/** Separate pages (not landing-page sections): shown in the menu without a number. */
export const navPages = [{ href: "/events/", label: "Events" }] as const;

/** On the landing page, section links scroll; elsewhere they go to "/#section". */
export const sectionHref = (id: string, onHome: boolean) => (onHome ? `#${id}` : `/#${id}`);
