import { test } from "node:test";
import { FakeIntlProvider } from "@typeblind/intl";
import { KeyboardProvider } from "@typeblind/keyboard";
import { FakePhoneticModel } from "@typeblind/phonetic-model";
import { PhoneticModelLoader } from "@typeblind/phonetic-model-loader";
import { FakeSettingsContext } from "@typeblind/settings";
import { fireEvent, render } from "@testing-library/react";
import { SettingsScreen } from "./SettingsScreen.tsx";

test("render", async () => {
  PhoneticModelLoader.loader = FakePhoneticModel.loader;

  const r = render(
    <FakeIntlProvider>
      <FakeSettingsContext>
        <KeyboardProvider>
          <SettingsScreen />
        </KeyboardProvider>
      </FakeSettingsContext>
    </FakeIntlProvider>,
  );

  fireEvent.click(r.getByText("Text"));
  await r.findByText("Text Settings");

  fireEvent.click(r.getByText("Common words", { selector: "span" }));
  fireEvent.click(r.getByText("Pseudo words", { selector: "span" }));
  fireEvent.click(r.getByText("Book paragraphs", { selector: "span" }));

  r.unmount();
});
