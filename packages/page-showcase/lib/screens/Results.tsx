import * as styles from "../showcase.module.less";

const WPM_SEQ = [
  40, 46, 52, 49, 58, 61, 60, 64, 63, 66, 68, 67, 70, 69, 71, 68,
];
const MIN = 38;
const MAX = 72;

/** 3a — the results screen shown right after a test. */
export function Results() {
  return (
    <section
      className={styles.screen}
      style={{ maxInlineSize: 720, marginInline: "auto" }}
    >
      <header className={styles.screenHeader}>
        <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
          <span className={styles.metaLabel}>LESSON COMPLETE · HOME ROW 4</span>
          <span className={styles.h2} style={{ fontSize: 22 }}>
            Nice run.
          </span>
        </div>
        <span
          className={`${styles.pill} ${styles.pillAccent}`}
          style={{ fontSize: 14, fontWeight: 700 }}
        >
          +180 XP
        </span>
      </header>

      <div className={styles.resultsBody}>
        <div className={`${styles.surface} ${styles.resultsHero}`}>
          <span className={styles.bigNum}>68</span>
          <span className={styles.metaLabel} style={{ letterSpacing: 2 }}>
            WPM
          </span>
          <span
            className={styles.mono}
            style={{
              marginBlockStart: 8,
              fontSize: 12,
              fontWeight: 600,
              color: "#ffb27a",
            }}
          >
            ↑ 6 new best
          </span>
        </div>

        <div className={styles.resultsRight}>
          <div className={styles.cardRow}>
            {[
              ["97%", "ACCURACY"],
              ["0:24", "TIME"],
              ["3", "MISSES"],
            ].map(([value, label]) => (
              <div key={label} className={styles.surface} style={{ flex: 1 }}>
                <div className={styles.statValue}>{value}</div>
                <div className={styles.metaLabel}>{label}</div>
              </div>
            ))}
          </div>

          <div className={styles.surface}>
            <div className={styles.metaLabel} style={{ marginBlockEnd: 12 }}>
              WPM OVER TIME
            </div>
            <div className={styles.sparkline}>
              {WPM_SEQ.map((v, i) => (
                <div
                  key={i}
                  className={styles.sparkBar}
                  style={{ blockSize: `${((v - MIN) / (MAX - MIN)) * 100}%` }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      <div style={{ padding: "0 2rem 1.375rem" }}>
        <div
          className={styles.surface}
          style={{ display: "flex", alignItems: "center", gap: 16 }}
        >
          <span className={styles.metaLabel}>KEYS TO DRILL</span>
          <div className={styles.drillChips}>
            <span className={styles.drillChip}>g</span>
            <span className={styles.drillChip}>;</span>
            <span className={`${styles.drillChip} ${styles.drillChipWarn}`}>
              h
            </span>
          </div>
        </div>
      </div>

      <div style={{ display: "flex", gap: 12, padding: "0 2rem 1.75rem" }}>
        <button
          type="button"
          className={`${styles.btn} ${styles.btnGhost}`}
          style={{ flex: 1 }}
        >
          ↺ Retry
        </button>
        <button
          type="button"
          className={`${styles.btn} ${styles.btnAccent}`}
          style={{ flex: 2 }}
        >
          Next lesson →
        </button>
      </div>
    </section>
  );
}
