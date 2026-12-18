import { test } from "node:test";
import { render } from "@testing-library/react";
import { FakeIntlProvider } from "@typeblind/intl";
import { LessonKey, LessonKeys } from "@typeblind/lesson";
import { FakePhoneticModel } from "@typeblind/phonetic-model";
import { FakeSettingsContext } from "@typeblind/settings";
import { isNotNull, isNull } from "rich-assert";
import { CurrentKey } from "./CurrentKey.tsx";

const { letters } = FakePhoneticModel;

test("render no key", () => {
  const lessonKeys = new LessonKeys([
    new LessonKey({
      letter: letters[0],
      samples: [],
      timeToType: 100,
      bestTimeToType: 100,
      confidence: 1.0,
      bestConfidence: 1.0,
    }).asIncluded(),
  ]);

  const r = render(
    <FakeIntlProvider>
      <FakeSettingsContext>
        <CurrentKey lessonKeys={lessonKeys} />
      </FakeSettingsContext>
    </FakeIntlProvider>,
  );

  isNotNull(r.queryByText("Every key is open now."));
  isNull(r.queryByText("Learning rate:"));

  r.unmount();
});

test("render key", () => {
  const lessonKeys = new LessonKeys([
    new LessonKey({
      letter: letters[0],
      samples: [],
      timeToType: 100,
      bestTimeToType: 100,
      confidence: 1.0,
      bestConfidence: 1.0,
    }).asFocused(),
  ]);

  const r = render(
    <FakeIntlProvider>
      <FakeSettingsContext>
        <CurrentKey lessonKeys={lessonKeys} />
      </FakeSettingsContext>
    </FakeIntlProvider>,
  );

  isNull(r.queryByText("Every key is open now."));
  isNotNull(r.queryByText("Learning rate:"));

  r.unmount();
});
