import { type LocaleId } from "@typeblind/intl";
import { Connector } from "@typeblind/multiplayer-ui";
import { Pages } from "@typeblind/pages-shared";
import { useIntl } from "react-intl";
import { MultiplayerAbout } from "./MultiplayerAbout.tsx";

export function MultiplayerPage() {
  const { locale } = useIntl();
  return (
    <>
      <Connector />
      {/* Written in English so far, so shown where the page is indexed in English. */}
      {Pages.indexedLocales(Pages.multiplayer).includes(locale as LocaleId) && (
        <MultiplayerAbout />
      )}
    </>
  );
}
