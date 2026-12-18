import { test } from "node:test";
import { Application } from "@fastr/core";
import { equal } from "rich-assert";
import { kMain } from "./module.ts";
import { TestContext } from "./test/context.ts";
import { startApp } from "./test/request.ts";

const context = new TestContext();

test("HEAD on a page answers like GET", async () => {
  // Arrange.

  const request = startApp(context.get(Application, kMain));

  // Act. Every route is registered as GET only, so before the headAsGet
  // middleware this came back 405 and took the home page with it.

  const response = await request
    .HEAD("/")
    .header("X-Forwarded-Host", "typeblind.com")
    .header("X-Forwarded-Proto", "https")
    .send();

  // Assert. The body is deliberately not read: a HEAD response carries the
  // headers GET would send, `Content-Encoding: gzip` among them, with no bytes
  // behind them, and the test client tries to gunzip that emptiness. Node
  // suppresses the body for HEAD itself, so what matters here is that the
  // request routed at all.
  equal(response.status, 200);
  equal(response.headers.get("X-Frame-Options"), "DENY");
});

test("HEAD still redirects what GET redirects", async () => {
  // Arrange.

  const request = startApp(context.get(Application, kMain));

  // Act. A crawler reaching the non-canonical host must be told where the page
  // actually lives, not that the method is unsupported.

  const response = await request
    .HEAD("/")
    .header("X-Forwarded-Host", "www.typeblind.com")
    .header("X-Forwarded-Proto", "https")
    .send();

  // Assert.

  equal(response.status, 301);
});

test("GET is unaffected and still returns a body", async () => {
  // Arrange.

  const request = startApp(context.get(Application, kMain));

  // Act.

  const response = await request
    .GET("/")
    .header("X-Forwarded-Host", "typeblind.com")
    .header("X-Forwarded-Proto", "https")
    .send();

  // Assert.

  equal(response.status, 200);
  const body = await response.body.text();
  equal(body.length > 0, true);
});
