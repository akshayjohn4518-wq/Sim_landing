import type { EventItem } from "@/content/events";
import { appEventUrl } from "@/config/site";

/**
 * Where an event's Register button goes: the event's payment page in the
 * SIMULACRUM app (same tab), an outside form (new tab), or nowhere yet (null).
 */
export function registerLink(e: EventItem | undefined): { href: string; external: boolean } | null {
  if (!e?.register) return null;
  if (e.register.app) return { href: appEventUrl(e.register.app), external: false };
  if (e.register.href) return { href: e.register.href, external: true };
  return null;
}
