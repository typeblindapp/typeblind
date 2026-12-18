import { KeySpeedHistogram } from "@typeblind/chart";
import { type KeyStatsMap } from "@typeblind/result";
import { Explainer, Figure } from "@typeblind/widget";
import { FormattedMessage } from "react-intl";
import { ChartWrapper } from "./ChartWrapper.tsx";

export function KeySpeedHistogramSection({
  keyStatsMap,
}: {
  keyStatsMap: KeyStatsMap;
}) {
  return (
    <Figure>
      <Figure.Caption>
        <FormattedMessage
          id="profile.chart.keySpeedHistogram.caption"
          defaultMessage="Speed on Each Key"
        />
      </Figure.Caption>

      <Explainer>
        <Figure.Description>
          <FormattedMessage
            id="profile.chart.keySpeedHistogram.description"
            defaultMessage="Your average speed on every key."
          />
        </Figure.Description>
      </Explainer>

      <ChartWrapper>
        <KeySpeedHistogram
          keyStatsMap={keyStatsMap}
          width="100%"
          height="18rem"
        />
      </ChartWrapper>
    </Figure>
  );
}
