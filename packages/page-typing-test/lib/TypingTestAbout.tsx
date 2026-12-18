import { Pages } from "@typeblind/pages-shared";
import { Article } from "@typeblind/widget";
import { type ReactNode } from "react";
import { FormattedMessage } from "react-intl";
import { NavLink } from "react-router";
import * as styles from "./TypingTestAbout.module.less";

/**
 * What the test measures and how, below the test itself.
 *
 * The same text is server-rendered for crawlers in place of the test, which
 * needs JavaScript. Every figure here follows the code: `computeSpeed` counts
 * from the first keystroke to the last, `SpeedUnit.WPM` is characters / 5, and
 * accuracy is (characters - errors) / characters.
 */
export function TypingTestAbout(): ReactNode {
  return (
    <section className={styles.about}>
      <Article>
        <FormattedMessage
          id="typingTest.about.intro"
          defaultMessage={
            "<h1>Free typing speed test</h1>" +
            "<p>Type the words on the screen as quickly and accurately as you can. When the test ends you get your speed in words per minute, your accuracy, and how your result compares with other typists. No account is needed.</p>"
          }
        />
        <FormattedMessage
          id="typingTest.about.how"
          defaultMessage={
            "<h2>How the test works</h2>" +
            "<ul>" +
            "<li><strong>Length.</strong> A timed test of 15 seconds, 30 seconds or one minute, or a fixed length of 100, 500 or 1,000 characters. The default is 15 seconds.</li>" +
            "<li><strong>Text.</strong> The most common words of a language (from the top 10 up to the top 1,000), pseudo-words built from the letter patterns of a language, or passages from books.</li>" +
            "<li><strong>Language.</strong> The test runs in every language the trainer supports.</li>" +
            "</ul>" +
            "<p>After the test you see how many characters you typed, how many errors you made and how long it took, two charts comparing your speed and accuracy with other people’s, and a replay of your typing.</p>"
          }
        />
        <FormattedMessage
          id="typingTest.about.speed"
          defaultMessage={
            "<h2>How is typing speed calculated?</h2>" +
            "<p>The clock starts at your first keystroke and stops at your last, so the time you spend reading the first word does not count against you. Every character you type counts, spaces included, and is converted to words per minute with the standard convention of five characters per word: 300 characters in one minute is 60 WPM. Speed can also be shown in characters per minute instead.</p>"
          }
        />
        <FormattedMessage
          id="typingTest.about.accuracy"
          defaultMessage={
            "<h2>How is accuracy calculated?</h2>" +
            "<p>Accuracy is the share of characters you typed correctly: the number of characters minus the number of errors, divided by the number of characters. Typing 200 characters with 4 mistakes gives 98% accuracy.</p>"
          }
        />
        <FormattedMessage
          id="typingTest.about.average"
          defaultMessage={
            "<h2>What is a good typing speed?</h2>" +
            "<p>In one of the largest studies of everyday typing, 168,000 volunteers took an online typing test and averaged about 52 words per minute, with most people within 20 WPM of that figure (<source>Dhakal, Feit, Kristensson and Oulasvirta, 2018</source>). Anything above 70 WPM puts you well ahead of the typical typist. The charts after each test show how your own result compares.</p>"
          }
          values={{
            source: (chunks) => (
              <a href="https://userinterfaces.aalto.fi/136Mkeystrokes/">
                {chunks}
              </a>
            ),
          }}
        />
        <FormattedMessage
          id="typingTest.about.honest"
          defaultMessage={
            "<h2>How do I get an honest result?</h2>" +
            "<ul>" +
            "<li>Take the one-minute or 500-character test. Fifteen seconds is short enough that one good or bad stretch moves the number a lot.</li>" +
            "<li>Compare results only between tests with the same settings. A different word list or length gives a different number, and so does a different typing test site: <article>here is why</article>.</li>" +
            "<li>Keep your eyes on the screen. If you need to look at the keyboard to keep going, that is the thing to practise first.</li>" +
            "</ul>"
          }
          values={{
            article: (chunks) => (
              <a href="/blog/typing-test-accuracy" lang="en">
                {chunks}
              </a>
            ),
          }}
        />
        <FormattedMessage
          id="typingTest.about.improve"
          defaultMessage={
            "<h2>How do I improve my score?</h2>" +
            "<p>A test tells you where you are; practice is what moves the number. Typeblind’s <practice>adaptive lessons</practice> measure your speed on every key and build each lesson around the keys that slow you down, a few minutes a day.</p>"
          }
          values={{
            practice: (chunks) => (
              <NavLink to={Pages.practice.path}>{chunks}</NavLink>
            ),
          }}
        />
      </Article>
    </section>
  );
}
