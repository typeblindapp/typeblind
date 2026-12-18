import { statSync } from "node:fs";
import { join } from "node:path";
import { controller, http } from "@fastr/controller";
import { Context } from "@fastr/core";
import { inject, injectable } from "@fastr/invert";
import { defaultLocale } from "@typeblind/intl";
import { Pages } from "@typeblind/pages-shared";
import { js2xml } from "xml-js";

@injectable()
@controller()
export class Controller {
  readonly #body: string;
  readonly #llms: string;

  constructor(
    @inject("canonicalUrl") canonicalUrl: string,
    @inject("publicDir") publicDir: string,
  ) {
    this.#body = generateSitemapXml(canonicalUrl, publicDir);
    this.#llms = generateLlmsTxt(canonicalUrl);
  }

  @http.GET("/sitemap.xml")
  async get(ctx: Context) {
    ctx.response.body = this.#body;
    ctx.response.type = "application/xml";
  }

  /**
   * A plain-text map of the site for language models (llmstxt.org).
   *
   * Assistants that answer questions about a product read a page, not a
   * sitemap, and they do not run JavaScript. This gives them the shape of the
   * site and one honest sentence per section in the format they now look for
   * by convention. The blog runs on a separate engine and publishes its own,
   * which is linked from here rather than duplicated.
   */
  @http.GET("/llms.txt")
  async llms(ctx: Context) {
    ctx.response.body = this.#llms;
    ctx.response.type = "text/plain";
  }

  // Note: /robots.txt is served as a static file from root/public/robots.txt
  // (the static-file middleware takes precedence over routes), so it is not
  // handled here. Update that file to change crawler rules or sitemap links.
}

export function generateLlmsTxt(canonicalUrl: string): string {
  const url = (path: string): string => String(new URL(path, canonicalUrl));
  const line = (path: string, label: string, what: string): string =>
    `- [${label}](${url(path)}): ${what}`;
  return [
    "# Typeblind",
    "",
    "> A touch-typing trainer that builds each lesson from the keys you keep",
    "> getting wrong, so practice targets your own weak spots instead of",
    "> drilling the whole keyboard evenly. Free to use, no account required to",
    "> start, 32 languages and over 90 keyboard layouts.",
    "",
    "## Pages",
    "",
    line(
      "/practice",
      "Practice",
      "the trainer itself - adaptive lessons that adjust to the keys slowing you down",
    ),
    line(
      "/typing-test",
      "Typing test",
      "a timed test reporting words per minute and accuracy",
    ),
    line(
      "/multiplayer",
      "Multiplayer",
      "live typing races against other people",
    ),
    line("/high-scores", "High scores", "fastest recorded results"),
    line(
      "/layouts",
      "Keyboard layouts",
      "comparison of layouts including QWERTY, Dvorak and Colemak",
    ),
    line("/help", "Help", "how the lessons, the metrics and the settings work"),
    "",
    "## Writing",
    "",
    line(
      "/blog",
      "Guides",
      "long-form articles on technique, speed, ergonomics and layouts",
    ),
    `- [Blog index for language models](${url("/blog/llms.txt")}): the blog runs on a separate engine and publishes its own map`,
    "",
    "## About",
    "",
    line(
      "/about",
      "About",
      "what TypeBlind is, who it is for and how it is funded",
    ),
    line("/contact", "Contact", "how to reach us"),
    line("/terms-of-service", "Terms of service", "terms of use"),
    line("/privacy-policy", "Privacy policy", "what is stored and why"),
    "",
  ].join("\n");
}

/**
 * The date the running build was produced, as `YYYY-MM-DD`.
 *
 * Taken from the mtime of the asset manifest, which the bundler rewrites on
 * every build and nothing touches in between. Server start time would have
 * been the easy answer and the wrong one: it moves on every restart, and a
 * `lastmod` that claims a change where there was none is one search engines
 * learn to ignore. Falls back to omitting the field entirely rather than
 * guessing.
 */
function buildDate(publicDir: string): string | null {
  try {
    return statSync(join(publicDir, "assets", "manifest.json"))
      .mtime.toISOString()
      .slice(0, 10);
  } catch {
    return null;
  }
}

export function generateSitemapXml(
  canonicalUrl: string,
  publicDir: string | null = null,
): any {
  const lastmod = publicDir ? buildDate(publicDir) : null;
  const makeUrl = (path: string): string => {
    return String(new URL(path, canonicalUrl));
  };
  const url: unknown[] = [];
  for (const page of [
    Pages.landing,
    Pages.practice,
    Pages.help,
    Pages.highScores,
    Pages.layouts,
    Pages.multiplayer,
    Pages.typingTest,
    Pages.about,
    Pages.contact,
  ]) {
    // Only the locales the page is indexed in (see `Pages.indexedLocales`): the
    // rest canonicalise to the English page, and a sitemap entry for a URL that
    // canonicalises elsewhere asks a crawler to index a page that has already
    // said it is a copy. The sitemap and the page <head> have to agree - a
    // contradiction is a signal search engines resolve by ignoring both.
    const sortedLocales = [
      ...new Set([defaultLocale, ...Pages.indexedLocales(page)]),
    ];
    for (const locale of sortedLocales) {
      const alternate: any[] = [];
      if (sortedLocales.length > 1) {
        for (const alternateLocale of sortedLocales) {
          alternate.push({
            _attributes: {
              rel: "alternate",
              hreflang: alternateLocale,
              href: makeUrl(Pages.intlPath(page.path, alternateLocale)),
            },
          });
        }
        // Without x-default a visitor whose language is not among the
        // alternates gets whichever one the search engine feels like.
        alternate.push({
          _attributes: {
            rel: "alternate",
            hreflang: "x-default",
            href: makeUrl(Pages.intlPath(page.path, defaultLocale)),
          },
        });
      }
      url.push({
        loc: { _text: makeUrl(Pages.intlPath(page.path, locale)) },
        ...(alternate.length > 0 ? { "xhtml:link": alternate } : null),
        // A crawler uses `lastmod` to decide what is worth re-fetching. These
        // pages are part of the application rather than documents with their
        // own edit history, so the closest honest answer is the build: their
        // markup changes exactly when a new build ships.
        ...(lastmod ? { lastmod: { _text: lastmod } } : null),
      });
    }
  }
  return js2xml(
    {
      _declaration: {
        _attributes: {
          version: "1.0",
          encoding: "utf-8",
        },
      },
      urlset: {
        _attributes: {
          "xmlns": "http://www.sitemaps.org/schemas/sitemap/0.9",
          "xmlns:xhtml": "http://www.w3.org/1999/xhtml",
        },
        url,
      },
    },
    {
      compact: true,
      spaces: 2,
    },
  );
}
