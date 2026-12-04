"use client";

/**
 * Tiny event bridge so other sections (Environment, Intelligence) can open a
 * specific stage of the Journey walkthrough. Journey listens; senders don't
 * need to know whether it is pinned (desktop) or stacked (mobile).
 */
export const JOURNEY_EVENT = "simulacrum:journey-stage";

export function goToJourneyStage(index: number) {
  window.dispatchEvent(new CustomEvent<number>(JOURNEY_EVENT, { detail: index }));
}
