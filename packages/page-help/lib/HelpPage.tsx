import { Layout, loadKeyboard } from "@typeblind/keyboard";
import { KeyLayer, VirtualKeyboard, ZonesLayer } from "@typeblind/keyboard-ui";
import { KeyLegendList } from "@typeblind/lesson-ui";
import { useSettings } from "@typeblind/settings";
import { singleLine, toTextDisplaySettings } from "@typeblind/textinput";
import { StaticText } from "@typeblind/textinput-ui";
import { Article, Figure } from "@typeblind/widget";
import { FormattedMessage } from "react-intl";
import { alphabet } from "./english.ts";
import { KeySetIllustration } from "./figures.tsx";
import * as styles from "./HelpApp.module.less";

export function HelpPage() {
  const keyboard = loadKeyboard(Layout.EN_US);
  const { settings } = useSettings();
  const textDisplaySettings = toTextDisplaySettings(settings);

  return (
    <Article>
      <FormattedMessage
        id="help2.intro"
        defaultMessage={
          "<h1>How TypeBlind works</h1>" +
          "<p>TypeBlind teaches <em>touch typing</em>: pressing every key with the right finger while your eyes stay on the screen. Most people who never learned it type with two to four fingers and glance down to find keys. That works, but it caps your speed and tires your eyes and neck. This page explains how the lessons decide what you type, what the numbers on the screen mean and which settings are worth changing.</p>"
        }
      />

      <FormattedMessage
        id="help2.start"
        defaultMessage={
          "<h2>Where to start</h2>" +
          "<p>Before your first lesson, TypeBlind asks whether you are just starting out or already type without looking.</p>" +
          "<ul>" +
          "<li><strong>Just starting:</strong> you begin with the <strong>Intro course</strong>. It has six steps that follow the keyboard: the home row, the top row, the bottom row, capital letters, digits and punctuation. Each step is five short lessons. A step ends after its five lessons whatever your speed, so you keep moving even if you are slow at first, and you can press “Next step” to move on early.</li>" +
          "<li><strong>Already typing:</strong> you go straight to <strong>guided lessons</strong>, described below. You can switch between the course and guided lessons at any time in the settings.</li>" +
          "</ul>"
        }
      />

      <FormattedMessage
        id="help2.guided"
        defaultMessage={
          "<h2>How guided lessons choose what you type</h2>" +
          "<p>Guided lessons adapt to you. After every lesson TypeBlind looks at how long you took to press each key and builds the next lesson around the result. You only have to type what appears; the next text is prepared for you. The process runs in five stages.</p>"
        }
      />

      <section className={styles.rule}>
        <h3 className={styles.ruleNumber}>1</h3>
        <h3>
          <FormattedMessage
            id="help2.rule1.title"
            defaultMessage="You start with a handful of letters"
          />
        </h3>

        <div className={styles.example}>
          <KeySetIllustration
            confidences={[null, null, null, null, null, null]}
          />
        </div>

        <div className={styles.example}>
          <StaticText
            settings={textDisplaySettings}
            lines={singleLine(
              "teen nien neer nient relier ine neerine elerine neer",
            )}
          />
        </div>

        <FormattedMessage
          id="help2.rule1.body"
          defaultMessage="<p>Your first lessons use only six of the most frequent letters of your language. In English these are ‘<em>E</em>’, ‘<em>N</em>’, ‘<em>I</em>’, ‘<em>T</em>’, ‘<em>R</em>’ and ‘<em>L</em>’. Every word you type is made from them. The circles above the text show the letters in play; they are grey while TypeBlind has no timings for you yet.</p>"
        />
      </section>

      <section className={styles.rule}>
        <h3 className={styles.ruleNumber}>2</h3>
        <h3>
          <FormattedMessage
            id="help2.rule2.title"
            defaultMessage="Your slowest letter goes into every word"
          />
        </h3>

        <div className={styles.example}>
          <KeySetIllustration confidences={[0.9, 0.6, 0.7, 0.4, 0.5, 0.5]} />
        </div>

        <div className={styles.example}>
          <StaticText
            settings={textDisplaySettings}
            lines={singleLine(
              "entin entle intell letter rittle ritin tete titient",
            )}
          />
        </div>

        <FormattedMessage
          id="help2.rule2.body"
          defaultMessage="<p>As you type, each circle takes a colour between red and green. Red means that key is still slow compared with your target speed, green means it has reached it. The slowest key, here ‘<em>T</em>’, is highlighted and becomes the focus: it appears in every word of the next lesson. Whatever you practise, you are always working on the key that holds you back most. Mistakes do not decide the focus; speed does, so type accurately rather than rushing.</p>"
        />
      </section>

      <section className={styles.rule}>
        <h3 className={styles.ruleNumber}>3</h3>
        <h3>
          <FormattedMessage
            id="help2.rule3.title"
            defaultMessage="A new letter unlocks when all are green"
          />
        </h3>

        <div className={styles.example}>
          <KeySetIllustration confidences={[1, 1, 1, 1, 1, 1, null]} />
        </div>

        <div className={styles.example}>
          <StaticText
            settings={textDisplaySettings}
            lines={singleLine(
              "less les list res rise ins test tes listree listree",
            )}
          />
        </div>

        <FormattedMessage
          id="help2.rule3.body"
          defaultMessage="<p>Once every letter in play has reached the target speed at least once, the next most frequent letter joins the set, here ‘<em>S</em>’. It starts grey, becomes the focus and appears in every word until you get it up to speed.</p>"
        />
      </section>

      <section className={styles.rule}>
        <h3 className={styles.ruleNumber}>4</h3>
        <h3>
          <FormattedMessage
            id="help2.rule4.title"
            defaultMessage="Older letters may slip back, and that is normal"
          />
        </h3>

        <div className={styles.example}>
          <KeySetIllustration confidences={[1, 0.8, 0.9, 0.7, 0.6, 0.7, 0.3]} />
        </div>

        <div className={styles.example}>
          <StaticText
            settings={textDisplaySettings}
            lines={singleLine(
              "res ress risin its seen rise ensiste liste its estine",
            )}
          />
        </div>

        <FormattedMessage
          id="help2.rule4.body"
          defaultMessage="<p>When a new letter arrives, keys you had already mastered often turn orange or red again, because words now mix them with an unfamiliar one. Keep going. The focus stays on the newest or slowest key, and the rest recover as you practise.</p>"
        />
      </section>

      <section className={styles.rule}>
        <h3 className={styles.ruleNumber}>5</h3>
        <h3>
          <FormattedMessage
            id="help2.rule5.title"
            defaultMessage="All letters unlocked"
          />
        </h3>

        <div className={styles.example}>
          <KeySetIllustration
            confidences={Object.keys(alphabet).map((_) => 1)}
          />
        </div>

        <div className={styles.example}>
          <StaticText
            settings={textDisplaySettings}
            lines={singleLine("a list of words with all the letters")}
          />
        </div>

        <FormattedMessage
          id="help2.rule5.body"
          defaultMessage="<p>Eventually the whole alphabet is in play. From here, raise the target speed in small steps so that keys below the new target become the focus again, and add capital letters and punctuation in the settings to make the text closer to real writing.</p>"
        />
      </section>

      <FormattedMessage
        id="help2.legend"
        defaultMessage="<p>The legend below shows what each colour of the key indicators means.</p>"
      />

      <Figure>
        <Figure.Caption>
          <FormattedMessage
            id="help2.legend.caption"
            defaultMessage="What the indicator colours mean."
          />
        </Figure.Caption>
        <KeyLegendList />
      </Figure>

      <FormattedMessage
        id="help2.words"
        defaultMessage={
          "<h2>Real words and made-up words</h2>" +
          "<p>Guided lessons use real dictionary words that contain only the letters you have unlocked. Early on, when only a few letters are available, there are not enough real words, so TypeBlind fills the gap with made-up words that follow the spelling patterns of your language, such as common letter pairs. They are easier to read than random letters and train the same finger movements as real text. You can choose made-up words only in the lesson settings.</p>"
        }
      />

      <FormattedMessage
        id="help2.fingers"
        defaultMessage={
          "<h2>Where to put your fingers</h2>" +
          "<p>Rest your fingers on the home row, the row that starts with <em>Caps Lock</em>. Find the small bumps on ‘<em>F</em>’ and ‘<em>J</em>’ and place your index fingers there; the other fingers fall on the neighbouring keys and your thumbs rest on the space bar. Each finger looks after its own column of keys, shown by colour on the keyboard below and on the keyboard under every lesson. Return to the home row after each key, and keep your eyes on the text.</p>"
        }
      />

      <Figure>
        <Figure.Caption>
          <FormattedMessage
            id="help2.keyboard.caption"
            defaultMessage="Which finger presses which key."
          />
        </Figure.Caption>
        <VirtualKeyboard keyboard={keyboard}>
          <KeyLayer showColors={true} />
          <ZonesLayer />
        </VirtualKeyboard>
      </Figure>

      <FormattedMessage
        id="help2.modes"
        defaultMessage={
          "<h2>Other ways to practise</h2>" +
          "<ul>" +
          "<li><strong>Word lists</strong> of the most common words in your language.</li>" +
          "<li><strong>Books</strong>: passages from classic novels, for practice on real sentences.</li>" +
          "<li><strong>Custom text</strong>: paste anything you want to practise, up to 10,000 characters. It is saved with your settings.</li>" +
          "<li><strong>Code</strong> and <strong>numbers</strong> lessons for symbols, brackets and digits.</li>" +
          "<li>The <strong>typing test</strong> measures your speed in 15, 30 or 60 seconds, or over 100, 500 or 1,000 characters. Test results are not saved to your profile, so note them down.</li>" +
          "<li><strong>Races</strong> let you type a quote against up to four other people.</li>" +
          "</ul>"
        }
      />

      <FormattedMessage
        id="help2.stats"
        defaultMessage={
          "<h2>Reading your statistics</h2>" +
          "<p>Speed is shown in words per minute (WPM), where one word is five characters. Accuracy is the share of keys you pressed correctly. Your profile adds detail that a single number hides:</p>" +
          "<ul>" +
          "<li>your speed for every key over time, so you can see which keys lag;</li>" +
          "<li>a heatmap of hits and misses on the keyboard;</li>" +
          "<li>a calendar of the days you practised, accuracy streaks and weekly progress;</li>" +
          "<li>experience points, a level and a day streak on the practice screen.</li>" +
          "</ul>" +
          "<p>Without an account all of this is stored in your browser. With an account it is kept on our servers and syncs between devices. You can download your data or reset your statistics from the profile page.</p>"
        }
      />

      <FormattedMessage
        id="help2.settings"
        defaultMessage={
          "<h2>Settings worth knowing</h2>" +
          "<ul>" +
          "<li><strong>Target speed</strong>: 35 WPM by default, adjustable from 15 to 150 WPM. A key turns green when it reaches this speed.</li>" +
          "<li><strong>Stop on error</strong>: on by default. The cursor waits until you press the right key, which builds accuracy.</li>" +
          "<li><strong>Capital letters and punctuation</strong>: add them to guided lessons once plain letters feel easy.</li>" +
          "<li><strong>Repeat each word</strong>: type every word up to ten times to drill it.</li>" +
          "<li><strong>Daily goal</strong>: 30 minutes by default; set it to what you can keep up.</li>" +
          "<li><strong>Keyboard layout and language</strong>: choose from 32 typing languages and more than 90 layouts.</li>" +
          "</ul>"
        }
      />

      <FormattedMessage
        id="help2.more"
        defaultMessage={
          "<h2>Learn more</h2>" +
          "<p>Short daily sessions work better than rare long ones, and accuracy comes before speed. Our <blog>blog</blog> covers these questions in depth: how long it takes to learn, how much to practise each day, how to fix bad finger habits and what typing speed employers ask for. Questions about TypeBlind itself: <mail>support@typeblind.com</mail>.</p>"
        }
        values={{
          blog: (chunks) => <a href="/blog">{chunks}</a>,
          mail: (chunks) => <a href="mailto:support@typeblind.com">{chunks}</a>,
        }}
      />
    </Article>
  );
}
