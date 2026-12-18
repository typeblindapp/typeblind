import { type LocaleId } from "@typeblind/intl";
import {
  Language,
  Layout,
  loadKeyboard,
  useFormattedNames,
} from "@typeblind/keyboard";
import { Pages } from "@typeblind/pages-shared";
import { Alphabet } from "@typeblind/phonetic-model";
import { PhoneticModelLoader } from "@typeblind/phonetic-model-loader";
import { Article, Field, FieldList, OptionList } from "@typeblind/widget";
import { useState } from "react";
import { FormattedMessage, useIntl } from "react-intl";
import { CustomLayoutDesignerToggler } from "./custom/CustomLayoutDesignerToggler.tsx";
import { KeyFrequencyHeatmap } from "./KeyFrequencyHeatmap.tsx";
import { LayoutsCompare } from "./LayoutsCompare.tsx";
import * as styles from "./LayoutsPage.module.less";

export function LayoutsPage() {
  const { locale } = useIntl();
  const { formatLanguageName } = useFormattedNames();
  const [language, setLanguage] = useState(Language.EN);
  const keyboards = Layout.ALL.filter(
    (layout) => layout.language === language,
  ).map((layout) => loadKeyboard(layout));
  return (
    <Article>
      <CustomLayoutDesignerToggler />
      <FormattedMessage
        id="page.layouts.content"
        defaultMessage={
          "<h1>Keyboard Layouts</h1>" +
          "<p><strong>To change your keyboard layout:</strong> open the <strong>Practice</strong> page, click the <strong>Lessons</strong> button, and in the <strong>Keyboard</strong> settings pick your layout.</p>" +
          "<p>These charts visualize the efficiency of different keyboard layouts. An efficiency is a measure of how easy it is to type on a keyboard.</p>" +
          "<p>The circles show relative key frequencies, and the arcs show relative key pair frequencies.</p>" +
          "<p>It is easier to type when the most frequent keys are on the home row, and when the most frequent key pairs are typed with different fingers and hands. Therefore an efficient layout has the largest circles on the home row. It also has arcs that are evenly distributed across the keyboard, long and horizontal, rather than short and diagonal, because it indicates the frequent switching of fingers and hands.</p>"
        }
      />
      <dl className={styles.glossary}>
        <dt>
          <FormattedMessage
            id="layouts.stats.homeRowKeys.name"
            defaultMessage="Home-row share:"
          />
        </dt>
        <dd>
          <FormattedMessage
            id="layouts.stats.homeRowKeys.description"
            defaultMessage="Share of keystrokes made on the resting row, the one with Caps Lock. Higher is better."
          />
        </dd>
        <dt>
          <FormattedMessage
            id="layouts.stats.topRowKeys.name"
            defaultMessage="Top-row share:"
          />
        </dt>
        <dd>
          <FormattedMessage
            id="layouts.stats.topRowKeys.description"
            defaultMessage="Share of keystrokes that need the row with Tab. Lower is better."
          />
        </dd>
        <dt>
          <FormattedMessage
            id="layouts.stats.bottomRowKeys.name"
            defaultMessage="Bottom-row share:"
          />
        </dt>
        <dd>
          <FormattedMessage
            id="layouts.stats.bottomRowKeys.description"
            defaultMessage="Share of keystrokes that need the row with Shift. Lower is better."
          />
        </dd>
        <dt>
          <FormattedMessage
            id="layouts.stats.sameHandKeys.name"
            defaultMessage="Same hand in a row:"
          />
        </dt>
        <dd>
          <FormattedMessage
            id="layouts.stats.sameHandKeys.description"
            defaultMessage="Share of keystrokes where the same hand types twice in a row. Lower is better."
          />
        </dd>
        <dt>
          <FormattedMessage
            id="layouts.stats.sameFingerKeys.name"
            defaultMessage="Same finger in a row:"
          />
        </dt>
        <dd>
          <FormattedMessage
            id="layouts.stats.sameFingerKeys.description"
            defaultMessage="Share of keystrokes where one finger has to work twice in a row. Lower is better."
          />
        </dd>
      </dl>
      {/* Written in English so far, so shown where the page is indexed in English. */}
      {Pages.indexedLocales(Pages.layouts).includes(locale as LocaleId) && (
        <LayoutsCompare />
      )}
      <FieldList>
        <Field>
          <FormattedMessage id="t_Language:" defaultMessage="Language:" />
        </Field>
        <Field>
          <OptionList
            options={Language.ALL.map((item) => ({
              name: formatLanguageName(item),
              value: item.id,
            }))}
            value={language.id}
            onSelect={(id) => {
              setLanguage(Language.ALL.get(id));
            }}
          />
        </Field>
      </FieldList>
      <PhoneticModelLoader language={language}>
        {(model) => {
          return (
            <>
              <FieldList>
                <Field>
                  <FormattedMessage
                    id="t_Alphabet:"
                    defaultMessage="Alphabet:"
                  />
                </Field>
                <Field>
                  <Alphabet model={model} />
                </Field>
              </FieldList>
              {keyboards.map((keyboard) => (
                <KeyFrequencyHeatmap
                  key={keyboard.layout.id}
                  keyboard={keyboard}
                  model={model}
                />
              ))}
            </>
          );
        }}
      </PhoneticModelLoader>
    </Article>
  );
}
