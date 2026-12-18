import { type Context, type Middleware, type Next } from "@fastr/core";

/**
 * Baseline response headers the application was serving none of.
 *
 * What is deliberately NOT here is a full Content-Security-Policy. The pages
 * carry inline scripts by design — the page-data bootstrap and the tag manager
 * — so a script policy would have to allow `unsafe-inline` to keep working,
 * which buys nothing, or be built around nonces, which is a real change to how
 * pages are rendered. The directives below are the ones that cost nothing and
 * break nothing:
 *
 *   - `frame-ancestors 'none'` — the modern spelling of X-Frame-Options, and
 *     unlike it, honoured for nested frames. Nothing here is meant to be framed
 *     by anyone.
 *   - `base-uri 'none'` — an injected `<base>` tag can silently repoint every
 *     relative URL on the page, including script sources.
 *   - `form-action 'self'` — keeps an injected form from posting elsewhere.
 *
 * `X-Frame-Options` is sent alongside for browsers that predate
 * `frame-ancestors`.
 */
export function securityHeaders(): Middleware<any> {
  return async (ctx: Context, next: Next): Promise<void> => {
    await next();
    const { headers } = ctx.response;
    headers.set(
      "Content-Security-Policy",
      "frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
    );
    headers.set("X-Frame-Options", "DENY");
    // Stops a browser from second-guessing a declared content type, which is
    // how a served asset ends up executing as script.
    headers.set("X-Content-Type-Options", "nosniff");
    // A sign-in link is a URL that IS a credential. Never hand a full URL to
    // another origin.
    headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
    // Only meaningful, and only honoured, over https — and asserting it over
    // plain http on a developer's machine would pin that machine to https.
    if (ctx.request.protocol === "https") {
      headers.set("Strict-Transport-Security", "max-age=31536000");
    }
  };
}
