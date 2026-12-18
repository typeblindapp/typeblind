import { KeyFrequencyHistogram, Marker } from "@typeblind/chart";
import { type KeyStatsMap } from "@typeblind/result";
import { Explainer, Figure } from "@typeblind/widget";
import { FormattedMessage } from "react-intl";
import { ChartWrapper } from "./ChartWrapper.tsx";

export function KeyFrequencyHistogramSection({
  keyStatsMap,
}: {
  keyStatsMap: KeyStatsMap;
}) {
  return (
    <Figure>
      <Figure.Caption>
        <FormattedMessage
          id="profile.chart.keyFrequencyHistogram.caption"
          defaultMessage="Key Frequency Histogram"
        />
      </Figure.Caption>

      <Explainer>
        <Figure.Description>
          <FormattedMessage
            id="profile.chart.keyFrequencyHistogram.description"
            defaultMessage="How often you use each key."
          />
        </Figure.Description>
      </Explainer>

      <ChartWrapper>
        <KeyFrequencyHistogram
          keyStatsMap={keyStatsMap}
          width="100%"
          height="28rem"
        />
      </ChartWrapper>

      <Figure.Legend>
        <FormattedMessage
          id="profile.chart.keyFrequencyHistogram.legend"
          defaultMessage="Bars: {label1} is hits, {label2} is misses and {label3} is misses compared with hits."
          values={{
            label1: <Marker type="histogram-h" />,
            label2: <Marker type="histogram-m" />,
            label3: <Marker type="histogram-r" />,
          }}
        />
      </Figure.Legend>
    </Figure>
  );
}
