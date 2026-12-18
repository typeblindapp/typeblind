import { useSettings } from "@typeblind/settings";
import { clsx } from "clsx";
import { memo, type ReactNode, useCallback, useEffect, useRef } from "react";
import { useIntl } from "react-intl";
import { useModuleTitle } from "./course-module-title.ts";
import * as styles from "./CourseProgress.module.less";
import {
  advanceCourse,
  type CourseProgress as Progress,
  displayEvent,
  finishCourse,
} from "./state/index.ts";

/**
 * The course strip shown above the lesson while the intro course is running:
 * where the learner is, how far along the step they are, and a way forward.
 *
 * A step is a fixed number of lessons and the course moves on by itself once
 * they are done. The "next" action stays available throughout, so nobody is
 * held in a step they have had enough of.
 */
export const CourseProgress = memo(function CourseProgress({
  progress,
}: {
  readonly progress: Progress;
}): ReactNode {
  const { formatMessage } = useIntl();
  const { settings, updateSettings } = useSettings();
  const moduleTitle = useModuleTitle();
  const {
    moduleIndex,
    moduleCount,
    module,
    isLastModule,
    lessonsDone,
    lessonsRequired,
    ratio,
    isModuleComplete,
  } = progress;

  const advance = useCallback(() => {
    updateSettings(advanceCourse(settings));
    // Only a genuine finish is celebrated — skipping is not an award.
    if (isLastModule) {
      displayEvent({ type: "course-complete" });
    }
  }, [settings, updateSettings, isLastModule]);

  // Finishing the last lesson of a step carries the learner into the next one.
  // Guarded by the step index rather than by a plain flag: settings take a
  // moment to come back around, and without the guard a render in between would
  // advance a second time and skip a whole step.
  const advancedFrom = useRef<number | null>(null);
  useEffect(() => {
    if (isModuleComplete && advancedFrom.current !== moduleIndex) {
      advancedFrom.current = moduleIndex;
      advance();
    }
  }, [isModuleComplete, moduleIndex, advance]);

  return (
    <div className={styles.root}>
      <div className={styles.info}>
        <span className={styles.step}>
          {formatMessage(
            {
              id: "course.step",
              defaultMessage: "Step {step} of {total}",
            },
            { step: moduleIndex + 1, total: moduleCount },
          )}
        </span>
        <span className={styles.title}>
          {moduleTitle(module)}
          <span className={styles.lessons}>
            {formatMessage(
              {
                id: "course.lessons",
                defaultMessage: "{done} / {total} lessons",
              },
              { done: lessonsDone, total: lessonsRequired },
            )}
          </span>
        </span>
      </div>

      {/* Decorative for screen readers — the step and its title are already
          spelled out above. The tooltip is for everyone else: a bar of six
          slots is not self-explanatory on first sight. */}
      <div
        className={styles.segbar}
        aria-hidden="true"
        title={formatMessage({
          id: "course.progress.hint",
          defaultMessage:
            "One slot per step. The active one fills as you complete the lessons of this step, and the course moves on by itself when it is full.",
        })}
      >
        {Array.from({ length: moduleCount }, (_, i) => (
          <span
            key={i}
            className={clsx(styles.seg, i < moduleIndex && styles.segDone)}
          >
            {i === moduleIndex && (
              <span
                className={styles.segFill}
                style={{ inlineSize: `${Math.round(ratio * 100)}%` }}
              />
            )}
          </span>
        ))}
      </div>

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.skip}
          onClick={() => {
            updateSettings(finishCourse(settings));
          }}
        >
          {formatMessage({
            id: "course.skip",
            defaultMessage: "Skip course",
          })}
        </button>
        <button
          type="button"
          className={clsx(styles.next, isModuleComplete && styles.nextReady)}
          onClick={advance}
        >
          {isLastModule
            ? formatMessage({
                id: "course.finish",
                defaultMessage: "Finish course →",
              })
            : formatMessage({
                id: "course.next",
                defaultMessage: "Next step →",
              })}
        </button>
      </div>
    </div>
  );
});
