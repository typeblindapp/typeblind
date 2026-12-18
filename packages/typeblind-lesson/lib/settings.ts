import { Syntax } from "@typeblind/code";
import { Book } from "@typeblind/content";
import {
  booleanProp,
  flagsProp,
  itemProp,
  numberProp,
  stringProp,
} from "@typeblind/settings";
import { LessonType } from "./lessontype.ts";

export const lessonProps = {
  type: itemProp("lesson.type", LessonType.ALL, LessonType.GUIDED),
  length: numberProp("lesson.length", 0, { min: 0, max: 1 }),
  course: {
    /** Zero-based index of the active module of the intro course. */
    module: numberProp("lesson.course.module", 0, { min: 0, max: 32 }),
    /** Set once the learner finished (or skipped) the whole course. */
    completed: booleanProp("lesson.course.completed", false),
    /**
     * When the current run of the course began, as an epoch timestamp.
     *
     * The course measures its own progress only over the results typed after
     * this moment, so starting over really starts from zero instead of
     * inheriting the mastery of an earlier run. Zero means "count everything",
     * which is what learners who began the course before this was introduced
     * have stored.
     */
    startedAt: numberProp("lesson.course.startedAt", 0, { min: 0 }),
    /**
     * When the CURRENT step began, as an epoch timestamp.
     *
     * The lessons that count towards finishing a step are the ones typed after
     * this moment, so the step's progress starts from nothing every time the
     * learner moves on — and no lesson counter has to be written to the
     * settings after every single lesson.
     */
    moduleStartedAt: numberProp("lesson.course.moduleStartedAt", 0, { min: 0 }),
  } as const,
  guided: {
    naturalWords: booleanProp("lesson.guided.naturalWords", true),
    keyboardOrder: booleanProp("lesson.guided.keyboardOrder", false),
    alphabetSize: numberProp("lesson.guided.alphabetSize", 0, {
      min: 0,
      max: 1,
    }),
    recoverKeys: booleanProp("lesson.guided.recoverKeys", false),
  } as const,
  wordList: {
    wordListSize: numberProp("lesson.wordList.wordListSize", 1000, {
      min: 10,
      max: 1000,
    }),
    longWordsOnly: booleanProp("lesson.wordList.longWordsOnly", false),
  } as const,
  books: {
    book: itemProp("lesson.books.book", Book.ALL, Book.EN_ALICE_WONDERLAND),
    paragraphIndex: numberProp("lesson.books.paragraphIndex", 0, {
      min: 0,
      max: 1000,
    }),
    lettersOnly: booleanProp("lesson.books.lettersOnly", false),
    lowercase: booleanProp("lesson.books.lowercase", false),
  },
  customText: {
    content: stringProp(
      "lesson.customText.content",
      "The quick brown fox jumps over the lazy dog.",
      { maxLength: 10_000 },
    ),
    lettersOnly: booleanProp("lesson.customText.lettersOnly", true),
    lowercase: booleanProp("lesson.customText.lowercase", true),
    randomize: booleanProp("lesson.customText.randomize", false),
  } as const,
  numbers: {
    benford: booleanProp("lesson.numbers.benford", true),
  } as const,
  code: {
    syntax: itemProp("lesson.code.syntax", Syntax.ALL, Syntax.HTML),
    flags: flagsProp("lesson.code.flags", Syntax.FLAGS),
  } as const,
  capitals: numberProp("lesson.capitals", 0, { min: 0, max: 1 }),
  punctuators: numberProp("lesson.punctuators", 0, { min: 0, max: 1 }),
  repeatWords: numberProp("lesson.repeatWords", 1, { min: 1, max: 10 }),
  targetSpeed: numberProp("lesson.targetSpeed", 175, { min: 75, max: 750 }),
  dailyGoal: numberProp("lesson.dailyGoal", 30, { min: 0, max: 120 }),
} as const;
