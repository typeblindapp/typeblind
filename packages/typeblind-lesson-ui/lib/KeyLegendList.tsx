import { FormattedMessage } from "react-intl";
import { KeyLegend } from "./KeyLegend.tsx";

export const KeyLegendList = () => {
  return (
    <ul>
      <li>
        <KeyLegend //
          isIncluded={true}
          confidence={null}
          isFocused={false}
          isForced={false}
        />{" "}
        <FormattedMessage
          id="lesson.indicator.notCalibrated"
          defaultMessage="Not measured yet, because you have not typed this letter."
        />
      </li>
      <li>
        <KeyLegend //
          isIncluded={true}
          confidence={0}
          isFocused={false}
          isForced={false}
        />{" "}
        <FormattedMessage
          id="lesson.indicator.leastConfidence"
          defaultMessage="The measured letter you know least well. The estimate sharpens with every press."
        />
      </li>
      <li>
        <KeyLegend //
          isIncluded={true}
          confidence={1}
          isFocused={false}
          isForced={false}
        />{" "}
        <FormattedMessage
          id="lesson.indicator.mostConfidence"
          defaultMessage="The measured letter you know best. The estimate sharpens with every press."
        />
      </li>
      <li>
        <KeyLegend //
          isIncluded={true}
          confidence={0.3}
          isFocused={true}
          isForced={false}
        />{" "}
        <FormattedMessage
          id="lesson.indicator.focused"
          defaultMessage="The letter in focus. It is currently your slowest, so it appears in every word."
        />
      </li>
      <li>
        <KeyLegend //
          isIncluded={true}
          confidence={null}
          isFocused={false}
          isForced={true}
        />{" "}
        <FormattedMessage
          id="lesson.indicator.forced"
          defaultMessage="A letter you added to the lessons yourself."
        />
      </li>
      <li>
        <KeyLegend //
          isIncluded={false}
          confidence={null}
          isFocused={false}
          isForced={false}
        />{" "}
        <FormattedMessage
          id="lesson.indicator.notIncluded"
          defaultMessage="A letter that has not joined your lessons yet."
        />
      </li>
    </ul>
  );
};
