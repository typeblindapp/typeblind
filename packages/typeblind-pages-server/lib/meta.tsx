import { type FavIconLink } from "@typeblind/assets";
import { allLocales, defaultLocale, type LocaleId } from "@typeblind/intl";
import { type PageInfo, Pages, usePageData } from "@typeblind/pages-shared";
import { type ReactNode } from "react";
import { useIntl } from "react-intl";

export function Metas({ page }: { readonly page: PageInfo }): ReactNode {
  const { formatMessage } = useIntl();
  return (
    page.meta
      // `og:url` has to name the page it sits on, and the static list cannot:
      // one array is shared by every page. It is emitted from the canonical URL
      // instead, next to <link rel="canonical"> - see CanonicalLink.
      .filter(({ property }) => property !== "og:url")
      .map(({ name, property, content }, index) => {
        if (content != null && typeof content === "object") {
          content = formatMessage(content);
        }
        return (
          <meta key={index} name={name} property={property} content={content} />
        );
      })
  );
}

/**
 * The page's own address, as `<link rel="canonical">` and `og:url`.
 *
 * Without it the same content is reachable at enough addresses to split its
 * ranking: with and without `www` (the former redirects, but links to it
 * exist), and once per locale prefix. The canonical URL is built from
 * `base`, which the server sets from the configured canonical host, so it
 * never points at a redirect.
 */
export function CanonicalLink({
  page,
}: {
  readonly page: PageInfo;
}): ReactNode {
  const { base } = usePageData();
  const { locale } = useIntl();
  return (
    <>
      <link rel="canonical" href={canonicalHref(page, locale, base)} />
      <meta property="og:url" content={canonicalHref(page, locale, base)} />
    </>
  );
}

/**
 * The address this page wants to be indexed under.
 *
 * The page's own localised path in the locales it is indexed in (see
 * `Pages.indexedLocales`), the English original everywhere else. Pointing every
 * locale copy at itself is what told search engines there were dozens of
 * separate pages with the same thin content; pointing them at the original
 * consolidates the signal onto one URL instead of splitting it.
 */
function canonicalHref(page: PageInfo, locale: string, base: string): string {
  const indexedLocale = Pages.indexedLocales(page).includes(locale as LocaleId)
    ? locale
    : defaultLocale;
  return String(new URL(Pages.intlPath(page.path, indexedLocale), base));
}

/**
 * `<meta name="description">`, which the site did not have at all.
 *
 * Search engines fall back to inventing a snippet from page text when it is
 * missing, and on this site there was barely any text to invent one from.
 * `link.title` is already a translated one-line description of the page, so
 * each page describes itself rather than repeating one site-wide sentence;
 * pages without one fall back to the shared `og:description`.
 */
export function DescriptionMeta({
  page,
}: {
  readonly page: PageInfo;
}): ReactNode {
  const { formatMessage } = useIntl();
  const content = pageDescription(page, formatMessage);
  return content ? <meta name="description" content={content} /> : null;
}

/**
 * The page's own one-line description, falling back to the site-wide one.
 *
 * Shared by the `description` meta and the JSON-LD so the two cannot drift.
 * The landing page has no `link.title` - it is the site, not a section of it -
 * and reading only that field left its structured data with no description at
 * all while the meta tag had one.
 */
function pageDescription(
  page: PageInfo,
  formatMessage: (descriptor: any) => string,
): string | null {
  if (page.description) {
    return formatMessage(page.description);
  }
  if (page.link.title) {
    return formatMessage(page.link.title);
  }
  const shared = page.meta.find(
    ({ property }) => property === "og:description",
  )?.content;
  if (typeof shared === "string") {
    return shared;
  }
  return shared != null ? formatMessage(shared) : null;
}

export function AltLangLinks({ page }: { readonly page: PageInfo }): ReactNode {
  const { base } = usePageData();
  if (
    page.meta.some(
      ({ name, content }) =>
        name === "robots" &&
        typeof content === "string" &&
        content.includes("noindex"),
    )
  ) {
    return null;
  }
  // hreflang is a claim that these addresses are the same page written in
  // different languages. Advertising a locale whose canonical points elsewhere
  // contradicts it, and a contradiction is resolved by ignoring both signals.
  // A page indexed in one language has no alternates to announce.
  const locales = Pages.indexedLocales(page);
  if (locales.length < 2) {
    return null;
  }
  return [
    ...locales.map((locale) => ({
      href: String(new URL(Pages.intlPath(page.path, locale), base)),
      rel: "alternate",
      hrefLang: locale,
    })),
    // Without x-default a visitor whose language is not among the alternates
    // gets whichever one the search engine picks, which is arbitrary. This
    // names the unprefixed English page as the fallback for everyone else.
    {
      href: String(new URL(Pages.intlPath(page.path, defaultLocale), base)),
      rel: "alternate",
      hrefLang: "x-default",
    },
  ].map((link) => <link key={link.hrefLang} {...link} />);
}

/**
 * Schema.org description of the site and the trainer, as JSON-LD.
 *
 * Emitted on the landing page only: repeating the same site-level entity on
 * every page adds bytes and tells a crawler nothing it did not already read.
 *
 * Deliberately absent: `aggregateRating` and `review`. Those are what turn a
 * `SoftwareApplication` into a rich result with stars, which is exactly why
 * they are tempting - and there are no ratings, so any number here would be
 * invented. Google treats fabricated review markup as a manual-action offence,
 * and the cost of being caught is the whole site, not this tag.
 */
export function StructuredData({
  page,
}: {
  readonly page: PageInfo;
}): ReactNode {
  const { base } = usePageData();
  const { formatMessage, locale } = useIntl();
  if (page.path !== Pages.landing.path) {
    return null;
  }
  const home = String(new URL(Pages.intlPath(page.path, locale), base));
  const description = pageDescription(page, formatMessage) ?? undefined;
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${home}#website`,
        "url": home,
        "name": "Typeblind",
        "description": description,
        "inLanguage": allLocales,
      },
      {
        "@type": "SoftwareApplication",
        "@id": `${home}#app`,
        "name": "Typeblind",
        "url": home,
        "applicationCategory": "EducationalApplication",
        "operatingSystem": "Any (web browser)",
        "description": description,
        "inLanguage": allLocales,
        // The trainer itself costs nothing; premium is an optional extra and
        // is not what this offer describes.
        "offers": {
          "@type": "Offer",
          "price": "0",
          "priceCurrency": "USD",
        },
      },
    ],
  };
  return (
    <script
      type="application/ld+json"
      // The payload is built here from our own values, never from user input.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export const favIcons: readonly FavIconLink[] = [
  {
    href: "/assets/favicon.svg",
    rel: "icon",
    type: "image/svg+xml",
    sizes: "any",
  },
  {
    href: "/assets/favicon-32x32.png",
    rel: "icon",
    type: "image/png",
    sizes: "32x32",
  },
  {
    href: "/assets/favicon-16x16.png",
    rel: "icon",
    type: "image/png",
    sizes: "16x16",
  },
  {
    href: "/assets/favicon-180x180.png",
    rel: "apple-touch-icon",
    type: "image/png",
    sizes: "180x180",
  },
];
