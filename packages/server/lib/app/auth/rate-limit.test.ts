import { test } from "node:test";
import { type Context } from "@fastr/core";
import { equal, isFalse, isTrue, rejects } from "rich-assert";
import { clientAddress, Counters, rateLimitApi } from "./rate-limit.ts";

const limit = 5;
const window = 60_000;

/** A context just complete enough for the API middleware. */
function fakeApiContext(path: string, user: { id: number } | null) {
  return {
    request: {
      path,
      headers: { get: () => null },
      req: { socket: { remoteAddress: "10.0.0.1" } },
    },
    response: { headers: { set: () => {} } },
    state: { user },
  } as unknown as Context<any>;
}

test("allows the first attempts of a window and rejects the rest", () => {
  const counters = new Counters();
  const t0 = 1_000_000;

  for (let i = 0; i < limit; i++) {
    equal(counters.consume("a", limit, window, t0 + i), 0);
  }

  const retryAfter = counters.consume("a", limit, window, t0 + limit);
  isTrue(retryAfter > 0);
  isTrue(retryAfter <= window / 1000);
});

test("keeps a separate budget per key", () => {
  const counters = new Counters();
  const t0 = 1_000_000;

  for (let i = 0; i < limit; i++) {
    counters.consume("a", limit, window, t0);
  }

  // One client hitting its limit must not lock anybody else out.
  equal(counters.consume("b", limit, window, t0), 0);
});

test("hammering the endpoint does not extend the lockout", () => {
  const counters = new Counters();
  const t0 = 1_000_000;

  for (let i = 0; i < limit + 50; i++) {
    counters.consume("a", limit, window, t0);
  }

  // A fixed window, not a sliding one: the rejected attempts do not push the
  // reset time out, so an honest user who tripped the limit is let back in.
  equal(counters.consume("a", limit, window, t0 + window), 0);
});

test("counts the address the closest proxy vouched for", () => {
  // The client put a forged entry at the front of the list; the proxy appended
  // the address it actually saw. Taking the first entry would let a client pick
  // its own counter key, which is the same as not being limited at all.
  const ctx = {
    request: {
      headers: { get: () => "203.0.113.9, 198.51.100.7" },
      req: { socket: { remoteAddress: "10.0.0.1" } },
    },
  } as unknown as Context;

  equal(clientAddress(ctx), "198.51.100.7");
});

test("falls back to the socket address with no proxy in front", () => {
  const ctx = {
    request: {
      headers: { get: () => null },
      req: { socket: { remoteAddress: "10.0.0.1" } },
    },
  } as unknown as Context;

  equal(clientAddress(ctx), "10.0.0.1");
});

test("the api ceiling counts each account separately", async () => {
  const middleware = rateLimitApi({ name: "t1", limit: 3, windowMs: window });
  let served = 0;
  const next = async () => {
    served += 1;
  };

  const alice = fakeApiContext("/_/sync/settings", { id: 1 });
  for (let i = 0; i < 3; i++) {
    await middleware(alice, next);
  }
  await rejects(async () => await middleware(alice, next));

  // Bob shares Alice's address — a household or a school must not be one
  // budget once we know who is who.
  const bob = fakeApiContext("/_/sync/settings", { id: 2 });
  await middleware(bob, next);

  equal(served, 4);
});

test("the api ceiling leaves pages and assets alone", async () => {
  const middleware = rateLimitApi({ name: "t2", limit: 1, windowMs: window });
  let served = 0;
  const next = async () => {
    served += 1;
  };

  // One page load legitimately pulls dozens of files.
  const page = fakeApiContext("/practice", null);
  for (let i = 0; i < 20; i++) {
    await middleware(page, next);
  }

  equal(served, 20);
});

test("a limit of zero switches the ceiling off", async () => {
  const middleware = rateLimitApi({ name: "t3", limit: 0, windowMs: window });
  let served = 0;
  const next = async () => {
    served += 1;
  };

  const ctx = fakeApiContext("/_/sync/settings", { id: 1 });
  for (let i = 0; i < 50; i++) {
    await middleware(ctx, next);
  }

  equal(served, 50);
});

test("anonymous callers are counted by address", async () => {
  const middleware = rateLimitApi({ name: "t4", limit: 2, windowMs: window });
  let served = 0;
  const next = async () => {
    served += 1;
  };

  const ctx = fakeApiContext("/_/high-scores", null);
  await middleware(ctx, next);
  await middleware(ctx, next);
  await rejects(async () => await middleware(ctx, next));

  equal(served, 2);
  isFalse(served > 2);
});
