import { test } from "node:test";
import { Layout, loadKeyboard } from "@typeblind/keyboard";
import { FakePhoneticModel, Filter } from "@typeblind/phonetic-model";
import { LCG } from "@typeblind/rand";
import { makeKeyStatsMap } from "@typeblind/result";
import { Settings } from "@typeblind/settings";
import { deepEqual, isNotNull, isTrue } from "rich-assert";
import { CourseLesson } from "./course.ts";
import { courseModules } from "./course-modules.ts";
import { lessonProps } from "./settings.ts";

// Words made of the letters the fake phonetic model knows (a..j), spread over
// the rows so that every module has something to draw from.
const WORDS = [
  "had",
  "fad",
  "gad",
  "hag",
  "jag",
  "dad",
  "gag",
  "aha",
  "head",
  "idea",
  "chief",
  "field",
  "beach",
  "cabbage",
  "bead",
  "cage",
];

function makeLesson(module: number): CourseLesson {
  const settings = new Settings().set(lessonProps.course.module, module);
  const keyboard = loadKeyboard(Layout.EN_US);
  const model = new FakePhoneticModel(["fad", "gash", "flask"]);
  return new CourseLesson(settings, keyboard, model, WORDS);
}

function charsOf(lesson: CourseLesson): string {
  return lesson.letters
    .map(({ codePoint }) => String.fromCodePoint(codePoint))
    .sort()
    .join("");
}

/** The text a module generates, as a plain string. */
function textOf(module: number): string {
  const lesson = makeLesson(module);
  const lessonKeys = lesson.update(makeKeyStatsMap(lesson.letters, []));
  return String(lesson.generate(lessonKeys, LCG(123)));
}

function homeRowChars(): string {
  const keyboard = loadKeyboard(Layout.EN_US);
  const codePoints = keyboard.getCodePoints({
    zones: ["home"],
    shift: false,
    alt: false,
    dead: false,
  });
  return FakePhoneticModel.letters
    .filter(({ codePoint }) => codePoints.has(codePoint))
    .map(({ codePoint }) => String.fromCodePoint(codePoint))
    .sort()
    .join("");
}

test("the first module teaches only home-row letters of the active layout", () => {
  // Derived from the layout geometry, never from a hardcoded letter list — this
  // is what makes the same course work for Cyrillic and Dvorak layouts.
  deepEqual(charsOf(makeLesson(0)), homeRowChars());
  isTrue(charsOf(makeLesson(0)).length >= 3);
});

test("modules are cumulative: later rows keep the earlier letters", () => {
  const first = charsOf(makeLesson(0));
  const withTopRow = charsOf(makeLesson(1));
  const withBottomRow = charsOf(makeLesson(2));

  for (const char of first) {
    isTrue(withTopRow.includes(char));
    isTrue(withBottomRow.includes(char));
  }
  isTrue(withTopRow.length >= first.length);
  isTrue(withBottomRow.length >= withTopRow.length);
});

test("every letter of the module is included, and the weakest is focused", () => {
  const lesson = makeLesson(0);
  const lessonKeys = lesson.update(makeKeyStatsMap(lesson.letters, []));

  // Unlike the guided lesson, the course never withholds letters of its module.
  deepEqual(lessonKeys.findIncludedKeys().length, lesson.letters.length);
  deepEqual(lessonKeys.findExcludedKeys(), []);
  isTrue(lessonKeys.findFocusedKey() != null);
});

test("words never step outside the alphabet of the module", () => {
  // This is the guarantee that makes the course a course: on the home row step
  // the learner must not be handed a word with a top-row letter in it.
  for (let i = 0; i < courseModules.length; i++) {
    const lesson = makeLesson(i);
    const lessonKeys = lesson.update(makeKeyStatsMap(lesson.letters, []));
    const alphabet = charsOf(lesson);
    const words = lesson.dictionary.find(
      new Filter(lessonKeys.findIncludedKeys(), lessonKeys.findFocusedKey()),
    );
    isTrue(words.length > 0);
    for (const word of words) {
      for (const char of word) {
        isTrue(alphabet.includes(char), `${word} in module #${i}`);
      }
    }
  }
});

test("each module types exactly the material its title promises", () => {
  const hasUpper = (s: string) => /[A-Z]/.test(s);
  const hasDigit = (s: string) => /[0-9]/.test(s);
  const hasPunctuation = (s: string) => /[,.!?;:'"-]/.test(s);

  // The three letter modules stay plain lowercase words.
  for (const module of [0, 1, 2]) {
    const text = textOf(module);
    isTrue(!hasUpper(text), `module #${module} capitalized a word`);
    isTrue(!hasDigit(text), `module #${module} produced a digit`);
    isTrue(!hasPunctuation(text), `module #${module} produced punctuation`);
  }

  // "Capital letters" adds capitals, and nothing else yet.
  const capitals = textOf(3);
  isTrue(hasUpper(capitals));
  isTrue(!hasDigit(capitals));
  isTrue(!hasPunctuation(capitals));

  // "Numbers" really does hand out numbers — they cannot come from the
  // phonetic model, so a regression here would silently turn this step into a
  // repeat of the previous one.
  const digits = textOf(4);
  isTrue(hasDigit(digits));
  isTrue(!hasPunctuation(digits));

  // "Punctuation" keeps everything and adds the marks.
  const punctuation = textOf(5);
  isTrue(hasUpper(punctuation));
  isTrue(hasDigit(punctuation));
  isTrue(hasPunctuation(punctuation));
});

test("the number row joins the alphabet only for the number modules", () => {
  isTrue(!charsOf(makeLesson(3)).includes("5"));
  isTrue(charsOf(makeLesson(4)).includes("5"));
  isTrue(charsOf(makeLesson(5)).includes("5"));

  // A digit must never become the focused key: the focused letter has to occur
  // in every generated word, and no word contains a digit.
  for (const module of [4, 5]) {
    const lesson = makeLesson(module);
    const lessonKeys = lesson.update(makeKeyStatsMap(lesson.letters, []));
    const focused = lessonKeys.findFocusedKey();
    isNotNull(focused);
    isTrue(!/[0-9]/.test(String.fromCodePoint(focused.letter.codePoint)));
  }
});

test("an out-of-range module index is clamped instead of crashing", () => {
  deepEqual(
    charsOf(makeLesson(999)),
    charsOf(makeLesson(courseModules.length - 1)),
  );
  deepEqual(charsOf(makeLesson(-5)), charsOf(makeLesson(0)));
});
