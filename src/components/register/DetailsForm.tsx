"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { events } from "@/content/events";
import { countryCodes, regCopy, yearOptions } from "@/content/registration";
import { site } from "@/config/site";
import {
  ApiError,
  createRegistration,
  loadProgress,
  registrationOpen,
  saveProgress,
  type Details,
} from "@/lib/registration";
import { dateLabel } from "../events/dates";
import { Shell } from "./Shell";
import s from "./register.module.css";

const EMPTY: Details = {
  eventId: "",
  name: "",
  email: "",
  countryCode: "+91",
  phone: "",
  college: "",
  degree: "",
  year: "",
  github: "",
  linkedin: "",
  consentPrivacy: false,
  consentUpdates: false,
};

type Errors = Partial<Record<keyof Details | "form", string>>;

function validate(d: Details): Errors {
  const e: Errors = {};
  if (d.name.trim().length < 2) e.name = "Enter your full name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email.trim())) e.email = "Enter a valid email address, like name@college.edu.";
  const digits = countryCodes.find((c) => c.code === d.countryCode)?.digits ?? 10;
  if (!new RegExp(`^\\d{${digits}}$`).test(d.phone)) e.phone = `Enter a ${digits}-digit phone number, digits only.`;
  if (d.college.trim().length < 2) e.college = "Enter your college or university.";
  if (d.degree.trim().length < 2) e.degree = "Enter your degree and branch, like B.Tech CSE.";
  if (!d.year) e.year = "Choose your year of study.";
  if (d.github && !/^https?:\/\/(www\.)?github\.com\/[A-Za-z0-9-]+\/?$/.test(d.github.trim()))
    e.github = "Use your GitHub profile link, like https://github.com/yourname.";
  if (d.linkedin && !/^https?:\/\/([a-z]{2,3}\.)?linkedin\.com\/in\/[^\s/]+\/?$/.test(d.linkedin.trim()))
    e.linkedin = "Use your LinkedIn profile link, like https://linkedin.com/in/yourname.";
  if (!d.consentPrivacy) e.consentPrivacy = "You need to agree to the privacy policy to register.";
  return e;
}

export function DetailsForm() {
  const [d, setD] = useState<Details>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof Details, boolean>>>({});
  const [busy, setBusy] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const router = useRouter();

  // Restore earlier answers (e.g. coming back from the plan step), and read ?event=.
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get("event") ?? "";
    const eventId = events.some((e) => e.id === wanted) ? wanted : (events[0]?.id ?? "");
    const saved = loadProgress().details;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time restore from sessionStorage
    setD({ ...EMPTY, ...saved, eventId: saved?.eventId || eventId });
  }, []);

  const event = events.find((e) => e.id === d.eventId) ?? events[0];

  const set = <K extends keyof Details>(k: K, v: Details[K]) => {
    const next = { ...d, [k]: v };
    setD(next);
    if (touched[k] || errors[k]) setErrors((old) => ({ ...old, [k]: validate(next)[k] }));
  };
  const blur = (k: keyof Details) => {
    setTouched((t) => ({ ...t, [k]: true }));
    setErrors((old) => ({ ...old, [k]: validate(d)[k] }));
  };

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    const found = validate(d);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setBusy(true);
    try {
      const progress = loadProgress();
      // Reuse the registration if the details haven't changed (e.g. after going back).
      const same = progress.registrationId && JSON.stringify(progress.details) === JSON.stringify(d);
      const registrationId = same ? progress.registrationId! : await createRegistration(d);
      saveProgress({ details: d, registrationId, planId: progress.planId });
      router.push("/register/plan/");
    } catch (err) {
      const e = err as ApiError;
      setErrors(e.field ? { [e.field]: e.message } : { form: e.message });
      setBusy(false);
    }
  };

  if (!registrationOpen) {
    return (
      <Shell step={0} title={regCopy.detailsTitle} back={{ href: "/events/", label: "All events" }}>
        <p className={s.notice} role="status">
          {regCopy.closedText}
        </p>
      </Shell>
    );
  }

  const field = (k: keyof Details) => ({
    id: `f-${k}`,
    name: k,
    "aria-invalid": Boolean(errors[k]) || undefined,
    "aria-describedby": errors[k] ? `e-${k}` : undefined,
    onBlur: () => blur(k),
  });
  const err = (k: keyof Details) =>
    errors[k] ? (
      <p id={`e-${k}`} className={s.error}>
        {errors[k]}
      </p>
    ) : null;

  return (
    <Shell
      step={0}
      title={regCopy.detailsTitle}
      intro={regCopy.detailsIntro}
      back={{ href: "/events/gear-recall/", label: "About the project" }}
    >
      <div className={s.layout}>
        <form ref={formRef} className={s.form} onSubmit={submit} noValidate>
          <fieldset className={s.group}>
            <legend className={`label ${s.legend}`}>About you</legend>
            <div className={s.field}>
              <label htmlFor="f-name">Full name</label>
              <input {...field("name")} type="text" autoComplete="name" value={d.name} onChange={(e) => set("name", e.target.value)} />
              {err("name")}
            </div>
            <div className={s.row}>
              <div className={s.field}>
                <label htmlFor="f-email">Email</label>
                <input
                  {...field("email")}
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  placeholder="name@college.edu"
                  value={d.email}
                  onChange={(e) => set("email", e.target.value)}
                />
                {err("email")}
              </div>
              <div className={s.field}>
                <label htmlFor="f-phone">Phone</label>
                <div className={s.phone}>
                  <select
                    aria-label="Country code"
                    value={d.countryCode}
                    autoComplete="tel-country-code"
                    onChange={(e) => set("countryCode", e.target.value)}
                  >
                    {countryCodes.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.code}
                      </option>
                    ))}
                  </select>
                  <input
                    {...field("phone")}
                    type="tel"
                    autoComplete="tel-national"
                    inputMode="numeric"
                    placeholder="9876543210"
                    value={d.phone}
                    onChange={(e) => set("phone", e.target.value.replace(/\D/g, "").slice(0, 12))}
                  />
                </div>
                {err("phone")}
              </div>
            </div>
          </fieldset>

          <fieldset className={s.group}>
            <legend className={`label ${s.legend}`}>Education</legend>
            <div className={s.field}>
              <label htmlFor="f-college">College or university</label>
              <input
                {...field("college")}
                type="text"
                autoComplete="organization"
                value={d.college}
                onChange={(e) => set("college", e.target.value)}
              />
              {err("college")}
            </div>
            <div className={s.row}>
              <div className={s.field}>
                <label htmlFor="f-degree">Degree and branch</label>
                <input
                  {...field("degree")}
                  type="text"
                  placeholder="B.Tech CSE"
                  value={d.degree}
                  onChange={(e) => set("degree", e.target.value)}
                />
                {err("degree")}
              </div>
              <div className={s.field}>
                <label htmlFor="f-year">Year of study</label>
                <select {...field("year")} value={d.year} onChange={(e) => set("year", e.target.value)}>
                  <option value="">Choose…</option>
                  {yearOptions.map((y) => (
                    <option key={y}>{y}</option>
                  ))}
                </select>
                {err("year")}
              </div>
            </div>
          </fieldset>

          <fieldset className={s.group}>
            <legend className={`label ${s.legend}`}>
              Profiles <span className={s.optional}>Optional</span>
            </legend>
            <div className={s.row}>
              <div className={s.field}>
                <label htmlFor="f-github">GitHub</label>
                <input
                  {...field("github")}
                  type="url"
                  inputMode="url"
                  placeholder="https://github.com/yourname"
                  value={d.github}
                  onChange={(e) => set("github", e.target.value)}
                />
                {err("github")}
              </div>
              <div className={s.field}>
                <label htmlFor="f-linkedin">LinkedIn</label>
                <input
                  {...field("linkedin")}
                  type="url"
                  inputMode="url"
                  placeholder="https://linkedin.com/in/yourname"
                  value={d.linkedin}
                  onChange={(e) => set("linkedin", e.target.value)}
                />
                {err("linkedin")}
              </div>
            </div>
          </fieldset>

          <div className={s.consents}>
            <label className={s.check}>
              <input
                {...field("consentPrivacy")}
                type="checkbox"
                checked={d.consentPrivacy}
                onChange={(e) => set("consentPrivacy", e.target.checked)}
              />
              <span>
                I agree to the{" "}
                <a href={site.privacyUrl} target="_blank" rel="noopener">
                  privacy policy
                </a>{" "}
                and to SIMULACRUM using these details for my registration.
              </span>
            </label>
            {err("consentPrivacy")}
            <label className={s.check}>
              <input type="checkbox" checked={d.consentUpdates} onChange={(e) => set("consentUpdates", e.target.checked)} />
              <span>Send me occasional updates about future cohorts.</span>
            </label>
          </div>

          {errors.form && (
            <p className={s.formError} role="alert">
              {errors.form}
            </p>
          )}

          <button type="submit" className={s.primary} disabled={busy} aria-busy={busy}>
            {busy ? "Saving…" : regCopy.continue} {!busy && <span aria-hidden="true">→</span>}
          </button>
        </form>

        {event && (
          <aside className={s.summary} aria-label="You're registering for">
            <p className="label muted">You&apos;re registering for</p>
            <p className={s.sumTitle}>{event.title}</p>
            {event.subtitle && <p className={s.sumSub}>{event.subtitle}</p>}
            <p className="label">{dateLabel(event)}</p>
            {event.facts && (
              <ul className={s.sumFacts}>
                {event.facts.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            )}
          </aside>
        )}
      </div>
    </Shell>
  );
}
