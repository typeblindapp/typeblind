import { useSettings } from "@typeblind/settings";
import { memo, type ReactNode } from "react";
import { FormattedMessage } from "react-intl";
import { isCourseActive, type Progression } from "./state/index.ts";
import * as styles from "./StreakLevel.module.less";

/**
 * The streak + level widget (design mockup 1c), driven by the user's real
 * progression: lesson progress on the left, then a day-streak pill and a violet
 * level badge with an XP bar on the right.
 */
export const StreakLevel = memo(function StreakLevel({
  progression: { lessonsCompleted, streakDays, level, levelXp, levelGoal },
}: {
  readonly progression: Progression;
}): ReactNode {
  const { settings } = useSettings();
  const pct = levelGoal > 0 ? Math.min(100, (levelXp / levelGoal) * 100) : 0;
  // During the intro course a running lesson number is noise: the course has its
  // own "step N of 6" progress, and the count would keep climbing across it.
  const inCourse = isCourseActive(settings);
  return (
    <div className={styles.row}>
      <span className={styles.lesson}>
        <span className={styles.lessonLabel}>
          <FormattedMessage id="t_Lesson" defaultMessage="Lesson" />
        </span>
        <span className={styles.lessonValue}>
          {inCourse ? (
            <FormattedMessage id="course.lessonBadge" defaultMessage="Intro" />
          ) : (
            `#${lessonsCompleted + 1}`
          )}
        </span>
      </span>

      <span className={styles.spacer} />

      <span className={styles.streak}>
        <span className={styles.flame}>🔥</span>
        <FormattedMessage
          id="progression.streak"
          defaultMessage="{days, plural, one {# day} other {# days}}"
          values={{ days: streakDays }}
        />
      </span>
      <span className={styles.level}>
        <span className={styles.avatar}>{level}</span>
        <span className={styles.meta}>
          <span className={styles.metaText}>
            LVL {level} · {levelXp}/{levelGoal} XP
          </span>
          <span className={styles.track}>
            <span className={styles.fill} style={{ inlineSize: `${pct}%` }} />
          </span>
        </span>
      </span>
    </div>
  );
});
