import { test } from "node:test";
import {
  courseModuleCount,
  lessonProps,
  LESSONS_PER_MODULE,
  LessonType,
} from "@typeblind/lesson";
import { Settings } from "@typeblind/settings";
import { deepEqual, isFalse, isTrue } from "rich-assert";
import {
  advanceCourse,
  computeCourseProgress,
  finishCourse,
  isCourseActive,
  restartCourse,
} from "./course-progression.ts";

const courseSettings = () =>
  new Settings().set(lessonProps.type, LessonType.COURSE);

test("the course is only active for the course lesson type", () => {
  isTrue(isCourseActive(courseSettings()));
  isFalse(
    isCourseActive(new Settings().set(lessonProps.type, LessonType.GUIDED)),
  );
});

test("a step is a fixed run of lessons, and fills as they are done", () => {
  const settings = courseSettings();

  const fresh = computeCourseProgress(settings, 0);
  deepEqual(fresh.ratio, 0);
  deepEqual(fresh.lessonsDone, 0);
  deepEqual(fresh.lessonsRequired, LESSONS_PER_MODULE);
  isFalse(fresh.isModuleComplete);

  // Every lesson moves the bar by a visible, predictable amount. The bar used
  // to track the target speed instead, which for a beginner meant it crept up
  // over the first couple of lessons and then sat still for weeks.
  const half = computeCourseProgress(settings, 2);
  deepEqual(half.lessonsDone, 2);
  deepEqual(half.ratio, 2 / LESSONS_PER_MODULE);
  isFalse(half.isModuleComplete);

  const done = computeCourseProgress(settings, LESSONS_PER_MODULE);
  deepEqual(done.ratio, 1);
  isTrue(done.isModuleComplete);
});

test("an overshooting lesson count does not overfill the step", () => {
  const over = computeCourseProgress(courseSettings(), LESSONS_PER_MODULE + 3);
  deepEqual(over.lessonsDone, LESSONS_PER_MODULE);
  deepEqual(over.ratio, 1);
  isTrue(over.isModuleComplete);
});

test("advancing moves to the next module", () => {
  const before = courseSettings();
  const after = advanceCourse(before, 1_800_000_000_000);
  deepEqual(after.get(lessonProps.course.module), 1);
  // The new step counts its own lessons from this moment.
  deepEqual(after.get(lessonProps.course.moduleStartedAt), 1_800_000_000_000);
  // The course stays active until its last module is finished.
  isTrue(isCourseActive(after));
  isFalse(after.get(lessonProps.course.completed));
});

test("advancing past the last module finishes the course", () => {
  const onLastModule = courseSettings().set(
    lessonProps.course.module,
    courseModuleCount - 1,
  );
  const after = advanceCourse(onLastModule);

  // Finishing hands the learner over to the adaptive lessons.
  deepEqual(after.get(lessonProps.type), LessonType.GUIDED);
  isTrue(after.get(lessonProps.course.completed));
  isFalse(isCourseActive(after));
});

test("skipping the course leaves it immediately, restarting comes back", () => {
  const skipped = finishCourse(courseSettings());
  deepEqual(skipped.get(lessonProps.type), LessonType.GUIDED);
  isTrue(skipped.get(lessonProps.course.completed));

  const restarted = restartCourse(skipped, 1_700_000_000_000);
  deepEqual(restarted.get(lessonProps.type), LessonType.COURSE);
  deepEqual(restarted.get(lessonProps.course.module), 0);
  isFalse(restarted.get(lessonProps.course.completed));
  // Progress is measured from this moment on, which is what makes a restart a
  // genuine fresh start rather than a jump back to a still-mastered step one.
  deepEqual(restarted.get(lessonProps.course.startedAt), 1_700_000_000_000);
  deepEqual(
    restarted.get(lessonProps.course.moduleStartedAt),
    1_700_000_000_000,
  );
});
