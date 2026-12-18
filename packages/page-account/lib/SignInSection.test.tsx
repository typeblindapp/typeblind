import { test } from "node:test";
import { render } from "@testing-library/react";
import { FakeIntlProvider } from "@typeblind/intl";
import { isNotNull, isNull } from "rich-assert";
import { type SignInActions } from "./actions.ts";
import { SignInSection } from "./SignInSection.tsx";

test("render", () => {
  const r = render(
    <FakeIntlProvider>
      <SignInSection actions={{} as SignInActions} />
    </FakeIntlProvider>,
  );

  isNotNull(
    r.queryByText("No password needed.", {
      exact: false,
    }),
  );
  isNotNull(
    r.queryByText("Sign in with an account you already have.", {
      exact: false,
    }),
  );
  isNotNull(r.queryByText("Google", { exact: false }));
  // Microsoft and Facebook sign-in were removed; only Google + e-mail remain.
  isNull(r.queryByText("Microsoft", { exact: false }));
  isNull(r.queryByText("Facebook", { exact: false }));

  r.unmount();
});
