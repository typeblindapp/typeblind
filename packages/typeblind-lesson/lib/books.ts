import {
  type Book,
  type BookContent,
  type Content,
  flattenContent,
  splitParagraph,
} from "@typeblind/content";
import { filterText, type Keyboard } from "@typeblind/keyboard";
import { clamp } from "@typeblind/lang";
import { type PhoneticModel } from "@typeblind/phonetic-model";
import { type KeyStatsMap } from "@typeblind/result";
import { type Settings } from "@typeblind/settings";
import { LessonKeys } from "./key.ts";
import { Lesson } from "./lesson.ts";
import { lessonProps } from "./settings.ts";
import { Target } from "./target.ts";
import { generateFragment } from "./text/fragment.ts";
import { wordSequence } from "./text/words.ts";

export class BooksLesson extends Lesson {
  readonly book: Book;
  readonly content: Content;
  readonly paragraphs: readonly string[];
  readonly paragraphIndex: number;
  readonly wordList: readonly string[];
  wordIndex = 0;

  constructor(
    settings: Settings,
    keyboard: Keyboard,
    model: PhoneticModel,
    { book, content }: BookContent,
  ) {
    super(settings, keyboard, model);
    const paragraphIndex = this.settings.get(lessonProps.books.paragraphIndex);
    this.book = book;
    this.content = content;
    this.paragraphs = this.#flattenContent(content);
    this.paragraphIndex = clamp(paragraphIndex, 0, this.paragraphs.length);
    this.wordList = [
      ...this.paragraphs.slice(this.paragraphIndex),
      ...this.paragraphs.slice(0, this.paragraphIndex),
    ]
      .map(splitParagraph)
      .flat();
  }

  override get letters() {
    return this.model.letters;
  }

  override update(keyStatsMap: KeyStatsMap) {
    return LessonKeys.includeAll(keyStatsMap, new Target(this.settings));
  }

  override generate() {
    return generateFragment(this.settings, wordSequence(this.wordList, this));
  }

  #flattenContent(content: Content) {
    const lettersOnly = this.settings.get(lessonProps.books.lettersOnly);
    const lowercase = this.settings.get(lessonProps.books.lowercase);
    // Filter by the BOOK's own language, not the practice keyboard's: keep the
    // book's letters (by its script) so an English book isn't stripped down to
    // punctuation on a Cyrillic (or other non-matching) layout. Non-letter
    // typeable characters (digits, punctuation) come from the keyboard, unless
    // "letters only" is set.
    const bookLanguage = this.book.language;
    const keyboardCodePoints = new Set(this.keyboard.getCodePoints());
    const codePoints = {
      has: (codePoint: number) =>
        bookLanguage.includes(codePoint) ||
        (!lettersOnly && keyboardCodePoints.has(codePoint)),
    };
    return flattenContent(content).map((paragraph) => {
      let text = filterText(paragraph, codePoints);
      if (lowercase) {
        text = bookLanguage.lowerCase(text);
      }
      return text;
    });
  }
}
