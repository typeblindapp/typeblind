import { useIntlNumbers } from "@typeblind/intl";
import { useFormatter } from "@typeblind/lesson-ui";
import { type SummaryStats } from "@typeblind/result";
import { memo } from "react";
import { useIntl } from "react-intl";
import * as styles from "./StatRow.module.less";

type Names = {
  readonly speed?: string;
  readonly accuracy?: string;
  readonly score?: string;
};

/**
 * The practice metrics, redesigned as the mockup's stat row: Speed (accent) ·
 * Accuracy · Score, big numbers with mono labels and hairline dividers.
 * Reads the live SummaryStats, so the numbers stay real.
 */
export const StatRow = memo(function StatRow({
  summaryStats,
  names,
}: {
  readonly summaryStats: SummaryStats;
  readonly names?: Names;
}) {
  const { formatMessage } = useIntl();
  const { formatPercents, formatNumber } = useIntlNumbers();
  const { formatSpeed, speedUnitName } = useFormatter();
  return (
    <div className={styles.statRow}>
      <div id={names?.speed} className={styles.cell}>
        <span className={`${styles.value} ${styles.valueAccent}`}>
          {formatSpeed(summaryStats.speed.last, { unit: false })}
        </span>
        <span className={styles.label}>{speedUnitName}</span>
      </div>
      <div className={styles.divider} />
      <div id={names?.accuracy} className={styles.cell}>
        <span className={styles.value}>
          {formatPercents(summaryStats.accuracy.last)}
        </span>
        <span className={styles.label}>
          {formatMessage({ id: "t_Accuracy", defaultMessage: "Accuracy" })}
        </span>
      </div>
      <div className={styles.divider} />
      <div id={names?.score} className={styles.cell}>
        <span className={styles.value}>
          {formatNumber(summaryStats.score.last, 0)}
        </span>
        <span className={styles.label}>
          {formatMessage({ id: "t_Score", defaultMessage: "Score" })}
        </span>
      </div>
    </div>
  );
});
