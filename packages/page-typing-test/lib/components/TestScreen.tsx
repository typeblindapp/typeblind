import { Screen } from "@typeblind/pages-shared";
import { type LineList, makeStats } from "@typeblind/textinput";
import { useSoundPlayer } from "@typeblind/textinput-sounds";
import { TextArea } from "@typeblind/textinput-ui";
import { Box, type Focusable, Spacer, useView } from "@typeblind/widget";
import { useEffect, useRef, useState } from "react";
import { FormattedMessage } from "react-intl";
import {
  type TextGenerator,
  TextGeneratorLoader,
} from "../generators/index.ts";
import { Session, type TestResult } from "../session/index.ts";
import { type CompositeSettings, useCompositeSettings } from "../settings.ts";
import { views } from "../views.tsx";
import { LineTemplate } from "./LineTemplate.tsx";
import { TestProgress } from "./TestProgress.tsx";
import * as styles from "./TestScreen.module.less";
import { Toolbar } from "./Toolbar.tsx";

export function TestScreen() {
  return (
    <TextGeneratorLoader>
      {(generator) => (
        <Controller generator={generator} mark={generator.mark()} />
      )}
    </TextGeneratorLoader>
  );
}

function Controller({
  generator,
  mark,
}: {
  generator: TextGenerator;
  mark: unknown;
}) {
  const { setView } = useView(views);
  const settings = useCompositeSettings();
  const focusRef = useRef<Focusable>(null);
  const player = useSoundPlayer();
  const [session, setSession] = useState(() => nextTest(settings, generator));
  const [lines, setLines] = useState<LineList>(Session.emptyLines);
  const [progress, setProgress] = useState(Session.emptyProgress);
  useEffect(() => {
    generator.reset(mark);
    const session = nextTest(settings, generator);
    setSession(session);
    setLines(session.getLines());
  }, [settings, generator, mark]);
  return (
    <Screen>
      <Toolbar
        onConfigure={() => {
          setView("settings");
        }}
        onChange={() => {
          focusRef.current?.focus();
        }}
      />
      <p className={styles.instruction}>
        <FormattedMessage
          id="typingTest.instruction"
          defaultMessage="Click the text below and start typing. The timer starts on your first keystroke and stops after the last line — type as fast and accurately as you can."
        />
      </p>
      <Spacer size={10} />
      <Box alignItems="center" justifyContent="center">
        <div className={styles.text}>
          <TextArea
            focusRef={focusRef}
            settings={settings.textDisplay}
            lines={lines}
            wrap={false}
            onFocus={() => {
              generator.reset(mark);
              const session = nextTest(settings, generator);
              setSession(session);
              setLines(session.getLines());
            }}
            onKeyDown={session.handleKeyDown}
            onKeyUp={session.handleKeyUp}
            onInput={(event) => {
              const { feedback, progress, completed } =
                session.handleInput(event);
              setLines(session.getLines());
              setProgress(progress);
              player(feedback);
              if (completed) {
                setView("report", { result: makeResult(session) });
              }
            }}
            lineTemplate={LineTemplate}
          />
          <TestProgress progress={progress} />
        </div>
      </Box>
    </Screen>
  );
}

function nextTest(settings: CompositeSettings, generator: TextGenerator) {
  return new Session({ ...settings, numLines: 5, numCols: 55 }, generator);
}

function makeResult(session: Session): TestResult {
  const steps = session.getSteps();
  const events = session.getEvents();
  return {
    stats: makeStats(steps),
    steps,
    events,
  };
}
