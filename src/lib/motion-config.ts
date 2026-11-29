export const EASE = {
  out: "power3.out",
  inOut: "power2.inOut",
  expo: "expo.out",
  scrub: "none",
} as const;

export const DUR = {
  ui: 0.6,
  text: 1.0,
  image: 1.25,
  section: 1.3,
} as const;

/** gsap.matchMedia conditions. Every animation lives inside one of these. */
export const MQ = {
  desktop: "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
  tablet: "(min-width: 768px) and (max-width: 1023.98px) and (prefers-reduced-motion: no-preference)",
  mobile: "(max-width: 767.98px) and (prefers-reduced-motion: no-preference)",
  motion: "(prefers-reduced-motion: no-preference)",
  reduced: "(prefers-reduced-motion: reduce)",
} as const;
