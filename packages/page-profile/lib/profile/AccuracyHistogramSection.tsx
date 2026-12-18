import { AccuracyHistogram, makeAccuracyDistribution } from "@typeblind/chart";
import { useIntlNumbers } from "@typeblind/intl";
import { type SummaryStats } from "@typeblind/result";
import {
  Explainer,
  Field,
  FieldList,
  Figure,
  Para,
  RadioBox,
  Value,
} from "@typeblind/widget";
import React, { useMemo, useState } from "react";
import { FormattedMessage, useIntl } from "react-intl";
import { ChartWrapper } from "./ChartWrapper.tsx";

export function AccuracyHistogramSection({ stats }: { stats: SummaryStats }) {
  const distribution = useMemo(() => makeAccuracyDistribution(), []);
  const { formatMessage } = useIntl();
  const { formatPercents } = useIntlNumbers();
  const [period, setPeriod] = useState("average");

  const value = period === "top" ? stats.accuracy.max : stats.accuracy.avg;
  const cdf = distribution.cdf(distribution.scale(value));

  return (
    <Figure>
      <Figure.Caption>
        <FormattedMessage
          id="profile.chart.histogram.accuracy.caption"
          defaultMessage="Relative Accuracy"
        />
      </Figure.Caption>

      <Explainer>
        <Figure.Description>
          <FormattedMessage
            id="profile.chart.histogram.accuracy.description"
            defaultMessage="How accuracy is spread across all typists, and where you fall."
          />
        </Figure.Description>
      </Explainer>

      <Para align="center">
        {period === "average" ? (
          <FormattedMessage
            id="profile.chart.compareAverageAccuracy.description"
            defaultMessage="Your overall average accuracy is higher than that of {value} of other typists."
            values={{
              value: <Value value={value > 0 ? formatPercents(cdf) : "N/A"} />,
            }}
          />
        ) : (
          <FormattedMessage
            id="profile.chart.compareTopAccuracy.description"
            defaultMessage="Your best accuracy is higher than that of {value} of other typists."
            values={{
              value: <Value value={value > 0 ? formatPercents(cdf) : "N/A"} />,
            }}
          />
        )}
      </Para>

      <ChartWrapper>
        <AccuracyHistogram
          distribution={distribution}
          thresholds={[
            period === "average"
              ? {
                  label: formatMessage({
                    id: "t_Average_accuracy",
                    defaultMessage: "Average accuracy",
                  }),
                  value,
                }
              : {
                  label: formatMessage({
                    id: "t_Top_accuracy",
                    defaultMessage: "Top accuracy",
                  }),
                  value,
                },
          ]}
          width="100%"
          height="25rem"
        />
      </ChartWrapper>

      <FieldList>
        <Field.Filler />
        <Field>
          <RadioBox
            name="period"
            value="average"
            checked={period === "average"}
            label={formatMessage({
              id: "t_Average_accuracy",
              defaultMessage: "Average accuracy",
            })}
            onSelect={() => {
              setPeriod("average");
            }}
          />
        </Field>
        <Field>
          <RadioBox
            name="period"
            value="top"
            checked={period === "top"}
            label={formatMessage({
              id: "t_Top_accuracy",
              defaultMessage: "Top accuracy",
            })}
            onSelect={() => {
              setPeriod("top");
            }}
          />
        </Field>
        <Field.Filler />
      </FieldList>

      <Explainer>
        <Figure.Legend>
          <FormattedMessage
            id="profile.chart.histogram.accuracy.legend"
            defaultMessage="Taller bars mean more people type with that accuracy. The coloured vertical lines mark where you stand."
          />
        </Figure.Legend>
      </Explainer>
    </Figure>
  );
}
