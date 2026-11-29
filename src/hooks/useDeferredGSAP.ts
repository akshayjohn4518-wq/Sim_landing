"use client";

import type { RefObject } from "react";
import { ScrollTrigger, useGSAP } from "@/lib/gsap";

type ContextSafe = <T extends (...args: never[]) => unknown>(fn: T) => T;
type Setup = (context: gsap.Context, contextSafe: ContextSafe) => void;

let refreshTimer: ReturnType<typeof setTimeout> | undefined;
/** One refresh after a burst of deferred setups (they may finish out of document order). */
function scheduleRefresh() {
  clearTimeout(refreshTimer);
  refreshTimer = setTimeout(() => {
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
  }, 120);
}

/**
 * Like useGSAP, but runs the setup when the browser is idle (or after
 * `timeout` ms at the latest). Below-the-fold sections use this so their
 * SplitText / ScrollTrigger work doesn't block the first paint and first
 * interaction — this matters most on phones. Everything the setup creates is
 * still recorded in the component's GSAP context and reverted on unmount.
 */
export function useDeferredGSAP(setup: Setup, { scope, timeout = 1200 }: { scope: RefObject<Element | null>; timeout?: number }) {
  useGSAP(
    (context, contextSafe) => {
      const run = contextSafe!(() => {
        setup(context, contextSafe as ContextSafe);
        scheduleRefresh();
      });
      const ric = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 1));
      const cancel = window.cancelIdleCallback ?? window.clearTimeout;
      const id = ric(run, { timeout });
      return () => cancel(id);
    },
    { scope },
  );
}
