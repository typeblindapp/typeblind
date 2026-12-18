import { useIntlNumbers } from "@typeblind/intl";
import { type KeyboardStats } from "@typeblind/keyboard";
import { Value } from "@typeblind/widget";
import { type ReactNode } from "react";
import { FormattedMessage, useIntl } from "react-intl";

export function KeyboardStats({
  stats: { homeRow, topRow, bottomRow, handSwitches, fingerSwitches },
}: {
  readonly stats: KeyboardStats;
}): ReactNode {
  const { formatMessage } = useIntl();
  const { formatPercents } = useIntlNumbers();
  return (
    <ul>
      <li
        title={formatMessage({
          id: "layouts.stats.homeRowKeys.description",
          defaultMessage:
            "Share of keystrokes made on the resting row, the one with Caps Lock. Higher is better.",
        })}
      >
        <FormattedMessage
          id="layouts.stats.homeRowKeys.name"
          defaultMessage="Home-row share:"
        />{" "}
        <Value value={formatPercents(homeRow, 0)} />
      </li>
      <li
        title={formatMessage({
          id: "layouts.stats.topRowKeys.description",
          defaultMessage:
            "Share of keystrokes that need the row with Tab. Lower is better.",
        })}
      >
        <FormattedMessage
          id="layouts.stats.topRowKeys.name"
          defaultMessage="Top-row share:"
        />{" "}
        <Value value={formatPercents(topRow, 0)} />
      </li>
      <li
        title={formatMessage({
          id: "layouts.stats.bottomRowKeys.description",
          defaultMessage:
            "Share of keystrokes that need the row with Shift. Lower is better.",
        })}
      >
        <FormattedMessage
          id="layouts.stats.bottomRowKeys.name"
          defaultMessage="Bottom-row share:"
        />{" "}
        <Value value={formatPercents(bottomRow, 0)} />
      </li>
      <li
        title={formatMessage({
          id: "layouts.stats.sameHandKeys.description",
          defaultMessage:
            "Share of keystrokes where the same hand types twice in a row. Lower is better.",
        })}
      >
        <FormattedMessage
          id="layouts.stats.sameHandKeys.name"
          defaultMessage="Same hand in a row:"
        />{" "}
        <Value value={formatPercents(1 - handSwitches, 0)} />
      </li>
      <li
        title={formatMessage({
          id: "layouts.stats.sameFingerKeys.description",
          defaultMessage:
            "Share of keystrokes where one finger has to work twice in a row. Lower is better.",
        })}
      >
        <FormattedMessage
          id="layouts.stats.sameFingerKeys.name"
          defaultMessage="Same finger in a row:"
        />{" "}
        <Value value={formatPercents(1 - fingerSwitches, 0)} />
      </li>
    </ul>
  );
}
