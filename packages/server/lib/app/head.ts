import { type Context, type Middleware, type Next } from "@fastr/core";

/**
 * Makes HEAD reach the GET handlers.
 *
 * Every page and API route in this application is registered with `@http.GET`.
 * The router matches on the exact method and has no HEAD fallback, so a HEAD
 * request found no route and came back `405 Method Not Allowed` — including for
 * `/`, which is the first thing a crawler, uptime monitor or link checker
 * reaches for. HTTP requires a resource that answers GET to answer HEAD the
 * same way minus the body, so 405 there is a protocol violation, not a policy.
 *
 * The method is swapped for the duration of the chain and restored on the way
 * out. Restoring matters: the framework decides whether to write a body by
 * reading `req.method` again after all middleware has unwound, so a HEAD that
 * stayed rewritten would answer with a full body.
 */
export function headAsGet(): Middleware<any> {
  return async (ctx: Context, next: Next): Promise<void> => {
    const { req } = ctx.request;
    if (req.method !== "HEAD") {
      return next();
    }
    req.method = "GET";
    try {
      await next();
    } finally {
      req.method = "HEAD";
    }
  };
}
