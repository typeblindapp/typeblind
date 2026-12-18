import { KeyFrequencyHeatmap, Marker } from "@typeblind/chart";
import { useKeyboard } from "@typeblind/keyboard";
import { type KeyStatsMap } from "@typeblind/result";
import { Explainer, Figure } from "@typeblind/widget";
import { FormattedMessage } from "react-intl";

export function KeyFrequencyHeatmapSection({
  keyStatsMap,
}: {
  keyStatsMap: KeyStatsMap;
}) {
  const keyboard = useKeyboard();
  return (
    <Figure>
      <Figure.Caption>
        <FormattedMessage
          id="profile.chart.keyFrequencyHeatmap.caption"
          defaultMessage="Key Frequency Heatmap"
        />
      </Figure.Caption>

      <Explainer>
        <Figure.Description>
          <FormattedMessage
            id="profile.chart.keyFrequencyHeatmap.description"
            defaultMessage="A heatmap of how often you use each key."
          />
        </Figure.Description>
      </Explainer>

      <KeyFrequencyHeatmap keyStatsMap={keyStatsMap} keyboard={keyboard} />

      <Figure.Legend>
        <FormattedMessage
          id="profile.chart.keyFrequencyHeatmap.legend"
          defaultMessage="Circles: {label1} shows hits and {label2} shows misses."
          values={{
            label1: <Marker type="histogram-h" />,
            label2: <Marker type="histogram-m" />,
          }}
        />
      </Figure.Legend>
    </Figure>
  );
}
