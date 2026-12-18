import { type LocaleId } from "@typeblind/intl";
import { Pages } from "@typeblind/pages-shared";
import { Article, Figure } from "@typeblind/widget";
import { type ReactNode } from "react";
import { useIntl } from "react-intl";
import { HighScoresAbout, HighScoresIntro } from "./HighScoresAbout.tsx";
import { HighScoresTable } from "./HighScoresTable.tsx";
import { type EntriesProps } from "./types.ts";

export function HighScoresPage({ entries }: EntriesProps): ReactNode {
  const { locale } = useIntl();
  return (
    <Article>
      <HighScoresIntro />

      {/* No bare header row while the rows are loading or cannot be loaded. */}
      {entries.length > 0 && (
        <Figure>
          <HighScoresTable entries={entries} />
        </Figure>
      )}

      {/* Written in English so far, so shown where the page is indexed in English. */}
      {Pages.indexedLocales(Pages.highScores).includes(locale as LocaleId) && (
        <HighScoresAbout />
      )}
    </Article>
  );
}
