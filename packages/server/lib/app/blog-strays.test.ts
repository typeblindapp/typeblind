import { test } from "node:test";
import { Application } from "@fastr/core";
import { equal } from "rich-assert";
import { blogTarget } from "./blog-strays.ts";
import { kMain } from "./module.ts";
import { TestContext } from "./test/context.ts";
import { startApp } from "./test/request.ts";

const context = new TestContext();

test("map stray blog addresses", () => {
  equal(blogTarget("/typing-test-accuracy"), "/blog/typing-test-accuracy");
  equal(blogTarget("/concepts/wpm"), "/blog/concepts/wpm");
  equal(blogTarget("/concepts"), "/blog/concepts");
  equal(blogTarget("/topic/getting-started"), "/blog/topic/getting-started");
  equal(blogTarget("/authors/ilya"), "/blog/authors/ilya");
  equal(blogTarget("/sk/blog"), "/blog");
  equal(blogTarget("/pt-br/blog/some-article"), "/blog/some-article");
  equal(blogTarget("/a-b?x=1"), "/blog/a-b?x=1");
  equal(blogTarget("/pt-br"), null);
  equal(blogTarget("/practice"), null);
  equal(blogTarget("/assets/098cf404fe6748af.js:2:264066"), null);
  equal(blogTarget("/sk/practice"), null);
});

for (const [path, location] of [
  ["/typing-test-accuracy", "/blog/typing-test-accuracy"],
  ["/topic/practice-habits", "/blog/topic/practice-habits"],
  ["/sk/blog", "/blog"],
]) {
  test(`redirect "${path}" to the blog`, async () => {
    const request = startApp(context.get(Application, kMain));

    const response = await request
      .GET(path)
      .header("X-Forwarded-Host", "typeblind.com")
      .header("X-Forwarded-Proto", "https")
      .send();

    equal(response.status, 301);
    equal(response.headers.get("Location"), location);
  });
}

for (const path of ["/practice", "/typing-test", "/pt-br"]) {
  test(`leave the real page "${path}" alone`, async () => {
    const request = startApp(context.get(Application, kMain));

    const response = await request
      .GET(path)
      .header("X-Forwarded-Host", "typeblind.com")
      .header("X-Forwarded-Proto", "https")
      .send();

    equal(response.status, 200);
  });
}

test("an unknown deep path is still a 404", async () => {
  const request = startApp(context.get(Application, kMain));

  const response = await request
    .GET("/assets/098cf404fe6748af.js:2:264066")
    .header("X-Forwarded-Host", "typeblind.com")
    .header("X-Forwarded-Proto", "https")
    .send();

  equal(response.status, 404);
});
