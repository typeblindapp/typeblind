import { mdiAlarmCheck, mdiBullseyeArrow } from "@mdi/js";
import { type ClassName } from "@typeblind/widget";
import { clsx } from "clsx";
import trophyImage from "../../../assets/trophy.png";
import * as styles from "./event-icons.module.less";

/**
 * The award trophy — a rendered image rather than a glyph, because this is the
 * one icon that is meant to feel like a prize.
 *
 * Decorative: every award that uses it also spells out what was won, so the
 * alt text would only repeat that to a screen reader.
 */
export function TrophyIcon() {
  return <img className={styles.trophy} src={trophyImage} alt="" />;
}

export function DailyGoalIcon() {
  return <Icon shape={mdiAlarmCheck} />;
}

export function AccuracyIcon() {
  return <Icon shape={mdiBullseyeArrow} className={styles.accuracy} />;
}

function Icon({
  shape,
  className,
}: {
  readonly shape: string;
  readonly className?: ClassName;
}) {
  return (
    <svg className={clsx(styles.icon, className)} viewBox="0 0 24 24">
      <path d={shape} />
    </svg>
  );
}
