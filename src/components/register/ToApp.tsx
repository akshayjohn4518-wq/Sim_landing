"use client";

import { useEffect } from "react";
import { appEventUrl } from "@/config/site";

/** The first cohort, where old /register/ links land. */
const EVENT = "gear-recall-jan-2027";

/**
 * Registration moved to the app. This page forwards there at once, keeping a
 * chosen plan (?plan=programme-12), and shows a link in case it doesn't.
 */
export function ToApp() {
  const href = appEventUrl(EVENT);
  useEffect(() => {
    const plan = new URLSearchParams(window.location.search).get("plan") ?? undefined;
    window.location.replace(appEventUrl(EVENT, plan));
  }, []);
  return (
    <section className="container" style={{ padding: "160px 0 120px" }}>
      <p className="label">REGISTRATION</p>
      <p style={{ marginTop: 16 }}>
        Taking you to registration… If nothing happens, <a href={href}>continue here</a>.
      </p>
    </section>
  );
}
