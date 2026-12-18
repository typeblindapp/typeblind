import { clsx } from "clsx";
import * as styles from "../showcase.module.less";

type Ach = {
  icon: string;
  title: string;
  desc: string;
  unlocked: boolean;
  cur?: number;
  goal?: number;
};

const ACHIEVEMENTS: Ach[] = [
  { icon: "🔥", title: "Week Warrior", desc: "7-day streak", unlocked: true },
  {
    icon: "🎯",
    title: "Sharpshooter",
    desc: "99% accuracy run",
    unlocked: true,
  },
  {
    icon: "🌙",
    title: "Night Owl",
    desc: "Typed after midnight",
    unlocked: true,
  },
  {
    icon: "🧤",
    title: "No Peeking",
    desc: "500 words fully blind",
    unlocked: true,
  },
  {
    icon: "⚡",
    title: "Speed Demon",
    desc: "Reach 70 WPM",
    unlocked: false,
    cur: 68,
    goal: 70,
  },
  {
    icon: "💯",
    title: "Century",
    desc: "Type at 100 WPM",
    unlocked: false,
    cur: 68,
    goal: 100,
  },
  {
    icon: "📚",
    title: "Scholar",
    desc: "Finish all Basics",
    unlocked: false,
    cur: 3,
    goal: 4,
  },
  {
    icon: "🏁",
    title: "First Blood",
    desc: "Win your first race",
    unlocked: false,
    cur: 0,
    goal: 1,
  },
];

/** 4a — achievements grid. */
export function Achievements() {
  const unlocked = ACHIEVEMENTS.filter((a) => a.unlocked).length;
  return (
    <section
      className={styles.screen}
      style={{ maxInlineSize: 840, marginInline: "auto" }}
    >
      <header className={styles.screenHeader}>
        <h2 className={styles.h2}>Achievements</h2>
        <span
          className={styles.mono}
          style={{ fontSize: 13, fontWeight: 600, color: "var(--accent)" }}
        >
          {unlocked} / {ACHIEVEMENTS.length} unlocked
        </span>
      </header>

      <div className={styles.achGrid}>
        {ACHIEVEMENTS.map((a) => {
          const showBar = !a.unlocked && (a.goal ?? 0) > 1;
          return (
            <div
              key={a.title}
              className={clsx(
                styles.achCard,
                !a.unlocked && styles.achCardLocked,
              )}
            >
              <div className={styles.achHead}>
                <div
                  className={clsx(
                    styles.achIcon,
                    !a.unlocked && styles.achIconLocked,
                  )}
                >
                  {a.icon}
                </div>
                <span
                  className={clsx(
                    styles.achFoot,
                    !a.unlocked && styles.achFootLocked,
                  )}
                >
                  {a.unlocked ? "Unlocked" : `${a.cur} / ${a.goal}`}
                </span>
              </div>
              <div>
                <div className={styles.achTitle}>{a.title}</div>
                <div className={styles.achDesc}>{a.desc}</div>
              </div>
              {showBar && (
                <div className={styles.lessonBar}>
                  <div
                    className={styles.lessonBarFill}
                    style={{
                      inlineSize: `${Math.round(((a.cur ?? 0) / (a.goal ?? 1)) * 100)}%`,
                    }}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
