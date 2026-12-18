import { Enum, type EnumItem } from "@typeblind/lang";
import { TextType } from "@typeblind/result";

export class LessonType implements EnumItem {
  /** The structured intro course: a fixed sequence of modules for beginners. */
  static readonly COURSE = new LessonType("course", TextType.GENERATED);
  static readonly GUIDED = new LessonType("guided", TextType.GENERATED);
  static readonly WORDLIST = new LessonType("wordlist", TextType.NATURAL);
  static readonly BOOKS = new LessonType("books", TextType.NATURAL);
  static readonly CUSTOM = new LessonType("custom", TextType.NATURAL);
  static readonly CODE = new LessonType("code", TextType.CODE);
  static readonly NUMBERS = new LessonType("numbers", TextType.NUMBERS);
  // NOTE: every type must be listed here — `itemProp("lesson.type", LessonType.ALL, …)`
  // uses this enum to parse the persisted value, so a type missing from ALL would
  // silently fall back to the default when settings are reloaded.
  static readonly ALL = new Enum<LessonType>(
    LessonType.COURSE,
    LessonType.GUIDED,
    LessonType.WORDLIST,
    LessonType.BOOKS,
    LessonType.CUSTOM,
    LessonType.CODE,
    LessonType.NUMBERS,
  );

  private constructor(
    readonly id: string,
    readonly textType: TextType,
  ) {
    Object.freeze(this);
  }

  toString() {
    return this.id;
  }

  toJSON() {
    return this.id;
  }
}
