import { LocalDate, type Result, useResults } from "@typeblind/result";
import { FormattedMessage, useIntl } from "react-intl";
import * as styles from "./AchievementsSection.module.less";

/** The number of distinct text types (generated, natural, numbers, code). */
const BASICS_COUNT = 4;

type Achievement = {
  readonly icon: string;
  readonly title: string;
  readonly desc: string;
  /** Current progress towards the goal. */
  readonly current: number;
  /** The goal value; the achievement is unlocked once `current >= target`. */
  readonly target: number;
};

export function AchievementsSection() {
  const { formatMessage } = useIntl();
  const { results } = useResults();

  let topSpeed = 0;
  let topAccuracy = 0;
  let totalChars = 0;
  let afterMidnight = false;
  const textTypes = new Set<string>();
  for (const result of results) {
    topSpeed = Math.max(topSpeed, result.speed);
    topAccuracy = Math.max(topAccuracy, result.accuracy);
    totalChars += result.length;
    if (new Date(result.timeStamp).getHours() < 5) {
      afterMidnight = true;
    }
    textTypes.add(result.textType.id);
  }
  const topWpm = Math.round(topSpeed / 5);
  const topAccuracyPct = Math.round(topAccuracy * 100);
  const words = Math.floor(totalChars / 5);
  const streak = longestDayStreak(results);

  const achievements: Achievement[] = [
    {
      icon: "🔥",
      title: formatMessage({
        id: "achievement.weekWarrior.name",
        defaultMessage: "Week Warrior",
      }),
      desc: formatMessage({
        id: "achievement.weekWarrior.desc",
        defaultMessage: "7-day streak",
      }),
      current: streak,
      target: 7,
    },
    {
      icon: "🎯",
      title: formatMessage({
        id: "achievement.sharpshooter.name",
        defaultMessage: "Sharpshooter",
      }),
      desc: formatMessage({
        id: "achievement.sharpshooter.desc",
        defaultMessage: "99% accuracy run",
      }),
      current: topAccuracyPct,
      target: 99,
    },
    {
      icon: "🌙",
      title: formatMessage({
        id: "achievement.nightOwl.name",
        defaultMessage: "Night Owl",
      }),
      desc: formatMessage({
        id: "achievement.nightOwl.desc",
        defaultMessage: "Typed after midnight",
      }),
      current: afterMidnight ? 1 : 0,
      target: 1,
    },
    {
      icon: "✋",
      title: formatMessage({
        id: "achievement.noPeeking.name",
        defaultMessage: "No Peeking",
      }),
      desc: formatMessage({
        id: "achievement.noPeeking.desc",
        defaultMessage: "500 words fully blind",
      }),
      current: words,
      target: 500,
    },
    {
      icon: "⚡",
      title: formatMessage({
        id: "achievement.speedDemon.name",
        defaultMessage: "Speed Demon",
      }),
      desc: formatMessage({
        id: "achievement.speedDemon.desc",
        defaultMessage: "Reach 70 WPM",
      }),
      current: topWpm,
      target: 70,
    },
    {
      icon: "💯",
      title: formatMessage({
        id: "achievement.century.name",
        defaultMessage: "Century",
      }),
      desc: formatMessage({
        id: "achievement.century.desc",
        defaultMessage: "Type at 100 WPM",
      }),
      current: topWpm,
      target: 100,
    },
    {
      icon: "📚",
      title: formatMessage({
        id: "achievement.scholar.name",
        defaultMessage: "Scholar",
      }),
      desc: formatMessage({
        id: "achievement.scholar.desc",
        defaultMessage: "Finish all Basics",
      }),
      current: textTypes.size,
      target: BASICS_COUNT,
    },
    {
      icon: "🏁",
      title: formatMessage({
        id: "achievement.firstBlood.name",
        defaultMessage: "First Blood",
      }),
      desc: formatMessage({
        id: "achievement.firstBlood.desc",
        defaultMessage: "Win your first race",
      }),
      current: 0,
      target: 1,
    },
  ];

  const unlockedCount = achievements.filter(
    (a) => a.current >= a.target,
  ).length;

  return (
    <section className={styles.board}>
      <header className={styles.header}>
        <h2 className={styles.caption}>
          <FormattedMessage
            id="profile.achievements.caption"
            defaultMessage="Achievements"
          />
        </h2>
        <span className={styles.count}>
          <FormattedMessage
            id="profile.achievements.count"
            defaultMessage="{unlocked} / {total} unlocked"
            values={{ unlocked: unlockedCount, total: achievements.length }}
          />
        </span>
      </header>

      <div className={styles.grid}>
        {achievements.map((a) => {
          const unlocked = a.current >= a.target;
          const showBar = !unlocked && a.target > 1;
          const percent = Math.min(
            100,
            Math.round((a.current / a.target) * 100),
          );
          return (
            <div
              key={a.title}
              className={cx(styles.card, !unlocked && styles.cardLocked)}
            >
              <div className={styles.head}>
                <div
                  className={cx(styles.icon, !unlocked && styles.iconLocked)}
                >
                  {a.icon}
                </div>
                <span
                  className={cx(
                    styles.status,
                    !unlocked && styles.statusLocked,
                  )}
                >
                  {unlocked ? (
                    <FormattedMessage
                      id="profile.achievements.unlocked"
                      defaultMessage="Unlocked"
                    />
                  ) : (
                    `${Math.min(a.current, a.target)} / ${a.target}`
                  )}
                </span>
              </div>
              <div>
                <div className={styles.title}>{a.title}</div>
                <div className={styles.desc}>{a.desc}</div>
              </div>
              {showBar && (
                <div className={styles.bar}>
                  <div
                    className={styles.barFill}
                    style={{ inlineSize: `${percent}%` }}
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

function cx(...names: (string | false | undefined)[]): string {
  return names.filter(Boolean).join(" ");
}

/** Returns the length of the longest run of consecutive practice days. */
function longestDayStreak(results: readonly Result[]): number {
  const byDay = new Map<string, LocalDate>();
  for (const { timeStamp } of results) {
    const date = new LocalDate(timeStamp);
    byDay.set(date.value, date);
  }
  const days = [...byDay.values()].sort((a, b) => a.timeStamp - b.timeStamp);
  let best = 0;
  let run = 0;
  let prev: LocalDate | null = null;
  for (const day of days) {
    run =
      prev != null && day.timeStamp === prev.plusDays(1).timeStamp
        ? run + 1
        : 1;
    best = Math.max(best, run);
    prev = day;
  }
  return best;
}
