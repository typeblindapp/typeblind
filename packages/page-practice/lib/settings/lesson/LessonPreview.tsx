import { type Lesson } from "@typeblind/lesson";
import { CurrentKeyRow, KeySetRow } from "@typeblind/lesson-ui";
import { LCG } from "@typeblind/rand";
import { makeKeyStatsMap, useResults } from "@typeblind/result";
import { useSettings } from "@typeblind/settings";
import {
  TextInput,
  toTextDisplaySettings,
  toTextInputSettings,
} from "@typeblind/textinput";
import { StaticText } from "@typeblind/textinput-ui";
import { FieldSet } from "@typeblind/widget";
import { type ReactNode, useMemo } from "react";
import { useIntl } from "react-intl";
import * as styles from "./LessonPreview.module.less";

export function LessonPreview({
  lesson,
}: {
  readonly lesson: Lesson;
}): ReactNode {
  const { formatMessage } = useIntl();
  const { settings } = useSettings();
  const { results } = useResults();
  const { lessonKeys, textInput } = useMemo(() => {
    const lessonKeys = lesson.update(
      makeKeyStatsMap(lesson.letters, lesson.filter(results)),
    );
    const textInput = new TextInput(
      lesson.generate(lessonKeys, LCG(123)),
      toTextInputSettings(settings),
    );
    return { lessonKeys, textInput };
  }, [settings, lesson, results]);
  return (
    <FieldSet
      legend={formatMessage({
        id: "t_Lesson_preview:",
        defaultMessage: "Lesson preview",
      })}
    >
      <div className={styles.root}>
        <KeySetRow lessonKeys={lessonKeys} />
        <CurrentKeyRow lessonKeys={lessonKeys} />
        <div className={styles.text}>
          <StaticText
            settings={toTextDisplaySettings(settings)}
            lines={textInput.lines}
          />
        </div>
      </div>
    </FieldSet>
  );
}
