import { type BlogGuide } from "@typeblind/pages-shared";

// The blog is a separate app on the same host (loopback-only in production), so
// it is read directly rather than through the public domain and nginx.
const blogUrl = (
  process.env.BLOG_INTERNAL_URL ??
  process.env.BLOG_URL ??
  "http://127.0.0.1:3002"
).replace(/\/+$/, "");

const endpoint = `${blogUrl}/blog/api/guides/latest?limit=10`;
const freshMs = 10 * 60 * 1000;
const retryMs = 60 * 1000;
const timeoutMs = 1500;

let cached: readonly BlogGuide[] = [];
let nextRefresh = 0;
let inflight: Promise<void> | null = null;

/**
 * The latest blog articles for the landing page.
 *
 * A secondary block must never delay or break the page: a stale list is served
 * while a refresh runs, and a failed refresh keeps the last good list.
 */
export async function latestBlogGuides(): Promise<readonly BlogGuide[]> {
  if (Date.now() >= nextRefresh && inflight == null) {
    inflight = refresh().finally(() => {
      inflight = null;
    });
  }
  // Only the very first request waits, so the list is in the HTML crawlers see
  // right after a restart.
  if (cached.length === 0 && inflight != null) {
    await inflight;
  }
  return cached;
}

async function refresh(): Promise<void> {
  try {
    const response = await fetch(endpoint, {
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    cached = parse(await response.json());
    nextRefresh = Date.now() + freshMs;
  } catch (err) {
    console.warn(`Blog feed unavailable at ${endpoint}:`, String(err));
    nextRefresh = Date.now() + retryMs;
  }
}

function parse(json: unknown): readonly BlogGuide[] {
  if (!Array.isArray(json)) {
    return [];
  }
  const guides: BlogGuide[] = [];
  for (const item of json) {
    if (
      item != null &&
      typeof item.url === "string" &&
      typeof item.title === "string"
    ) {
      guides.push({
        url: item.url,
        title: item.title,
        excerpt: typeof item.excerpt === "string" ? item.excerpt : null,
        image: typeof item.image === "string" ? item.image : null,
        imageAlt: typeof item.imageAlt === "string" ? item.imageAlt : null,
        imageWidth:
          typeof item.imageWidth === "number" ? item.imageWidth : null,
        imageHeight:
          typeof item.imageHeight === "number" ? item.imageHeight : null,
      });
    }
  }
  return guides;
}
