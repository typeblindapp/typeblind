import { Pages } from "@typeblind/pages-shared";
import { type ReactNode } from "react";
import { FormattedMessage } from "react-intl";
import { NavLink } from "react-router";

/** The heading and summary shown above the table. */
export function HighScoresIntro(): ReactNode {
  return (
    <FormattedMessage
      id="page.highScores.content"
      defaultMessage="<h1>High Scores</h1><p>The best lesson results from the past two weeks, highest first, with one place per typist and at most twenty places. The score grows with your typing speed, the length of the lesson and the number of different characters in it, and shrinks with every mistake.</p>"
    />
  );
}

/**
 * How the table works, below the table.
 *
 * The facts follow @typeblind/highscores (twenty rows, two weeks, one row per
 * user) and the score formula in @typeblind/result:
 * speed × distinct characters ÷ (errors + 1) × length ÷ 50.
 */
export function HighScoresAbout(): ReactNode {
  return (
    <>
      <FormattedMessage
        id="highscores.about.score"
        defaultMessage={
          "<h2>How is the score calculated?</h2>" +
          "<p>Your speed in characters per minute is multiplied by the number of different characters in the lesson, divided by the number of mistakes plus one, and then scaled by the length of the lesson. In practice:</p>" +
          "<ul>" +
          "<li>A single mistake halves what a clean run would have earned, so accuracy matters more than a burst of speed.</li>" +
          "<li>Lessons with more letters, capitals or punctuation can score higher than lessons with only a few letters.</li>" +
          "<li>A longer lesson typed just as well earns more than a short one.</li>" +
          "</ul>"
        }
      />
      <FormattedMessage
        id="highscores.about.entry"
        defaultMessage={
          "<h2>How do I get on the table?</h2>" +
          "<p>Sign in, then complete lessons on the <practice>practice page</practice>. Results typed without an account stay in your browser and are not entered. Each person holds one place, taken by their best score, and results older than two weeks drop off, so the table keeps changing. The typing test and races do not count.</p>"
        }
        values={{
          practice: (chunks) => (
            <NavLink to={Pages.practice.path}>{chunks}</NavLink>
          ),
        }}
      />
      <FormattedMessage
        id="highscores.about.fair"
        defaultMessage={
          "<h2>Fair play and privacy</h2>" +
          "<p>Scripts and other automated typing are against our <terms>terms of service</terms>, and we may remove results that look automated. If you would rather not appear under your own name, switch on the anonymous name on your account page.</p>"
        }
        values={{
          terms: (chunks) => (
            <NavLink to={Pages.termsOfService.path}>{chunks}</NavLink>
          ),
        }}
      />
    </>
  );
}
