import styles from "./ui.module.css";

/** "01 / THE IDEA" → numbered chapter marker with a rule. */
export function ChapterLabel({ text, className = "" }: { text: string; className?: string }) {
  const [num, ...rest] = text.split("/").map((s) => s.trim());
  const name = rest.join(" / ");
  return (
    <p className={`label ${styles.chapter} ${className}`} data-anim="chapter">
      {name ? (
        <>
          <span className={styles.chapterNum}>{num}</span>
          <span className={styles.chapterRule} aria-hidden="true" />
          <span>{name}</span>
        </>
      ) : (
        <span>{num}</span>
      )}
    </p>
  );
}
