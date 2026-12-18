import * as styles from "../showcase.module.less";
import { Wordmark } from "../Wordmark.tsx";

const WEEK = [
  { day: "M", v: 54 },
  { day: "T", v: 58 },
  { day: "W", v: 49 },
  { day: "T", v: 62 },
  { day: "F", v: 66 },
  { day: "S", v: 61 },
  { day: "S", v: 68 },
];
const WEEK_MAX = 72;

const NEXT_UP = [
  { k: "gh", name: "Index reaches", meta: "home row · 3 min" },
  { k: "we", name: "Top row intro", meta: "new · 4 min" },
  { k: "??", name: "Common words", meta: "words · 5 min" },
];

/** 3c — progress dashboard. */
export function Dashboard() {
  return (
    <section
      className={styles.screen}
      style={{ maxInlineSize: 920, marginInline: "auto" }}
    >
      <header className={styles.screenHeader}>
        <Wordmark size={19} />
        <div className={styles.headerControls}>
          <span className={`${styles.pill} ${styles.pillStreak}`}>
            <span className={styles.flame}>🔥</span> 12 days
          </span>
          <span
            className={styles.levelAvatar}
            style={{ inlineSize: 32, blockSize: 32 }}
          >
            7
          </span>
        </div>
      </header>

      <div className={styles.kpiGrid}>
        <div className={styles.surface}>
          <div className={styles.metaLabel}>AVG WPM</div>
          <div className={styles.kpiValue}>
            61{" "}
            <span
              style={{ fontSize: 13, fontWeight: 600, color: "var(--accent)" }}
            >
              ↑ 9%
            </span>
          </div>
        </div>
        <div className={styles.surface}>
          <div className={styles.metaLabel}>ACCURACY</div>
          <div className={styles.kpiValue}>96%</div>
        </div>
        <div className={styles.surface}>
          <div className={styles.metaLabel}>TIME TYPED</div>
          <div className={styles.kpiValue}>
            4.2
            <span style={{ fontSize: 15, color: "var(--secondary-f1)" }}>
              h
            </span>
          </div>
        </div>
      </div>

      <div className={styles.dashRow}>
        <div className={styles.surface}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline",
              marginBlockEnd: 16,
            }}
          >
            <span className={styles.settingTitle} style={{ fontSize: 13 }}>
              This week
            </span>
            <span className={styles.metaLabel}>WPM</span>
          </div>
          <div className={styles.weekChart}>
            {WEEK.map((d, i) => {
              const today = i === WEEK.length - 1;
              return (
                <div key={i} className={styles.weekCol}>
                  <div
                    className={styles.weekBar}
                    style={{
                      blockSize: `${(d.v / WEEK_MAX) * 100}%`,
                      background: today
                        ? "var(--accent)"
                        : "color-mix(in srgb, var(--accent) 28%, transparent)",
                    }}
                  />
                  <span className={styles.metaLabel}>{d.day}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className={styles.surface}>
          <div
            className={styles.settingTitle}
            style={{ fontSize: 13, marginBlockEnd: 14 }}
          >
            Next up
          </div>
          {NEXT_UP.map((l, i) => (
            <div
              key={i}
              className={styles.nextRow}
              style={
                i === NEXT_UP.length - 1
                  ? { borderBlockEnd: "none" }
                  : undefined
              }
            >
              <span className={styles.keyChip}>{l.k}</span>
              <div style={{ flex: 1 }}>
                <div className={styles.settingTitle} style={{ fontSize: 13 }}>
                  {l.name}
                </div>
                <div className={styles.lessonKeys}>{l.meta}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
