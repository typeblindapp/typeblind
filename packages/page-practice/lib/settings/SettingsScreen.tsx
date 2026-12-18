import { mdiCheckCircle, mdiDeleteForever } from "@mdi/js";
import { KeyboardProvider } from "@typeblind/keyboard";
import { Screen } from "@typeblind/pages-shared";
import {
  type Settings,
  SettingsContext,
  useSettings,
} from "@typeblind/settings";
import { TypingSettings } from "@typeblind/textinput-ui";
import {
  Button,
  ExplainerBoundary,
  Field,
  FieldList,
  Header,
  Icon,
  Spacer,
  useView,
} from "@typeblind/widget";
import { useCallback, useState } from "react";
import { FormattedMessage, useIntl } from "react-intl";
import { views } from "../views.tsx";
import { KeyboardSettings } from "./KeyboardSettings.tsx";
import { LessonSettings } from "./LessonSettings.tsx";
import { MiscSettings } from "./MiscSettings.tsx";
import { ApplySettingsContext } from "./settings-apply.ts";
import * as styles from "./SettingsScreen.module.less";

export function SettingsScreen() {
  const { settings, updateSettings } = useSettings();
  const { setView } = useView(views);
  const [newSettings, updateNewSettings] = useState(settings);
  // The one and only way out of the settings screen: commit the edited copy to
  // the real settings, then leave. The "Done" button submits the current draft;
  // controls that navigate away themselves pass the settings they just changed.
  const applySettings = useCallback(
    (settings: Settings) => {
      updateNewSettings(settings);
      updateSettings(settings);
      setView("practice");
    },
    [updateSettings, setView],
  );
  return (
    <ApplySettingsContext.Provider value={applySettings}>
      <SettingsContext.Provider
        value={{
          settings: newSettings,
          updateSettings: updateNewSettings,
        }}
      >
        <KeyboardProvider>
          <Content
            onSubmit={() => {
              applySettings(newSettings);
            }}
          />
        </KeyboardProvider>
      </SettingsContext.Provider>
    </ApplySettingsContext.Provider>
  );
}

function Content({ onSubmit }: { readonly onSubmit: () => void }) {
  const { formatMessage } = useIntl();
  const { settings, updateSettings } = useSettings();
  return (
    <Screen>
      <ExplainerBoundary>
        <Header level={1}>
          <FormattedMessage id="t_Lessons" defaultMessage="Lessons" />
        </Header>
        <LessonSettings />

        <Spacer size={5} />

        <Header level={1}>
          <FormattedMessage id="t_Typing" defaultMessage="Typing" />
        </Header>
        <TypingSettings />

        <Spacer size={5} />

        <Header level={1}>
          <FormattedMessage id="t_Keyboard" defaultMessage="Keyboard" />
        </Header>
        <KeyboardSettings />

        <Spacer size={5} />

        <Header level={1}>
          <FormattedMessage
            id="t_Miscellaneous"
            defaultMessage="Miscellaneous"
          />
        </Header>
        <MiscSettings />

        <div className={styles.footer}>
          <FieldList>
            <Field>
              <Button
                size={16}
                icon={<Icon shape={mdiDeleteForever} />}
                label={formatMessage({
                  id: "t_Reset",
                  defaultMessage: "Reset",
                })}
                onClick={() => {
                  updateSettings(settings.reset());
                }}
              />
            </Field>
            <Field.Filler />
            <Field>
              <Button
                size={16}
                icon={<Icon shape={mdiCheckCircle} />}
                label={formatMessage({
                  id: "t_Done",
                  defaultMessage: "Done",
                })}
                onClick={() => {
                  onSubmit();
                }}
              />
            </Field>
          </FieldList>
        </div>
      </ExplainerBoundary>
    </Screen>
  );
}
