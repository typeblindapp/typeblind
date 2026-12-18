import { test } from "node:test";
import { FakeIntlProvider } from "@typeblind/intl";
import { KeyboardProvider } from "@typeblind/keyboard";
import { FakeSettingsContext } from "@typeblind/settings";
import { render } from "@testing-library/react";
import { mockResult } from "../mock.ts";
import { ReportScreen } from "./ReportScreen.tsx";

test("render", () => {
  const r = render(
    <FakeIntlProvider>
      <FakeSettingsContext>
        <KeyboardProvider>
          <ReportScreen result={mockResult()} />
        </KeyboardProvider>
      </FakeSettingsContext>
    </FakeIntlProvider>,
  );

  r.unmount();
});
