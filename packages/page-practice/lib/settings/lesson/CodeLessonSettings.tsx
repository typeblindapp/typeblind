import { Syntax } from "@typeblind/code";
import { type CodeLesson, lessonProps } from "@typeblind/lesson";
import { useSettings } from "@typeblind/settings";
import {
  CheckBox,
  Description,
  Explainer,
  Field,
  FieldList,
  FieldSet,
  OptionList,
} from "@typeblind/widget";
import { type ReactNode } from "react";
import { FormattedMessage, useIntl } from "react-intl";

export function CodeLessonSettings({
  lesson,
}: {
  readonly lesson: CodeLesson;
}): ReactNode {
  const { formatMessage } = useIntl();
  const { settings, updateSettings } = useSettings();
  const syntax = settings.get(lessonProps.code.syntax);
  const flags = settings.get(lessonProps.code.flags);
  return (
    <>
      <Explainer>
        <Description>
          <FormattedMessage
            id="lessonType.code.description"
            defaultMessage="Drill the symbols a particular programming language leans on."
          />
        </Description>
      </Explainer>
      <FieldSet
        legend={formatMessage({
          id: "t_Lesson_options",
          defaultMessage: "Lesson options",
        })}
      >
        <FieldList>
          <Field>
            <FormattedMessage id="t_Syntax:" defaultMessage="Syntax:" />
          </Field>
          <Field>
            <OptionList
              options={Syntax.ALL.map((item) => ({
                value: item.id,
                name: item.name,
              }))}
              value={syntax.id}
              onSelect={(id) => {
                updateSettings(
                  settings.set(lessonProps.code.syntax, Syntax.ALL.get(id)),
                );
              }}
            />
          </Field>
          {[...syntax.flags].map((flag) => {
            return (
              <Field key={flag}>
                <CheckBox
                  label={flag}
                  checked={flags.includes(flag)}
                  onChange={(checked) => {
                    const set = new Set(flags);
                    if (checked) {
                      set.add(flag);
                    } else {
                      set.delete(flag);
                    }
                    updateSettings(
                      settings.set(lessonProps.code.flags, [...set]),
                    );
                  }}
                />
              </Field>
            );
          })}
        </FieldList>
        <Explainer>
          <Description>
            <FormattedMessage
              id="lessonType.syntax.description"
              defaultMessage="Type text shaped like code in the language you choose."
            />
          </Description>
        </Explainer>
      </FieldSet>
    </>
  );
}
