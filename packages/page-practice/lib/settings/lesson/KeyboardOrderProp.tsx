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

export function KeyboardOrderProp(): ReactNode {
  const { formatMessage } = useIntl();
  const { settings, updateSettings } = useSettings();
  return (
    <>
      <FieldList>
        <Field>
          <CheckBox
            label={formatMessage({
              id: "setting.keyboardOrder.label",
              defaultMessage: "Unlock letters by keyboard row",
            })}
            checked={settings.get(lessonProps.guided.keyboardOrder)}
            onChange={(value) => {
              updateSettings(
                settings.set(lessonProps.guided.keyboardOrder, value),
              );
            }}
          />
        </Field>
      </FieldList>
      <Explainer>
        <Description>
          <FormattedMessage
            id="setting.keyboardOrder.description"
            defaultMessage="Unlock letters by position instead of by how common they are: the home row (with Caps Lock) first, then the top row (with Tab), then the rest. Your fingers stay near their resting place longer. It works best on layouts such as Dvorak or Colemak. QWERTY has only one vowel, A, on its home row, so words are scarce at first and you will see more made-up ones."
          />
        </Description>
      </Explainer>
    </>
  );
}
