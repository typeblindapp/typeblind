import { test } from "node:test";
import { ResultFaker } from "@typeblind/result";
import { deepEqual, isTrue } from "rich-assert";
import { computeProgression } from "./progression.ts";

const DAY = 24 * 60 * 60 * 1000;

test("an empty history starts at level one", () => {
  const { lessonsCompleted, xp, level, levelXp, levelGoal } =
    computeProgression([]);
  deepEqual(lessonsCompleted, 0);
  deepEqual(xp, 0);
  deepEqual(level, 1);
  deepEqual(levelXp, 0);
  deepEqual(levelGoal, 300);
});

test("a level costs several lessons, not one", () => {
  const faker = new ResultFaker();

  // The defect this guards against: the raw lesson score was used as experience
  // directly, so a single lesson was worth more than a whole level and a
  // beginner finished the intro course somewhere around level 19. The level
  // then measured nothing but "have you typed at all".
  deepEqual(computeProgression(faker.nextResultList(1)).level, 1);

  // Levels have to grow far more slowly than lessons do. Asserted as a rate
  // rather than an exact number so that tuning the score formula — which feeds
  // this — does not turn into a failing test.
  const lessons = 25;
  const { level } = computeProgression(faker.nextResultList(lessons));
  isTrue(level > 1, `expected to have levelled at all, got ${level}`);
  isTrue(
    level <= lessons / 3,
    `expected fewer than one level per three lessons, got ${level}`,
  );
});

test("the level bands add up", () => {
  const faker = new ResultFaker();
  const results = faker.nextResultList(40);
  const { xp, level, levelXp, levelGoal } = computeProgression(results);

  // Everything spent on the levels already passed, plus the remainder, is the
  // whole of the experience earned.
  let spent = 0;
  for (let l = 1; l < level; l++) {
    spent += 100 * (l + 2);
  }
  deepEqual(spent + levelXp, xp);
  deepEqual(levelGoal, 100 * (level + 2));
  isTrue(levelXp < levelGoal);
});

test("the day streak counts consecutive days back from the last one", () => {
  const faker = new ResultFaker();
  const today = Date.UTC(2026, 0, 15, 12);

  // Three days in a row, and one long before that.
  const results = [
    faker.nextResult({ timeStamp: today - 9 * DAY }),
    faker.nextResult({ timeStamp: today - 2 * DAY }),
    faker.nextResult({ timeStamp: today - DAY }),
    faker.nextResult({ timeStamp: today }),
  ];

  deepEqual(computeProgression(results).streakDays, 3);

  // A gap resets it to the current day rather than to nothing — a learner who
  // practised today is on a one-day streak, not a zero-day one.
  deepEqual(
    computeProgression([faker.nextResult({ timeStamp: today })]).streakDays,
    1,
  );
});
