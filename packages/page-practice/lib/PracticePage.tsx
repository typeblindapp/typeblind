import { type LocaleId } from "@typeblind/intl";
import { KeyboardOptions, Layout } from "@typeblind/keyboard";
import { getPageData, Pages } from "@typeblind/pages-shared";
import { Settings } from "@typeblind/settings";
import { ViewSwitch } from "@typeblind/widget";
import { useIntl } from "react-intl";
import { PracticeAbout } from "./PracticeAbout.tsx";
import { views } from "./views.tsx";

// Absent when the server imports this module to render the text block: page
// data is a global only the browser document defines.
const pageData = getPageData();
if (pageData != null) {
  setDefaultLayout(pageData.locale);
}

function setDefaultLayout(localeId: string) {
  const layout = Layout.findLayout(localeId);
  if (layout != null) {
    Settings.addDefaults(
      KeyboardOptions.default()
        .withLanguage(layout.language)
        .withLayout(layout)
        .save(new Settings()),
    );
  }
}

export function PracticePage() {
  const { locale } = useIntl();
  return (
    <>
      <ViewSwitch views={views} />
      {/* Written in English so far, so shown where the page is indexed in English. */}
      {Pages.indexedLocales(Pages.practice).includes(locale as LocaleId) && (
        <PracticeAbout />
      )}
    </>
  );
}
