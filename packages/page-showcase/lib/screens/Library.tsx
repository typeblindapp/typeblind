import { clsx } from "clsx";
import { useState } from "react";
import * as styles from "../showcase.module.less";

type State = "done" | "current" | "locked";

const LESSONS: {
  num: string;
  title: string;
  keys: string;
  prog: number;
  state: State;
}[] = [
  {
    num: "01",
    title: "Home keys",
    keys: "a s d f j k l ;",
    prog: 100,
    state: "done",
  },
  {
    num: "02",
    title: "Index reaches",
    keys: "g h reaches",
    prog: 100,
    state: "done",
  },
  {
    num: "03",
    title: "Top row",
    keys: "q w e r t y",
    prog: 100,
    state: "done",
  },
  {
    num: "04",
    title: "Home row drills",
    keys: "asdf jkl; combos",
    prog: 60,
    state: "current",
  },
  {
    num: "05",
    title: "Bottom row",
    keys: "z x c v b n m",
    prog: 0,
    state: "locked",
  },
  {
    num: "06",
    title: "Full alphabet",
    keys: "all 26 letters",
    prog: 0,
    state: "locked",
  },
];

const FILTERS = ["Basics", "Words", "Code", "Numbers"];
const badge = { done: "✓", current: "▶", locked: "🔒" } as const;

/** 3d — lesson library / curriculum. */
export function Library() {
  const [active, setActive] = useState("Basics");
  return (
    <section
      className={styles.screen}
      style={{ maxInlineSize: 860, marginInline: "auto" }}
    >
      <div style={{ padding: "1.375rem 1.75rem 1rem" }}>
        <h2 className={styles.h2}>Curriculum</h2>
        <div className={styles.chips}>
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              className={clsx(styles.chip, active === f && styles.chipActive)}
              onClick={() => setActive(f)}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.lessonGrid}>
        {LESSONS.map((c) => {
          const current = c.state === "current";
          const locked = c.state === "locked";
          return (
            <div
              key={c.num}
              className={clsx(
                styles.lessonCard,
                current && styles.lessonCardCurrent,
                locked && styles.lessonCardLocked,
              )}
            >
              <div className={styles.lessonHead}>
                <span
                  className={styles.mono}
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    color: current ? "var(--accent)" : "var(--secondary-f1)",
                  }}
                >
                  {c.num}
                </span>
                <span style={{ fontSize: 14 }}>{badge[c.state]}</span>
              </div>
              <div
                className={clsx(
                  styles.lessonTitle,
                  locked && styles.lessonTitleLocked,
                )}
              >
                {c.title}
              </div>
              <div className={styles.lessonKeys}>{c.keys}</div>
              <div className={styles.lessonBar}>
                <div
                  className={styles.lessonBarFill}
                  style={{ inlineSize: `${c.prog}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
