import { test } from "node:test";
import { PublicId } from "@typeblind/publicid";
import { ValidationError } from "objection";
import {
  deepEqual,
  doesNotThrow,
  equal,
  isFalse,
  isNotNull,
  isNull,
  isTrue,
  like,
  rejects,
  throws,
} from "rich-assert";
import { User, UserExternalId, UserLoginRequest } from "./model.ts";
import { useDatabase } from "./testing.ts";
import { Random } from "./util.ts";

useDatabase();

const now = new Date("2001-02-03T04:05:06Z");

test("validate models", (ctx) => {
  ctx.mock.timers.enable({ apis: ["Date"], now });

  throws(() => {
    User.fromJson({});
  }, ValidationError);

  throws(() => {
    User.fromJson({
      name: null,
      email: null,
    });
  }, ValidationError);

  throws(() => {
    User.fromJson({
      name: "",
      email: "",
    });
  }, ValidationError);

  doesNotThrow(() => {
    User.fromJson({
      name: "name",
      email: "email",
    });
  });

  throws(() => {
    UserExternalId.fromJson({});
  }, ValidationError);

  throws(() => {
    UserExternalId.fromJson({
      provider: null,
      externalId: null,
    });
  }, ValidationError);

  throws(() => {
    UserExternalId.fromJson({
      provider: "",
      externalId: "",
    });
  }, ValidationError);

  doesNotThrow(() => {
    UserExternalId.fromJson({
      provider: "provider",
      externalId: "externalId",
    });
  });

  doesNotThrow(() => {
    UserExternalId.fromJson({
      provider: "provider",
      externalId: "externalId",
      name: null,
      url: null,
      imageUrl: null,
    });
  });

  doesNotThrow(() => {
    UserExternalId.fromJson({
      provider: "provider",
      externalId: "externalId",
      name: "name",
      url: "url",
      imageUrl: "imageUrl",
    });
  });
});

test("automatically populate createdAt", async (ctx) => {
  ctx.mock.timers.enable({ apis: ["Date"], now });

  const user = await User.query().insertGraph({
    email: "user0@typeblind.com",
    name: "user0",
    externalIds: [
      {
        provider: "provider0",
        externalId: "externalId0",
        name: "externalName0",
        url: "url0",
        imageUrl: "imageUrl0",
      },
    ],
  });

  deepEqual(user.createdAt, now);
  deepEqual(user.externalIds![0].createdAt, now);
});

test("generate unique user name", async (ctx) => {
  ctx.mock.timers.enable({ apis: ["Date"], now });

  await User.query().insertGraph({
    email: `test@typeblind.com`,
    name: `test`,
    createdAt: now,
  });
  for (let i = 1; i <= 9; i++) {
    await User.query().insertGraph({
      email: `test${i}@typeblind.com`,
      name: `test${i}`,
      createdAt: now,
    });
  }
  await User.query().insertGraph({
    email: `example@typeblind.com`,
    name: `example`,
    createdAt: now,
  });

  equal(await User.findUniqueName(null, "x".repeat(100)), "x".repeat(32));
  equal(
    await User.findUniqueName(null, "x".repeat(100) + "@typeblind.com"),
    "x".repeat(32),
  );
  equal(await User.findUniqueName(null, "unique"), "unique");
  equal(await User.findUniqueName(null, "unique@typeblind.com"), "unique");
  equal(await User.findUniqueName(null, "test"), "test10");
  equal(await User.findUniqueName(null, "test@typeblind.com"), "test10");
  equal(await User.findUniqueName("test@typeblind.com", "test"), "test");
  equal(
    await User.findUniqueName("test@typeblind.com", "test@typeblind.com"),
    "test",
  );
  equal(await User.findUniqueName(null, "test10"), "test10");
  equal(await User.findUniqueName(null, "test10@typeblind.com"), "test10");
  equal(await User.findUniqueName("test@typeblind.com", "example"), "example1");
  equal(
    await User.findUniqueName("test@typeblind.com", "example@typeblind.com"),
    "example1",
  );
});

test("create user from resource owner with null values", async (ctx) => {
  ctx.mock.timers.enable({ apis: ["Date"], now });

  const email = "example1@typeblind.com";

  deepEqual(
    (
      await User.ensure({
        raw: {},
        provider: "provider1",
        id: "id1",
        email: email,
        name: null,
        url: null,
        imageUrl: null,
      })
    ).toJSON(),
    {
      id: 4,
      createdAt: now,
      email: email,
      name: "example1",
      anonymized: 0,
      externalIds: [
        {
          id: 4,
          userId: 4,
          createdAt: now,
          provider: "provider1",
          externalId: "id1",
          name: null,
          url: null,
          imageUrl: null,
        },
      ],
    } as unknown,
  );
});

test("create user from resource owner with non-null values", async (ctx) => {
  ctx.mock.timers.enable({ apis: ["Date"], now });

  const email = "example1@typeblind.com";

  deepEqual(
    (
      await User.ensure({
        raw: {},
        provider: "provider1",
        id: "id1",
        email: email,
        name: "name1",
        url: "url1",
        imageUrl: "imageUrl1",
      })
    ).toJSON(),
    {
      id: 4,
      createdAt: now,
      email: email,
      name: "name1",
      anonymized: 0,
      externalIds: [
        {
          id: 4,
          userId: 4,
          createdAt: now,
          provider: "provider1",
          externalId: "id1",
          name: "name1",
          url: "url1",
          imageUrl: "imageUrl1",
        },
      ],
    } as unknown,
  );
});

test("create user from resource owner with invalid values", async (ctx) => {
  ctx.mock.timers.enable({ apis: ["Date"], now });

  const email = "example1@typeblind.com";

  deepEqual(
    (
      await User.ensure({
        raw: {},
        provider: "provider1",
        id: "id1",
        email: email,
        name: null,
        url: "x".repeat(1000),
        imageUrl: "x".repeat(1000),
      })
    ).toJSON(),
    {
      id: 4,
      createdAt: now,
      email: email,
      name: "example1",
      anonymized: 0,
      externalIds: [
        {
          id: 4,
          userId: 4,
          createdAt: now,
          provider: "provider1",
          externalId: "id1",
          name: null,
          url: null,
          imageUrl: null,
        },
      ],
    } as unknown,
  );
});

test("update user from resource owner with null values", async (ctx) => {
  ctx.mock.timers.enable({ apis: ["Date"], now });

  const email = "example1@typeblind.com";

  await User.query().insertGraph({
    email: email,
    name: "name1",
    createdAt: now,
  });

  deepEqual(
    (
      await User.ensure({
        raw: {},
        provider: "provider1",
        id: "id1",
        email: email,
        name: null,
        url: null,
        imageUrl: null,
      })
    ).toJSON(),
    {
      id: 4,
      createdAt: now,
      email: email,
      name: "name1",
      anonymized: 0,
      externalIds: [
        {
          id: 4,
          userId: 4,
          createdAt: now,
          provider: "provider1",
          externalId: "id1",
          name: null,
          url: null,
          imageUrl: null,
        },
      ],
      order: null,
    } as unknown,
  );
});

test("update user from resource owner with non-null values", async (ctx) => {
  ctx.mock.timers.enable({ apis: ["Date"], now });

  const email = "example1@typeblind.com";

  await User.query().insertGraph({
    email: email,
    name: "name1",
    createdAt: now,
  });

  deepEqual(
    (
      await User.ensure({
        raw: {},
        provider: "provider1",
        id: "id1",
        email: email,
        name: "name1",
        url: "url1",
        imageUrl: "imageUrl1",
      })
    ).toJSON(),
    {
      id: 4,
      createdAt: now,
      email: email,
      name: "name1",
      anonymized: 0,
      externalIds: [
        {
          id: 4,
          userId: 4,
          createdAt: now,
          provider: "provider1",
          externalId: "id1",
          name: "name1",
          url: "url1",
          imageUrl: "imageUrl1",
        },
      ],
      order: null,
    } as unknown,
  );

  deepEqual(
    (
      await User.ensure({
        raw: {},
        provider: "provider1",
        id: "id1",
        email: email,
        name: "name1!",
        url: "url1!",
        imageUrl: "imageUrl1!",
      })
    ).toJSON(),
    {
      id: 4,
      createdAt: now,
      email: email,
      name: "name1!",
      anonymized: 0,
      externalIds: [
        {
          id: 4,
          userId: 4,
          createdAt: now,
          provider: "provider1",
          externalId: "id1",
          name: "name1!",
          url: "url1!",
          imageUrl: "imageUrl1!",
        },
      ],
      order: null,
    } as unknown,
  );
});

test("update user from resource owner with invalid values", async (ctx) => {
  ctx.mock.timers.enable({ apis: ["Date"], now });

  const email = "example1@typeblind.com";

  await User.query().insertGraph({
    email: email,
    name: "name1",
    createdAt: now,
  });

  deepEqual(
    (
      await User.ensure({
        raw: {},
        provider: "provider1",
        id: "id1",
        email: email,
        name: "name1",
        url: "url1",
        imageUrl: "imageUrl1",
      })
    ).toJSON(),
    {
      id: 4,
      createdAt: now,
      email: email,
      name: "name1",
      anonymized: 0,
      externalIds: [
        {
          id: 4,
          userId: 4,
          createdAt: now,
          provider: "provider1",
          externalId: "id1",
          name: "name1",
          url: "url1",
          imageUrl: "imageUrl1",
        },
      ],
      order: null,
    } as unknown,
  );

  deepEqual(
    (
      await User.ensure({
        raw: {},
        provider: "provider1",
        id: "id1",
        email: email,
        name: "name1!",
        url: "x".repeat(1000),
        imageUrl: "x".repeat(1000),
      })
    ).toJSON(),
    {
      id: 4,
      createdAt: now,
      email: email,
      name: "name1!",
      anonymized: 0,
      externalIds: [
        {
          id: 4,
          userId: 4,
          createdAt: now,
          provider: "provider1",
          externalId: "id1",
          name: "name1!",
          url: "url1",
          imageUrl: "imageUrl1",
        },
      ],
      order: null,
    } as unknown,
  );
});

test("merge multiple resource owners", async (ctx) => {
  ctx.mock.timers.enable({ apis: ["Date"], now });

  const email = "example1@typeblind.com";

  deepEqual(
    (
      await User.ensure({
        raw: {},
        provider: "provider1",
        id: "id1",
        email: email,
        name: "name1",
        url: "url1",
        imageUrl: "imageUrl1",
      })
    ).toJSON(),
    {
      id: 4,
      createdAt: now,
      email: email,
      name: "name1",
      anonymized: 0,
      externalIds: [
        {
          id: 4,
          userId: 4,
          createdAt: now,
          provider: "provider1",
          externalId: "id1",
          name: "name1",
          url: "url1",
          imageUrl: "imageUrl1",
        },
      ],
      // order: null,
    } as unknown,
  );

  deepEqual(
    (
      await User.ensure({
        raw: {},
        provider: "provider2",
        id: "id2",
        email: email,
        name: "name2",
        url: "url2",
        imageUrl: "imageUrl2",
      })
    ).toJSON(),
    {
      id: 4,
      createdAt: now,
      email: email,
      name: "name2",
      anonymized: 0,
      externalIds: [
        {
          id: 4,
          userId: 4,
          createdAt: now,
          provider: "provider1",
          externalId: "id1",
          name: "name1",
          url: "url1",
          imageUrl: "imageUrl1",
        },
        {
          id: 5,
          userId: 4,
          createdAt: now,
          provider: "provider2",
          externalId: "id2",
          name: "name2",
          url: "url2",
          imageUrl: "imageUrl2",
        },
      ],
      order: null,
    } as unknown,
  );
});

test.skip("handle email change", async (ctx) => {
  ctx.mock.timers.enable({ apis: ["Date"], now });

  deepEqual(
    (
      await User.ensure({
        raw: {},
        provider: "provider1",
        id: "id1",
        email: "example1@typeblind.com",
        name: "name1",
        url: "url1",
        imageUrl: "imageUrl1",
      })
    ).toJSON(),
    {
      id: 4,
      createdAt: now,
      email: "example1@typeblind.com",
      name: "name1",
      externalIds: [
        {
          id: 4,
          userId: 4,
          createdAt: now,
          provider: "provider1",
          externalId: "id1",
          name: "name1",
          url: "url1",
          imageUrl: "imageUrl1",
        },
      ],
      order: null,
    } as unknown,
  );

  deepEqual(
    (
      await User.ensure({
        raw: {},
        provider: "provider1",
        id: "id1",
        email: "changed@typeblind.com",
        name: "name1",
        url: "url1",
        imageUrl: "imageUrl1",
      })
    ).toJSON(),
    {
      id: 4,
      createdAt: now,
      email: "changed@typeblind.com",
      name: "name1",
      externalIds: [
        {
          id: 4,
          userId: 4,
          createdAt: now,
          provider: "provider1",
          externalId: "id1",
          name: "name1",
          url: "url1",
          imageUrl: "imageUrl1",
        },
      ],
      order: null,
    } as unknown,
  );
});

test("generates unique name for resource owner", async (ctx) => {
  ctx.mock.timers.enable({ apis: ["Date"], now });

  await User.query().insertGraph({
    email: "example1@typeblind.com",
    name: "name",
    createdAt: now,
  });

  deepEqual(
    (
      await User.ensure({
        raw: {},
        provider: "provider2",
        id: "id2",
        email: "example2@typeblind.com",
        name: "name",
        url: null,
        imageUrl: null,
      })
    ).toJSON(),
    {
      id: 5,
      createdAt: now,
      email: "example2@typeblind.com",
      name: "name1",
      anonymized: 0,
      externalIds: [
        {
          id: 4,
          userId: 5,
          createdAt: now,
          provider: "provider2",
          externalId: "id2",
          name: "name",
          url: null,
          imageUrl: null,
        },
      ],
      // order: null,
    } as unknown,
  );
});

test("make premium user", async (ctx) => {
  ctx.mock.timers.enable({ apis: ["Date"], now });

  const user = await User.query().insertGraph({
    email: "user0@typeblind.com",
    name: "user0",
    externalIds: [],
  });

  like(User.toPublicUser(await User.findById(user.id!), ""), {
    premium: false,
  });

  await user.$relatedQuery("order").insert({
    provider: "paddle",
    id: "order id",
    createdAt: now,
    name: null,
    email: null,
  });

  like(User.toPublicUser(await User.findById(user.id!), ""), {
    premium: true,
  });
});

test("create access token", async (ctx) => {
  ctx.mock.timers.enable({ apis: ["Date"], now });

  // Should create a new access token.

  Random.string = () => "token1";
  equal(await UserLoginRequest.init("example1@typeblind.com"), "token1");
  isNull(await User.findByEmail("example1@typeblind.com"));
  deepEqual(
    (await UserLoginRequest.findByEmail("example1@typeblind.com"))!.toJSON(),
    {
      id: 1,
      email: "example1@typeblind.com",
      accessToken: "token1",
      createdAt: now,
    },
  );

  // Should issue a fresh access token, revoking the previous one.

  Random.string = () => "tokenX";
  equal(await UserLoginRequest.init("example1@typeblind.com"), "tokenX");
  equal(await User.findByEmail("example1@typeblind.com"), null);
  deepEqual(
    (await UserLoginRequest.findByEmail("example1@typeblind.com"))!.toJSON(),
    {
      id: 1,
      email: "example1@typeblind.com",
      accessToken: "tokenX",
      createdAt: now,
    },
  );

  // The link mailed out earlier no longer works.

  isNull(await UserLoginRequest.findByAccessToken("token1"));
});

test("access token expires within an hour", () => {
  // A login link is a bearer credential with no second factor, so the window in
  // which a leaked one still works is kept short.
  equal(UserLoginRequest.expireTime, 3600 * 1000);
});

test("delete expired access token", async (ctx) => {
  ctx.mock.timers.enable({ apis: ["Date"], now });

  Random.string = () => "token1";
  equal(await UserLoginRequest.init("example1@typeblind.com"), "token1");

  isNotNull(await UserLoginRequest.findByEmail("example1@typeblind.com"));
  isNotNull(await UserLoginRequest.findByAccessToken("token1"));

  await UserLoginRequest.deleteExpired(
    now.getTime() + UserLoginRequest.expireTime + 1000,
  );

  isNull(await UserLoginRequest.findByEmail("example1@typeblind.com"));
  isNull(await UserLoginRequest.findByAccessToken("token1"));
});

test("login with a valid access token", async (ctx) => {
  ctx.mock.timers.enable({ apis: ["Date"], now });

  Random.string = () => "token1";

  // Should create a new access token.

  equal(await UserLoginRequest.init("example1@typeblind.com"), "token1");

  // Before the first login.

  isNull(await User.findByEmail("example1@typeblind.com"));
  isNotNull(await UserLoginRequest.findByEmail("example1@typeblind.com"));

  // First login.

  const first = (await UserLoginRequest.login("token1"))!;
  deepEqual(first.user.toJSON(), {
    id: 4,
    createdAt: now,
    email: "example1@typeblind.com",
    name: "example1",
    anonymized: 0,
    externalIds: [],
    order: null,
  } as unknown);
  // This login also signed the person up, which the caller has to be able to
  // tell apart from an ordinary return visit.
  isTrue(first.created);

  // Should create a new user after login, and consume the login request.

  isNotNull(await User.findByEmail("example1@typeblind.com"));
  isNull(await UserLoginRequest.findByEmail("example1@typeblind.com"));

  // Second login with the same token.
  //
  // A login link is valid exactly once. Mail scanners, link previewers and
  // browser prefetch all fetch the URL before the recipient ever clicks it, so
  // a token that survived its first use would routinely be a live credential
  // sitting in somebody else's logs.

  isNull(await UserLoginRequest.login("token1"));

  // The user created by the first login is of course still there.

  isNotNull(await User.findByEmail("example1@typeblind.com"));
});

test("a second login with the same token loses the race", async (ctx) => {
  ctx.mock.timers.enable({ apis: ["Date"], now });

  Random.string = () => "token1";
  await UserLoginRequest.init("example1@typeblind.com");

  // Two requests redeeming one token at the same time — the deletion is what
  // decides, so exactly one of them gets a session.
  const [first, second] = await Promise.all([
    UserLoginRequest.login("token1"),
    UserLoginRequest.login("token1"),
  ]);

  equal([first, second].filter((result) => result != null).length, 1);
});

test("refusing a sign-up leaves the link usable", async (ctx) => {
  ctx.mock.timers.enable({ apis: ["Date"], now });

  Random.string = () => "token1";
  await UserLoginRequest.init("example1@typeblind.com");

  // The guard refuses — too many accounts from this address this hour.
  await rejects(
    UserLoginRequest.login("token1", async () => {
      throw new Error("no more sign-ups");
    }),
  );

  // Nothing may be consumed by a refusal: the account was not created, and the
  // link still works, so the person can simply come back later.
  isNull(await User.findByEmail("example1@typeblind.com"));
  isNotNull(await UserLoginRequest.findByAccessToken("token1"));

  const result = (await UserLoginRequest.login("token1"))!;
  isTrue(result.created);
});

test("signing in again is not a sign-up", async (ctx) => {
  ctx.mock.timers.enable({ apis: ["Date"], now });

  await User.query().insert({
    email: "example1@typeblind.com",
    name: "example1",
  } as User);

  Random.string = () => "token1";
  await UserLoginRequest.init("example1@typeblind.com");

  // The guard must not even be consulted for a returning user.
  let asked = false;
  const result = (await UserLoginRequest.login("token1", async () => {
    asked = true;
  }))!;

  isFalse(result.created);
  isFalse(asked);
});

test("ignore invalid access token", async (ctx) => {
  ctx.mock.timers.enable({ apis: ["Date"], now });

  Random.string = () => "token1";

  isNull(await UserLoginRequest.login("token1"));
  isNull(await UserLoginRequest.login("abc"));
  isNull(await UserLoginRequest.login("xyz"));
});

test("access token should be case-sensitive", async (ctx) => {
  ctx.mock.timers.enable({ apis: ["Date"], now });

  await UserLoginRequest.query().insertGraph({
    email: "test@typeblind.com",
    accessToken: "token",
    createdAt: now,
  });

  isNotNull(await UserLoginRequest.findByAccessToken("token"));
  isNull(await UserLoginRequest.findByAccessToken("TOKEN"));
});

test("load profile owner", async (ctx) => {
  ctx.mock.timers.enable({ apis: ["Date"], now });

  isNull(await User.loadProfileOwner(new PublicId(999)));
  deepEqual(await User.loadProfileOwner(PublicId.of("example1")), {
    id: "example1",
    name: "Example User 1",
    imageUrl: null,
    premium: false,
  });
  deepEqual(await User.loadProfileOwner(new PublicId(1)), {
    id: "55vdtk1",
    name: "externalName1",
    imageUrl: "imageUrl1",
    premium: false,
  });
});

test("convert to user details", async (ctx) => {
  ctx.mock.timers.enable({ apis: ["Date"], now });

  deepEqual((await User.findByEmail("user1@typeblind.com"))?.toDetails(), {
    id: "55vdtk1",
    email: "user1@typeblind.com",
    name: "user1",
    anonymized: false,
    externalId: [
      {
        provider: "provider1",
        id: "externalId1",
        name: "externalName1",
        url: "url1",
        imageUrl: "imageUrl1",
        createdAt: new Date("2001-02-03T04:05:06Z"),
      },
    ],
    order: null,
    createdAt: now,
  });
});

test("make public user for anonymous", (ctx) => {
  ctx.mock.timers.enable({ apis: ["Date"], now });

  deepEqual(User.toPublicUser(null, "hint1"), {
    id: null,
    name: "Suspicious Silverfish",
    imageUrl: null,
  });
  deepEqual(User.toPublicUser(null, "hint2"), {
    id: null,
    name: "Suspicious Skink",
    imageUrl: null,
  });
});

test("make public user from user name", (ctx) => {
  ctx.mock.timers.enable({ apis: ["Date"], now });

  deepEqual(
    User.toPublicUser(
      User.fromJson({
        id: 1,
        email: "email",
        name: "somebody",
        anonymized: 0,
        externalIds: [],
        createdAt: new Date(0),
      }),
      0,
    ),
    {
      id: "55vdtk1",
      name: "somebody",
      imageUrl: null,
      premium: false,
    },
  );
});

test("make public user from external user id", (ctx) => {
  ctx.mock.timers.enable({ apis: ["Date"], now });

  deepEqual(
    User.toPublicUser(
      User.fromJson({
        id: 1,
        email: "email",
        name: "somebody",
        anonymized: 0,
        externalIds: [
          {
            id: 1,
            provider: "provider",
            externalId: "externalId",
            name: null,
            url: null,
            imageUrl: null,
            createdAt: new Date(0),
          },
        ],
        createdAt: new Date(0),
      }),
      0,
    ),
    {
      id: "55vdtk1",
      name: "somebody",
      imageUrl: null,
      premium: false,
    },
  );
  deepEqual(
    User.toPublicUser(
      User.fromJson({
        id: 1,
        email: "email",
        name: "somebody",
        anonymized: 0,
        externalIds: [
          {
            id: 1,
            provider: "provider",
            externalId: "externalId",
            name: "xyz",
            url: "url",
            imageUrl: "imageUrl",
            createdAt: new Date(0),
          },
        ],
        createdAt: new Date(0),
      }),
      0,
    ),
    {
      id: "55vdtk1",
      name: "xyz",
      imageUrl: "imageUrl",
      premium: false,
    },
  );
});

test("make public user with anonymous name", (ctx) => {
  ctx.mock.timers.enable({ apis: ["Date"], now });

  deepEqual(
    User.toPublicUser(
      User.fromJson({
        id: 1,
        email: "email1",
        name: "somebody",
        anonymized: 1,
        externalIds: [],
        createdAt: new Date(0),
      }),
      0,
    ),
    {
      id: "55vdtk1",
      name: "Distinctive Vulture",
      imageUrl: null,
      premium: false,
    },
  );
  deepEqual(
    User.toPublicUser(
      User.fromJson({
        id: 1,
        email: "email2",
        name: "somebody",
        anonymized: 1,
        externalIds: [],
        createdAt: new Date(0),
      }),
      0,
    ),
    {
      id: "55vdtk1",
      name: "Distinctive Wallaby",
      imageUrl: null,
      premium: false,
    },
  );
});

test("parse resource owner", (ctx) => {
  ctx.mock.timers.enable({ apis: ["Date"], now });

  deepEqual(
    User.parseResourceOwner({
      raw: { x: 1 },
      provider: "provider1",
      id: "id1",
      email: "email1",
      name: "name1",
      url: "url1",
      imageUrl: "imageUrl",
    }),
    {
      raw: { x: 1 },
      provider: "provider1",
      id: "id1",
      email: "email1",
      name: "name1",
      url: "url1",
      imageUrl: "imageUrl",
    },
  );
  deepEqual(
    User.parseResourceOwner({
      raw: { x: 1 },
      provider: "provider1",
      id: "id1",
      email: null,
      name: null,
      url: null,
      imageUrl: null,
    }),
    {
      raw: { x: 1 },
      provider: "provider1",
      id: "id1",
      email: null,
      name: null,
      url: null,
      imageUrl: null,
    },
  );
  deepEqual(
    User.parseResourceOwner({
      raw: { x: 1 },
      provider: "provider1",
      id: "id1",
      email: "x".repeat(67),
      name: "x".repeat(33),
      url: "x".repeat(257),
      imageUrl: "x".repeat(257),
    }),
    {
      raw: { x: 1 },
      provider: "provider1",
      id: "id1",
      email: null,
      name: "x".repeat(32),
      url: null,
      imageUrl: null,
    },
  );
});
