import { Marker, SpeedChart } from "@typeblind/chart";
import { hasData } from "@typeblind/math";
import { type Result } from "@typeblind/result";
import { Explainer, Figure } from "@typeblind/widget";
import { useState } from "react";
import { FormattedMessage } from "react-intl";
import { ChartWrapper } from "./ChartWrapper.tsx";
import { SmoothnessRange } from "./SmoothnessRange.tsx";

export function SpeedChartSection({ results }: { results: readonly Result[] }) {
  const [smoothness, setSmoothness] = useState(0.5);

  return (
    <Figure>
      <Figure.Caption>
        <FormattedMessage
          id="profile.chart.speed.caption"
          defaultMessage="Typing Speed"
        />
      </Figure.Caption>

      <Explainer>
        <Figure.Description>
          <FormattedMessage
            id="profile.chart.speed.description"
            defaultMessage="Your typing speed over time."
          />
        </Figure.Description>
      </Explainer>

      <ChartWrapper>
        <SpeedChart
          results={results}
          smoothness={smoothness}
          width="100%"
          height="25rem"
        />
      </ChartWrapper>

      <SmoothnessRange
        disabled={!hasData(results)}
        value={smoothness}
        onChange={setSmoothness}
      />

      <Figure.Legend>
        <FormattedMessage
          id="profile.chart.speed.legend"
          defaultMessage="Lessons run left to right: {label1} is speed, {label2} is accuracy and {label3} is the number of keys in play."
          values={{
            label1: <Marker type="speed" />,
            label2: <Marker type="accuracy" />,
            label3: <Marker type="complexity" />,
          }}
        />
      </Figure.Legend>
    </Figure>
  );
}
