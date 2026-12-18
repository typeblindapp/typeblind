import { useIntlDurations } from "@typeblind/intl";
import { lessonProps } from "@typeblind/lesson";
import { useSettings } from "@typeblind/settings";
import {
  Description,
  Explainer,
  Field,
  FieldList,
  FieldSet,
  Range,
  Value,
} from "@typeblind/widget";
import { type ReactNode } from "react";
import { FormattedMessage, useIntl } from "react-intl";

export function DailyGoalSettings(): ReactNode {
  const { formatMessage } = useIntl();
  const { formatDuration } = useIntlDurations();
  const { settings, updateSettings } = useSettings();
  return (
    <FieldSet>
      <FieldList>
        <Field>
          <FormattedMessage id="t_Daily_goal:" defaultMessage="Daily goal:" />
        </Field>
        <Field>
          <Range
            size={16}
            min={0}
            max={24}
            step={1}
            value={Math.round(settings.get(lessonProps.dailyGoal) / 5)}
            onChange={(value) => {
              updateSettings(settings.set(lessonProps.dailyGoal, value * 5));
            }}
          />
        </Field>
        <Field>
          {settings.get(lessonProps.dailyGoal) === 0 ? (
            formatMessage({
              id: "t_Not_set",
              defaultMessage: "Not set",
            })
          ) : (
            <Value
              value={formatDuration({
                minutes: settings.get(lessonProps.dailyGoal),
              })}
            />
          )}
        </Field>
      </FieldList>
      <Explainer>
        <Description>
          <FormattedMessage
            id="settings.dailyGoal.description"
            defaultMessage="How much practice you are aiming for each day. It is only a reminder: nothing stops you from doing less or more."
          />
        </Description>
      </Explainer>
    </FieldSet>
  );
}
