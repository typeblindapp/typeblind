import { lessonProps } from "@typeblind/lesson";
import { useSettings } from "@typeblind/settings";
import {
  Description,
  Explainer,
  Field,
  FieldList,
  Range,
} from "@typeblind/widget";
import { type ReactNode } from "react";
import { FormattedMessage } from "react-intl";

export function AlphabetSizeProp(): ReactNode {
  const { settings, updateSettings } = useSettings();
  return (
    <>
      <FieldList>
        <Field>
          <FormattedMessage
            id="t_Unlock_more_letters:"
            defaultMessage="Unlock more letters:"
          />
        </Field>
        <Field>
          <Range
            size={16}
            min={1}
            max={100}
            step={1}
            value={Math.round(
              settings.get(lessonProps.guided.alphabetSize) * 100,
            )}
            onChange={(value) => {
              updateSettings(
                settings.set(lessonProps.guided.alphabetSize, value / 100),
              );
            }}
          />
        </Field>
      </FieldList>
      <Explainer>
        <Description>
          <FormattedMessage
            id="settings.alphabetSize.description"
            defaultMessage="Open more letters yourself, for example if you want a wider choice of words. Most of the time it is better to let the lessons unlock them."
          />
        </Description>
      </Explainer>
    </>
  );
}
