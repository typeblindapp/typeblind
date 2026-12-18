import { clsx } from "clsx";
import { useEffect, useState } from "react";
import { Passage } from "../Passage.tsx";
import * as styles from "../showcase.module.less";

const TEXT = "the fox darts past the lazy sleeping dog by noon.";

const RACERS = [
  { name: "You", pct: 62, wpm: 68, pos: 1, you: true },
  { name: "mia_k", pct: 55, wpm: 62, pos: 2, you: false },
  { name: "dev_7", pct: 47, wpm: 53, pos: 3, you: false },
  { name: "guest", pct: 39, wpm: 44, pos: 4, you: false },
];

/** 4b — race mode; lanes animate to their live progress and the clock ticks. */
export function Race() {
  const [live, setLive] = useState(false);
  const [seconds, setSeconds] = useState(18);

  useEffect(() => {
    // Kick the lane fills off zero on the next frame so they animate in.
    const raf = requestAnimationFrame(() => setLive(true));
    const timer = setInterval(() => {
      setSeconds((s) => (s <= 0 ? 18 : s - 1));
    }, 1000);
    return () => {
      cancelAnimationFrame(raf);
      clearInterval(timer);
    };
  }, []);

  const typed = TEXT.indexOf("l", 18); // caret sits on the first pending "l"

  return (
    <section
      className={styles.screen}
      style={{ maxInlineSize: 720, marginInline: "auto" }}
    >
      <header className={styles.screenHeader}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 18 }}>🏁</span>
          <h2 className={styles.h2} style={{ fontSize: 20 }}>
            Race · 4 racers
          </h2>
        </div>
        <span className={`${styles.pill} ${styles.pillAccent}`}>
          0:{String(seconds).padStart(2, "0")} left
        </span>
      </header>

      <div style={{ padding: "1.5rem 1.75rem 0.5rem" }}>
        <Passage text={TEXT} typed={typed} className={styles.mono} />
      </div>

      <div className={styles.raceLanes}>
        {RACERS.map((r) => (
          <div
            key={r.name}
            className={clsx(styles.raceLane, r.you && styles.raceLaneMe)}
          >
            <span
              className={clsx(styles.raceAvatar, r.you && styles.raceAvatarMe)}
            >
              {r.name[0]!.toUpperCase()}
            </span>
            <div className={styles.raceWho}>
              <div className={styles.raceName}>{r.name}</div>
              <div className={styles.raceWpm}>{r.wpm} wpm</div>
            </div>
            <div className={styles.raceTrack}>
              <div
                className={styles.raceFill}
                style={{ inlineSize: live ? `${r.pct}%` : "0%" }}
              />
            </div>
            <span className={clsx(styles.racePos, r.you && styles.racePosMe)}>
              #{r.pos}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
