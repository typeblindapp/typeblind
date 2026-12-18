import { useIntlNumbers } from "@typeblind/intl";
import { type StreakList as StreakListType } from "@typeblind/result";
import { type ClassName, styleTextTruncate, Value } from "@typeblind/widget";
import { FormattedMessage } from "react-intl";

export const StreakList = ({
  id,
  className,
  streakList,
}: {
  id?: string;
  className?: ClassName;
  streakList: StreakListType;
}) => {
  const { formatPercents } = useIntlNumbers();
  const children = [];
  for (const { level, results } of streakList) {
    if (results.length > 0) {
      if (children.length > 0) {
        children.push(" ");
      }
      children.push(
        <FormattedMessage
          id="streakList.streakLength"
          defaultMessage="{length, plural, =1 {A single lesson} other {# lessons in a row}} at {accuracy} accuracy."
          values={{
            length: results.length,
            accuracy: <Value value={formatPercents(level)} />,
          }}
        />,
      );
    }
  }
  if (children.length === 0) {
    children.push(
      <FormattedMessage
        id="streakList.noStreaks"
        defaultMessage="No accuracy streaks."
      />,
    );
  }
  return (
    <span id={id} className={className}>
      <span className={styleTextTruncate}>{...children}</span>
    </span>
  );
};
