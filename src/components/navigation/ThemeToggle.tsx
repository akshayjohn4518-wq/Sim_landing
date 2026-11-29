"use client";

import { useTheme } from "@/hooks/useTheme";
import styles from "../ui/ui.module.css";

export function ThemeToggle({ className = "" }: { className?: string }) {
  const { theme, toggle } = useTheme();
  const next = theme === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      className={`${styles.iconBtn} ${className}`}
      onClick={(e) => {
        // Ink spreads from the centre of this exact button.
        const r = e.currentTarget.getBoundingClientRect();
        toggle({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
      }}
      aria-label={theme ? `Switch to ${next} theme` : "Toggle colour theme"}
      title={theme ? `Switch to ${next} theme` : "Toggle colour theme"}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="8.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
        {/* Half-filled disc: the filled side flips with the theme. */}
        <path
          d={theme === "dark" ? "M12 3.75a8.25 8.25 0 0 0 0 16.5z" : "M12 3.75a8.25 8.25 0 0 1 0 16.5z"}
          fill="currentColor"
        />
      </svg>
    </button>
  );
}
