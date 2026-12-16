"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { navLinks, navPages, sectionHref, site } from "@/config/site";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { lockScroll, scrollToTarget } from "@/lib/scroll";
import { Logo } from "../ui/Logo";
import { ThemeToggle } from "./ThemeToggle";
import { MobileMenu } from "./MobileMenu";
import ui from "../ui/ui.module.css";
import styles from "./nav.module.css";

export function Nav() {
  const bar = useRef<HTMLElement>(null);
  const menuBtn = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const onHome = pathname === "/";

  // Hide on scroll down, reveal on scroll up.
  useGSAP(
    () => {
      const el = bar.current;
      if (!el) return;
      const show = gsap.quickTo(el, "yPercent", { duration: 0.5, ease: "power3.out" });
      ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate(self) {
          const hide = self.direction === 1 && self.scroll() > window.innerHeight * 0.6;
          show(hide && !el.matches(":focus-within") ? -120 : 0);
        },
      });
    },
    { scope: bar },
  );

  const go = useCallback((id: string) => {
    scrollToTarget(`#${id}`, { focus: true });
    history.replaceState(null, "", `#${id}`);
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    menuBtn.current?.focus();
  }, []);

  useEffect(() => {
    lockScroll(open);
    return () => lockScroll(false);
  }, [open]);

  return (
    <>
      <header ref={bar} className={styles.bar}>
        <nav className={styles.inner} aria-label="Primary">
          <a
            href={onHome ? "#top" : "/"}
            className={styles.brand}
            onClick={(e) => {
              if (!onHome) return;
              e.preventDefault();
              go("top");
            }}
            aria-label={onHome ? "SIMULACRUM — back to top" : "SIMULACRUM — home"}
          >
            <Logo />
          </a>

          <ul className={styles.links}>
            {navLinks.map((l, i) => (
              <li key={l.id}>
                <a
                  href={sectionHref(l.id, onHome)}
                  onClick={(e) => {
                    if (!onHome) return;
                    e.preventDefault();
                    go(l.id);
                  }}
                  className={styles.link}
                >
                  <span className={styles.linkNum}>{String(i + 1).padStart(2, "0")}</span>
                  {l.label}
                </a>
              </li>
            ))}
            {navPages.map((pg) => (
              <li key={pg.href} className={styles.pageItem}>
                <a
                  href={pg.href}
                  className={styles.link}
                  aria-current={pathname.startsWith(pg.href.replace(/\/$/, "")) ? "page" : undefined}
                >
                  {pg.label}
                </a>
              </li>
            ))}
          </ul>

          <div className={styles.actions}>
            <ThemeToggle />
            <a href={site.appUrl} className={`${ui.pill} ${styles.enter}`} rel="noopener">
              <span>Enter</span>
            </a>
            <button
              ref={menuBtn}
              type="button"
              className={`${ui.iconBtn} ${styles.menuBtn}`}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((o) => !o)}
            >
              <span className={styles.burger} data-open={open} aria-hidden="true">
                <i />
                <i />
              </span>
            </button>
          </div>
        </nav>
      </header>
      <MobileMenu open={open} onClose={close} onNavigate={go} onHome={onHome} />
    </>
  );
}
