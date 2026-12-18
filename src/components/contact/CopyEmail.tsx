"use client";

import { useState } from "react";
import { contact } from "@/content/contact";
import s from "./contact.module.css";

/** The address as text plus a copy button, for people whose mail app doesn't open. */
export function CopyEmail() {
  const [done, setDone] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(contact.email);
      setDone(true);
      window.setTimeout(() => setDone(false), 2000);
    } catch {
      // Clipboard blocked: the address is still visible and selectable.
    }
  };

  return (
    <div className={s.copyRow}>
      <span className={s.address}>{contact.email}</span>
      <button type="button" className={`label ${s.copy}`} onClick={copy} data-done={done}>
        {done ? contact.copied : contact.copy}
      </button>
      <span className="sr-only" role="status" aria-live="polite">
        {done ? `${contact.email} copied` : ""}
      </span>
    </div>
  );
}
