import { type Context, type Middleware, type Next } from "@fastr/core";

/**
 * Redirects `/path/` to `/path`, the form every route is registered under.
 *
 * The router matches literal paths, so `/practice/` matched nothing and came
 * back a hard 404 - as did the trailing-slash form of every other page,
 * including `/de/` and the locale-prefixed variants. A trailing slash is not an
 * exotic way to write a URL: people type it, other sites link it, and search
 * engines try it, which is how a set of pages that exist and work ended up
 * filed under "Not found (404)" in Search Console.
 *
 * 301 rather than 308: the two are equivalent for GET and HEAD, which is all
 * that reaches these routes, and 301 is the one every crawler and proxy has
 * understood for decades. The query string is carried across, because dropping
 * it would silently break a shared link.
 *
 * The root `/` is left alone - it is a real route, and stripping its slash
 * would leave an empty path.
 */
export function redirectTrailingSlash(): Middleware<any> {
  return async (ctx: Context, next: Next): Promise<void> => {
    const { method, url } = ctx.request;
    if (method !== "GET" && method !== "HEAD") {
      return next();
    }
    const [path, query] = splitQuery(url);
    if (path.length < 2 || !path.endsWith("/")) {
      return next();
    }
    // Collapse a run of slashes too: "/practice//" is the same mistake twice.
    const stripped = path.replace(/\/+$/, "");
    if (stripped === "") {
      return next();
    }
    ctx.response.redirect(query ? `${stripped}?${query}` : stripped, 301);
  };
}

function splitQuery(url: string): [path: string, query: string | null] {
  const at = url.indexOf("?");
  return at === -1 ? [url, null] : [url.slice(0, at), url.slice(at + 1)];
}
