import type { EventItem } from "@/content/events";
import { registrationOpen } from "@/lib/registration";

/**
 * Where an event's Register button goes: this site's own registration flow
 * (same tab), an outside form (new tab), or nowhere yet (null).
 */
export function registerLink(e: EventItem | undefined): { href: string; external: boolean } | null {
  if (!e?.register) return null;
  if (e.register.flow && registrationOpen) return { href: `/register/?event=${encodeURIComponent(e.id)}`, external: false };
  if (e.register.href) return { href: e.register.href, external: true };
  return null;
}
