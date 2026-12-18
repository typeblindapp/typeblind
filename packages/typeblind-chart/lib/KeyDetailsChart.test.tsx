import { test } from "node:test";
import { FakeIntlProvider } from "@typeblind/intl";
import { LearningRate, LessonKey, lessonProps, Target } from "@typeblind/lesson";
import { FakePhoneticModel } from "@typeblind/phonetic-model";
import { generateKeySamples } from "@typeblind/result";
import { FakeSettingsContext, Settings } from "@typeblind/settings";
import { render } from "@testing-library/react";
import { isNotNull } from "rich-assert";
import { KeyDetailsChart } from "./KeyDetailsChart.tsx";

test("render empty", () => {
  const r = render(
    <FakeIntlProvider>
      <FakeSettingsContext>
        <KeyDetailsChart
          lessonKey={
            new LessonKey({
              letter: FakePhoneticModel.letter1,
              samples: [],
              timeToType: 500,
              bestTimeToType: 500,
              confidence: 0.5,
              bestConfidence: 0.5,
            })
          }
          learningRate={null}
          width="100px"
          height="100px"
        />
      </FakeSettingsContext>
    </FakeIntlProvider>,
  );
  r.unmount();
});

test("render non-empty", () => {
  const settings = new Settings().set(lessonProps.targetSpeed, /* 35WPM */ 175);
  const target = new Target(settings);
  const learningRate = LearningRate.from(generateKeySamples(10), target);
  isNotNull(learningRate);
  const r = render(
    <FakeIntlProvider>
      <FakeSettingsContext>
        <KeyDetailsChart
          lessonKey={
            new LessonKey({
              letter: FakePhoneticModel.letter1,
              samples: [],
              timeToType: 500,
              bestTimeToType: 500,
              confidence: 0.5,
              bestConfidence: 0.5,
            })
          }
          learningRate={learningRate}
          width="100px"
          height="100px"
        />
      </FakeSettingsContext>
    </FakeIntlProvider>,
  );
  r.unmount();
});
