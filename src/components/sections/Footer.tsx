"use client";

import { footer } from "@/content/copy";
import { usePathname } from "next/navigation";
import { navLinks, navPages, sectionHref, site } from "@/config/site";
import { scrollToTarget } from "@/lib/scroll";
import { LogoMark } from "../ui/Logo";
import s from "./footer.module.css";

/**
 * Footer: identity, parent-company attribution, section navigation, product
 * access and legal. Only real destinations are linked: the app, its privacy
 * policy, and a contact link when NEXT_PUBLIC_CONTACT_URL is configured.
 */
export function Footer() {
  const year = new Date().getFullYear();
  const onHome = usePathname() === "/";
  const go = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    if (!onHome) return;
    e.preventDefault();
    scrollToTarget(`#${id}`, { focus: true });
  };

  return (
    <div className={`scope-dark ${s.wrap}`}>
    <footer className={`container ${s.footer}`}>
      <div className={s.top}>
        <div className={s.brand}>
          <span className={s.mark}>
            <LogoMark size={22} />
            <span className={s.name}>SIMULACRUM</span>
          </span>
          <p className="label muted">{footer.parent}</p>
        </div>

        <nav aria-label="Footer — explore" className={s.col}>
          <p className={`label ${s.colTitle}`}>{footer.explore}</p>
          <ul>
            {navLinks.map((l) => (
              <li key={l.id}>
                <a href={sectionHref(l.id, onHome)} onClick={(e) => go(e, l.id)}>
                  {l.label}
                </a>
              </li>
            ))}
            {navPages.map((pg) => (
              <li key={pg.href}>
                <a href={pg.href}>{pg.label}</a>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Footer — product" className={s.col}>
          <p className={`label ${s.colTitle}`}>{footer.product}</p>
          <ul>
            <li>
              <a href={site.appUrl} rel="noopener">
                {footer.enter} <span aria-hidden="true">↗</span>
              </a>
            </li>
            {site.contactUrl && (
              <li>
                <a href={site.contactUrl}>{footer.contact}</a>
              </li>
            )}
            <li>
              <a href={site.privacyUrl} rel="noopener">
                {footer.privacy} <span aria-hidden="true">↗</span>
              </a>
            </li>
            {[...site.legal, ...site.social].map((l) => (
              <li key={l.href}>
                <a href={l.href}>{l.label}</a>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className={s.bottom}>
        {/* The year can differ from build time (e.g. a site built in December, read in
            January); let the browser's value win without a hydration error. */}
        <p className="label muted" suppressHydrationWarning>
          © {year} SIMULACRUM · {site.parent}
        </p>
        <button type="button" className={`label ${s.top2}`} onClick={() => scrollToTarget("#top", { focus: true })}>
          {footer.top} <span aria-hidden="true">↑</span>
        </button>
      </div>
    </footer>
    </div>
  );
}
