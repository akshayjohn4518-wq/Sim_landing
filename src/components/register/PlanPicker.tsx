"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { events } from "@/content/events";
import { GST_RATE, plans, regCopy, withGst } from "@/content/registration";
import {
  ApiError,
  createOrder,
  loadProgress,
  pay,
  registrationMode,
  saveProgress,
  verifyPayment,
  type Progress,
} from "@/lib/registration";
import { Shell } from "./Shell";
import s from "./register.module.css";

const inr = (n: number) => `₹${n.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

/**
 * Step 2 (pricing) and step 3 (payment). Needs the details from step 1;
 * without them it sends the visitor back there.
 */
export function PlanPicker() {
  const [progress, setProgress] = useState<Progress | null>(null);
  const [planId, setPlanId] = useState<string>(plans.find((p) => p.recommended)?.id ?? plans[0].id);
  // A plan saved earlier may no longer exist (plans were renamed); fall back to the default.
  const known = (id?: string) => plans.some((p) => p.id === id);
  const [state, setState] = useState<"idle" | "working" | "paying">("idle");
  const [error, setError] = useState("");
  const router = useRouter();

  useEffect(() => {
    const p = loadProgress();
    if (!p.details || !p.registrationId) {
      router.replace("/register/");
      return;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time restore from sessionStorage
    setProgress(p);
    if (known(p.planId)) setPlanId(p.planId!);
  }, [router]);

  if (!progress?.details) {
    return (
      <Shell step={1} title={regCopy.planTitle}>
        <p className={s.notice}>Loading…</p>
      </Shell>
    );
  }
  const d = progress.details;
  const event = events.find((e) => e.id === d.eventId);
  const plan = plans.find((p) => p.id === planId)!;
  // Live payments need a confirmed price; the demo can run without one.
  const payable = plan.price !== null || registrationMode === "mock";

  const choose = (id: string) => {
    setPlanId(id);
    setError("");
    saveProgress({ ...progress, planId: id });
  };

  const checkout = async () => {
    setError("");
    setState("working");
    try {
      const order = await createOrder(progress.registrationId!, plan.id);
      setState("paying");
      const result = await pay(order, d);
      setState("working");
      await verifyPayment(progress.registrationId!, result);
      saveProgress({
        details: d,
        payment: { paymentId: result.razorpay_payment_id, planId: plan.id, amount: order.amount },
      });
      router.push("/register/done/");
    } catch (err) {
      setError((err as ApiError).message);
      setState("idle");
    }
  };

  return (
    <Shell step={state === "paying" ? 2 : 1} title={regCopy.planTitle} intro={regCopy.planIntro} back={{ href: "/register/", label: "Edit your details" }}>
      <div className={s.layout}>
        <div className={s.planCol}>
          <fieldset className={s.plans}>
            <legend className="sr-only">Plans</legend>
            {plans.map((p) => (
              <label key={p.id} className={s.plan} data-selected={p.id === planId}>
                <input
                  type="radio"
                  name="plan"
                  value={p.id}
                  checked={p.id === planId}
                  onChange={() => choose(p.id)}
                  className={s.planRadio}
                />
                <span className={s.planHead}>
                  <span className={s.planName}>{p.name}</span>
                  {p.recommended && <span className={s.badge}>Recommended</span>}
                </span>
                <span className="label muted">{p.duration}</span>
                <span className={s.planBlurb}>{p.blurb}</span>
                <span className={s.price}>
                  {p.price !== null ? (
                    <>
                      <span className={s.priceLine}>
                        {p.originalPrice !== null && (
                          <s className={s.was}>
                            <span className="sr-only">Was </span>
                            {inr(p.originalPrice)}
                          </s>
                        )}
                        <strong>
                          {p.originalPrice !== null && <span className="sr-only">Now </span>}
                          {inr(p.price)}
                        </strong>
                        <span className="label muted">{regCopy.gst}</span>
                      </span>
                      {p.originalPrice !== null && p.originalPrice > p.price && (
                        <span className={s.save}>
                          Save {Math.round((1 - p.price / p.originalPrice) * 100)}%
                        </span>
                      )}
                      <span className={`label muted ${s.total}`}>
                        {regCopy.total} {inr(withGst(p.price))} incl. {Math.round(GST_RATE * 100)}% GST
                      </span>
                    </>
                  ) : (
                    <span className={s.tba}>{regCopy.priceTba}</span>
                  )}
                </span>
                <ul className={s.includes}>
                  {p.includes.map((i) => (
                    <li key={i}>{i}</li>
                  ))}
                </ul>
              </label>
            ))}
          </fieldset>

          {error && (
            <p className={s.formError} role="alert">
              {error}
            </p>
          )}

          <div className={s.payRow}>
            <button type="button" className={s.primary} onClick={checkout} disabled={!payable || state !== "idle"} aria-busy={state !== "idle"}>
              {state === "idle" ? (
                <>
                  {regCopy.pay}
                  {plan.price !== null && ` · ${inr(withGst(plan.price))}`} <span aria-hidden="true">→</span>
                </>
              ) : state === "paying" ? (
                "Complete payment in the Razorpay window…"
              ) : (
                "Please wait…"
              )}
            </button>
            {!payable && <p className="label muted">Payment opens once prices are announced.</p>}
          </div>
          <p className={s.secure}>
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <rect x="3" y="7" width="10" height="7" rx="1.5" />
              <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" />
            </svg>
            {regCopy.secure}
          </p>
          {registrationMode === "mock" && (
            <p className={s.demo} role="note">
              Demo mode: no real payment is taken and nothing is saved.
            </p>
          )}
        </div>

        <aside className={s.summary} aria-label="Your details">
          <p className="label muted">Registering</p>
          <p className={s.sumTitle}>{d.name}</p>
          <p className={s.sumSub}>{d.email}</p>
          <p className="label muted">
            {d.countryCode} {d.phone}
          </p>
          <p className={s.sumLine}>
            {d.degree}, {d.year}
            <br />
            {d.college}
          </p>
          {event && <p className="label">For {event.title}</p>}
          <a href="/register/" className={`label ${s.edit}`}>
            Edit details
          </a>
        </aside>
      </div>
    </Shell>
  );
}
