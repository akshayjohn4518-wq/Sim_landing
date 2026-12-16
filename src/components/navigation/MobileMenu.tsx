"use client";

import { useEffect, useRef } from "react";
import { navLinks, navPages, sectionHref, site } from "@/config/site";
import { gsap, useGSAP } from "@/lib/gsap";
import { ThemeToggle } from "./ThemeToggle";
import { Arrow } from "../ui/EnterCta";
import styles from "./nav.module.css";

type Props = {
  open: boolean;
  onClose: () => void;
  onNavigate: (id: string) => void;
  /** On the landing page links scroll; elsewhere they load "/#section". */
  onHome: boolean;
};

export function MobileMenu({ open, onClose, onNavigate, onHome }: Props) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (open) {
        gsap.set(el, { visibility: "visible" });
        if (reduced) {
          gsap.set(el, { clipPath: "inset(0% 0% 0% 0%)" });
        } else {
          gsap
            .timeline()
            .fromTo(el, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.8, ease: "expo.out" })
            .fromTo(
              el.querySelectorAll("[data-menu-item]"),
              { yPercent: 110 },
              { yPercent: 0, duration: 0.9, ease: "expo.out", stagger: 0.05 },
              0.1,
            );
        }
        el.querySelector<HTMLElement>("a, button")?.focus();
      } else {
        gsap.to(el, {
          clipPath: "inset(0% 0% 100% 0%)",
          duration: reduced ? 0 : 0.6,
          ease: "power3.inOut",
          onComplete: () => gsap.set(el, { visibility: "hidden" }),
        });
      }
    },
    { scope: root, dependencies: [open] },
  );

  // Esc closes; Tab stays inside while open.
  useEffect(() => {
    if (!open) return;
    const el = root.current!;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== "Tab") return;
      const items = Array.from(el.querySelectorAll<HTMLElement>("a[href], button:not([disabled])"));
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <div
      ref={root}
      id="mobile-menu"
      className={styles.menu}
      role="dialog"
      aria-modal="true"
      aria-label="Site menu"
      inert={!open}
    >
      <div className={styles.menuTop}>
        <span className="label muted">Menu</span>
        <button type="button" className={`label ${styles.menuClose}`} onClick={onClose}>
          Close
        </button>
      </div>
      <ol className={styles.menuList}>
        {navLinks.map((l, i) => (
          <li key={l.id} className={styles.menuRow}>
            <a
              href={sectionHref(l.id, onHome)}
              data-menu-item
              className={styles.menuLink}
              onClick={(e) => {
                if (!onHome) return;
                e.preventDefault();
                onClose();
                // Let the scroll lock release before travelling.
                window.setTimeout(() => onNavigate(l.id), 80);
              }}
            >
              <span className="label muted">{String(i + 1).padStart(2, "0")}</span>
              {l.label}
            </a>
          </li>
        ))}
        {navPages.map((pg) => (
          <li key={pg.href} className={`${styles.menuRow} ${styles.menuPage}`}>
            <a href={pg.href} data-menu-item className={styles.menuLink}>
              {pg.label}
            </a>
          </li>
        ))}
      </ol>
      <div className={styles.menuFoot}>
        <ThemeToggle />
        <a href={site.appUrl} className={styles.menuEnter} rel="noopener">
          Enter SIMULACRUM <Arrow size={16} />
        </a>
      </div>
    </div>
  );
}
