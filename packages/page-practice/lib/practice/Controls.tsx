import {
  mdiHelpCircleOutline,
  mdiRedo,
  mdiSchoolOutline,
  mdiUndo,
} from "@mdi/js";
import { Dir } from "@typeblind/intl";
import { names } from "@typeblind/lesson-ui";
import { Button, Icon, useView } from "@typeblind/widget";
import { memo, type ReactNode } from "react";
import { useIntl } from "react-intl";
import { views } from "../views.tsx";
import * as styles from "./Controls.module.less";

export const Controls = memo(function Controls({
  onResetLesson,
  onSkipLesson,
  onHelp,
}: {
  readonly onResetLesson: () => void;
  readonly onSkipLesson: () => void;
  readonly onHelp: () => void;
}): ReactNode {
  const { formatMessage } = useIntl();
  const { setView } = useView(views);
  return (
    <div id={names.controls} className={styles.controls}>
      <Button
        icon={<Icon shape={mdiSchoolOutline} />}
        label={formatMessage({ id: "t_Lessons", defaultMessage: "Lessons" })}
        title={formatMessage({
          id: "practice.widget.settings.description",
          defaultMessage:
            "Open settings: lesson type, language, keyboard layout and more.",
        })}
        onClick={() => {
          setView("settings");
        }}
      />
      <Dir swap="icon">
        <Button
          icon={<Icon shape={mdiUndo} />}
          label={formatMessage({ id: "t_Reset", defaultMessage: "Reset" })}
          title={formatMessage({
            id: "practice.widget.resetLesson.description",
            defaultMessage: "Start this lesson again (Ctrl + Left Arrow).",
          })}
          onClick={onResetLesson}
        />
        <Button
          icon={<Icon shape={mdiRedo} />}
          label={formatMessage({ id: "t_Skip", defaultMessage: "Skip" })}
          title={formatMessage({
            id: "practice.widget.skipLesson.description",
            defaultMessage: "Go on to the next lesson (Ctrl + Right Arrow).",
          })}
          onClick={onSkipLesson}
        />
      </Dir>
      <Button
        icon={<Icon shape={mdiHelpCircleOutline} />}
        label={formatMessage({ id: "t_Help", defaultMessage: "Help" })}
        title={formatMessage({
          id: "practice.widget.showTour.description",
          defaultMessage: "Take a short walk through this screen.",
        })}
        onClick={onHelp}
      />
    </div>
  );
});
