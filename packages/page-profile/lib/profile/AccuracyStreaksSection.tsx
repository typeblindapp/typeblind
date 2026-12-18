import { useIntlNumbers } from "@typeblind/intl";
import { useFormatter } from "@typeblind/lesson-ui";
import {
  makeSummaryStats,
  MutableStreakList,
  type Result,
  type Streak,
} from "@typeblind/result";
import { Explainer, Figure, Para } from "@typeblind/widget";
import { FormattedMessage, useIntl } from "react-intl";
import * as styles from "./AccuracyStreaksSection.module.less";

export function AccuracyStreaksSection({
  results,
}: {
  results: readonly Result[];
}) {
  const streaks = MutableStreakList.findLongest(results);

  return (
    <Figure>
      <Figure.Caption>
        <FormattedMessage
          id="profile.accuracy.header"
          defaultMessage="Accuracy Streaks"
        />
      </Figure.Caption>

      {streaks.length > 0 ? (
        <div className={styles.scroller}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>
                  <FormattedMessage
                    id="t_Accuracy_threshold"
                    defaultMessage="Accuracy threshold"
                  />
                </th>
                <th>
                  <FormattedMessage
                    id="t_num_Lessons"
                    defaultMessage="Lessons"
                  />
                </th>
                <th>
                  <FormattedMessage
                    id="t_num_Characters"
                    defaultMessage="Characters"
                  />
                </th>
                <th>
                  <FormattedMessage
                    id="t_Top_speed"
                    defaultMessage="Top speed"
                  />
                </th>
                <th>
                  <FormattedMessage
                    id="t_Average_speed"
                    defaultMessage="Average speed"
                  />
                </th>
                <th>
                  <FormattedMessage
                    id="t_Start_date"
                    defaultMessage="Start date"
                  />
                </th>
              </tr>
            </thead>
            <tbody>
              {streaks.map((streak, index) => (
                <StreakRow key={index} streak={streak} />
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <Para align="center">
          <FormattedMessage
            id="profile.accuracy.noData"
            defaultMessage="No accuracy streaks yet. Finish a lesson as cleanly as you can, at any speed, to start one."
          />
        </Para>
      )}

      <Explainer>
        <Figure.Description>
          <FormattedMessage
            id="profile.accuracy.legend"
            defaultMessage="Your longest runs of consecutive lessons that stayed above each accuracy level, with figures for every run. Longer runs are better."
          />
        </Figure.Description>
      </Explainer>
    </Figure>
  );
}

function StreakRow({ streak }: { streak: Streak }) {
  const { formatDate } = useIntl();
  const { formatNumber, formatPercents } = useIntlNumbers();
  const { formatSpeed } = useFormatter();
  const { level, results } = streak;
  const characterCount = results.reduce((x, { length }) => length + x, 0);
  const stats = makeSummaryStats(results);

  return (
    <tr>
      <td>
        <span className={styles.threshold}>{formatPercents(level)}</span>
      </td>
      <td className={styles.lessons}>{formatNumber(results.length)}</td>
      <td>{formatNumber(characterCount)}</td>
      <td>{formatSpeed(stats.speed.max)}</td>
      <td>{formatSpeed(stats.speed.avg)}</td>
      <td className={styles.date}>
        {formatDate(results[0].timeStamp, {
          dateStyle: "short",
          timeStyle: "short",
        })}
      </td>
    </tr>
  );
}
