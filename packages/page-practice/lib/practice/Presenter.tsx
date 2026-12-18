import { type KeyId } from "@typeblind/keyboard";
import { names } from "@typeblind/lesson-ui";
import { Screen } from "@typeblind/pages-shared";
import { enumProp, Preferences } from "@typeblind/settings";
import { type LineList } from "@typeblind/textinput";
import {
  type IInputEvent,
  type IKeyboardEvent,
  ModifierState,
} from "@typeblind/textinput-events";
import { TextArea } from "@typeblind/textinput-ui";
import { type Focusable } from "@typeblind/widget";
import { createRef, PureComponent, type ReactNode } from "react";
import { Controls } from "./Controls.tsx";
import { CourseProgress } from "./CourseProgress.tsx";
import { Indicators } from "./Indicators.tsx";
import { DeferredKeyboardPresenter } from "./KeyboardPresenter.tsx";
import { Onboarding } from "./Onboarding.tsx";
import { ExperienceLevel, onboardingProps } from "./onboarding-settings.ts";
import * as styles from "./Presenter.module.less";
import {
  computeCourseProgress,
  isCourseActive,
  type LessonState,
} from "./state/index.ts";

type Props = {
  readonly state: LessonState;
  readonly lines: LineList;
  readonly depressedKeys: readonly KeyId[];
  readonly onResetLesson: () => void;
  readonly onSkipLesson: () => void;
  readonly onKeyDown: (ev: IKeyboardEvent) => void;
  readonly onKeyUp: (ev: IKeyboardEvent) => void;
  readonly onInput: (ev: IInputEvent) => void;
};

type State = {
  readonly view: View;
  readonly tour: boolean;
  readonly focus: boolean;
};

enum View {
  Normal = 1,
  Compact = 2,
  Bare = 3,
}

const propView = enumProp("prefs.practice.view", View, View.Normal);

// Tracks whether the intro tour has already been shown during this browser
// session (module-scope, survives client-side navigation away from and back
// to the Practice page, but resets on a real page reload).
let tourShownThisSession = false;

export class Presenter extends PureComponent<Props, State> {
  readonly focusRef = createRef<Focusable>();

  override state: State = {
    view: Preferences.get(propView),
    tour: false,
    focus: false,
  };

  override componentDidMount() {
    // The onboarding is shown until the learner answers the experience question.
    //
    // This deliberately no longer uses `settings.isNew`: that flag is only ever
    // set for anonymous visitors (see the `userId == null` branch in
    // settings-loader/internal/storage.ts), so a freshly registered account
    // never saw the onboarding at all. The answer itself is persisted in the
    // settings, which sync for guests and accounts alike.
    //
    // `lessonsCompleted` guards returning users: anybody with typing results
    // already recorded is not a newcomer and is not asked. It counts the whole
    // history — unlike `summaryStats`, which covers only the current activity
    // and is zero every time a lesson type is switched.
    const { settings, progression } = this.props.state;
    const answered =
      settings.get(onboardingProps.experienceLevel) !== ExperienceLevel.UNKNOWN;
    if (
      !answered &&
      progression.lessonsCompleted === 0 &&
      !tourShownThisSession
    ) {
      tourShownThisSession = true;
      this.setState({
        view: View.Normal,
        tour: true,
      });
    }
  }

  override render() {
    const {
      props: { state, lines, depressedKeys },
      state: { view, tour, focus },
      handleResetLesson,
      handleSkipLesson,
      handleKeyDown,
      handleKeyUp,
      handleInput,
      handleFocus,
      handleBlur,
      handleHelp,
      handleTourClose,
    } = this;
    switch (view) {
      case View.Normal:
        return (
          <NormalLayout
            state={state}
            focus={tour || focus}
            depressedKeys={depressedKeys}
            toggledKeys={ModifierState.modifiers}
            controls={
              <Controls
                onResetLesson={handleResetLesson}
                onSkipLesson={handleSkipLesson}
                onHelp={handleHelp}
              />
            }
            textInput={
              <TextArea
                focusRef={this.focusRef}
                settings={state.textDisplaySettings}
                lines={lines}
                size="X0"
                demo={tour}
                onFocus={handleFocus}
                onBlur={handleBlur}
                onKeyDown={handleKeyDown}
                onKeyUp={handleKeyUp}
                onInput={handleInput}
              />
            }
            tour={tour && <Onboarding onClose={handleTourClose} />}
            onActivate={() => {
              this.focusRef.current?.focus();
            }}
          />
        );
      case View.Compact:
        return (
          <CompactLayout
            state={state}
            focus={tour || focus}
            depressedKeys={depressedKeys}
            controls={
              <Controls
                onResetLesson={handleResetLesson}
                onSkipLesson={handleSkipLesson}
                onHelp={handleHelp}
              />
            }
            textInput={
              <TextArea
                focusRef={this.focusRef}
                settings={state.textDisplaySettings}
                lines={lines}
                size="X1"
                demo={tour}
                onFocus={handleFocus}
                onBlur={handleBlur}
                onKeyDown={handleKeyDown}
                onKeyUp={handleKeyUp}
                onInput={handleInput}
              />
            }
          />
        );
      case View.Bare:
        return (
          <BareLayout
            state={state}
            focus={tour || focus}
            depressedKeys={depressedKeys}
            controls={
              <Controls
                onResetLesson={handleResetLesson}
                onSkipLesson={handleSkipLesson}
                onHelp={handleHelp}
              />
            }
            textInput={
              <TextArea
                focusRef={this.focusRef}
                settings={state.textDisplaySettings}
                lines={lines}
                size="X2"
                demo={tour}
                onFocus={handleFocus}
                onBlur={handleBlur}
                onKeyDown={handleKeyDown}
                onKeyUp={handleKeyUp}
                onInput={handleInput}
              />
            }
          />
        );
    }
  }

  handleResetLesson = () => {
    this.props.onResetLesson();
    this.focusRef.current?.focus();
  };

  handleSkipLesson = () => {
    this.props.onSkipLesson();
    this.focusRef.current?.focus();
  };

  handleKeyDown = (ev: IKeyboardEvent) => {
    if (this.state.focus) {
      this.props.onKeyDown(ev);
    }
  };

  handleKeyUp = (ev: IKeyboardEvent) => {
    if (this.state.focus) {
      this.props.onKeyUp(ev);
    }
  };

  handleInput = (ev: IInputEvent) => {
    if (this.state.focus) {
      this.props.onInput(ev);
    }
  };

  handleFocus = () => {
    this.setState(
      {
        focus: true,
      },
      () => {
        this.props.onResetLesson();
      },
    );
  };

  handleBlur = () => {
    this.setState(
      {
        focus: false,
      },
      () => {
        this.props.onResetLesson();
      },
    );
  };

  handleHelp = () => {
    this.setState(
      {
        view: View.Normal,
        tour: true,
      },
      () => {
        this.props.onResetLesson();
        this.focusRef.current?.blur();
      },
    );
  };

  handleTourClose = () => {
    this.setState(
      {
        view: View.Normal,
        tour: false,
      },
      () => {
        this.props.onResetLesson();
        this.focusRef.current?.focus();
      },
    );
  };
}

/**
 * The intro-course strip, rendered only while the course lesson type is active
 * so ordinary practice sessions look exactly as before.
 */
function CourseStrip({ state }: { readonly state: LessonState }) {
  if (!isCourseActive(state.settings)) {
    return null;
  }
  return (
    <CourseProgress
      progress={computeCourseProgress(state.settings, state.moduleLessons)}
    />
  );
}

function NormalLayout({
  state,
  focus,
  depressedKeys,
  toggledKeys,
  controls,
  textInput,
  tour,
  onActivate,
}: {
  readonly state: LessonState;
  readonly focus: boolean;
  readonly depressedKeys: readonly string[];
  readonly toggledKeys: readonly string[];
  readonly controls: ReactNode;
  readonly textInput: ReactNode;
  readonly tour: ReactNode;
  readonly onActivate: () => void;
}) {
  return (
    <Screen>
      <Indicators state={state} controls={controls} />
      <CourseStrip state={state} />
      <div id={names.textInput} className={styles.textInput_normal}>
        {textInput}
      </div>
      {/* Clicking the keyboard also starts the lesson — it focuses the hidden
          text input (mousedown + preventDefault so the click doesn't blur it). */}
      <div
        id={names.keyboard}
        className={styles.keyboard}
        onMouseDown={(event) => {
          event.preventDefault();
          onActivate();
        }}
      >
        <DeferredKeyboardPresenter
          focus={focus}
          depressedKeys={depressedKeys}
          toggledKeys={toggledKeys}
          suffix={state.suffix}
          lastLesson={state.lastLesson}
        />
      </div>
      {tour}
    </Screen>
  );
}

function CompactLayout({
  state,
  controls,
  textInput,
}: {
  readonly state: LessonState;
  readonly focus: boolean;
  readonly depressedKeys: readonly string[];
  readonly controls: ReactNode;
  readonly textInput: ReactNode;
}) {
  return (
    <Screen>
      <Indicators state={state} controls={controls} />
      <CourseStrip state={state} />
      <div id={names.textInput} className={styles.textInput_compact}>
        {textInput}
      </div>
    </Screen>
  );
}

function BareLayout({
  state,
  controls,
  textInput,
}: {
  readonly state: LessonState;
  readonly focus: boolean;
  readonly depressedKeys: readonly string[];
  readonly controls: ReactNode;
  readonly textInput: ReactNode;
}) {
  return (
    <Screen>
      <div id={names.textInput} className={styles.textInput_bare}>
        {textInput}
      </div>
      {controls}
    </Screen>
  );
}
