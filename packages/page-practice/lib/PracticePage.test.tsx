import { test } from "node:test";
import { fireEvent, render } from "@testing-library/react";
import { FakeIntlProvider } from "@typeblind/intl";
import { type PageData, PageDataContext } from "@typeblind/pages-shared";
import { FakePhoneticModel } from "@typeblind/phonetic-model";
import { PhoneticModelLoader } from "@typeblind/phonetic-model-loader";
import { FakeResultContext, ResultFaker } from "@typeblind/result";
import { FakeSettingsContext } from "@typeblind/settings";
import { MemoryRouter } from "react-router";
import { isNotNull } from "rich-assert";
import { PracticePage } from "./PracticePage.tsx";

const faker = new ResultFaker();

test("render", async () => {
  PhoneticModelLoader.loader = FakePhoneticModel.loader;

  const r = render(
    <FakeIntlProvider>
      <PageDataContext.Provider
        value={{ publicUser: { id: "abc" } } as PageData}
      >
        <FakeSettingsContext>
          <FakeResultContext initialResults={faker.nextResultList(100)}>
            <MemoryRouter>
              <PracticePage />
            </MemoryRouter>
          </FakeResultContext>
        </FakeSettingsContext>
      </PageDataContext.Provider>
    </FakeIntlProvider>,
  );

  isNotNull(r.queryByText("How do the adaptive lessons work?"));

  fireEvent.click(await r.findByTitle("Open settings", { exact: false }));
  fireEvent.click(await r.findByText("Done"));

  r.unmount();
});
