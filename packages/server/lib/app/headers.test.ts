import { test } from "node:test";
import { Application } from "@fastr/core";
import { equal, isNull } from "rich-assert";
import { kMain } from "./module.ts";
import { TestContext } from "./test/context.ts";
import { startApp } from "./test/request.ts";

const context = new TestContext();

test("every response carries the baseline security headers", async () => {
  // Arrange.

  const request = startApp(context.get(Application, kMain));

  // Act.

  // The app redirects anything that is not the canonical address, so ask for
  // the canonical one to get a page rather than a 301. The canonical host has
  // no `www` - see the `canonicalUrl` binding in @typeblind/config.
  const response = await request
    .GET("/")
    .header("X-Forwarded-Host", "typeblind.com")
    .header("X-Forwarded-Proto", "https")
    .send();

  // Assert.

  equal(response.status, 200);
  equal(
    response.headers.get("Content-Security-Policy"),
    "frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
  );
  equal(response.headers.get("X-Frame-Options"), "DENY");
  equal(response.headers.get("X-Content-Type-Options"), "nosniff");
  equal(
    response.headers.get("Referrer-Policy"),
    "strict-origin-when-cross-origin",
  );
});

test("HSTS is asserted only over https", async () => {
  // Arrange.

  const request = startApp(context.get(Application, kMain));

  // Act & assert. Over plain http, claiming HSTS would pin a developer's own
  // machine to https for a year.

  const plain = await request.GET("/").send();
  isNull(plain.headers.get("Strict-Transport-Security"));

  const secure = await request
    .GET("/")
    .header("X-Forwarded-Host", "typeblind.com")
    .header("X-Forwarded-Proto", "https")
    .send();
  equal(secure.headers.get("Strict-Transport-Security"), "max-age=31536000");
});
