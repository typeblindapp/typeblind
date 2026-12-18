import { type LessonKey } from "@typeblind/lesson";
import { type Result } from "@typeblind/result";

export type NewLetterEvent = {
  readonly type: "new-letter";
  readonly lessonKey: LessonKey;
};

export type TopSpeedEvent = {
  readonly type: "top-speed";
  readonly speed: number;
  readonly previous: number;
};

export type TopScoreEvent = {
  readonly type: "top-score";
  readonly score: number;
  readonly previous: number;
};

export type DailyGoalEvent = {
  readonly type: "daily-goal";
};

/**
 * A lesson typed without a single mistake, extending the longest such run.
 *
 * Speed records are out of reach for a beginner, and the intro course is aimed
 * at beginners — accuracy is the one thing they can be good at from the very
 * first lesson, so it is worth celebrating.
 */
export type PerfectAccuracyEvent = {
  readonly type: "perfect-accuracy";
  /** How many flawless lessons in a row, including this one. */
  readonly streak: number;
};

/**
 * The intro course was finished.
 *
 * Unlike the other events this one is not derived from a typing result, so it
 * has no `LessonEventSource` — it is raised directly when the learner completes
 * the last module (see CourseProgress.tsx) and reuses the same award toast.
 */
export type CourseCompleteEvent = {
  readonly type: "course-complete";
};

export type LessonEvent =
  | NewLetterEvent
  | TopSpeedEvent
  | TopScoreEvent
  | DailyGoalEvent
  | PerfectAccuracyEvent
  | CourseCompleteEvent;

export type LessonEventListener = (event: LessonEvent) => void;

export type LessonEventSource = {
  append(result: Result, listener: LessonEventListener): void;
};
