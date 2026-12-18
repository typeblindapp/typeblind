import { Keyboard } from "../Keyboard.tsx";
import { Passage } from "../Passage.tsx";
import * as styles from "../showcase.module.less";
import { Wordmark } from "../Wordmark.tsx";

const TEXT = "the still hands find each key by touch, never by sight.";
const TYPED = 18;
const ERRORS = new Set([11]);

/** 1c — the core gamified practice screen. */
export function Practice() {
  const nextKey = TEXT[TYPED] ?? "";
  return (
    <section className={styles.screen}>
      <header className={styles.screenHeader}>
        <Wordmark />
        <div className={styles.headerControls}>
          <span className={`${styles.pill} ${styles.pillStreak}`}>
            <span className={styles.flame}>🔥</span> 12 days
          </span>
          <span className={styles.level}>
            <span className={styles.levelAvatar}>7</span>
            <span className={styles.levelMeta}>
              <span className={styles.levelText}>LVL 7 · 640/900 XP</span>
              <span className={styles.track} style={{ inlineSize: 120 }}>
                <span
                  className={styles.trackFill}
                  style={{ inlineSize: "71%" }}
                />
              </span>
            </span>
          </span>
          <button type="button" className={styles.iconBtn}>
            ☾
          </button>
          <button type="button" className={styles.iconBtn}>
            ⚙
          </button>
        </div>
      </header>

      <div className={styles.statRow}>
        <div className={styles.statCell}>
          <span className={`${styles.statBig} ${styles.statBigAccent}`}>
            68
          </span>
          <span className={styles.metaLabel}>WPM</span>
        </div>
        <div className={styles.vdiv} />
        <div className={styles.statCell}>
          <span className={styles.statBig}>
            97
            <span style={{ fontSize: 18, color: "var(--secondary-f1)" }}>
              %
            </span>
          </span>
          <span className={styles.metaLabel}>ACCURACY</span>
        </div>
        <div className={styles.vdiv} />
        <div className={styles.statCell}>
          <span className={styles.statBig}>0:24</span>
          <span className={styles.metaLabel}>TIME</span>
        </div>
        <div className={styles.vdiv} />
        <div className={styles.statCell}>
          <span className={styles.statBig}>Home row</span>
          <span className={styles.metaLabel}>LESSON 4/12</span>
        </div>
      </div>

      <div style={{ padding: "2.75rem 4.375rem 2.125rem" }}>
        <Passage text={TEXT} typed={TYPED} errors={ERRORS} />
      </div>

      <div style={{ padding: "0.375rem 2.5rem 1.25rem" }}>
        <Keyboard nextKey={nextKey} />
      </div>
    </section>
  );
}
