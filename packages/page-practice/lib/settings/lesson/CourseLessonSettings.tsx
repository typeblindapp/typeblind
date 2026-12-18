import {
  courseModuleAt,
  courseModuleCount,
  courseModules,
  lessonProps,
} from "@typeblind/lesson";
import { useSettings } from "@typeblind/settings";
import { Button, Field, FieldList } from "@typeblind/widget";
import { clsx } from "clsx";
import { type ReactNode } from "react";
import { FormattedMessage, useIntl } from "react-intl";
import { useModuleTitle } from "../../practice/course-module-title.ts";
import { finishCourse, restartCourse } from "../../practice/state/index.ts";
import { useApplySettings } from "../settings-apply.ts";
import * as styles from "./CourseLessonSettings.module.less";

/**
 * Settings for the structured intro course.
 *
 * The course has no knobs to tune on purpose — its whole value is a fixed,
 * predictable path. What a learner does need is a way out of it and a way to
 * take it again, so this panel offers exactly those two actions.
 */
export function CourseLessonSettings(): ReactNode {
  const { formatMessage } = useIntl();
  const { settings, updateSettings } = useSettings();
  const applySettings = useApplySettings();
  const moduleTitle = useModuleTitle();
  const moduleIndex = settings.get(lessonProps.course.module);

  return (
    <>
      <div>
        <FormattedMessage
          id="course.settings.description"
          defaultMessage="<p>A step-by-step introduction for newcomers: you start with the home row and add a new group of keys at every step, until the whole keyboard is covered. When the course is over, lessons switch to the adaptive mode that picks your weakest keys automatically.</p>"
        />
      </div>

      {/* The whole curriculum at a glance, so the learner can see where the
          course is heading and how far along they are. Steps are cumulative:
          each one keeps the previous keys and adds a new group. */}
      <ol className={styles.steps}>
        {courseModules.map((module, index) => (
          <li
            key={module.id}
            className={clsx(
              styles.step,
              index < moduleIndex && styles.stepDone,
              index === moduleIndex && styles.stepCurrent,
            )}
            aria-current={index === moduleIndex ? "step" : undefined}
          >
            <span className={styles.stepNum}>{index + 1}</span>
            <span className={styles.stepName}>{moduleTitle(module)}</span>
          </li>
        ))}
      </ol>

      <div className={styles.actions}>
        <FieldList>
          <Field>
            <FormattedMessage
              id="course.settings.position"
              defaultMessage="Step {step} of {total} · {name}"
              values={{
                step: moduleIndex + 1,
                total: courseModuleCount,
                name: moduleTitle(courseModuleAt(moduleIndex)),
              }}
            />
          </Field>
          <Field>
            <Button
              label={formatMessage({
                id: "course.settings.restart",
                defaultMessage: "Start over",
              })}
              title={formatMessage({
                id: "course.settings.restart.description",
                defaultMessage: "Take the course again from the first step.",
              })}
              onClick={() => {
                // Restarting is an act of "let's go", not a preference tweak —
                // drop the learner straight into the first lesson. This must go
                // through `applySettings`: the settings screen edits a copy, so
                // navigating away with the local `updateSettings` would discard
                // the restart and land on the previous lesson instead.
                applySettings(restartCourse(settings));
              }}
            />
          </Field>
          <Field>
            <Button
              label={formatMessage({
                id: "course.settings.leave",
                defaultMessage: "Leave the course",
              })}
              title={formatMessage({
                id: "course.settings.leave.description",
                defaultMessage:
                  "Stop the course and switch to the adaptive lessons.",
              })}
              onClick={() => {
                updateSettings(finishCourse(settings));
              }}
            />
          </Field>
        </FieldList>
      </div>
    </>
  );
}
