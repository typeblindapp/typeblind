import { test } from "node:test";
import { render } from "@testing-library/react";
import { FakeIntlProvider } from "@typeblind/intl";
import { KeyboardProvider } from "@typeblind/keyboard";
import { FakePhoneticModel } from "@typeblind/phonetic-model";
import { PhoneticModelLoader } from "@typeblind/phonetic-model-loader";
import { FakeSettingsContext } from "@typeblind/settings";
import { MemoryRouter } from "react-router";
import { isNotNull } from "rich-assert";
import { TypingTestPage } from "./TypingTestPage.tsx";

test("render", () => {
  PhoneticModelLoader.loader = FakePhoneticModel.loader;

  const r = render(
    <FakeIntlProvider>
      <MemoryRouter>
        <FakeSettingsContext>
          <KeyboardProvider>
            <TypingTestPage />
          </KeyboardProvider>
        </FakeSettingsContext>
      </MemoryRouter>
    </FakeIntlProvider>,
  );

  isNotNull(r.queryByText("How is typing speed calculated?"));

  r.unmount();
});
