import { type WordList } from "@typeblind/content";
import { type Keyboard, type ZoneId } from "@typeblind/keyboard";
import {
  type Filter,
  Letter,
  type PhoneticModel,
} from "@typeblind/phonetic-model";
import { randomSample, type RNGStream } from "@typeblind/rand";
import { type KeyStatsMap } from "@typeblind/result";
import { type Settings } from "@typeblind/settings";
import { type CourseModule, courseModuleAt } from "./course-modules.ts";
import { GuidedLesson } from "./guided.ts";
import { LessonKey, LessonKeys } from "./key.ts";
import { lessonProps } from "./settings.ts";
import { Target } from "./target.ts";
import { type WordGenerator } from "./text/words.ts";

/** A module needs at least this many letters to generate readable words. */
const MIN_MODULE_LETTERS = 3;

const DIGIT_CODE_POINTS = new Set(
  Letter.digits.map(({ codePoint }) => codePoint),
);

const isDigit = ({ codePoint }: Letter): boolean =>
  DIGIT_CODE_POINTS.has(codePoint);

/**
 * The structured intro course for beginners.
 *
 * It is a thin wrapper over {@link GuidedLesson}: text generation is inherited,
 * because `GuidedLesson.generate()` derives its words purely from the
 * `LessonKeys` it is handed. By overriding `update()` to return a FIXED set of
 * letters — the ones belonging to the active course module — the generated text
 * is automatically limited to those letters, with no separate word generator.
 * Only the numbers module needs more than that, and it splices numbers into the
 * inherited word stream rather than replacing it.
 *
 * The difference from the guided lesson is intent: the guided lesson decides
 * which letters to teach next (adaptive), whereas the course follows a fixed,
 * predictable curriculum (home row → top → bottom → capitals → digits →
 * punctuation) so a newcomer always knows where they are.
 */
export class CourseLesson extends GuidedLesson {
  constructor(
    settings: Settings,
    keyboard: Keyboard,
    model: PhoneticModel,
    wordList: WordList,
  ) {
    super(settings, keyboard, model, wordList);
  }

  /** The active module, taken from the persisted (and synced) settings. */
  get module(): CourseModule {
    return courseModuleAt(this.settings.get(lessonProps.course.module));
  }

  override get letters(): readonly Letter[] {
    return [...this.#moduleLetters(this.module), ...this.#digitLetters];
  }

  protected override get capitalsRatio(): number {
    return this.module.capitals;
  }

  protected override get punctuatorsRatio(): number {
    return this.module.punctuators;
  }

  override update(keyStatsMap: KeyStatsMap): LessonKeys {
    const target = new Target(this.settings);
    const letters = this.letters;

    const lessonKeys = new LessonKeys(
      letters.map((letter) => LessonKey.from(keyStatsMap.get(letter), target)),
    );

    // Unlike the guided lesson, every letter of the module is always included —
    // the curriculum is fixed, not grown by the algorithm.
    for (const lessonKey of lessonKeys) {
      lessonKeys.include(lessonKey.letter);
    }

    // Still focus the weakest key so the generated text drills it more often.
    // This reuses the confidence the guided algorithm already computes.
    //
    // Digits are excluded from the choice: the focused letter must appear in
    // every generated word, and no dictionary word or phonetic word contains a
    // digit, so focusing one would leave the generator with nothing to say.
    const weakestKeys = lessonKeys
      .findIncludedKeys()
      .filter((key) => !isDigit(key.letter) && (key.bestConfidence ?? 0) < 1)
      .sort((a, b) => (a.bestConfidence ?? 0) - (b.bestConfidence ?? 0));
    if (weakestKeys.length > 0) {
      lessonKeys.focus(weakestKeys[0].letter);
    }

    return lessonKeys;
  }

  /**
   * Letters of a module, derived from the ACTIVE layout via its key zones.
   *
   * `shift`/`alt`/`dead` characters are excluded so a module teaches the base
   * characters of its rows; capitals are produced separately by the capitals
   * ratio. Some layouts have very few letters in a single row, which would
   * starve the word generator — in that case the next row is folded in.
   */
  #moduleLetters(module: CourseModule): readonly Letter[] {
    let letters = this.#restrictToZones(module.zones);
    if (letters.length < MIN_MODULE_LETTERS) {
      letters = this.#restrictToZones([...module.zones, "top", "bottom"]);
    }
    // Last resort: fall back to the full alphabet rather than generate nothing.
    return letters.length < MIN_MODULE_LETTERS ? this.model.letters : letters;
  }

  /**
   * The digits of the active layout, for modules that teach the number row.
   *
   * They are part of the module's alphabet — so the key indicators and the
   * course progress bar count them — but they never reach the word generator's
   * filter as the focused key (see `update`).
   */
  get #digitLetters(): readonly Letter[] {
    if (this.module.digits <= 0) {
      return [];
    }
    return Letter.restrict(
      Letter.digits,
      this.keyboard.getCodePoints({
        zones: ["digit"],
        shift: false,
        alt: false,
        dead: false,
      }),
    );
  }

  /**
   * Mixes numbers into the ordinary words at the module's ratio.
   *
   * The phonetic model has no digits, so they cannot come out of the inherited
   * generator; they are spliced into the stream before capitals and punctuation
   * are applied, which lets a number pick up a trailing comma like any word.
   */
  protected override wordStream(filter: Filter, rng: RNGStream): WordGenerator {
    const nextWord = super.wordStream(filter, rng);
    const ratio = this.module.digits;
    const digits = this.#digitLetters;
    if (ratio <= 0 || digits.length === 0) {
      return nextWord;
    }
    return () => (rng() < ratio ? this.#randomNumber(digits, rng) : nextWord());
  }

  #randomNumber(digits: readonly Letter[], rng: RNGStream): string {
    const length = 2 + Math.floor(rng() * 3);
    const codePoints = [];
    for (let i = 0; i < length; i++) {
      codePoints.push(randomSample(digits, rng).codePoint);
    }
    return String.fromCodePoint(...codePoints);
  }

  #restrictToZones(zones: readonly ZoneId[]): readonly Letter[] {
    return Letter.restrict(
      this.model.letters,
      this.keyboard.getCodePoints({
        zones,
        shift: false,
        alt: false,
        dead: false,
      }),
    );
  }
}
