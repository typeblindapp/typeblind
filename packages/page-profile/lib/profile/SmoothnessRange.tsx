import { Field, FieldList, Range } from "@typeblind/widget";
import { defineMessage, useIntl } from "react-intl";

export function SmoothnessRange({
  value,
  disabled,
  onChange,
}: {
  value: number;
  disabled: boolean;
  onChange: (value: number) => void;
}) {
  const { formatMessage } = useIntl();

  return (
    <FieldList>
      <Field.Filler />
      <Field>
        <label>
          {formatMessage(
            defineMessage({
              id: "t_Smoothness:",
              defaultMessage: "Smoothness:",
            }),
          )}
        </label>
      </Field>
      <Field>
        <Range
          size={16}
          disabled={disabled}
          min={0}
          max={100}
          step={10}
          value={Math.round(value * 100)}
          title={formatMessage(
            defineMessage({
              id: "profile.smoothness.description",
              defaultMessage:
                "Smooth out daily ups and downs to show the trend.",
            }),
          )}
          onChange={(value) => {
            onChange(value / 100);
          }}
        />
      </Field>
      <Field.Filler />
    </FieldList>
  );
}
