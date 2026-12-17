"use client";

import { useEffect, useState } from "react";
import { plans, regCopy } from "@/content/registration";
import { site } from "@/config/site";
import { loadProgress, registrationMode, type Progress } from "@/lib/registration";
import { Shell } from "./Shell";
import s from "./register.module.css";

/** Confirmation after a verified payment. */
export function Done() {
  const [p, setP] = useState<Progress | null>(null);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- read sessionStorage once in the browser
  useEffect(() => setP(loadProgress()), []);

  if (!p) return <Shell step={3} title={regCopy.doneTitle}>{null}</Shell>;
  if (!p.payment || !p.details) {
    return (
      <Shell step={0} title="NO PAYMENT FOUND." back={{ href: "/events/", label: "All events" }}>
        <p className={s.notice}>
          We couldn&apos;t find a completed payment in this browser tab. If you paid, check your email for Razorpay&apos;s
          receipt. Otherwise you can <a href="/register/">start your registration</a>.
        </p>
      </Shell>
    );
  }
  const plan = plans.find((x) => x.id === p.payment!.planId);
  if (registrationMode === "mock") {
    return (
      <Shell step={3} title={regCopy.previewDoneTitle} intro={regCopy.previewDoneText}>
        <div className={s.done}>
          <dl className={s.receipt}>
            <div>
              <dt className="label muted">Plan you picked</dt>
              <dd>{plan?.name ?? p.payment.planId}</dd>
            </div>
            <div>
              <dt className="label muted">Payment</dt>
              <dd>None taken (preview)</dd>
            </div>
          </dl>
          <div className={s.payRow}>
            <a href="/events/gear-recall/" className={s.secondary}>
              Back to the project
            </a>
            <a href="/events/" className={s.primary}>
              All events <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>
      </Shell>
    );
  }
  return (
    <Shell step={3} title={regCopy.doneTitle} intro={regCopy.doneText}>
      <div className={s.done}>
        <dl className={s.receipt}>
          <div>
            <dt className="label muted">Plan</dt>
            <dd>{plan?.name ?? p.payment.planId}</dd>
          </div>
          <div>
            <dt className="label muted">Name</dt>
            <dd>{p.details.name}</dd>
          </div>
          <div>
            <dt className="label muted">Payment ID</dt>
            <dd className={s.mono}>{p.payment.paymentId}</dd>
          </div>
        </dl>
        <p className="body">
          {regCopy.doneEmail} <strong>{p.details.email}</strong>. Keep your payment ID for reference.
        </p>
        <div className={s.payRow}>
          <a href="/events/gear-recall/" className={s.secondary}>
            Back to the project
          </a>
          <a href={site.appUrl} className={s.primary}>
            Enter SIMULACRUM <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    </Shell>
  );
}
