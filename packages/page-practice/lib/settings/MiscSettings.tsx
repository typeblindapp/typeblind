import { SpeedUnit, uiProps } from "@typeblind/result";
import { useSettings } from "@typeblind/settings";
import {
  Description,
  Explainer,
  Field,
  FieldList,
  FieldSet,
  OptionList,
} from "@typeblind/widget";
import { type ReactNode } from "react";
import { FormattedMessage, useIntl } from "react-intl";

export function MiscSettings(): ReactNode {
  const { formatMessage } = useIntl();
  return (
    <>
      <FieldSet
        legend={formatMessage({
          id: "t_Interface_options",
          defaultMessage: "Interface options",
        })}
      >
        <SpeedUnitProp />
      </FieldSet>
    </>
  );
}

function SpeedUnitProp(): ReactNode {
  const { formatMessage } = useIntl();
  const { settings, updateSettings } = useSettings();
  return (
    <>
      <FieldList>
        <Field>
          <FormattedMessage
            id="t_Measure_typing_speed_in:"
            defaultMessage="Show typing speed as:"
          />
        </Field>
        <Field>
          <OptionList
            options={SpeedUnit.ALL.map((item) => ({
              value: item.id,
              name: formatMessage(item.name),
            }))}
            value={settings.get(uiProps.speedUnit).id}
            onSelect={(id) => {
              updateSettings(
                settings.set(uiProps.speedUnit, SpeedUnit.ALL.get(id)),
              );
            }}
          />
        </Field>
      </FieldList>
      <Explainer>
        <Description>
          <FormattedMessage
            id="settings.typingSpeedUnit.description"
            defaultMessage="When measuring speed, one word means five characters, spaces and punctuation included."
          />
        </Description>
      </Explainer>
    </>
  );
}
