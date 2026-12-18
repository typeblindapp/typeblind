import {
  type CourseModule,
  courseModuleAt,
  courseModuleCount,
  isLastCourseModule,
  lessonProps,
  LESSONS_PER_MODULE,
  LessonType,
} from "@typeblind/lesson";
import { type Settings } from "@typeblind/settings";

export type CourseProgress = {
  /** Zero-based index of the active module. */
  readonly moduleIndex: number;
  /** Total number of modules in the course. */
  readonly moduleCount: number;
  readonly module: CourseModule;
  readonly isLastModule: boolean;
  /** Lessons finished within the active module. */
  readonly lessonsDone: number;
  /** Lessons that finish the active module. */
  readonly lessonsRequired: number;
  /** How far (0..1) through the active module the learner is. */
  readonly ratio: number;
  /** Whether the module is done and the course should move on. */
  readonly isModuleComplete: boolean;
};

/** Whether the practice screen is currently running the intro course. */
export function isCourseActive(settings: Settings): boolean {
  return settings.get(lessonProps.type) === LessonType.COURSE;
}

/**
 * Where the learner is in the course, measured in lessons finished within the
 * active step.
 *
 * Speed deliberately plays no part. Gating a step on reaching the target speed
 * made the bar stall after a couple of lessons and the course never advanced on
 * its own — the target is weeks away for the beginner this course is written
 * for. Counting lessons makes a step a finishable piece of work, and makes
 * "how much is left" a question with an answer.
 */
export function computeCourseProgress(
  settings: Settings,
  moduleLessons: number,
): CourseProgress {
  const moduleIndex = settings.get(lessonProps.course.module);
  const lessonsDone = Math.min(moduleLessons, LESSONS_PER_MODULE);
  return {
    moduleIndex,
    moduleCount: courseModuleCount,
    module: courseModuleAt(moduleIndex),
    isLastModule: isLastCourseModule(moduleIndex),
    lessonsDone,
    lessonsRequired: LESSONS_PER_MODULE,
    ratio: lessonsDone / LESSONS_PER_MODULE,
    isModuleComplete: moduleLessons >= LESSONS_PER_MODULE,
  };
}

/**
 * Moves on to the next module, or finishes the course when the last one is
 * done. Finishing hands the learner over to the adaptive guided lessons, which
 * is the whole point of the course — it is a ramp, not a destination.
 */
export function advanceCourse(settings: Settings, now = Date.now()): Settings {
  const moduleIndex = settings.get(lessonProps.course.module);
  if (isLastCourseModule(moduleIndex)) {
    return finishCourse(settings);
  }
  return settings
    .set(lessonProps.course.module, moduleIndex + 1)
    .set(lessonProps.course.moduleStartedAt, now);
}

/** Leaves the course for the adaptive lessons, marking it as done. */
export function finishCourse(settings: Settings): Settings {
  return settings
    .set(lessonProps.course.completed, true)
    .set(lessonProps.type, LessonType.GUIDED);
}

/**
 * Starts the course from its first module — both for a newcomer taking it for
 * the first time and for anyone retaking it later.
 *
 * Stamping the start time is what makes "start over" mean it: course progress
 * is measured only over the results typed after this moment, so an earlier run
 * (or years of typing history) no longer counts every step as already done.
 * The learner's overall statistics are untouched.
 */
export function restartCourse(settings: Settings, now = Date.now()): Settings {
  return settings
    .set(lessonProps.course.module, 0)
    .set(lessonProps.course.completed, false)
    .set(lessonProps.course.startedAt, now)
    .set(lessonProps.course.moduleStartedAt, now)
    .set(lessonProps.type, LessonType.COURSE);
}
