import { type ReactNode } from "react";
import { FormattedMessage } from "react-intl";
import * as styles from "./LayoutsPage.module.less";

/*
 * Output of `computeStats` from @typeblind/keyboard over the English phonetic
 * model, the same numbers the charts below display. Recompute them if either
 * the model or one of these layouts changes. Same-hand and same-finger shares
 * are 100% minus the hand and finger switch rates.
 */
const rows = [
  {
    name: "QWERTY",
    home: 30.0,
    top: 54.6,
    bottom: 15.4,
    sameHand: 52.2,
    sameFinger: 19.3,
  },
  {
    name: "Dvorak",
    home: 68.1,
    top: 24.2,
    bottom: 7.8,
    sameHand: 30.0,
    sameFinger: 18.5,
  },
  {
    name: "Colemak",
    home: 70.0,
    top: 21.0,
    bottom: 9.1,
    sameHand: 45.4,
    sameFinger: 14.7,
  },
  {
    name: "Colemak-DH",
    home: 68.9,
    top: 19.8,
    bottom: 11.2,
    sameHand: 45.5,
    sameFinger: 14.1,
  },
  {
    name: "Workman",
    home: 65.1,
    top: 20.5,
    bottom: 14.4,
    sameHand: 47.1,
    sameFinger: 17.5,
  },
] as const;

/** A written comparison of the best-known English layouts, for readers and crawlers alike. */
export function LayoutsCompare(): ReactNode {
  return (
    <>
      <FormattedMessage
        id="page.layouts.compare.intro"
        defaultMessage={
          "<h2>QWERTY vs Dvorak vs Colemak: how they compare</h2>" +
          "<p>We ran the same analysis as the charts below on English letter and letter-pair frequencies for the five best-known English layouts. Lower is better for the top row, the bottom row, same-hand and same-finger typing; higher is better for the home row.</p>"
        }
      />
      <table className={styles.compare}>
        <thead>
          <tr>
            <th scope="col">
              <FormattedMessage
                id="page.layouts.compare.layout"
                defaultMessage="Layout"
              />
            </th>
            <th scope="col">
              <FormattedMessage
                id="page.layouts.compare.home"
                defaultMessage="Home row"
              />
            </th>
            <th scope="col">
              <FormattedMessage
                id="page.layouts.compare.top"
                defaultMessage="Top row"
              />
            </th>
            <th scope="col">
              <FormattedMessage
                id="page.layouts.compare.bottom"
                defaultMessage="Bottom row"
              />
            </th>
            <th scope="col">
              <FormattedMessage
                id="page.layouts.compare.sameHand"
                defaultMessage="Same hand"
              />
            </th>
            <th scope="col">
              <FormattedMessage
                id="page.layouts.compare.sameFinger"
                defaultMessage="Same finger"
              />
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.name}>
              <th scope="row">{row.name}</th>
              <td>{row.home.toFixed(1)}%</td>
              <td>{row.top.toFixed(1)}%</td>
              <td>{row.bottom.toFixed(1)}%</td>
              <td>{row.sameHand.toFixed(1)}%</td>
              <td>{row.sameFinger.toFixed(1)}%</td>
            </tr>
          ))}
        </tbody>
      </table>
      <FormattedMessage
        id="page.layouts.compare.findings"
        defaultMessage={
          "<p>The clearest difference is the home row. On QWERTY only 30% of keystrokes land there and more than half go to the top row. Every alternative here more than doubles the home-row share: Colemak is highest at 70%, Dvorak close behind at 68%. Dvorak also alternates hands the most, with only 30% of letter pairs typed by the same hand against 52% on QWERTY. Colemak and Colemak-DH have the fewest letter pairs typed by the same finger, a figure that includes doubled letters such as the <em>ll</em> in <em>all</em>.</p>" +
          "<h2>Should you switch from QWERTY?</h2>" +
          "<p>These numbers measure comfort and finger travel, not speed. There is little solid evidence that switching makes an experienced typist faster, and relearning a layout takes weeks of slower typing: <article>here is what the research on Dvorak actually found</article>. If you are still learning to touch type, that is the best time to choose, because you are building the habit from scratch either way.</p>"
        }
        values={{
          article: (chunks) => (
            <a href="/blog/dvorak-vs-qwerty-speed">{chunks}</a>
          ),
        }}
      />
    </>
  );
}
