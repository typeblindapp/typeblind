import { test } from "node:test";
import { fireEvent, render } from "@testing-library/react";
import { FakeIntlProvider } from "@typeblind/intl";
import { lessonProps, LessonType } from "@typeblind/lesson";
import { Settings, SettingsContext } from "@typeblind/settings";
import { useState } from "react";
import { deepEqual, isNotNull, isNull } from "rich-assert";
import { Onboarding } from "./Onboarding.tsx";
import { ExperienceLevel, onboardingProps } from "./onboarding-settings.ts";

/**
 * Renders the onboarding over a settings context that records what was actually
 * committed, so a change written to the settings can be told apart from one the
 * dialog is still holding on to.
 */
function harness() {
  let committed = new Settings();
  let closed = 0;

  function Harness() {
    const [settings, setSettings] = useState(committed);
    return (
      <FakeIntlProvider>
        <SettingsContext.Provider
          value={{
            settings,
            updateSettings: (newSettings) => {
              committed = newSettings;
              setSettings(newSettings);
            },
          }}
        >
          <Onboarding
            onClose={() => {
              closed += 1;
            }}
          />
        </SettingsContext.Provider>
      </FakeIntlProvider>
    );
  }

  return {
    r: render(<Harness />),
    get committed() {
      return committed;
    },
    get closed() {
      return closed;
    },
  };
}

test("answering the experience question keeps the tour on screen", () => {
  const h = harness();
  const { r } = h;

  fireEvent.click(r.getByText("I'm just starting out"));

  // The tour must walk on to its second step. Writing the answer here instead
  // switches the lesson type, which reloads the lesson and remounts the whole
  // practice screen — the dialog used to vanish on this very click.
  isNotNull(r.queryByText("Type without looking down."));
  deepEqual(h.closed, 0);
  deepEqual(h.committed.get(lessonProps.type), LessonType.GUIDED);
  deepEqual(
    h.committed.get(onboardingProps.experienceLevel),
    ExperienceLevel.UNKNOWN,
  );
  r.unmount();
});

test("finishing the tour starts the course from its first step", () => {
  const h = harness();
  const { r } = h;

  fireEvent.click(r.getByText("I'm just starting out"));
  fireEvent.click(r.getByText("Got it, continue →"));
  fireEvent.click(r.getByText("Got it, continue →"));
  fireEvent.click(r.getByText("Got it, continue →"));
  fireEvent.click(r.getByText("Start typing →"));

  deepEqual(h.closed, 1);
  deepEqual(
    h.committed.get(onboardingProps.experienceLevel),
    ExperienceLevel.BEGINNER,
  );
  deepEqual(h.committed.get(lessonProps.type), LessonType.COURSE);
  deepEqual(h.committed.get(lessonProps.course.module), 0);
  r.unmount();
});

test("leaving the tour early still records the answer", () => {
  const h = harness();
  const { r } = h;

  fireEvent.click(r.getByText("I'm just starting out"));
  fireEvent.keyDown(document, { key: "Escape" });

  // Skipping the explanations is not the same as not answering: the question
  // must not come back on the next visit.
  deepEqual(h.closed, 1);
  deepEqual(
    h.committed.get(onboardingProps.experienceLevel),
    ExperienceLevel.BEGINNER,
  );
  deepEqual(h.committed.get(lessonProps.type), LessonType.COURSE);
  r.unmount();
});

test("an experienced typist skips straight to the adaptive lessons", () => {
  const h = harness();
  const { r } = h;

  fireEvent.click(r.getByText("I already type without looking"));

  deepEqual(h.closed, 1);
  isNull(r.queryByText("Type without looking down."));
  deepEqual(
    h.committed.get(onboardingProps.experienceLevel),
    ExperienceLevel.EXPERIENCED,
  );
  deepEqual(h.committed.get(lessonProps.type), LessonType.GUIDED);
  r.unmount();
});
