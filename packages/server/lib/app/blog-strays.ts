import { type Context, type Middleware, type Next } from "@fastr/core";
import { allLocales } from "@typeblind/intl";

/**
 * Sends blog addresses that lost their `/blog` prefix to the blog.
 *
 * The blog is a Next.js app served under `/blog`, and the page data it embeds
 * for client navigation stores link targets without the base path:
 * `"/concepts/wpm"`, `"/topic/getting-started"`, `"/authors/ilya"`, and every
 * article slug. Googlebot reads URLs out of that data, requests them at the
 * root of the site, and files the answers under "Not found (404)" - a few dozen
 * of them so far, for pages that exist one segment deeper.
 *
 * Locale-prefixed `/de/blog` has the same cause on our side: the server-rendered
 * outline used to localise every link, the blog included, and the blog has no
 * locales.
 *
 * Only requests that would otherwise end in a 404 are touched, so no real route
 * can be shadowed. A slug that is not an article either still ends in a 404,
 * one redirect later, from the blog.
 */
export function redirectBlogStrays(): Middleware<any> {
  return async (ctx: Context, next: Next): Promise<void> => {
    await next();
    const { method, url } = ctx.request;
    if (
      (method !== "GET" && method !== "HEAD") ||
      // Nothing answered: the application turns exactly this into its 404
      // after the chain returns, which is why the status is not checked.
      ctx.response.hasStatus ||
      ctx.response.hasBody
    ) {
      return;
    }
    const target = blogTarget(url);
    if (target != null) {
      ctx.response.redirect(target, 301);
    }
  };
}

const locales = new Set<string>(allLocales);

/** Blog sections that are routed one level under `/blog`. */
const sections = new Set(["topic", "concepts", "authors", "series"]);

/** An article slug: lowercase words joined by hyphens, at least two words. */
const slug = /^[a-z0-9]+(?:-[a-z0-9]+)+$/;

export function blogTarget(url: string): string | null {
  const at = url.indexOf("?");
  const path = at === -1 ? url : url.slice(0, at);
  const query = at === -1 ? "" : url.slice(at);
  const parts = path.split("/").slice(1);

  // /de/blog, /de/blog/some-article
  if (parts.length >= 2 && locales.has(parts[0]!) && parts[1] === "blog") {
    return "/" + parts.slice(1).join("/") + query;
  }
  // /concepts, /concepts/wpm, /topic/getting-started, /authors/ilya
  if (parts.length <= 2 && sections.has(parts[0]!)) {
    return "/blog" + path + query;
  }
  // /typing-test-accuracy - a locale such as "pt-br" is a real route and never
  // reaches here as a 404, but it is excluded anyway rather than relied upon.
  if (parts.length === 1 && slug.test(parts[0]!) && !locales.has(parts[0]!)) {
    return "/blog" + path + query;
  }
  return null;
}
