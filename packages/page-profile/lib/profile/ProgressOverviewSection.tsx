import { Marker, ProgressOverviewChart } from "@typeblind/chart";
import { type KeyStatsMap } from "@typeblind/result";
import { Explainer, Figure } from "@typeblind/widget";
import { FormattedMessage } from "react-intl";
import { ChartWrapper } from "./ChartWrapper.tsx";

export function ProgressOverviewSection({
  keyStatsMap,
}: {
  keyStatsMap: KeyStatsMap;
}) {
  return (
    <Figure>
      <Figure.Caption>
        <FormattedMessage
          id="profile.chart.progressOverview.caption"
          defaultMessage="Learning Progress Overview"
        />
      </Figure.Caption>

      <Explainer>
        <Figure.Description>
          <FormattedMessage
            id="profile.chart.progressOverview.description"
            defaultMessage="Progress on all keys at a glance."
          />
        </Figure.Description>
      </Explainer>

      <ChartWrapper>
        <ProgressOverviewChart
          keyStatsMap={keyStatsMap}
          width="100%"
          height="35rem"
        />
      </ChartWrapper>

      <Figure.Legend>
        <FormattedMessage
          id="profile.chart.progressOverview.legend"
          defaultMessage="Lessons run left to right. Each key’s speed is shaded from {label1} (slow) to {label2} (fast)."
          values={{
            label1: <Marker type="slow" />,
            label2: <Marker type="fast" />,
          }}
        />
      </Figure.Legend>
    </Figure>
  );
}
