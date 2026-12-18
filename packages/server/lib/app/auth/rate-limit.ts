import cluster from "node:cluster";
import { type Context, type Middleware, type Next } from "@fastr/core";
import { HttpError } from "@fastr/errors";
import { Env } from "@typeblind/config";
import { Logger } from "@typeblind/logger";
import { type AuthState } from "./types.ts";

export type RateLimitOptions = {
  /** Distinguishes one limited endpoint from another. */
  readonly name: string;
  /** Attempts allowed per window. */
  readonly limit: number;
  /** Window length in milliseconds. */
  readonly windowMs: number;
};

/**
 * Fixed-window attempt counters.
 *
 * A rejected attempt still increments the counter but never pushes the reset
 * time out, so hammering the endpoint cannot extend the lockout — and an honest
 * user who tripped the limit is always let back in within one window.
 */
export class Counters {
  readonly #counters = new Map<string, { count: number; resetAt: number }>();
  #nextSweep = 0;

  /** Records an attempt. Returns seconds to wait, or `0` when allowed. */
  consume(key: string, limit: number, windowMs: number, now: number): number {
    this.#sweep(now, windowMs);
    const counter = this.#counters.get(key);
    if (counter == null || now >= counter.resetAt) {
      this.#counters.set(key, { count: 1, resetAt: now + windowMs });
      return 0;
    }
    counter.count += 1;
    if (counter.count > limit) {
      return Math.max(1, Math.ceil((counter.resetAt - now) / 1000));
    }
    return 0;
  }

  /** Drops elapsed windows, so idle keys do not accumulate forever. */
  #sweep(now: number, windowMs: number): void {
    if (now < this.#nextSweep) {
      return;
    }
    this.#nextSweep = now + windowMs;
    for (const [key, { resetAt }] of this.#counters) {
      if (now >= resetAt) {
        this.#counters.delete(key);
      }
    }
  }
}

const channel = "rate-limit";

type ConsumeRequest = {
  readonly channel: typeof channel;
  readonly id: number;
  readonly key: string;
  readonly limit: number;
  readonly windowMs: number;
};

type ConsumeReply = {
  readonly channel: typeof channel;
  readonly id: number;
  readonly retryAfter: number;
};

const localCounters = new Counters();

/**
 * Counts attempts on behalf of the worker processes.
 *
 * The server runs several forked HTTP workers and the kernel spreads incoming
 * connections across them, so counters kept inside a worker would let through
 * the configured limit *times the number of workers*. Keeping the counters in
 * the primary process makes the limit mean what it says.
 *
 * Call once in the primary, before forking.
 */
export function serveRateLimits(): void {
  const counters = new Counters();
  cluster.on("message", (worker, message: any) => {
    if (message?.channel === channel) {
      const { id, key, limit, windowMs } = message as ConsumeRequest;
      worker.send({
        channel,
        id,
        retryAfter: counters.consume(key, limit, windowMs, Date.now()),
      } satisfies ConsumeReply);
    }
  });
}

const pending = new Map<number, (retryAfter: number) => void>();
let nextId = 1;
let subscribed = false;

/** How long to wait for the primary before giving up on counting. */
const replyTimeout = 1000;

function consume(
  key: string,
  limit: number,
  windowMs: number,
): Promise<number> {
  const send = process.send?.bind(process);
  if (send == null) {
    // Not forked — a single process (tests, `npm start` in development) counts
    // for itself.
    return Promise.resolve(
      localCounters.consume(key, limit, windowMs, Date.now()),
    );
  }
  if (!subscribed) {
    subscribed = true;
    process.on("message", (message: any) => {
      if (message?.channel === channel) {
        const { id, retryAfter } = message as ConsumeReply;
        pending.get(id)?.(retryAfter);
        pending.delete(id);
      }
    });
  }
  const id = nextId++;
  return new Promise<number>((resolve) => {
    const timer = setTimeout(() => {
      if (pending.delete(id)) {
        // Losing the counter must not lock everybody out of logging in.
        Logger.warn("Rate limiter did not answer, allowing the request");
        resolve(0);
      }
    }, replyTimeout);
    timer.unref?.();
    pending.set(id, (retryAfter) => {
      clearTimeout(timer);
      resolve(retryAfter);
    });
    send({ channel, id, key, limit, windowMs } satisfies ConsumeRequest);
  });
}

let trustedHeader: string | null = null;

/**
 * The address to count attempts against.
 *
 * Behind a proxy the socket address belongs to the proxy and every visitor
 * would share one counter — which would not merely weaken the limit, it would
 * hand any single client the power to lock the whole site out of signing in.
 * The application already declares itself to be behind a proxy (it takes its
 * own origin from `X-Forwarded-Host`), so the forwarding header is the default.
 *
 * Of a comma separated list the LAST entry is used. That is the one appended by
 * the proxy closest to us, describing whoever actually connected to it;
 * everything to its left was supplied by the client and is forgeable. This
 * holds for exactly one trusted hop. Behind Cloudflare, or behind two proxies,
 * set `TRUSTED_CLIENT_IP_HEADER` (`cf-connecting-ip`) to the header whose value
 * the closest trusted hop controls.
 */
export function clientAddress(ctx: Context): string {
  trustedHeader ??= Env.getString(
    "TRUSTED_CLIENT_IP_HEADER",
    "x-forwarded-for",
  ).toLowerCase();
  if (trustedHeader !== "") {
    const value = ctx.request.headers.get(trustedHeader);
    if (value != null) {
      const list = value.split(",");
      const address = list[list.length - 1].trim();
      if (address !== "") {
        return address;
      }
    }
  }
  return ctx.request.req.socket.remoteAddress ?? "unknown";
}

function tooManyRequests(retryAfter: number): HttpError {
  return new HttpError(429, "Too many requests", {
    description:
      "Too many attempts were made from your address. " +
      `Please wait ${retryAfter} seconds and try again.`,
  });
}

/**
 * Limits how often one client may call the decorated handler.
 *
 * Authentication endpoints are the ones worth limiting: they let an
 * unauthenticated caller guess credentials and send mail to other people's
 * inboxes, both of which are cheap to automate.
 */
export function rateLimit({
  name,
  limit,
  windowMs,
}: RateLimitOptions): Middleware<any> {
  return async (ctx: Context, next: Next): Promise<void> => {
    const retryAfter = await consume(
      `${name}:ip:${clientAddress(ctx)}`,
      limit,
      windowMs,
    );
    if (retryAfter > 0) {
      ctx.response.headers.set("Retry-After", String(retryAfter));
      throw tooManyRequests(retryAfter);
    }
    await next();
  };
}

/**
 * A ceiling on how hard one caller may drive the JSON API.
 *
 * This is not about guessing credentials, it is about a client — a broken one
 * as often as a hostile one — turning a sync loop into a flood. Signed-in
 * callers are counted per account rather than per address, so that a household
 * or a school behind one address is not one shared budget; anonymous callers
 * fall back to the address, which is all there is to go on.
 *
 * Only the `/_/` API is counted. Pages and static assets are not: one page load
 * legitimately pulls dozens of files, and they are served before this runs.
 */
export function rateLimitApi({
  name,
  limit,
  windowMs,
}: RateLimitOptions): Middleware<any> {
  return async (ctx: Context<AuthState>, next: Next): Promise<void> => {
    // A limit of zero switches the ceiling off. The test suite drives the API
    // hard from a single address on purpose, and a shared counter would make
    // unrelated tests fail as the suite grows.
    if (limit <= 0 || !ctx.request.path.startsWith("/_/")) {
      await next();
      return;
    }
    const user = ctx.state.user;
    const key =
      user != null
        ? `${name}:user:${user.id}`
        : `${name}:ip:${clientAddress(ctx)}`;
    const retryAfter = await consume(key, limit, windowMs);
    if (retryAfter > 0) {
      ctx.response.headers.set("Retry-After", String(retryAfter));
      throw tooManyRequests(retryAfter);
    }
    await next();
  };
}

/**
 * Limits attempts against a second dimension the middleware cannot see, because
 * it is inside the request body — chiefly the target e-mail address.
 *
 * Counting addresses matters independently of counting clients: without it,
 * anybody with a handful of IP addresses can bury a chosen inbox in login mail
 * that appears to come from us.
 */
export async function checkRateLimit(
  ctx: Context,
  { name, limit, windowMs }: RateLimitOptions,
  value: string,
): Promise<void> {
  const retryAfter = await consume(`${name}:${value}`, limit, windowMs);
  if (retryAfter > 0) {
    ctx.response.headers.set("Retry-After", String(retryAfter));
    throw tooManyRequests(retryAfter);
  }
}
