import { test } from "node:test";
import { Application } from "@fastr/core";
import { User, UserLoginRequest } from "@typeblind/database";
import { load } from "cheerio";
import { deepEqual, equal, isNotNull, isNull, isTrue } from "rich-assert";
import { kMain } from "../module.ts";
import { TestContext } from "../test/context.ts";
import { startApp } from "../test/request.ts";

const context = new TestContext();

test("send a new access token", async () => {
  // Arrange.

  const request = startApp(context.get(Application, kMain));

  // Act.

  const response = await request //
    .POST("/auth/login/register-email")
    .send({
      email: "test@typeblind.com",
    });

  // Assert.

  equal(response.status, 200);
  equal(
    response.headers.get("Content-Type"),
    "application/json; charset=UTF-8",
  );
  deepEqual(await response.body.json(), {
    email: "test@typeblind.com",
  });

  isNull(await request.who());

  const userLoginRequest =
    await UserLoginRequest.findByEmail("test@typeblind.com");
  isNotNull(userLoginRequest);

  const user = await User.findByEmail("test@typeblind.com");
  isNull(user);

  const [message] = context.mailer.dump();
  equal(message.to, "test@typeblind.com");
  isTrue(message.text!.includes(userLoginRequest!.accessToken!));
});

test("reject an address that does not fit the column", async () => {
  // Arrange.

  const request = startApp(context.get(Application, kMain));

  // Act.
  //
  // Syntactically a valid address, but longer than the 64 characters the
  // database stores. It used to pass validation and blow up inside the insert.
  const email = "a".repeat(60) + "@typeblind.com";
  const response = await request //
    .POST("/auth/login/register-email")
    .send({ email });

  // Assert.

  isTrue(response.status < 500);
  isNull(await UserLoginRequest.findByEmail(email));
  deepEqual(context.mailer.dump(), []);
});

test("replace an existing access token", async () => {
  // Arrange.

  await UserLoginRequest.query().insertGraph({
    email: "test@typeblind.com",
    accessToken: "xyz",
    createdAt: new Date(),
  } as UserLoginRequest);

  const request = startApp(context.get(Application, kMain));

  // Act.

  const response = await request //
    .POST("/auth/login/register-email")
    .send({
      email: "test@typeblind.com",
    });

  // Assert.

  equal(response.status, 200);
  equal(
    response.headers.get("Content-Type"),
    "application/json; charset=UTF-8",
  );
  deepEqual(await response.body.json(), {
    email: "test@typeblind.com",
  });

  isNull(await request.who());

  const userLoginRequest =
    await UserLoginRequest.findByEmail("test@typeblind.com");
  isNotNull(userLoginRequest);

  // Asking again mints a new token and revokes the old one, so a link that
  // leaked from an earlier mail stops working.
  isNull(await UserLoginRequest.findByAccessToken("xyz"));

  const user = await User.findByEmail("test@typeblind.com");
  isNull(user);

  const [message] = context.mailer.dump();
  equal(message.to, "test@typeblind.com");
  isTrue(message.text!.includes(userLoginRequest!.accessToken!));
});

test("login with an access token / new user", async () => {
  // Arrange.

  await UserLoginRequest.query().insertGraph({
    email: "test@typeblind.com",
    accessToken: "xyz",
    createdAt: new Date(),
  } as UserLoginRequest);

  const request = startApp(context.get(Application, kMain));

  // Act.

  const response = await request.GET("/login/xyz").send();

  // Assert.

  equal(response.status, 302);
  equal(response.headers.get("Location"), "/account");

  // The link is spent: it logged somebody in, and cannot do so again.
  isNull(await UserLoginRequest.findByEmail("test@typeblind.com"));

  const user = await User.findByEmail("test@typeblind.com");
  isNotNull(user);

  equal(await request.who(), "test@typeblind.com");

  deepEqual(context.mailer.dump(), []);
});

test("login with an access token / existing user", async () => {
  // Arrange.

  await User.query().insertGraph({
    email: "test@typeblind.com",
    name: "test",
    createdAt: new Date(),
  } as User);

  await UserLoginRequest.query().insertGraph({
    email: "test@typeblind.com",
    accessToken: "xyz",
    createdAt: new Date(),
  } as UserLoginRequest);

  const request = startApp(context.get(Application, kMain));

  // Act.

  const response = await request.GET("/login/xyz").send();

  // Assert.

  equal(response.status, 302);
  equal(response.headers.get("Location"), "/account");

  isNull(await UserLoginRequest.findByEmail("test@typeblind.com"));

  const user = await User.findByEmail("test@typeblind.com");
  isNotNull(user);

  equal(await request.who(), "test@typeblind.com");

  deepEqual(context.mailer.dump(), []);
});

test("a spent access token cannot be used again", async () => {
  // Arrange.

  await UserLoginRequest.query().insertGraph({
    email: "test@typeblind.com",
    accessToken: "xyz",
    createdAt: new Date(),
  } as UserLoginRequest);

  // Act.

  const first = startApp(context.get(Application, kMain));
  equal((await first.GET("/login/xyz").send()).status, 302);

  // Somebody else replaying the same link — a mail gateway, a shared inbox, a
  // browser history entry on a borrowed machine.
  const second = startApp(context.get(Application, kMain));
  const response = await second.GET("/login/xyz").send();

  // Assert.

  equal(response.status, 403);
  isNull(await second.who());
});

test("ignore invalid access token", async () => {
  // Arrange.

  const request = startApp(context.get(Application, kMain));

  // Act.

  const response = await request.GET("/login/xyz").send();

  // Assert.

  equal(response.status, 403);

  const $ = load(await response.body.text());
  isTrue($("body").text().includes("Invalid login link"));

  isNull(await request.who());

  deepEqual(context.mailer.dump(), []);
});
