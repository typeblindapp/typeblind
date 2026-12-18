import { test } from "node:test";
import { Manifest, ManifestContext } from "@typeblind/assets";
import { FakeIntlProvider, type LocaleId } from "@typeblind/intl";
import { PageDataContext, type PageInfo, Pages } from "@typeblind/pages-shared";
import { load } from "cheerio";
import { renderToStaticMarkup } from "react-dom/server";
import { IntlProvider } from "react-intl";
import { equal, isTrue } from "rich-assert";
import { Shell } from "./Shell.tsx";

/*
 * There used to be a third test here, "render for a bot", which passed a fake
 * user-agent header and asserted that a crawler - and only a crawler - got a
 * <nav>. It passed against code that could never work in production: the fake
 * stored header names as `name.toLowerCase()`, so a lookup of `UserAgent`
 * found the entry, while Node stores the header as `user-agent` and the same
 * lookup returns null. The fake had been shaped to fit the bug, so the suite
 * stayed green while every crawler on the internet received an empty body.
 *
 * The bot branch is gone - every visitor now gets the same server-rendered
 * markup - and with it the header fake. Nothing here mocks transport any more,
 * which is the point: there is no longer a code path that only a crawler sees.
 *
 * The other two tests asserted that the markup mentioned "google" and
 * "cloudflare". Those had been failing since the analytics tags moved out of
 * the SSR head and into the consent-gated browser bundle; nothing server-side
 * names either vendor any more. They are replaced below by a check of the one
 * thing the shell still decides: whether the ads entry point is linked at all.
 */

test("render", () => {
  const $ = render(Pages.profile);

  // Not server-rendered yet, so the outline stands in: heading, description
  // and the links into the rest of the site.
  equal($("h1").length, 1);
  equal($("nav").length, 1);
  isTrue($(`a[href="${Pages.help.path}"]`).length > 0);
});

test("link the ads bundle for a free account", () => {
  const $ = render(Pages.practice);

  equal($('script[src="/assets/ads.js"]').length, 1);
});

test("omit the ads bundle for a premium account", () => {
  const $ = render(Pages.practice, { premium: true });

  equal($('script[src="/assets/ads.js"]').length, 0);
});

test("render the landing page itself", () => {
  const $ = render(Pages.landing);

  // The real component, not the outline: its copy has to reach crawlers that
  // never run JavaScript, which is every LLM one.
  isTrue($("h1").text().length > 0);
  isTrue($.html().includes("Adaptive lessons"));
  // NavLink renders nothing outside a router context, so a resolved href is
  // what proves StaticRouter wrapped it.
  isTrue($(`a[href="${Pages.practice.path}"]`).length > 0);
});

test("render the real help and layouts pages", () => {
  isTrue(render(Pages.help)("h1").text().includes("How TypeBlind works"));
  isTrue(render(Pages.layouts).html().includes("home row"));
});

test("render the text about the trainer and the layouts", () => {
  equal(
    render(Pages.practice)("h1").text(),
    "Touch typing practice that adapts to you",
  );
  isTrue(render(Pages.layouts)("table td").text().includes("70.0%"));
});

test("render the text about the typing test", () => {
  const $ = render(Pages.typingTest);

  equal($("h1").text(), "Free typing speed test");
  isTrue($("h2").length >= 5);
  isTrue($('a[href="/blog/typing-test-accuracy"]').length > 0);
});

test("fall back to the outline where the text is not written yet", () => {
  const $ = render(Pages.typingTest, { locale: "de" });

  equal($("h2").length, 0);
  equal($("nav").length, 1);
});

test("one description and a search title for a tool page", () => {
  const $ = render(Pages.typingTest);

  equal($('meta[name="description"]').length, 1);
  isTrue($("title").text().startsWith("Typing Speed Test"));
});

test("a tool page in another locale defers to the English one", () => {
  const $ = render(Pages.typingTest, { locale: "de" });

  equal(
    $('link[rel="canonical"]').attr("href"),
    "https://typeblind.com/typing-test",
  );
  equal($('link[rel="alternate"][hreflang]').length, 0);
});

test("the landing page keeps its translated alternates", () => {
  const $ = render(Pages.landing, { locale: "de" });

  equal($('link[rel="canonical"]').attr("href"), "https://typeblind.com/de");
  equal($('link[rel="alternate"][hreflang]').length, 11 + 1);
});

function render(
  page: PageInfo,
  {
    premium = false,
    locale = "en",
  }: { premium?: boolean; locale?: LocaleId } = {},
) {
  const intl =
    locale === "en" ? (
      <FakeIntlProvider>
        <Shell page={page} />
      </FakeIntlProvider>
    ) : (
      <IntlProvider locale={locale} timeZone="UTC" onError={() => {}}>
        <Shell page={page} />
      </IntlProvider>
    );
  return load(
    renderToStaticMarkup(
      <ManifestContext.Provider value={Manifest.fake}>
        <PageDataContext.Provider
          value={{
            base: "https://typeblind.com/",
            locale,
            user: null,
            publicUser: premium
              ? { id: "abc", name: "name", imageUrl: null, premium: true }
              : { id: null, name: "name", imageUrl: null },
            settings: null,
          }}
        >
          {intl}
        </PageDataContext.Provider>
      </ManifestContext.Provider>,
    ),
  );
}
