import { lessonProps } from "@typeblind/lesson";
import { useSettings } from "@typeblind/settings";
import {
  CheckBox,
  Description,
  Explainer,
  Field,
  FieldList,
} from "@typeblind/widget";
import { type ReactNode } from "react";
import { FormattedMessage, useIntl } from "react-intl";

export function RecoverKeysProp(): ReactNode {
  const { formatMessage } = useIntl();
  const { settings, updateSettings } = useSettings();
  return (
    <>
      <FieldList>
        <Field>
          <FormattedMessage
            id="t_Unlock_a_next_key_:"
            defaultMessage="Open the next key only when:"
          />
        </Field>
        <Field>
          <CheckBox
            label={formatMessage({
              id: "t_The_previous_keys_are_",
              defaultMessage: "Earlier keys are still at target speed",
            })}
            checked={settings.get(lessonProps.guided.recoverKeys)}
            onChange={(value) => {
              updateSettings(
                settings.set(lessonProps.guided.recoverKeys, value),
              );
            }}
          />
        </Field>
      </FieldList>
      <Explainer>
        <Description>
          <FormattedMessage
            id="settings.recoverKeys.description"
            defaultMessage="Learning a new key often slows your older ones. With this off, the next key opens once every key has reached the target speed at least once. With this on, all of them must be above the target right now. That makes progress slower but keeps older keys from fading."
          />
        </Description>
      </Explainer>
    </>
  );
}
