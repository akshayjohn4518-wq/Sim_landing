"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";

export type Theme = "light" | "dark";
export const THEME_KEY = "simulacrum-theme";

/**
 * Runs in <head> before first paint: stored preference → system preference.
 * Also flags whether motion is allowed so hero reveals can be pre-hidden.
 */
export const themeInitScript = `(function(){try{var d=document.documentElement;var s=localStorage.getItem('${THEME_KEY}');var t=(s==='light'||s==='dark')?s:(window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');d.setAttribute('data-theme',t);if(window.matchMedia('(prefers-reduced-motion: no-preference)').matches){d.classList.add('motion');}}catch(e){}})();`;

function subscribe(cb: () => void) {
  const obs = new MutationObserver(cb);
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => obs.disconnect();
}

const read = (): Theme | null => {
  const t = document.documentElement.getAttribute("data-theme");
  return t === "dark" || t === "light" ? t : null;
};

function apply(theme: Theme, persist: boolean) {
  document.documentElement.setAttribute("data-theme", theme);
  if (persist) {
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      /* storage unavailable: theme still applies for this visit */
    }
  }
}

/** Current theme (null during SSR) plus a persisted toggle. */
export function useTheme() {
  const theme = useSyncExternalStore(subscribe, read, () => null);

  // Follow the OS while the user hasn't chosen explicitly.
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (e: MediaQueryListEvent) => {
      let stored: string | null = null;
      try {
        stored = localStorage.getItem(THEME_KEY);
      } catch {}
      if (!stored) apply(e.matches ? "dark" : "light", false);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const toggle = useCallback(() => {
    apply(read() === "dark" ? "light" : "dark", true);
  }, []);

  return { theme, toggle };
}
