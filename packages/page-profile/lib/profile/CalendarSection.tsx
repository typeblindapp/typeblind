import { Calendar, EffortLegend, useEffort } from "@typeblind/lesson-ui";
import { type DailyStatsMap } from "@typeblind/result";
import { Explainer, Figure } from "@typeblind/widget";
import { FormattedMessage } from "react-intl";

export function CalendarSection({
  dailyStatsMap,
}: {
  dailyStatsMap: DailyStatsMap;
}) {
  const effort = useEffort();

  return (
    <Figure>
      <Figure.Caption>
        <FormattedMessage
          id="profile.chart.calendar.caption"
          defaultMessage="Practice Calendar"
        />
      </Figure.Caption>

      <Explainer>
        <Figure.Description>
          <FormattedMessage
            id="profile.chart.calendar.description"
            defaultMessage="The days on which you practised."
          />
        </Figure.Description>
      </Explainer>

      <Calendar dailyStatsMap={dailyStatsMap} effort={effort} />

      <Figure.Legend>
        <EffortLegend effort={effort} />
      </Figure.Legend>
    </Figure>
  );
}
