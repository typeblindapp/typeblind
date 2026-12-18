import { mdiSkipNext, mdiSkipPrevious } from "@mdi/js";
import { Dir } from "@typeblind/intl";
import { lessonProps } from "@typeblind/lesson";
import { useFormatter } from "@typeblind/lesson-ui";
import { useSettings } from "@typeblind/settings";
import {
  Description,
  Explainer,
  Field,
  FieldList,
  Icon,
  IconButton,
  Range,
  Value,
} from "@typeblind/widget";
import { type ReactNode } from "react";
import { FormattedMessage } from "react-intl";

export function TargetSpeedProp(): ReactNode {
  const { formatSpeed } = useFormatter();
  const { settings, updateSettings } = useSettings();
  const targetSpeed = settings.get(lessonProps.targetSpeed);
  return (
    <>
      <FieldList>
        <Field>
          <FormattedMessage
            id="t_Target_typing_speed:"
            defaultMessage="Target typing speed:"
          />
        </Field>
        <Field>
          <Range
            size={16}
            min={lessonProps.targetSpeed.min}
            max={lessonProps.targetSpeed.max}
            step={1}
            value={targetSpeed}
            onChange={(value) => {
              updateSettings(settings.set(lessonProps.targetSpeed, value));
            }}
          />
        </Field>
        <Field>
          <Dir swap="icon">
            <IconButton
              icon={<Icon shape={mdiSkipPrevious} />}
              disabled={targetSpeed === lessonProps.targetSpeed.min}
              onClick={() => {
                updateSettings(
                  settings.set(
                    lessonProps.targetSpeed,
                    Math.ceil(targetSpeed / 5) * 5 - 5,
                  ),
                );
              }}
            />
            <IconButton
              icon={<Icon shape={mdiSkipNext} />}
              disabled={targetSpeed === lessonProps.targetSpeed.max}
              onClick={() => {
                updateSettings(
                  settings.set(
                    lessonProps.targetSpeed,
                    Math.floor(targetSpeed / 5) * 5 + 5,
                  ),
                );
              }}
            />
          </Dir>
        </Field>
        <Field>
          <Value value={formatSpeed(targetSpeed)} />
        </Field>
      </FieldList>
      <Explainer>
        <Description>
          <FormattedMessage
            id="settings.targetSpeed.description"
            defaultMessage="The speed you are aiming for. It decides each letter’s confidence and colour: the closer you are, the greener. In guided lessons new letters open only after the target is met. Once the whole alphabet is open, raise the target a little to give yourself something new to work towards."
          />
        </Description>
      </Explainer>
    </>
  );
}
