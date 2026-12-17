import type { EventItem } from "@/content/events";
import { eventsCopy } from "@/content/events";
import { dateLabel } from "./dates";
import { registerLink } from "./register-link";
import s from "./events.module.css";

/** One event. `live` marks it as running now. */
export function EventCard({ e, live = false }: { e: EventItem; live?: boolean }) {
  const link = registerLink(e);
  return (
    <article className={s.card} data-live={live}>
      <p className={s.meta}>
        {live ? (
          <span className={s.live}>
            <i className={s.pulse} aria-hidden="true" />
            {eventsCopy.live}
          </span>
        ) : (
          <span className={s.tag}>{e.kind}</span>
        )}
        <span className={`label muted ${s.when}`}>
          <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
            <rect x="1.5" y="2.5" width="13" height="12" rx="1.5" />
            <path d="M1.5 6.5h13M5 1v3M11 1v3" />
          </svg>
          {e.start ? <time dateTime={e.start}>{dateLabel(e)}</time> : dateLabel(e)}
        </span>
      </p>
      <h3 className={s.title}>{e.title}</h3>
      {e.subtitle && <p className={s.subtitle}>{e.subtitle}</p>}
      <p className={s.summary}>{e.summary}</p>
      {e.facts && (
        <ul className={s.facts}>
          {e.facts.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      )}
      <div className={s.actions}>
        {link ? (
          <a
            href={link.href}
            className={s.register}
            {...(link.external ? { target: "_blank", rel: "noopener" } : {})}
          >
            {e.register?.label ?? eventsCopy.register} <span aria-hidden="true">{link.external ? "↗" : "→"}</span>
            <span className="sr-only">
              {" "}
              for {e.title}
              {link.external ? " (opens in a new tab)" : ""}
            </span>
          </a>
        ) : (
          <button type="button" className={s.register} disabled>
            {eventsCopy.registerSoon}
          </button>
        )}
        {e.more && (
          <a href={e.more.href} className={s.more}>
            {e.more.label} <span aria-hidden="true">→</span>
          </a>
        )}
      </div>
    </article>
  );
}
