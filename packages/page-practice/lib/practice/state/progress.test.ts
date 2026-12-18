import { test } from "node:test";
import { Layout, loadKeyboard } from "@typeblind/keyboard";
import {
  CourseLesson,
  lessonProps,
  LessonType,
  NumbersLesson,
} from "@typeblind/lesson";
import { FakePhoneticModel } from "@typeblind/phonetic-model";
import { ResultFaker, TextType } from "@typeblind/result";
import { Settings } from "@typeblind/settings";
import { deepEqual, isTrue } from "rich-assert";
import { LessonState } from "./lesson-state.ts";
import { Progress } from "./progress.ts";

const COURSE_STARTED_AT = 5_000;

function makeProgress(courseStartedAt = COURSE_STARTED_AT): Progress {
  const settings = new Settings()
    .set(lessonProps.type, LessonType.COURSE)
    .set(lessonProps.course.startedAt, courseStartedAt);
  const lesson = new CourseLesson(
    settings,
    loadKeyboard(Layout.EN_US),
    new FakePhoneticModel(["fad", "gash", "flask"]),
    [],
  );
  return new Progress(settings, lesson);
}

test("the course scores only the results typed since it started", () => {
  const progress = makeProgress();
  const faker = new ResultFaker();

  // Three lessons from an earlier life, three from the current course run.
  for (const timeStamp of [1_000, 2_000, 3_000]) {
    progress.append(faker.nextResult({ timeStamp }));
  }
  for (const timeStamp of [6_000, 7_000, 8_000]) {
    progress.append(faker.nextResult({ timeStamp }));
  }

  // The all-time statistics keep every result: restarting the course must not
  // cost the learner their history, their streak or their level.
  deepEqual(progress.keyStatsMap.results.length, 6);

  // The course, however, starts from zero — otherwise a returning typist would
  // see every step of the course already complete the moment they open it.
  deepEqual(progress.scopedKeyStatsMap.results.length, 3);
});

test("a course that never recorded a start time counts everything", () => {
  // Learners who began the course before start times were recorded have a zero
  // stored, and must keep the progress they had.
  const settings = new Settings().set(lessonProps.type, LessonType.COURSE);
  const lesson = new CourseLesson(
    settings,
    loadKeyboard(Layout.EN_US),
    new FakePhoneticModel(["fad", "gash", "flask"]),
    [],
  );
  const progress = new Progress(settings, lesson);
  const faker = new ResultFaker();

  progress.append(faker.nextResult({ timeStamp: 1_000 }));
  progress.append(faker.nextResult({ timeStamp: 2_000 }));

  deepEqual(progress.scopedKeyStatsMap.results.length, 2);
});

test("the practice screen shows the course run, not the lifetime history", () => {
  // The key indicators above the lesson — "All keys" and "Current key" — read
  // the state's stats map. During the course that has to be the course run, or
  // starting over lands on a step one whose keys are all already mastered.
  const progress = makeProgress();
  const faker = new ResultFaker();
  for (const timeStamp of [1_000, 2_000, 3_000]) {
    progress.append(faker.nextResult({ timeStamp }));
  }

  const before = new LessonState(progress, () => {});
  deepEqual(before.keyStatsMap.results.length, 0);
  // The lesson keys the screen renders are derived from that same map.
  isTrue(
    before.lessonKeys
      .findIncludedKeys()
      .every((key) => key.bestConfidence == null),
  );

  progress.append(faker.nextResult({ timeStamp: 9_000 }));
  const after = new LessonState(progress, () => {});
  deepEqual(after.keyStatsMap.results.length, 1);
});

test("the headline speed, accuracy and score belong to the course run", () => {
  const progress = makeProgress();
  const faker = new ResultFaker();

  progress.append(faker.nextResult({ timeStamp: 1_000, length: 200 }));

  // Nothing typed in this run yet, so there is nothing to show — the number
  // from the previous run would read as progress the learner has not made.
  deepEqual(progress.summaryStats.count, 0);
  deepEqual(progress.summaryStats.speed.last, 0);

  progress.append(faker.nextResult({ timeStamp: 6_000 }));
  deepEqual(progress.summaryStats.count, 1);
  isTrue(progress.summaryStats.speed.last > 0);

  // The habits keep counting everything.
  deepEqual(progress.progression.lessonsCompleted, 2);
});

test("a personal best is measured against the course run, not a lifetime", () => {
  const progress = makeProgress();
  const faker = new ResultFaker();
  const events: string[] = [];
  const listen = (event: { type: string }) => {
    events.push(event.type);
  };

  // A fast lesson from before the restart. If records were kept for all time, a
  // beginner retaking the course could never beat their old self, and the award
  // would simply never come.
  progress.append(faker.nextResult({ timeStamp: 1_000, time: 5_000 }), listen);

  // Three lessons to calibrate, then a faster one.
  for (const timeStamp of [6_000, 7_000, 8_000]) {
    progress.append(faker.nextResult({ timeStamp, time: 60_000 }), listen);
  }
  progress.append(faker.nextResult({ timeStamp: 9_000, time: 30_000 }), listen);

  isTrue(events.includes("top-speed"));
});

test("a flawless lesson is worth an award from the very first one", () => {
  const progress = makeProgress();
  const faker = new ResultFaker();
  let events: string[] = [];
  const listen = (event: { type: string }) => {
    events.push(event.type);
  };

  // Flawless, but from before the restart: it belongs to the previous run.
  progress.append(faker.nextResult({ timeStamp: 1_000, errors: 0 }), listen);
  isTrue(!events.includes("perfect-accuracy"));

  // The first flawless lesson of this run, with no warm-up. Speed records need
  // three lessons to mean anything; accuracy is something a beginner can be
  // good at immediately, and needs to hear about.
  progress.append(faker.nextResult({ timeStamp: 6_000, errors: 0 }), listen);
  isTrue(events.includes("perfect-accuracy"));

  // A mistake breaks the run, and merely matching the old best is not news —
  // otherwise the award would fire after every single lesson.
  events = [];
  progress.append(faker.nextResult({ timeStamp: 7_000, errors: 5 }), listen);
  progress.append(faker.nextResult({ timeStamp: 8_000, errors: 0 }), listen);
  isTrue(!events.includes("perfect-accuracy"));

  // Two in a row beats a record of one.
  progress.append(faker.nextResult({ timeStamp: 9_000, errors: 0 }), listen);
  isTrue(events.includes("perfect-accuracy"));
});

test("a step counts only the lessons typed since it began", () => {
  const settings = new Settings()
    .set(lessonProps.type, LessonType.COURSE)
    .set(lessonProps.course.startedAt, COURSE_STARTED_AT)
    // The learner has already moved on to a later step of the same run.
    .set(lessonProps.course.moduleStartedAt, 20_000);
  const lesson = new CourseLesson(
    settings,
    loadKeyboard(Layout.EN_US),
    new FakePhoneticModel(["fad", "gash", "flask"]),
    [],
  );
  const progress = new Progress(settings, lesson);
  const faker = new ResultFaker();

  // Lessons from the previous steps of this course run.
  for (const timeStamp of [6_000, 7_000, 8_000]) {
    progress.append(faker.nextResult({ timeStamp }));
  }
  deepEqual(progress.moduleLessons, 0);

  // Lessons of the step the learner is on now.
  progress.append(faker.nextResult({ timeStamp: 21_000 }));
  progress.append(faker.nextResult({ timeStamp: 22_000 }));
  deepEqual(progress.moduleLessons, 2);

  // The run as a whole still counts everything since the course started.
  deepEqual(progress.summaryStats.count, 5);
});

test("each kind of lesson keeps its own headline stats", () => {
  const settings = new Settings().set(lessonProps.type, LessonType.NUMBERS);
  const lesson = new NumbersLesson(
    settings,
    loadKeyboard(Layout.EN_US),
    new FakePhoneticModel(["fad", "gash", "flask"]),
  );
  const progress = new Progress(settings, lesson);
  const faker = new ResultFaker();

  // Lessons from the generated-text side of the app do not belong to the
  // numbers lesson the learner is looking at.
  progress.append(faker.nextResult({ textType: TextType.GENERATED }));
  progress.append(faker.nextResult({ textType: TextType.NATURAL }));
  deepEqual(progress.summaryStats.count, 0);

  progress.append(faker.nextResult({ textType: TextType.NUMBERS }));
  deepEqual(progress.summaryStats.count, 1);
});
