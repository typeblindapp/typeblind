import { Pages } from "@typeblind/pages-shared";
import { Article } from "@typeblind/widget";
import { type ReactNode } from "react";
import { FormattedMessage } from "react-intl";
import { NavLink } from "react-router";
import * as styles from "./MultiplayerAbout.module.less";

/**
 * How a race works, below the race itself.
 *
 * The same text is server-rendered for crawlers in place of the race, which
 * needs JavaScript. The facts follow `Room` in @typeblind/multiplayer-server:
 * five seats, a quote as the text, a countdown once two players are there,
 * spectating after joining late or after fifteen seconds without a keystroke.
 */
export function MultiplayerAbout(): ReactNode {
  return (
    <section className={styles.about}>
      <Article>
        <FormattedMessage
          id="multiplayer.about.intro"
          defaultMessage={
            "<h1>Live typing races</h1>" +
            "<p>A race puts you against other people who are typing at the same moment. Everyone gets the same quotation, and each car moves forward as its driver types. It is free and you can join without an account.</p>"
          }
        />
        <FormattedMessage
          id="multiplayer.about.how"
          defaultMessage={
            "<h2>How does a race run?</h2>" +
            "<ol>" +
            "<li>You are placed in a room with up to five racers.</li>" +
            "<li>As soon as at least two people are in the room, a new race is prepared and a short countdown starts.</li>" +
            "<li>Type the quotation shown on screen. Your position changes live as you and the others advance.</li>" +
            "<li>Places are given in the order people finish. After that the room sets up the next race by itself.</li>" +
            "</ol>"
          }
        />
        <FormattedMessage
          id="multiplayer.about.rules"
          defaultMessage={
            "<h2>What should I know before joining?</h2>" +
            "<ul>" +
            "<li><strong>Arriving mid-race:</strong> you watch until the current race ends, then drive in the next one.</li>" +
            "<li><strong>Stopping:</strong> after fifteen seconds without a keystroke during a race you are moved to the spectators. A player who stays inactive for several minutes is removed from the room.</li>" +
            "<li><strong>Waiting:</strong> there are no computer-controlled opponents, so if nobody else is online the race waits for a second person.</li>" +
            "<li><strong>Results:</strong> you see speed and mistakes during the race. Race results are not saved to your profile or the high scores.</li>" +
            "</ul>"
          }
        />
        <FormattedMessage
          id="multiplayer.about.prepare"
          defaultMessage={
            "<h2>How can I get faster at racing?</h2>" +
            "<p>Quotations use capital letters and punctuation, so practise those as well as plain words. A few <practice>adaptive lessons</practice> will show which keys slow you down, and the <test>typing test</test> gives you a speed to compare against when you are racing alone.</p>"
          }
          values={{
            practice: (chunks) => (
              <NavLink to={Pages.practice.path}>{chunks}</NavLink>
            ),
            test: (chunks) => (
              <NavLink to={Pages.typingTest.path}>{chunks}</NavLink>
            ),
          }}
        />
      </Article>
    </section>
  );
}
