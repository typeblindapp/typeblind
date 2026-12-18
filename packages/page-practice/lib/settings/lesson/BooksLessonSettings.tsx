import {
  BookPreview,
  BookSelector,
  ParagraphPreview,
  ParagraphSelector,
} from "@typeblind/content";
import { type BooksLesson, lessonProps } from "@typeblind/lesson";
import { useSettings } from "@typeblind/settings";
import {
  CheckBox,
  Description,
  Explainer,
  Field,
  FieldList,
  FieldSet,
  Spacer,
} from "@typeblind/widget";
import { type ReactNode } from "react";
import { FormattedMessage, useIntl } from "react-intl";
import { LessonLengthProp } from "./LessonLengthProp.tsx";
import { TargetSpeedProp } from "./TargetSpeedProp.tsx";

export function BooksLessonSettings({
  lesson,
}: {
  readonly lesson: BooksLesson;
}): ReactNode {
  const { formatMessage } = useIntl();
  const { settings, updateSettings } = useSettings();
  const { book, content, paragraphs, paragraphIndex } = lesson;
  return (
    <>
      <Explainer>
        <Description>
          <FormattedMessage
            id="lessonType.books.description"
            defaultMessage="Type passages taken from a book. Every key is in play, so this suits people who already touch type."
          />
        </Description>
      </Explainer>
      <FieldSet
        legend={formatMessage({
          id: "t_Lesson_options",
          defaultMessage: "Lesson options",
        })}
      >
        <BookSelector
          book={book}
          onChange={(book) => {
            updateSettings(
              settings
                .set(lessonProps.books.book, book)
                .set(lessonProps.books.paragraphIndex, 0),
            );
          }}
        />
        <BookPreview book={book} content={content} />
        <ParagraphSelector
          paragraphs={paragraphs}
          paragraphIndex={paragraphIndex}
          onChange={(paragraphIndex) => {
            updateSettings(
              settings.set(lessonProps.books.paragraphIndex, paragraphIndex),
            );
          }}
        />
        <ParagraphPreview
          paragraphs={paragraphs}
          paragraphIndex={paragraphIndex}
        />
        <Spacer size={3} />
        <BookTextProcessing />
        <TargetSpeedProp />
        <LessonLengthProp />
      </FieldSet>
    </>
  );
}

function BookTextProcessing(): ReactNode {
  const { formatMessage } = useIntl();
  const { settings, updateSettings } = useSettings();
  return (
    <FieldList>
      <Field>
        <CheckBox
          checked={settings.get(lessonProps.books.lettersOnly)}
          label={formatMessage({
            id: "t_Remove_punctuation_characters",
            defaultMessage: "Remove punctuation characters",
          })}
          title={formatMessage({
            id: "settings.customTextLettersOnly.description",
            defaultMessage: "Strip punctuation for an easier text.",
          })}
          onChange={(value) => {
            updateSettings(settings.set(lessonProps.books.lettersOnly, value));
          }}
        />
      </Field>
      <Field>
        <CheckBox
          checked={settings.get(lessonProps.books.lowercase)}
          label={formatMessage({
            id: "t_Transform_to_lowercase",
            defaultMessage: "Transform to lowercase",
          })}
          title={formatMessage({
            id: "settings.customTextLowercase.description",
            defaultMessage:
              "Turn everything into lower case for an easier text.",
          })}
          onChange={(value) => {
            updateSettings(settings.set(lessonProps.books.lowercase, value));
          }}
        />
      </Field>
    </FieldList>
  );
}
