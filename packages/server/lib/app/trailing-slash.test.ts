import { test } from "node:test";
import { Application } from "@fastr/core";
import { equal } from "rich-assert";
import { kMain } from "./module.ts";
import { TestContext } from "./test/context.ts";
import { startApp } from "./test/request.ts";

const context = new TestContext();

const canonical = (request: any, method: "GET" | "HEAD", path: string) =>
  request[method](path)
    .header("X-Forwarded-Host", "typeblind.com")
    .header("X-Forwarded-Proto", "https")
    .send();

test("a trailing slash redirects to the slashless page", async () => {
  // Arrange.

  const request = startApp(context.get(Application, kMain));

  // Act. The router knows "/practice" only, so this used to be a hard 404 for
  // a page that exists - which is how working pages reached Search Console's
  // "Not found (404)" report.

  const response = await canonical(request, "GET", "/practice/");

  // Assert.

  equal(response.status, 301);
  equal(response.headers.get("Location"), "/practice");
});

test("the locale prefix redirects too", async () => {
  // Arrange.

  const request = startApp(context.get(Application, kMain));

  // Act.

  const response = await canonical(request, "GET", "/de/");

  // Assert.

  equal(response.status, 301);
  equal(response.headers.get("Location"), "/de");
});

test("repeated slashes collapse", async () => {
  // Arrange.

  const request = startApp(context.get(Application, kMain));

  // Act.

  const response = await canonical(request, "GET", "/help//");

  // Assert.

  equal(response.status, 301);
  equal(response.headers.get("Location"), "/help");
});

test("the query string survives the redirect", async () => {
  // Arrange.

  const request = startApp(context.get(Application, kMain));

  // Act. Dropping the query would silently break a shared link.

  const response = await canonical(request, "GET", "/practice/?a=1&b=2");

  // Assert.

  equal(response.status, 301);
  equal(response.headers.get("Location"), "/practice?a=1&b=2");
});

test("the root is left alone", async () => {
  // Arrange.

  const request = startApp(context.get(Application, kMain));

  // Act. "/" is a real route; stripping its slash would leave an empty path.

  const response = await canonical(request, "GET", "/");

  // Assert.

  equal(response.status, 200);
});

test("a slashless path is untouched", async () => {
  // Arrange.

  const request = startApp(context.get(Application, kMain));

  // Act.

  const response = await canonical(request, "GET", "/practice");

  // Assert.

  equal(response.status, 200);
});

test("HEAD redirects the same way GET does", async () => {
  // Arrange.

  const request = startApp(context.get(Application, kMain));

  // Act. A crawler checking a link with HEAD has to learn the canonical
  // address, same as one using GET.

  const response = await canonical(request, "HEAD", "/practice/");

  // Assert.

  equal(response.status, 301);
  equal(response.headers.get("Location"), "/practice");
});
