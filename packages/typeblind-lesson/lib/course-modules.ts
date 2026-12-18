import { type ZoneId } from "@typeblind/keyboard";

/**
 * A single module of the structured intro course.
 *
 * Modules are described by KEYBOARD ZONES rather than by literal letters, so the
 * same course works for every layout and language the app ships (the geometry
 * already tags each key with its row zone — see `ZoneId`). The letters of a
 * module are derived at runtime from the ACTIVE layout via
 * `keyboard.getCodePoints({ zones })`, which is why a Cyrillic or Dvorak user
 * gets their own home row instead of a hardcoded `asdf jkl;`.
 *
 * Zones are cumulative: each module keeps the previous rows and adds a new one,
 * mirroring how the adaptive algorithm grows its alphabet.
 */
export type CourseModule = {
  /** Stable id, also used as the i18n message key suffix. */
  readonly id: string;
  /** Letter zones whose characters make up this module's alphabet. */
  readonly zones: readonly ZoneId[];
  /** Ratio of capitalized words (0..1); overrides the user setting. */
  readonly capitals: number;
  /**
   * Ratio of words replaced by a number (0..1).
   *
   * Digits cannot come from `zones` like letters do: a lesson's alphabet is
   * drawn from the phonetic model, which only knows the letters of the language
   * and never the digit row. So the numbers module asks for them explicitly,
   * and they are mixed into the ordinary words instead of being drilled on
   * their own — the point is practising the reach between rows.
   */
  readonly digits: number;
  /** Ratio of punctuation (0..1); overrides the user setting. */
  readonly punctuators: number;
};

/**
 * Lessons that finish a step of the course.
 *
 * A step used to end when the learner reached the TARGET SPEED on all of its
 * keys, which is a goal weeks away for the beginners this course is for: the
 * bar crept up over the first lessons, then sat still, and the course never
 * moved on by itself. A step is a fixed, finishable piece of work instead —
 * six steps of five lessons is the whole course, and the learner can always
 * press "next step" to leave one early.
 */
export const LESSONS_PER_MODULE = 5;

const ROWS_HOME: readonly ZoneId[] = ["home"];
const ROWS_TOP: readonly ZoneId[] = ["home", "top"];
const ROWS_ALL: readonly ZoneId[] = ["home", "top", "bottom"];

export const courseModules: readonly CourseModule[] = [
  { id: "homeRow", zones: ROWS_HOME, capitals: 0, digits: 0, punctuators: 0 },
  { id: "topRow", zones: ROWS_TOP, capitals: 0, digits: 0, punctuators: 0 },
  { id: "bottomRow", zones: ROWS_ALL, capitals: 0, digits: 0, punctuators: 0 },
  {
    id: "capitals",
    zones: ROWS_ALL,
    capitals: 0.15,
    digits: 0,
    punctuators: 0,
  },
  {
    id: "digits",
    zones: ROWS_ALL,
    capitals: 0.15,
    digits: 0.2,
    punctuators: 0,
  },
  {
    id: "punctuation",
    zones: ROWS_ALL,
    capitals: 0.15,
    digits: 0.2,
    punctuators: 0.15,
  },
];

export const courseModuleCount = courseModules.length;

/** Clamps a persisted module index into the valid range. */
export function courseModuleAt(index: number): CourseModule {
  const i = Math.min(Math.max(Math.trunc(index), 0), courseModules.length - 1);
  return courseModules[i];
}

/** Whether the given index is the last module of the course. */
export function isLastCourseModule(index: number): boolean {
  return Math.trunc(index) >= courseModules.length - 1;
}
