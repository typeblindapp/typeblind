import { type Result } from "@typeblind/result";

/** The user's gamified progression, derived from their lesson history. */
export type Progression = {
  /** Number of lessons completed so far. */
  readonly lessonsCompleted: number;
  /** Consecutive-day practice streak, ending at the most recent active day. */
  readonly streakDays: number;
  /** Total experience points (from the cumulative lesson score). */
  readonly xp: number;
  /** Current level. */
  readonly level: number;
  /** XP accumulated within the current level. */
  readonly levelXp: number;
  /** XP required to complete the current level. */
  readonly levelGoal: number;
};

const DAY = 24 * 60 * 60 * 1000;

/**
 * How much lesson score buys one point of experience.
 *
 * A lesson scores in the hundreds to low thousands, while a whole level costs a
 * few hundred XP — feeding the raw score in meant roughly a level per lesson,
 * and a beginner finished the intro course somewhere around level 19. Dividing
 * puts a lesson at tens of XP, which is what the level curve below was drawn
 * for: a few lessons per level early on, and slower as the levels get dearer.
 */
const SCORE_PER_XP = 20;

// XP required to advance from `level` to the next one — grows each level. At
// level 7 this is 900, matching the design's "640 / 900 XP".
function xpForLevel(level: number): number {
  return 100 * (level + 2);
}

// A stable per-local-day index, so all lessons typed on the same calendar day
// collapse to one value and consecutive days differ by one.
function localDayIndex(timeStamp: number): number {
  const date = new Date(timeStamp);
  date.setHours(0, 0, 0, 0);
  return Math.round(date.getTime() / DAY);
}

export function computeProgression(results: readonly Result[]): Progression {
  let totalScore = 0;
  const days = new Set<number>();
  for (const result of results) {
    totalScore += result.score;
    days.add(localDayIndex(result.timeStamp));
  }
  const xp = Math.round(totalScore / SCORE_PER_XP);

  // Walk the level bands to find the current level and remainder.
  let level = 1;
  let remaining = xp;
  while (remaining >= xpForLevel(level)) {
    remaining -= xpForLevel(level);
    level += 1;
  }

  // Consecutive-day streak ending at the most recent active day. The very
  // first day counts as day one, so the streak is never below 1 and resets to
  // 1 (not 0) whenever a day is missed.
  let streakDays = 1;
  if (days.size > 0) {
    const sorted = [...days].sort((a, b) => b - a);
    for (let i = 1; i < sorted.length; i++) {
      if (sorted[i] === sorted[i - 1] - 1) {
        streakDays += 1;
      } else {
        break;
      }
    }
  }

  return {
    lessonsCompleted: results.length,
    streakDays,
    xp,
    level,
    levelXp: remaining,
    levelGoal: xpForLevel(level),
  };
}
