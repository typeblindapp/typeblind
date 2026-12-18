import { Pages } from "@typeblind/pages-shared";
import { Article } from "@typeblind/widget";
import { type ReactNode } from "react";
import { FormattedMessage } from "react-intl";
import { NavLink } from "react-router";
import * as styles from "./PracticeAbout.module.less";

/**
 * How the trainer works, below the trainer itself.
 *
 * The same text is server-rendered for crawlers in place of the trainer, which
 * needs JavaScript. The facts follow the code: the guided lesson unlocks a
 * letter only once every included letter reaches `lesson.targetSpeed` (175
 * characters per minute by default, 75 to 750), and forces the weakest letter
 * into each generated word.
 */
export function PracticeAbout(): ReactNode {
  return (
    <section className={styles.about}>
      <Article>
        <FormattedMessage
          id="practice.about.intro"
          defaultMessage={
            "<h1>Touch typing practice that adapts to you</h1>" +
            "<p>Typeblind builds every lesson from your own typing. It measures how fast and how accurately you type each letter, finds the one that is holding you back, and puts it into every word of the next lesson. It is free, it runs in your browser, and you do not need an account to start.</p>"
          }
        />
        <FormattedMessage
          id="practice.about.how"
          defaultMessage={
            "<h2>How do the adaptive lessons work?</h2>" +
            "<ol>" +
            "<li>You start with a handful of the most common letters of your language: in English, E, N, I, T, R and L.</li>" +
            "<li>Every letter gets its own speed and accuracy record. The slowest letter becomes the target and appears in every word of the next lesson, so you always practise the key that gives you the most trouble.</li>" +
            "<li>A new letter is added only when every letter you already have reaches your target speed, 35 words per minute by default. You can set the target anywhere from 15 to 150 words per minute.</li>" +
            "<li>The words are built from the letter patterns of your language, so they read like real words and train the letter combinations you actually type, such as the <em>th</em> in <em>the</em>.</li>" +
            "</ol>" +
            "<p>The <help>help page</help> walks through the method step by step.</p>"
          }
          values={{
            help: (chunks) => <NavLink to={Pages.help.path}>{chunks}</NavLink>,
          }}
        />
        <FormattedMessage
          id="practice.about.modes"
          defaultMessage={
            "<h2>What else can I practise?</h2>" +
            "<ul>" +
            "<li><strong>Intro course:</strong> a step-by-step start for complete beginners.</li>" +
            "<li><strong>Common words:</strong> the most frequent words of a language.</li>" +
            "<li><strong>Books:</strong> passages from real books.</li>" +
            "<li><strong>Custom text:</strong> anything you paste in.</li>" +
            "<li><strong>Source code:</strong> snippets in popular programming languages.</li>" +
            "<li><strong>Numbers:</strong> digits and simple maths.</li>" +
            "</ul>"
          }
        />
        <FormattedMessage
          id="practice.about.touch"
          defaultMessage={
            "<h2>Built for typing without looking</h2>" +
            "<p>The on-screen keyboard colours each key by the finger that should press it, so the right movements become habit from the first lesson instead of being unlearned later. Practice works in 32 languages and over 90 keyboard layouts, including QWERTY, Dvorak and Colemak; <layouts>compare the layouts</layouts> before you choose. A daily goal and a practice streak help turn a few minutes a day into a routine.</p>"
          }
          values={{
            layouts: (chunks) => (
              <NavLink to={Pages.layouts.path}>{chunks}</NavLink>
            ),
          }}
        />
        <FormattedMessage
          id="practice.about.progress"
          defaultMessage={
            "<h2>How fast will I improve?</h2>" +
            "<p>It depends on where you start and how regularly you practise. Progress varies a lot from person to person, so we do not promise a number. Short daily sessions with accurate typing are what the research and learner reports point to. For an honest look at what the research says about the first week, read <article>how much your typing speed really improves in a week</article>. To see where you stand right now, take the <test>typing test</test>.</p>"
          }
          values={{
            article: (chunks) => (
              <a href="/blog/typing-speed-first-week">{chunks}</a>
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
