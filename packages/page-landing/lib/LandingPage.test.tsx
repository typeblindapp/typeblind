import { test } from "node:test";
import { render } from "@testing-library/react";
import { FakeIntlProvider } from "@typeblind/intl";
import { type BlogGuide, PageDataContext } from "@typeblind/pages-shared";
import { renderToString } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { equal, includes, isNull } from "rich-assert";
import { LandingPage } from "./LandingPage.tsx";

const guides: BlogGuide[] = [
  {
    url: "https://typeblind.com/blog/typing-test-accuracy",
    title: "Why Your Typing Test Score Changes Every Time You Take One",
    excerpt: "Your fingers didn't change - the math behind the number did.",
    image: "/blog/media/cover-1234abcd.webp",
    imageAlt: "Two typing test results side by side",
    imageWidth: 1376,
    imageHeight: 768,
  },
  {
    url: "https://typeblind.com/blog/dvorak-vs-qwerty-speed",
    title: "Dvorak vs QWERTY: Is Switching Worth It If You Already Type Fast?",
    excerpt: null,
    image: null,
    imageAlt: null,
    imageWidth: null,
    imageHeight: null,
  },
];

function page(latestGuides?: BlogGuide[]) {
  return (
    <PageDataContext.Provider
      value={{
        base: "https://typeblind.com/",
        locale: "en",
        user: null,
        publicUser: { id: null, name: "anon", imageUrl: null },
        settings: null,
        latestGuides,
      }}
    >
      <FakeIntlProvider>
        <MemoryRouter>
          <LandingPage />
        </MemoryRouter>
      </FakeIntlProvider>
    </PageDataContext.Provider>
  );
}

test("links every latest article", () => {
  const r = render(page(guides));

  for (const guide of guides) {
    const link = r.getByText(guide.title).closest("a");
    equal(link?.getAttribute("href"), guide.url);
  }
  equal(
    r.getByText("All articles").closest("a")?.getAttribute("href"),
    "/blog",
  );

  r.unmount();
});

test("omits the section when the blog is unavailable", () => {
  const r = render(page(undefined));

  isNull(r.queryByText("All articles"));

  r.unmount();
});

test("article links are in the server-rendered markup", () => {
  const html = renderToString(page(guides));

  includes(html, 'href="https://typeblind.com/blog/typing-test-accuracy"');
  includes(html, 'src="/blog/media/cover-1234abcd.webp"');
});
