import type { SocialKind } from "@/content/contact";

/** Line icons drawn to match the site (1.5px strokes, currentColor). */
export function SocialIcon({ kind }: { kind: SocialKind }) {
  const p = { fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
      {kind === "email" && (
        <>
          <rect x="3" y="5" width="18" height="14" rx="2" {...p} />
          <path d="M3.5 6.5 12 13l8.5-6.5" {...p} />
        </>
      )}
      {kind === "instagram" && (
        <>
          <rect x="3" y="3" width="18" height="18" rx="5" {...p} />
          <circle cx="12" cy="12" r="4" {...p} />
          <circle cx="17.3" cy="6.7" r="1.1" fill="currentColor" />
        </>
      )}
      {kind === "linkedin" && (
        <>
          <rect x="3" y="3" width="18" height="18" rx="3" {...p} />
          <path d="M8 10.5v6M12 16.5v-6M12 13.2c0-1.6 1-2.7 2.4-2.7s2.1 1 2.1 2.6v3.4" {...p} />
          <circle cx="8" cy="7.6" r="1" fill="currentColor" />
        </>
      )}
      {kind === "x" && (
        <>
          <path d="M4 4h4.2L20 20h-4.2z" {...p} />
          <path d="M19.5 4l-6.4 7M4.5 20l6.4-7" {...p} />
        </>
      )}
      {kind === "youtube" && (
        <>
          <rect x="2.5" y="6" width="19" height="12" rx="4" {...p} />
          <path d="M10.5 9.6v4.8l4.2-2.4z" fill="currentColor" />
        </>
      )}
    </svg>
  );
}
