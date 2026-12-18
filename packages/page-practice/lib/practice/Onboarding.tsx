import { lessonProps, LessonType } from "@typeblind/lesson";
import { useSettings } from "@typeblind/settings";
import { clsx } from "clsx";
import {
  memo,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { FormattedMessage } from "react-intl";
import * as styles from "./Onboarding.module.less";
import { ExperienceLevel, onboardingProps } from "./onboarding-settings.ts";
import { restartCourse } from "./state/index.ts";

// Step 0 asks about typing experience; the remaining steps explain the basics
// and are only shown to beginners (an experienced typist is let through at once).
const TOTAL = 5;

const HOME_ROW: readonly {
  k: string;
  finger: string;
  bump?: boolean;
}[] = [
  { k: "a", finger: "--pinky-zone-color" },
  { k: "s", finger: "--ring-zone-color" },
  { k: "d", finger: "--middle-zone-color" },
  { k: "f", finger: "--left-index-zone-color", bump: true },
  { k: "g", finger: "--left-index-zone-color" },
  { k: "h", finger: "--right-index-zone-color" },
  { k: "j", finger: "--right-index-zone-color", bump: true },
  { k: "k", finger: "--middle-zone-color" },
  { k: "l", finger: "--ring-zone-color" },
];

function Brand() {
  return (
    <span className={styles.brand} aria-label="TypeBlind">
      <span>type</span>
      <span className={styles.caret} aria-hidden="true" />
      <span>blind</span>
    </span>
  );
}

function HomeRow() {
  return (
    <div className={styles.homeRow}>
      {HOME_ROW.map(({ k, finger, bump }) => (
        <div
          key={k}
          className={clsx(styles.key, bump && styles.keyActive)}
          style={bump ? undefined : { borderBlockEndColor: `var(${finger})` }}
        >
          {k}
          {bump && <span className={styles.bump} />}
        </div>
      ))}
    </div>
  );
}

/**
 * The new-user onboarding, redesigned in the TypeBlind style (mockup 3b):
 * a compact multi-step card with a progress bar, the "feel the two bumps"
 * home-row visual, and Back / Continue actions.
 */
export const Onboarding = memo(function Onboarding({
  onClose,
}: {
  readonly onClose?: () => void;
}): ReactNode {
  const { settings, updateSettings } = useSettings();
  const [step, setStep] = useState(0);
  // The answer is held here until the onboarding is done with, see `finish`.
  const answerRef = useRef<ExperienceLevel | null>(null);
  const isLast = step === TOTAL - 1;
  // The experience question owns its own buttons, so the shared footer actions
  // are hidden while it is on screen.
  const isQuestion = step === 0;

  /**
   * Leaves the onboarding, writing the answer to the settings on the way out.
   *
   * The write is deliberately saved for the very end. Answering "I'm just
   * starting out" switches the lesson type to the course, and a changed lesson
   * type remounts the entire practice screen while the new lesson loads (see
   * the keyed `Loader` in `LessonLoader`). Committing the answer at the moment
   * it was given therefore tore this dialog down one click after it opened,
   * taking the remaining four steps with it.
   */
  const finish = useCallback(() => {
    const level = answerRef.current;
    if (level != null) {
      answerRef.current = null;
      const answered = settings.set(onboardingProps.experienceLevel, level);
      updateSettings(
        level === ExperienceLevel.BEGINNER
          ? // Same entry point as the "Start over" button, so the course always
            // begins from a clean slate no matter how it was entered.
            restartCourse(answered)
          : answered.set(lessonProps.type, LessonType.GUIDED),
      );
    }
    onClose?.();
  }, [settings, updateSettings, onClose]);

  /**
   * Records the answer and routes the learner: a beginner is walked through the
   * remaining steps, an experienced typist keeps the adaptive guided lessons
   * and leaves at once.
   */
  const answer = (level: ExperienceLevel) => {
    answerRef.current = level;
    if (level === ExperienceLevel.BEGINNER) {
      setStep(1);
    } else {
      finish();
    }
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        finish();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [finish]);

  const next = () => {
    if (isLast) {
      finish();
    } else {
      setStep((value) => value + 1);
    }
  };
  const back = () => {
    setStep((value) => Math.max(0, value - 1));
  };

  let body: ReactNode;
  switch (step) {
    case 0:
      body = (
        <>
          <h2 className={styles.title}>
            <FormattedMessage
              id="onboarding.experience.title"
              defaultMessage="How would you describe your typing experience?"
            />
          </h2>
          <p className={styles.text}>
            <FormattedMessage
              id="onboarding.experience.text"
              defaultMessage="This only decides where you start. You can change it later at any time."
            />
          </p>
          <div className={styles.choices}>
            <button
              type="button"
              className={styles.choice}
              onClick={() => {
                answer(ExperienceLevel.BEGINNER);
              }}
            >
              <span className={styles.choiceTitle}>
                <FormattedMessage
                  id="onboarding.experience.beginner"
                  defaultMessage="I'm just starting out"
                />
              </span>
              <span className={styles.choiceSub}>
                <FormattedMessage
                  id="onboarding.experience.beginner.sub"
                  defaultMessage="Haven't really tried touch typing before"
                />
              </span>
            </button>
            <button
              type="button"
              className={styles.choice}
              onClick={() => {
                answer(ExperienceLevel.EXPERIENCED);
              }}
            >
              <span className={styles.choiceTitle}>
                <FormattedMessage
                  id="onboarding.experience.experienced"
                  defaultMessage="I already type without looking"
                />
              </span>
              <span className={styles.choiceSub}>
                <FormattedMessage
                  id="onboarding.experience.experienced.sub"
                  defaultMessage="Skip the course, go to adaptive lessons"
                />
              </span>
            </button>
          </div>
        </>
      );
      break;
    case 1:
      body = (
        <>
          <h2 className={styles.title}>
            <FormattedMessage
              id="onboarding.welcome.title"
              defaultMessage="Type without looking down."
            />
          </h2>
          <p className={styles.text}>
            <FormattedMessage
              id="onboarding.welcome.text"
              defaultMessage="Touch typing is typing by feel, not by sight. Five minutes a day and you'll notice real speed by next week."
            />
          </p>
        </>
      );
      break;
    case 2:
      body = (
        <>
          <h2 className={styles.title}>
            <FormattedMessage
              id="onboarding.bumps.title"
              defaultMessage="Feel the two bumps"
            />
          </h2>
          <p className={styles.text}>
            <FormattedMessage
              id="onboarding.bumps.text"
              defaultMessage="Rest your left index on <b>F</b> and right index on <b>J</b>. Those little ridges are your anchors — no looking needed."
              values={{ b: (chunks: ReactNode) => <b>{chunks}</b> }}
            />
          </p>
          <HomeRow />
        </>
      );
      break;
    case 3:
      body = (
        <>
          <h2 className={styles.title}>
            <FormattedMessage
              id="onboarding.adapt.title"
              defaultMessage="Lessons that adapt to you"
            />
          </h2>
          <p className={styles.text}>
            <FormattedMessage
              id="onboarding.adapt.text"
              defaultMessage="No boring drills. The app builds lessons from your weakest keys and grows the alphabet as you get faster."
            />
          </p>
        </>
      );
      break;
    default:
      body = (
        <>
          <h2 className={styles.title}>
            <FormattedMessage
              id="onboarding.ready.title"
              defaultMessage="You're all set"
            />
          </h2>
          <p className={styles.text}>
            <FormattedMessage
              id="onboarding.ready.text"
              defaultMessage="Keep your eyes on the screen and your hands on the home row. Ready to type?"
            />
          </p>
        </>
      );
  }

  return (
    <div
      className={styles.overlay}
      onClick={() => {
        finish();
      }}
    >
      <div
        className={styles.card}
        role="dialog"
        aria-modal="true"
        onClick={(event) => {
          event.stopPropagation();
        }}
      >
        <div className={styles.header}>
          <Brand />
          <div className={styles.segbar}>
            {Array.from({ length: TOTAL }, (_, i) => (
              <span
                key={i}
                className={clsx(styles.seg, i <= step && styles.segFilled)}
              />
            ))}
          </div>
          <span className={styles.step}>
            {step + 1} / {TOTAL}
          </span>
        </div>

        <div className={styles.body}>{body}</div>

        {!isQuestion && (
          <div className={styles.footer}>
            <button
              type="button"
              className={clsx(styles.btn, styles.btnGhost)}
              onClick={back}
            >
              <FormattedMessage id="onboarding.back" defaultMessage="Back" />
            </button>
            <button
              type="button"
              className={clsx(styles.btn, styles.btnPrimary)}
              onClick={next}
            >
              {isLast ? (
                <FormattedMessage
                  id="onboarding.start"
                  defaultMessage="Start typing →"
                />
              ) : (
                <FormattedMessage
                  id="onboarding.continue"
                  defaultMessage="Got it, continue →"
                />
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
});
