import { type LoadingEventListener } from "@typeblind/lang";
import { type Lesson, lessonProps, MutableDailyGoal } from "@typeblind/lesson";
import {
  MutableKeyStatsMap,
  MutableStreakList,
  MutableSummaryStats,
  type Result,
} from "@typeblind/result";
import { type Settings } from "@typeblind/settings";
import { isCourseActive } from "./course-progression.ts";
import { AccuracyEvents } from "./event-source-accuracy.ts";
import { DailyGoalEvents } from "./event-source-daily-goal.ts";
import { LetterEvents } from "./event-source-letter.ts";
import { TopScoreEvents } from "./event-source-top-score.ts";
import { TopSpeedEvents } from "./event-source-top-speed.ts";
import { type LessonEventListener } from "./event-types.ts";
import { computeProgression, type Progression } from "./progression.ts";

export class Progress {
  readonly #settings: Settings;
  readonly #lesson: Lesson;
  readonly #results: Result[];
  readonly #inScope: (result: Result) => boolean;
  readonly #moduleStartedAt: number;
  #moduleLessons = 0;
  readonly #keyStatsMap: MutableKeyStatsMap;
  readonly #scopedKeyStatsMap: MutableKeyStatsMap;
  readonly #summaryStats: MutableSummaryStats;
  readonly #streakList: MutableStreakList;
  readonly #dailyGoal: MutableDailyGoal;
  readonly #letterEvents: LetterEvents;
  readonly #topSpeedEvents: TopSpeedEvents;
  readonly #topScoreEvents: TopScoreEvents;
  readonly #accuracyEvents: AccuracyEvents;
  readonly #dailyGoalEvents: DailyGoalEvents;

  constructor(settings: Settings, lesson: Lesson) {
    this.#settings = settings;
    this.#lesson = lesson;
    this.#results = [];
    this.#inScope = inScopeOf(settings);
    this.#moduleStartedAt = settings.get(lessonProps.course.moduleStartedAt);
    this.#keyStatsMap = new MutableKeyStatsMap(this.#lesson.letters);
    this.#scopedKeyStatsMap = new MutableKeyStatsMap(this.#lesson.letters);
    this.#summaryStats = new MutableSummaryStats();
    this.#streakList = new MutableStreakList();
    this.#dailyGoal = new MutableDailyGoal(this.#settings);

    this.#letterEvents = new LetterEvents(this.#lesson, this.#keyStatsMap);
    this.#topSpeedEvents = new TopSpeedEvents();
    this.#topScoreEvents = new TopScoreEvents();
    this.#accuracyEvents = new AccuracyEvents();
    this.#dailyGoalEvents = new DailyGoalEvents(this.#dailyGoal);
  }

  async *seedAsync(
    results: readonly Result[],
    listener: LoadingEventListener | null = null,
  ) {
    // We assume that the given array of results is append-only,
    // so finding new results is a matter of comparing the array lengths.
    // This function appends all the remaining results in chunks.
    // The returned async iterator must be called repeatedly
    // to complete the seeding.
    while (true) {
      const { length } = this.#results;
      if (length < results.length) {
        for (const result of results.slice(length, length + 100)) {
          this.append(result);
        }
        if (listener != null) {
          listener({ total: results.length, current: length });
        }
        yield null; // Yield to the browser event loop, unfreeze the UI.
      } else {
        break;
      }
    }
  }

  seed(results: readonly Result[]) {
    // We assume that the given array of results is append-only,
    // so finding new results is a matter of comparing the array lengths.
    // This function appends all the remaining results.
    const { length } = this.#results;
    if (length < results.length) {
      for (const result of results.slice(length)) {
        this.append(result);
      }
    }
  }

  append(result: Result, listener: LessonEventListener = () => {}) {
    const inScope = this.#inScope(result);
    this.#results.push(result);

    // Habits, counted over everything the learner has ever typed. Switching a
    // lesson type or restarting the course must not cost them a day.
    this.#keyStatsMap.append(result);
    this.#streakList.append(result);
    this.#dailyGoal.append(result);
    this.#letterEvents.append(result, listener);
    this.#dailyGoalEvents.append(result, listener);

    // This activity. The headline numbers and the personal-best awards describe
    // what the learner is doing right now, so they start from nothing when the
    // activity changes — otherwise a beginner's first course lesson is measured
    // against a record they set years ago and never earns an award.
    if (inScope) {
      this.#scopedKeyStatsMap.append(result);
      this.#summaryStats.append(result);
      this.#topSpeedEvents.append(result, listener);
      this.#topScoreEvents.append(result, listener);
      this.#accuracyEvents.append(result, listener);
      if (result.timeStamp >= this.#moduleStartedAt) {
        this.#moduleLessons += 1;
      }
    }
  }

  get settings() {
    return this.#settings;
  }

  get lesson() {
    return this.#lesson;
  }

  get keyStatsMap() {
    return this.#keyStatsMap;
  }

  /** Key stats limited to the activity in scope; read by the intro course. */
  get scopedKeyStatsMap() {
    return this.#scopedKeyStatsMap;
  }

  /** Lessons typed since the current step of the intro course began. */
  get moduleLessons() {
    return this.#moduleLessons;
  }

  /** The headline speed / accuracy / score, for the activity in scope. */
  get summaryStats() {
    return this.#summaryStats;
  }

  get streakList() {
    return this.#streakList;
  }

  get dailyGoal() {
    return this.#dailyGoal;
  }

  get progression(): Progression {
    return computeProgression(this.#results);
  }
}

/**
 * Which past results count as "what the learner is doing right now".
 *
 * Results record the KIND of text they were typed from, not the lesson type, so
 * this is as fine-grained as the stored data allows: generated text, natural
 * text, numbers and code each keep their own headline stats and their own
 * records. The intro course shares its text kind with the guided lessons, and is
 * separated from them by the moment its current run began — which is also what
 * makes "Start over" clear the numbers.
 */
function inScopeOf(settings: Settings): (result: Result) => boolean {
  const { textType } = settings.get(lessonProps.type);
  const since = isCourseActive(settings)
    ? settings.get(lessonProps.course.startedAt)
    : 0;
  return (result) => result.textType === textType && result.timeStamp >= since;
}
