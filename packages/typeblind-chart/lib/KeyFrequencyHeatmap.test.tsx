import { test } from "node:test";
import { FakeIntlProvider } from "@typeblind/intl";
import { Layout, loadKeyboard } from "@typeblind/keyboard";
import { FakePhoneticModel } from "@typeblind/phonetic-model";
import { makeKeyStatsMap, ResultFaker } from "@typeblind/result";
import { FakeSettingsContext } from "@typeblind/settings";
import { render } from "@testing-library/react";
import { KeyFrequencyHeatmap } from "./KeyFrequencyHeatmap.tsx";

test("render empty", () => {
  const letters = FakePhoneticModel.letters;
  const faker = new ResultFaker({ letters });
  const results = faker.nextResultList(0);
  const r = render(
    <FakeIntlProvider>
      <FakeSettingsContext>
        <KeyFrequencyHeatmap
          keyStatsMap={makeKeyStatsMap(letters, results)}
          keyboard={loadKeyboard(Layout.EN_US)}
        />
      </FakeSettingsContext>
    </FakeIntlProvider>,
  );
  r.unmount();
});

test("render non-empty", () => {
  const letters = FakePhoneticModel.letters;
  const faker = new ResultFaker({ letters });
  const results = faker.nextResultList(100);
  const r = render(
    <FakeIntlProvider>
      <FakeSettingsContext>
        <KeyFrequencyHeatmap
          keyStatsMap={makeKeyStatsMap(letters, results)}
          keyboard={loadKeyboard(Layout.EN_US)}
        />
      </FakeSettingsContext>
    </FakeIntlProvider>,
  );
  r.unmount();
});
