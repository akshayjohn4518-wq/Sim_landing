"use client";

import { useRef } from "react";
import { contact, mailto } from "@/content/contact";
import { gsap } from "@/lib/gsap";
import { useDeferredGSAP } from "@/hooks/useDeferredGSAP";
import { fadeInSection, revealImage, revealText } from "@/lib/animations";
import { MQ } from "@/lib/motion-config";
import { ChapterLabel } from "../ui/ChapterLabel";
import { Art } from "../ui/Art";
import { FigureMotion } from "../ui/FigureMotion";
import { CopyEmail } from "../contact/CopyEmail";
import { SocialIcon } from "../contact/SocialIcon";
import sec from "./sections.module.css";
import s from "../contact/contact.module.css";

/**
 * The /contact page body: who to write to and why, as two enquiry cards that
 * open a pre-filled email, then what happens next and where else to find us.
 * Email only, no form: the site has no server, and every address is real.
 */
export function Contact() {
  const root = useRef<HTMLElement>(null);
  const links = contact.social.filter((l) => l.url);

  useDeferredGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        revealText(q("[data-anim='headline']")[0], { by: "lines" });
        revealImage(q("[data-anim='mask']")[0], { inner: q("[data-anim='inner']")[0] });
        fadeInSection(q("[data-anim='card']"), q("[data-anim='cards']")[0], { stagger: 0.1 });
        fadeInSection(q("[data-anim='step']"), q("[data-anim='steps']")[0], { stagger: 0.08 });
      });
    },
    { scope: root },
  );

  return (
    <section id="contact" ref={root} className={sec.section} tabIndex={-1} aria-labelledby="contact-title">
      <header className={`container grid12 ${sec.head} ${s.head}`}>
        <div className={sec.headLabel}>
          <ChapterLabel text={contact.label} />
        </div>
        <div className={s.headMain}>
          <h1 id="contact-title" className="h2" data-anim="headline">
            {contact.headline}
          </h1>
          <p className="body">{contact.intro}</p>
          {(contact.city || contact.phone) && (
            <p className={`label muted ${s.where}`}>
              {[contact.city, contact.phone].filter(Boolean).join(" · ")}
            </p>
          )}
        </div>
        <figure className={s.fig}>
          <div className={s.mask} data-anim="mask">
            <div className={s.inner} data-anim="inner">
              <Art name="audience-org" alt={contact.figureAlt} sizes="(min-width: 1024px) 30vw, 80vw" priority />
              <FigureMotion name="audience-org" />
            </div>
          </div>
        </figure>
      </header>

      <div className={`container ${s.body}`}>
        <ul className={s.cards} data-anim="cards">
          {contact.cards.map((c) => (
            <li key={c.n} className={s.card} data-anim="card">
              <p className={`label ${s.tag}`}>
                <span className={s.num}>{c.n}</span> {c.tag}
              </p>
              <h2 className={s.title}>{c.title}</h2>
              <p className={s.text}>{c.text}</p>
              <ul className={s.points}>
                {c.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
              <div className={s.actions}>
                <a className={s.cta} href={mailto(contact.email, c.subject, c.body)}>
                  <SocialIcon kind="email" />
                  {c.cta} <span aria-hidden="true">→</span>
                </a>
                <CopyEmail />
              </div>
            </li>
          ))}
        </ul>

        <section className={s.next} aria-labelledby="next-title">
          <h2 id="next-title" className={`label ${s.groupTitle}`}>
            {contact.nextLabel}
          </h2>
          <ol className={s.steps} data-anim="steps">
            {contact.next.map((st, i) => (
              <li key={st.t} className={s.step} data-anim="step">
                <span className={s.stepNum}>{String(i + 1).padStart(2, "0")}</span>
                <h3 className={s.stepTitle}>{st.t}</h3>
                <p className={s.stepText}>{st.d}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className={s.elsewhere} aria-labelledby="elsewhere-title">
          <h2 id="elsewhere-title" className={`label ${s.groupTitle}`}>
            {contact.elsewhereLabel}
          </h2>
          <ul className={s.icons}>
            {links.map((l) => (
              <li key={l.kind}>
                <a
                  href={l.url}
                  className={s.icon}
                  aria-label={l.kind === "email" ? `Email ${contact.email}` : `SIMULACRUM on ${l.label}`}
                  {...(l.kind === "email" ? {} : { target: "_blank", rel: "noopener noreferrer" })}
                >
                  <SocialIcon kind={l.kind} />
                  <span className={s.iconLabel}>{l.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </section>
  );
}
