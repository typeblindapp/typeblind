import {
  type DailyStatsMap,
  type LocalDate,
  type SummaryStats,
} from "@typeblind/result";
import { FormattedMessage } from "react-intl";
import * as styles from "./WeeklyProgressSection.module.less";

const DAY_LABELS = ["M", "T", "W", "T", "F", "S", "S"] as const;

/** Average WPM across the days of a week (Mon start), ignoring empty days. */
function weekAvgWpm(dailyStatsMap: DailyStatsMap, monday: LocalDate): number {
  let sum = 0;
  let count = 0;
  for (let i = 0; i < 7; i++) {
    const { avg } = dailyStatsMap.get(monday.plusDays(i)).stats.speed;
    if (avg > 0) {
      sum += avg / 5;
      count += 1;
    }
  }
  return count > 0 ? sum / count : 0;
}

/**
 * The weekly-progress block for the profile: a row of headline stat cards
 * (avg WPM with a week-over-week trend, accuracy, time typed) plus a "This
 * week" bar chart of the average WPM per day, today highlighted. All derived
 * from the same data as the Practice Calendar.
 */
export function WeeklyProgressSection({
  dailyStatsMap,
  stats,
}: {
  dailyStatsMap: DailyStatsMap;
  stats: SummaryStats;
}) {
  const today = dailyStatsMap.today.date;
  const monday = today.minusDays(today.dayOfWeek - 1);
  const week = DAY_LABELS.map((label, i) => {
    const date = monday.plusDays(i);
    const { avg } = dailyStatsMap.get(date).stats.speed;
    return {
      label,
      wpm: avg > 0 ? Math.round(avg / 5) : 0,
      isToday: date.value === today.value,
    };
  });
  const max = Math.max(1, ...week.map((d) => d.wpm));

  const avgWpm = stats.speed.avg > 0 ? Math.round(stats.speed.avg / 5) : 0;
  const accuracy =
    stats.accuracy.avg > 0 ? Math.round(stats.accuracy.avg * 100) : 0;
  const hours = (stats.time / 3_600_000).toFixed(1);

  // Week-over-week trend of the average WPM (this week vs. the previous one).
  const thisWeek = weekAvgWpm(dailyStatsMap, monday);
  const lastWeek = weekAvgWpm(dailyStatsMap, monday.minusDays(7));
  const trend =
    lastWeek > 0 && thisWeek > 0
      ? Math.round(((thisWeek - lastWeek) / lastWeek) * 100)
      : null;

  return (
    <>
      <div className={styles.stats}>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>
            <FormattedMessage
              id="profile.weeklyProgress.avgWpm"
              defaultMessage="Avg WPM"
            />
          </div>
          <div className={styles.statValue}>
            {avgWpm}
            {trend != null && trend !== 0 && (
              <span className={styles.trend}>
                {trend > 0 ? "↑" : "↓"} {Math.abs(trend)}%
              </span>
            )}
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statLabel}>
            <FormattedMessage
              id="profile.weeklyProgress.accuracy"
              defaultMessage="Accuracy"
            />
          </div>
          <div className={styles.statValue}>{accuracy}%</div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statLabel}>
            <FormattedMessage
              id="profile.weeklyProgress.timeTyped"
              defaultMessage="Time typed"
            />
          </div>
          <div className={styles.statValue}>
            {hours}
            <span className={styles.statUnit}>h</span>
          </div>
        </div>
      </div>

      <div className={styles.card}>
        <div className={styles.head}>
          <span className={styles.title}>
            <FormattedMessage
              id="profile.weeklyProgress.title"
              defaultMessage="This week"
            />
          </span>
          <span className={styles.unit}>WPM</span>
        </div>
        <div className={styles.chart}>
          {week.map((d, i) => (
            <div key={i} className={styles.col}>
              <div className={styles.value}>{d.wpm > 0 ? d.wpm : ""}</div>
              <div className={styles.barTrack}>
                <div
                  className={
                    d.isToday ? `${styles.bar} ${styles.barToday}` : styles.bar
                  }
                  style={{ blockSize: `${(d.wpm / max) * 100}%` }}
                />
              </div>
              <span className={styles.day}>{d.label}</span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
