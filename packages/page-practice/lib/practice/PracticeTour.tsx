import { KeyLegendList, names } from "@typeblind/lesson-ui";
import { Slide, Tour } from "@typeblind/widget";
import { memo } from "react";
import { FormattedMessage } from "react-intl";
import { KeyDetailsChartDemo } from "./KeyDetailsChartDemo.tsx";

export const PracticeTour = memo(function PracticeTour({
  onClose,
}: {
  readonly onClose?: () => void;
}) {
  return (
    <Tour onClose={onClose}>
      <Slide size="large">
        <FormattedMessage
          id="m_tour01"
          defaultMessage="<h1>Welcome to TypeBlind</h1><p>TypeBlind teaches <em>touch typing</em>: your fingers learn where the keys are, so your eyes can stay on the screen. Typing by looking down and pecking with a couple of fingers is usually called <em>hunt and peck</em>, and it is the habit we help you leave behind.</p><p>These slides explain what you see on the practice screen.</p><p>Move through them with the left and right arrow keys.</p>"
        />
      </Slide>
      <Slide size="large">
        <FormattedMessage
          id="m_tour02"
          defaultMessage="<p>How the lessons work:</p><p>You will not be drilling strings like ‘<em>jjf jjk jjf jjk</em>’. Lessons are made of words.</p><p>The words are chosen for you. TypeBlind keeps track of which letters you are practising and how well you know each one, then builds every new lesson from that.</p>"
        />
      </Slide>
      <Slide size="large">
        <FormattedMessage
          id="m_tour03"
          defaultMessage="<p>You begin with a handful of the most common letters of your language.</p><p>As you type, TypeBlind times each of those letters. The better you know a key, the sooner your finger gets to it.</p><p>When the letters you have are fast enough, another one joins them, and so on until the whole alphabet is open.</p>"
        />
      </Slide>
      <Slide size="large">
        <FormattedMessage
          id="m_tour04"
          defaultMessage="<p>A newly added letter shows up in every word, so you meet it often.</p><p>Later the same extra attention goes to whichever letter is currently your slowest.</p><p>That way your practice time goes where you need it.</p>"
        />
      </Slide>
      <Slide size="small" anchor={`#${names.textInput}`} position="block-end">
        <FormattedMessage
          id="m_tour05"
          defaultMessage="<p>This is the text you type. Each lesson brings a new one, built from your current letters. Real dictionary words are used where possible. When your letters are too few to make enough of them, TypeBlind adds made-up words that follow the spelling patterns of your language, so they are still easy to read.</p>"
        />
      </Slide>
      <Slide size="small" anchor={`#${names.keyboard}`} position="block-start">
        <FormattedMessage
          id="m_tour06"
          defaultMessage="<p>The keyboard on screen shows where each key is, so you can stop looking at the real one. Feel for the raised marks on <em>F</em> and <em>J</em> and rest your index fingers there. From that position every other key is within reach.</p>"
        />
      </Slide>
      <Slide size="small" anchor={`#${names.speed}`} position="block-end">
        <FormattedMessage
          id="m_tour07"
          defaultMessage="<p>Here is your speed, with how far it is above or below your average. The higher, the better.</p><p>It is shown as <em>words per minute (WPM)</em> or <em>characters per minute (CPM)</em>. A word counts as five characters, so <em>10 WPM</em> equals <em>50 CPM</em>.</p><p>You can choose the unit in the settings.</p>"
        />
      </Slide>
      <Slide size="small" anchor={`#${names.accuracy}`} position="block-end">
        <FormattedMessage
          id="m_tour08"
          defaultMessage="<p>Here is your accuracy, again compared with your average. The higher, the better.</p><p>It is the share of characters you got right. Several wrong presses on the same character count as a single mistake.</p>"
        />
      </Slide>
      <Slide size="small" anchor={`#${names.score}`} position="block-end">
        <FormattedMessage
          id="m_tour09"
          defaultMessage="<p>Here is your score for the lesson, compared with your average.</p><p>It rises with speed, lesson length and the variety of letters, and falls with each mistake. Rushing carelessly does not pay.</p><p>The best recent scores appear on the high scores page.</p>"
        />
      </Slide>
      <Slide size="small" anchor={`#${names.keySet}`} position="block-end">
        <FormattedMessage
          id="m_tour10"
          defaultMessage="<p>These are the letters in your lessons right now, coloured by how well you know each one:</p>"
        />
        <KeyLegendList />
      </Slide>
      <Slide size="small" anchor={`#${names.keySet}`} position="block-end">
        <FormattedMessage
          id="m_tour11"
          defaultMessage="<p>Select a letter to see how it is developing and roughly how many lessons remain before it counts as learned. The chart below is an example. Check it from time to time to see your progress.</p>"
        />
        <KeyDetailsChartDemo />
      </Slide>
      <Slide size="small" anchor={`#${names.currentKey}`} position="block-end">
        <FormattedMessage
          id="m_tour12"
          defaultMessage="<p>This panel describes the letter in focus, the one that appears in every word:</p><dl><dt>Top speed</dt><dd>The fastest you have typed this letter.</dd><dt>Confidence</dt><dd>Your speed on the letter compared with your target speed. At 1.0 the letter counts as learned.</dd><dt>Learning rate</dt><dd>How quickly your speed on it is changing from lesson to lesson.</dd></dl>"
        />
      </Slide>
    </Tour>
  );
});
