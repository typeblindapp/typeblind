import { test } from "node:test";
import { fireEvent, render } from "@testing-library/react";
import { FakeIntlProvider } from "@typeblind/intl";
import { lessonProps, LessonType } from "@typeblind/lesson";
import { FakePhoneticModel } from "@typeblind/phonetic-model";
import { PhoneticModelLoader } from "@typeblind/phonetic-model-loader";
import { FakeResultContext, ResultFaker } from "@typeblind/result";
import {
  FakeSettingsContext,
  Settings,
  SettingsContext,
} from "@typeblind/settings";
import { useState } from "react";
import { deepEqual, isFalse, isNotNull } from "rich-assert";
import { SettingsScreen } from "./SettingsScreen.tsx";

const faker = new ResultFaker();

test("render", async () => {
  PhoneticModelLoader.loader = FakePhoneticModel.loader;

  const r = render(
    <FakeIntlProvider>
      <FakeSettingsContext>
        <FakeResultContext initialResults={faker.nextResultList(100)}>
          <SettingsScreen />
        </FakeResultContext>
      </FakeSettingsContext>
    </FakeIntlProvider>,
  );

  isNotNull(await r.findByText("Lessons"));
  isNotNull(await r.findByText("Typing"));
  isNotNull(await r.findByText("Keyboard"));
  isNotNull(await r.findByText("Miscellaneous"));

  fireEvent.click(r.getByText("Lessons"));

  isNotNull(r.queryByText("Lesson options"));
  isNotNull(r.queryByText("Lesson preview"));

  fireEvent.click(r.getByText("Typing"));

  isNotNull(r.queryByText("Typing options"));

  fireEvent.click(r.getByText("Keyboard"));

  isNotNull(r.queryByText("Options"));
  isNotNull(r.queryByText("Preview"));

  fireEvent.click(r.getByText("Miscellaneous"));

  isNotNull(r.queryByText("Interface options"));

  r.unmount();
});

test("start over applies the restarted course for real", async () => {
  PhoneticModelLoader.loader = FakePhoneticModel.loader;

  // A learner who already finished the course, looking at its settings tab.
  let committed = new Settings()
    .set(lessonProps.type, LessonType.COURSE)
    .set(lessonProps.course.module, 4)
    .set(lessonProps.course.completed, true);

  // The settings screen edits a COPY of the settings and commits it only when
  // leaving, so this test has to watch the OUTER context to tell an applied
  // change from one that is still sitting in the draft.
  function Harness() {
    const [settings, setSettings] = useState(committed);
    return (
      <SettingsContext.Provider
        value={{
          settings,
          updateSettings: (newSettings) => {
            committed = newSettings;
            setSettings(newSettings);
          },
        }}
      >
        <SettingsScreen />
      </SettingsContext.Provider>
    );
  }

  const r = render(
    <FakeIntlProvider>
      <FakeResultContext initialResults={[]}>
        <Harness />
      </FakeResultContext>
    </FakeIntlProvider>,
  );

  fireEvent.click(await r.findByText("Start over"));

  // "Start over" navigates straight to the practice screen, bypassing the
  // "Done" button, so it must apply the restart itself — otherwise the practice
  // screen goes on running the lesson the learner was on before.
  deepEqual(committed.get(lessonProps.type), LessonType.COURSE);
  deepEqual(committed.get(lessonProps.course.module), 0);
  isFalse(committed.get(lessonProps.course.completed));

  r.unmount();
});
