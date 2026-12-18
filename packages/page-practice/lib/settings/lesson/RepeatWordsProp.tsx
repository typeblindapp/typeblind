import { useIntlNumbers } from "@typeblind/intl";
import { lessonProps } from "@typeblind/lesson";
import { useSettings } from "@typeblind/settings";
import {
  Description,
  Explainer,
  Field,
  FieldList,
  Range,
  Value,
} from "@typeblind/widget";
import { type ReactNode } from "react";
import { FormattedMessage } from "react-intl";

export function RepeatWordsProp(): ReactNode {
  const { formatPercents } = useIntlNumbers();
  const { settings, updateSettings } = useSettings();
  return (
    <>
      <FieldList>
        <Field>
          <FormattedMessage
            id="t_Repeat_each_word:"
            defaultMessage="Repeat each word:"
          />
        </Field>
        <Field>
          <Range
            min={lessonProps.repeatWords.min}
            max={lessonProps.repeatWords.max}
            step={1}
            value={settings.get(lessonProps.repeatWords)}
            onChange={(value) => {
              updateSettings(settings.set(lessonProps.repeatWords, value));
            }}
          />
        </Field>
        <Field>
          <Value value={settings.get(lessonProps.repeatWords)} />
        </Field>
      </FieldList>
      <Explainer>
        <Description>
          <FormattedMessage
            id="settings.repeatWords.description"
            defaultMessage="Type each word several times in a row. The first try builds the movement, and the repeats make it smoother."
          />
        </Description>
      </Explainer>
    </>
  );
}
