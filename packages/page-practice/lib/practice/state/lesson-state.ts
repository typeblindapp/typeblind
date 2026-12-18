import { keyboardProps, type KeyId } from "@typeblind/keyboard";
import {
  type DailyGoal,
  Lesson,
  type LessonKeys,
  lessonProps,
} from "@typeblind/lesson";
import {
  type KeyStatsMap,
  Result,
  type StreakList,
  type SummaryStats,
} from "@typeblind/result";
import { type Settings } from "@typeblind/settings";
import {
  type Feedback,
  type LineList,
  makeStats,
  type StyledText,
  type TextDisplaySettings,
  TextInput,
  type TextInputSettings,
  toTextDisplaySettings,
  toTextInputSettings,
} from "@typeblind/textinput";
import { type IInputEvent } from "@typeblind/textinput-events";
import { type CodePoint } from "@typeblind/unicode";
import { isCourseActive } from "./course-progression.ts";
import { type LastLesson } from "./last-lesson.ts";
import { type Progress } from "./progress.ts";
import { type Progression } from "./progression.ts";

export class LessonState {
  readonly #onResult: (result: Result, textInput: TextInput) => void;
  readonly settings: Settings;
  readonly lesson: Lesson;
  readonly textInputSettings: TextInputSettings;
  readonly textDisplaySettings: TextDisplaySettings;
  /**
   * Key mastery as the practice screen should show it right now.
   *
   * All-time, except while the intro course is running: there it covers the
   * CURRENT run of the course only, so that starting the course over really
   * starts over instead of opening on a step-one whose keys are all mastered
   * already. Nothing is lost — the full history is still recorded, and comes
   * back the moment the course is left.
   */
  readonly keyStatsMap: KeyStatsMap;
  readonly summaryStats: SummaryStats;
  readonly streakList: StreakList;
  readonly dailyGoal: DailyGoal;
  readonly progression: Progression;
  readonly lessonKeys: LessonKeys;
  /** Lessons typed since the current step of the intro course began. */
  readonly moduleLessons: number;

  lastLesson: LastLesson | null = null;

  textInput!: TextInput; // Mutable.
  lines!: LineList; // Mutable.
  suffix!: readonly CodePoint[]; // Mutable.
  depressedKeys: readonly KeyId[] = []; // Mutable.

  constructor(
    progress: Progress,
    onResult: (result: Result, textInput: TextInput) => void,
  ) {
    this.#onResult = onResult;
    this.settings = progress.settings;
    this.lesson = progress.lesson;
    this.textInputSettings = toTextInputSettings(this.settings);
    this.textDisplaySettings = toTextDisplaySettings(this.settings);
    this.keyStatsMap = (
      isCourseActive(this.settings)
        ? progress.scopedKeyStatsMap
        : progress.keyStatsMap
    ).copy();
    // The summary, the streak, the daily goal and the level stay all-time on
    // purpose: they are habits, not course progress, and restarting a course
    // must not cost the learner a day of practice.
    this.summaryStats = progress.summaryStats.copy();
    this.streakList = progress.streakList.copy();
    this.dailyGoal = progress.dailyGoal.copy();
    this.progression = progress.progression;
    this.moduleLessons = progress.moduleLessons;
    this.lessonKeys = this.lesson.update(this.keyStatsMap);
    this.#reset(this.lesson.generate(this.lessonKeys, Lesson.rng));
  }

  resetLesson() {
    this.#reset(this.textInput.text);
  }

  skipLesson() {
    this.#reset(this.lesson.generate(this.lessonKeys, Lesson.rng));
  }

  onInput(event: IInputEvent): Feedback {
    const feedback = this.textInput.onInput(event);
    this.lines = this.textInput.lines;
    this.suffix = this.textInput.remaining.map(({ codePoint }) => codePoint);
    if (this.textInput.completed) {
      this.#onResult(this.#makeResult(), this.textInput);
    }
    return feedback;
  }

  #reset(fragment: StyledText) {
    this.textInput = new TextInput(fragment, this.textInputSettings);
    this.lines = this.textInput.lines;
    this.suffix = this.textInput.remaining.map(({ codePoint }) => codePoint);
  }

  #makeResult(timeStamp = Date.now()) {
    return Result.fromStats(
      this.settings.get(keyboardProps.layout),
      this.settings.get(lessonProps.type).textType,
      timeStamp,
      makeStats(this.textInput.steps),
    );
  }
}
