import { test } from "node:test";
import { render } from "@testing-library/react";
import { FakeIntlProvider } from "@typeblind/intl";
import { LessonKey } from "@typeblind/lesson";
import { FakePhoneticModel } from "@typeblind/phonetic-model";
import { FakeSettingsContext } from "@typeblind/settings";
import { isNotNull, isNull } from "rich-assert";
import { KeyDetails } from "./KeyDetails.tsx";

test("render uncalibrated", () => {
  const lessonKey = new LessonKey({
    letter: FakePhoneticModel.letter1,
    samples: [],
    timeToType: null,
    bestTimeToType: null,
    confidence: null,
    bestConfidence: null,
  });

  const r = render(
    <FakeIntlProvider>
      <FakeSettingsContext>
        <KeyDetails lessonKey={lessonKey} />
      </FakeSettingsContext>
    </FakeIntlProvider>,
  );

  isNotNull(r.queryByText("Too few presses to measure yet."));
  isNull(r.queryByText("Learning rate:"));

  r.unmount();
});

test("render calibrated", () => {
  const lessonKey = new LessonKey({
    letter: FakePhoneticModel.letter1,
    samples: [],
    timeToType: 100,
    bestTimeToType: 100,
    confidence: 1.0,
    bestConfidence: 1.0,
  });

  const r = render(
    <FakeIntlProvider>
      <FakeSettingsContext>
        <KeyDetails lessonKey={lessonKey} />
      </FakeSettingsContext>
    </FakeIntlProvider>,
  );

  isNull(r.queryByText("Too few presses to measure yet."));
  isNotNull(r.queryByText("Learning rate:"));

  r.unmount();
});
