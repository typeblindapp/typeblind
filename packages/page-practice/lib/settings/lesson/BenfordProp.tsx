import { lessonProps } from "@typeblind/lesson";
import { useSettings } from "@typeblind/settings";
import {
  CheckBox,
  Description,
  Explainer,
  Field,
  FieldList,
  Link,
} from "@typeblind/widget";
import { type ReactNode } from "react";
import { FormattedMessage, useIntl } from "react-intl";

export function BenfordProp(): ReactNode {
  const { formatMessage } = useIntl();
  const { settings, updateSettings } = useSettings();
  return (
    <>
      <FieldList>
        <Field>
          <CheckBox
            label={formatMessage({
              id: "settings.benfordsLaw.label",
              defaultMessage: "Benford’s law",
            })}
            checked={settings.get(lessonProps.numbers.benford)}
            onChange={(value) => {
              updateSettings(settings.set(lessonProps.numbers.benford, value));
            }}
          />
        </Field>
      </FieldList>
      <Explainer>
        <Description>
          <FormattedMessage
            id="settings.benfordsLaw.description"
            defaultMessage="<a>Benford’s law</a> describes how, in many real sets of numbers, small leading digits turn up far more often than large ones."
            values={{
              a: (chunks) => (
                <Link
                  href="https://en.wikipedia.org/wiki/Benford's_law"
                  target="_blank"
                >
                  {chunks}
                </Link>
              ),
            }}
          />
        </Description>
      </Explainer>
    </>
  );
}
