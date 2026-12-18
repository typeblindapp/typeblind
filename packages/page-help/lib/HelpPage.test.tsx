import { test } from "node:test";
import { render } from "@testing-library/react";
import { FakeIntlProvider } from "@typeblind/intl";
import { FakeSettingsContext } from "@typeblind/settings";
import { MemoryRouter } from "react-router";
import { isNotNull } from "rich-assert";
import { HelpPage } from "./HelpPage.tsx";

test("render", () => {
  const r = render(
    <FakeIntlProvider>
      <MemoryRouter>
        <FakeSettingsContext>
          <HelpPage />
        </FakeSettingsContext>
      </MemoryRouter>
    </FakeIntlProvider>,
  );

  isNotNull(r.queryByText("How TypeBlind works"));

  r.unmount();
});
