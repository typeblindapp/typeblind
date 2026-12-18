import {
  type BooksLesson,
  type CodeLesson,
  type CustomTextLesson,
  type GuidedLesson,
  type Lesson,
  lessonProps,
  LessonType,
  type NumbersLesson,
  type WordListLesson,
} from "@typeblind/lesson";
import { LessonLoader } from "@typeblind/lesson-loader";
import { type Settings, useSettings } from "@typeblind/settings";
import { clsx } from "clsx";
import { type ReactNode } from "react";
import { useIntl } from "react-intl";
import { restartCourse } from "../practice/state/index.ts";
import { BooksLessonSettings } from "./lesson/BooksLessonSettings.tsx";
import { CodeLessonSettings } from "./lesson/CodeLessonSettings.tsx";
import { CourseLessonSettings } from "./lesson/CourseLessonSettings.tsx";
import { CustomTextLessonSettings } from "./lesson/CustomTextLessonSettings.tsx";
import { DailyGoalSettings } from "./lesson/DailyGoalSettings.tsx";
import { GuidedLessonSettings } from "./lesson/GuidedLessonSettings.tsx";
import { LessonPreview } from "./lesson/LessonPreview.tsx";
import { NumbersLessonSettings } from "./lesson/NumbersLessonSettings.tsx";
import { WordListLessonSettings } from "./lesson/WordListLessonSettings.tsx";
import * as styles from "./LessonSettings.module.less";

// The lesson types, shown as tiles. The intro course comes first so a newcomer
// can find (or retake) it, and so is anyone who skipped it earlier.
const TILE_ORDER: readonly LessonType[] = [
  LessonType.COURSE,
  LessonType.GUIDED,
  LessonType.WORDLIST,
  LessonType.BOOKS,
  LessonType.CUSTOM,
  LessonType.CODE,
  LessonType.NUMBERS,
];

// Localized tile title + subtitle. The `formatMessage` calls must take LITERAL
// descriptors so the build-time transform hashes their ids — passing a variable
// descriptor leaves the raw id in the bundle, which never matches the hashed
// catalog and silently falls back to English.
function useTileText(): (type: LessonType) => { title: string; sub: string } {
  const { formatMessage } = useIntl();
  return (type) => {
    switch (type) {
      case LessonType.COURSE:
        return {
          title: formatMessage({
            id: "lesson.tile.course.title",
            defaultMessage: "Intro course",
          }),
          sub: formatMessage({
            id: "lesson.tile.course.sub",
            defaultMessage: "step by step · for beginners",
          }),
        };
      case LessonType.GUIDED:
        return {
          title: formatMessage({
            id: "t_Guided_lessons",
            defaultMessage: "Guided lessons",
          }),
          sub: formatMessage({
            id: "lesson.tile.guided.sub",
            defaultMessage: "adaptive · letter by letter",
          }),
        };
      case LessonType.WORDLIST:
        return {
          title: formatMessage({
            id: "t_Common_words",
            defaultMessage: "Common words",
          }),
          sub: formatMessage({
            id: "lesson.tile.wordlist.sub",
            defaultMessage: "the most frequent words",
          }),
        };
      case LessonType.BOOKS:
        return {
          title: formatMessage({ id: "t_Books", defaultMessage: "Books" }),
          sub: formatMessage({
            id: "lesson.tile.books.sub",
            defaultMessage: "passages from real books",
          }),
        };
      case LessonType.CUSTOM:
        return {
          title: formatMessage({
            id: "t_Custom_text",
            defaultMessage: "Custom text",
          }),
          sub: formatMessage({
            id: "lesson.tile.custom.sub",
            defaultMessage: "type your own text",
          }),
        };
      case LessonType.CODE:
        return {
          title: formatMessage({
            id: "t_Source_code",
            defaultMessage: "Source code",
          }),
          sub: formatMessage({
            id: "lesson.tile.code.sub",
            defaultMessage: "programming languages",
          }),
        };
      case LessonType.NUMBERS:
        return {
          title: formatMessage({ id: "t_Numbers", defaultMessage: "Numbers" }),
          sub: formatMessage({
            id: "lesson.tile.numbers.sub",
            defaultMessage: "digits and math",
          }),
        };
      default:
        return { title: "", sub: "" };
    }
  };
}

export function LessonSettings(): ReactNode {
  const { settings, updateSettings } = useSettings();
  const tileText = useTileText();
  const current = settings.get(lessonProps.type);
  return (
    <>
      <div className={styles.grid}>
        {TILE_ORDER.map((type, index) => {
          const active = type === current;
          const { title, sub } = tileText(type);
          return (
            <button
              key={index}
              type="button"
              className={clsx(styles.card, active && styles.cardActive)}
              onClick={() => {
                // Re-entering a course that was already finished (or skipped)
                // starts it over — resuming on its last step would be a dead
                // end. Any other type just switches as usual.
                if (
                  type === LessonType.COURSE &&
                  settings.get(lessonProps.course.completed)
                ) {
                  updateSettings(restartCourse(settings));
                } else {
                  updateSettings(settings.set(lessonProps.type, type));
                }
              }}
            >
              <div className={styles.head}>
                <span className={clsx(styles.num, active && styles.numActive)}>
                  {String(index + 1).padStart(2, "0")}
                </span>
                {active && <span className={styles.badge}>▶</span>}
              </div>
              <div className={styles.title}>{title}</div>
              <div className={styles.sub}>{sub}</div>
            </button>
          );
        })}
      </div>
      <LessonLoader>
        {(lesson) => (
          <>
            {tabBody(settings, lesson)}
            <LessonPreview lesson={lesson} />
            <DailyGoalSettings />
          </>
        )}
      </LessonLoader>
    </>
  );
}

function tabBody(settings: Settings, lesson: Lesson): ReactNode {
  switch (settings.get(lessonProps.type)) {
    case LessonType.COURSE:
      return <CourseLessonSettings />;
    case LessonType.GUIDED:
      return <GuidedLessonSettings lesson={lesson as GuidedLesson} />;
    case LessonType.WORDLIST:
      return <WordListLessonSettings lesson={lesson as WordListLesson} />;
    case LessonType.BOOKS:
      return <BooksLessonSettings lesson={lesson as BooksLesson} />;
    case LessonType.CUSTOM:
      return <CustomTextLessonSettings lesson={lesson as CustomTextLesson} />;
    case LessonType.CODE:
      return <CodeLessonSettings lesson={lesson as CodeLesson} />;
    case LessonType.NUMBERS:
      return <NumbersLessonSettings lesson={lesson as NumbersLesson} />;
    default:
      throw new Error();
  }
}
