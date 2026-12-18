import { type Result } from "@typeblind/result";
import {
  type LessonEventListener,
  type LessonEventSource,
} from "./event-types.ts";

/**
 * Awards the longest run of mistake-free lessons.
 *
 * Like the speed and score records this only fires on a NEW best, so it cannot
 * turn into a toast after every lesson for someone who never makes mistakes.
 * Unlike them it has no warm-up period: the very first flawless lesson is worth
 * something, which is the whole point for a beginner who is still slow.
 */
export class AccuracyEvents implements LessonEventSource {
  #streak = 0;
  #best = 0;

  append(result: Result, listener: LessonEventListener): void {
    if (result.accuracy < 1) {
      this.#streak = 0;
      return;
    }
    this.#streak += 1;
    if (this.#streak > this.#best) {
      this.#best = this.#streak;
      listener({ type: "perfect-accuracy", streak: this.#streak });
    }
  }
}
