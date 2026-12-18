import { test } from "node:test";
import { render } from "@testing-library/react";
import { FakeIntlProvider } from "@typeblind/intl";
import { lessonProps, LessonType } from "@typeblind/lesson";
import { FakePhoneticModel } from "@typeblind/phonetic-model";
import { PhoneticModelLoader } from "@typeblind/phonetic-model-loader";
import { FakeResultContext, ResultFaker } from "@typeblind/result";
import { FakeSettingsContext, Settings } from "@typeblind/settings";
import { includes, isNotNull } from "rich-assert";
import { PracticeScreen } from "./PracticeScreen.tsx";

const faker = new ResultFaker();

test("render", async () => {
  PhoneticModelLoader.loader = FakePhoneticModel.loader;

  const r = render(
    <FakeIntlProvider>
      <FakeSettingsContext
        initialSettings={new Settings()
          .set(lessonProps.type, LessonType.CUSTOM)
          .set(lessonProps.customText.content, "abcdefghij")}
      >
        <FakeResultContext initialResults={faker.nextResultList(100)}>
          <PracticeScreen />
        </FakeResultContext>
      </FakeSettingsContext>
    </FakeIntlProvider>,
  );

  isNotNull(await r.findByTitle("Open settings", { exact: false }));
  includes(r.container.textContent!, "abcdefghij");

  r.unmount();
});
