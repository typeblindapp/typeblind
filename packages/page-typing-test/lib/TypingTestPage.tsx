import { type LocaleId } from "@typeblind/intl";
import { Pages } from "@typeblind/pages-shared";
import { ViewSwitch } from "@typeblind/widget";
import { useIntl } from "react-intl";
import { TypingTestAbout } from "./TypingTestAbout.tsx";
import { views } from "./views.tsx";

export function TypingTestPage() {
  const { locale } = useIntl();
  return (
    <>
      <ViewSwitch views={views} />
      {/* Written in English so far, so shown where the page is indexed in English. */}
      {Pages.indexedLocales(Pages.typingTest).includes(locale as LocaleId) && (
        <TypingTestAbout />
      )}
    </>
  );
}
