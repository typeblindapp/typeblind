import { clsx } from "clsx";
import { fingerColor } from "../keys.ts";
import * as styles from "../showcase.module.less";
import { Wordmark } from "../Wordmark.tsx";

const HOME = "asdfghjkl".split("");
const BUMPS = new Set(["f", "j"]);

/** 3b — onboarding: find the home row by feel. */
export function Onboarding() {
  return (
    <section
      className={styles.screen}
      style={{ maxInlineSize: 560, marginInline: "auto" }}
    >
      <header className={styles.screenHeader}>
        <Wordmark size={17} />
        <div className={styles.segbar}>
          <span className={`${styles.seg} ${styles.segFilled}`} />
          <span className={`${styles.seg} ${styles.segFilled}`} />
          <span className={styles.seg} />
          <span className={styles.seg} />
        </div>
        <span className={styles.metaLabel}>2 / 4</span>
      </header>

      <div style={{ padding: "2.125rem 2.5rem 1.25rem", textAlign: "center" }}>
        <h2 className={styles.h2} style={{ fontSize: 26, marginBlockEnd: 8 }}>
          Feel the two bumps
        </h2>
        <p
          className={styles.lead}
          style={{ maxInlineSize: 380, margin: "0 auto", fontSize: 14 }}
        >
          Rest your left index on <b style={{ color: "var(--accent)" }}>F</b>{" "}
          and right index on <b style={{ color: "var(--accent)" }}>J</b>. Those
          little ridges are your anchors — no looking needed.
        </p>
      </div>

      <div className={styles.homeRow}>
        {HOME.map((k) => {
          const active = BUMPS.has(k);
          return (
            <div
              key={k}
              className={clsx(styles.homeKey, active && styles.homeKeyActive)}
              style={
                active ? {} : { borderBlockEndColor: `var(${fingerColor(k)})` }
              }
            >
              {k}
              {active && <span className={styles.bump} />}
            </div>
          );
        })}
      </div>

      <div
        style={{
          display: "flex",
          gap: 12,
          padding: "1.375rem 1.875rem 1.875rem",
        }}
      >
        <button type="button" className={`${styles.btn} ${styles.btnGhost}`}>
          Back
        </button>
        <button
          type="button"
          className={`${styles.btn} ${styles.btnAccent}`}
          style={{ flex: 1 }}
        >
          Got it, continue →
        </button>
      </div>
    </section>
  );
}
