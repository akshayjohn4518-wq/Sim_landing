import Image from "next/image";
import { productShots, type ProductShotKey } from "@/content/product";
import styles from "./frame.module.css";

/**
 * A product surface. Shows the real screenshot when one is listed in
 * content/product.ts; otherwise a clearly-labelled abstract placeholder made of
 * shapes only (no fake UI text), so nothing reads as a fabricated screenshot.
 */
export function ScreenshotFrame({
  shot,
  sizes = "(min-width: 1024px) 60vw, 100vw",
  className = "",
  innerRef,
}: {
  shot: ProductShotKey;
  sizes?: string;
  className?: string;
  innerRef?: React.Ref<HTMLDivElement>;
}) {
  const s = productShots[shot];
  const real = Boolean(s.src);
  return (
    <div className={`${styles.frame} ${className}`} data-shot={shot}>
      <div className={styles.bar} aria-hidden="true">
        <span className={styles.dots}>
          <i />
          <i />
          <i />
        </span>
        <span className={`label ${styles.barTitle}`}>SIMULACRUM / {s.title}</span>
        {!real && <span className={`label ${styles.pending}`}>Screenshot pending</span>}
      </div>
      <div className={styles.viewport} ref={innerRef} data-anim="frame-inner">
        {real ? (
          <Image src={s.src!} alt={s.alt} fill sizes={sizes} style={{ objectFit: "cover", objectPosition: "62% 0%" }} />
        ) : (
          <div className={styles.placeholder} role="img" aria-label={`Placeholder for the ${s.title} screenshot`}>
            <Schematic shot={shot} />
          </div>
        )}
      </div>
    </div>
  );
}

/** Abstract layout hints per surface — blocks and rules, no text. */
function Schematic({ shot }: { shot: ProductShotKey }) {
  const b = styles.block;
  switch (shot) {
    case "board":
      return (
        <div className={styles.cols}>
          {[4, 3, 5, 2].map((n, c) => (
            <div key={c} className={styles.col}>
              <span className={styles.head} />
              {Array.from({ length: n }).map((_, i) => (
                <span key={i} className={b} style={{ height: `${18 + ((i * 7 + c * 5) % 14)}%` }} />
              ))}
            </div>
          ))}
        </div>
      );
    case "kt":
      return (
        <div className={styles.split}>
          <div className={styles.side}>
            {Array.from({ length: 7 }).map((_, i) => (
              <span key={i} className={styles.rule} style={{ width: `${60 + ((i * 13) % 35)}%`, opacity: i === 2 ? 1 : 0.5 }} />
            ))}
          </div>
          <div className={styles.doc}>
            <span className={styles.title} />
            {Array.from({ length: 9 }).map((_, i) => (
              <span key={i} className={styles.rule} style={{ width: `${70 + ((i * 17) % 30)}%` }} />
            ))}
            <span className={b} style={{ height: "22%" }} />
          </div>
        </div>
      );
    case "meetings":
      return (
        <div className={styles.meet}>
          {Array.from({ length: 4 }).map((_, i) => (
            <span key={i} className={styles.tile}>
              <i className={styles.avatar} />
            </span>
          ))}
          <span className={styles.meetBar} />
        </div>
      );
    case "workspace":
    case "repository":
      return (
        <div className={styles.split}>
          <div className={styles.side}>
            {Array.from({ length: 9 }).map((_, i) => (
              <span key={i} className={styles.rule} style={{ width: `${40 + ((i * 23) % 50)}%`, marginLeft: `${(i % 3) * 10}%` }} />
            ))}
          </div>
          <div className={styles.code}>
            {Array.from({ length: 14 }).map((_, i) => (
              <span
                key={i}
                className={`${styles.rule} ${shot === "repository" && (i === 5 || i === 6) ? styles.diff : ""}`}
                style={{ width: `${20 + ((i * 29) % 70)}%`, marginLeft: `${((i * 3) % 4) * 6}%` }}
              />
            ))}
          </div>
        </div>
      );
    case "chat":
    case "notifications":
      return (
        <div className={styles.feed}>
          {Array.from({ length: 6 }).map((_, i) => (
            <span key={i} className={`${styles.msg} ${shot === "chat" && i % 2 ? styles.msgR : ""}`}>
              <i className={styles.avatar} />
              <span className={styles.rule} style={{ width: `${45 + ((i * 19) % 40)}%` }} />
            </span>
          ))}
        </div>
      );
    case "sandbox":
      return (
        <div className={styles.checks}>
          {Array.from({ length: 6 }).map((_, i) => (
            <span key={i} className={styles.check}>
              <i className={`${styles.dot} ${i === 4 ? styles.dotOff : ""}`} />
              <span className={styles.rule} style={{ width: `${35 + ((i * 21) % 45)}%` }} />
            </span>
          ))}
        </div>
      );
  }
}
