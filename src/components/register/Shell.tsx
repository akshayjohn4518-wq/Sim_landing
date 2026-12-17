import { regCopy } from "@/content/registration";
import { registrationMode } from "@/lib/registration";
import s from "./register.module.css";

/** Page frame for the registration steps: back link, step indicator, title. */
export function Shell({
  step,
  title,
  intro,
  back,
  children,
}: {
  step: 0 | 1 | 2 | 3;
  title: string;
  intro?: string;
  back?: { href: string; label: string };
  children: React.ReactNode;
}) {
  return (
    <section className={s.page} aria-labelledby="reg-title">
      <div className={`container ${s.inner}`}>
        {back && (
          <a href={back.href} className={`label ${s.back}`}>
            <span aria-hidden="true">←</span> {back.label}
          </a>
        )}
        {registrationMode === "mock" && (
          <p className={`${s.demo} ${s.previewBar}`} role="note">
            {regCopy.previewBanner}
          </p>
        )}
        <ol className={s.steps} aria-label="Registration steps">
          {regCopy.steps.map((label, i) => (
            <li
              key={label}
              className={s.step}
              data-state={i < step ? "done" : i === step ? "current" : "todo"}
              aria-current={i === step ? "step" : undefined}
            >
              <span className={s.stepNum} aria-hidden="true">
                {i < step ? "✓" : i + 1}
              </span>
              <span className="label">{label}</span>
            </li>
          ))}
        </ol>
        <h1 id="reg-title" className={`h2 ${s.title}`}>
          {title}
        </h1>
        {intro && <p className={`body ${s.intro}`}>{intro}</p>}
        {children}
      </div>
    </section>
  );
}
