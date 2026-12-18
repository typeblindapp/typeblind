import {
  FavIconAssets,
  ScriptAssets,
  StylesheetAssets,
} from "@typeblind/assets";
import { getDir, type LocaleId } from "@typeblind/intl";
import { HelpPage } from "@typeblind/page-help";
import { HighScoresAbout, HighScoresIntro } from "@typeblind/page-highscores";
import { LandingPage } from "@typeblind/page-landing";
import { LayoutsPage } from "@typeblind/page-layouts";
import { MultiplayerAbout } from "@typeblind/page-multiplayer";
import { PracticeAbout } from "@typeblind/page-practice";
import {
  AboutPage,
  ContactPage,
  PrivacyPolicyPage,
  TermsOfServicePage,
} from "@typeblind/page-static";
import { TypingTestAbout } from "@typeblind/page-typing-test";
import {
  isPremiumUser,
  PageDataScript,
  type PageInfo,
  Pages,
  Root,
  usePageData,
} from "@typeblind/pages-shared";
import { Settings, SettingsContext } from "@typeblind/settings";
import { ThemePrefs, useTheme } from "@typeblind/themes";
import { AdsenseAccountMeta, SetupAds } from "@typeblind/thirdparties";
import { Article } from "@typeblind/widget";
import { type ReactNode } from "react";
import { useIntl } from "react-intl";
import { StaticRouter } from "react-router";
import {
  AltLangLinks,
  CanonicalLink,
  DescriptionMeta,
  favIcons,
  Metas,
  StructuredData,
} from "./meta.tsx";

export function Shell({ page }: { readonly page: PageInfo }) {
  const { publicUser } = usePageData();
  return (
    <Html>
      <Head page={page}>
        {isPremiumUser(publicUser) || (
          // <SetupAds> adds the AdSense script when ads are on (ad consent is
          // collected by Google's certified CMP). The "ads" bundle applies the
          // analytics part of the visitor's cookie decision (GTM, Cloudflare).
          <SetupAds>
            <ScriptAssets entrypoint="ads" />
          </SetupAds>
        )}
      </Head>
      <Body>
        <Content page={page} />
      </Body>
    </Html>
  );
}

function Html({ children }: { readonly children?: ReactNode }) {
  const { locale } = usePageData();
  const theme = useTheme();
  return (
    <html
      lang={locale}
      dir={getDir(locale)}
      prefix="og: http://ogp.me/ns#"
      {...ThemePrefs.dataAttributes(theme)}
    >
      {children}
    </html>
  );
}

function Head({
  page,
  children,
}: {
  readonly page: PageInfo;
  readonly children?: ReactNode;
}) {
  const { formatMessage } = useIntl();
  return (
    <head>
      <meta charSet="UTF-8" />
      <title>{formatMessage(page.title)}</title>
      <StylesheetAssets entrypoint="browser" />
      <FavIconAssets links={favIcons} />
      <CanonicalLink page={page} />
      <DescriptionMeta page={page} />
      <AltLangLinks page={page} />
      <Metas page={page} />
      <StructuredData page={page} />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <AdsenseAccountMeta />
      <PageDataScript />
      <ScriptAssets entrypoint="browser" />
      {children}
    </head>
  );
}

function Body({ children }: { readonly children?: ReactNode }) {
  return (
    <body>
      <Root>{children}</Root>
    </body>
  );
}

/**
 * The markup every visitor receives before the browser bundle takes over.
 *
 * This used to be served only to Googlebot, with everyone else getting a bare
 * spinner. Two things were wrong with that. The check itself never matched -
 * it asked for a header named `UserAgent`, and HTTP calls it `User-Agent`, so
 * `isBot` returned false for Googlebot too and the site shipped an empty body
 * to every crawler on the internet. And the idea was unsound even working:
 * serving crawlers markup that visitors never see is cloaking, and no crawler
 * that skips JavaScript - which is all of the LLM ones - would ever have seen
 * the site either.
 *
 * Rendering the same thing for everyone is safe here because the client mounts
 * with `createRoot().render()`, which replaces the container outright rather
 * than hydrating it. There is no server/client markup to keep in sync, and the
 * text paints before the bundle arrives, which helps LCP rather than hurting
 * it.
 *
 * `StaticRouter` is what lets the real page components render at all: they use
 * `NavLink`, which throws outside a router context.
 */
function Content({ page }: { readonly page: PageInfo }) {
  const { locale } = useIntl();
  return (
    <StaticRouter
      basename={Pages.intlBase(locale)}
      location={Pages.intlPath(page.path, locale)}
    >
      <ServerSettings>
        <PageContent page={page} locale={locale as LocaleId} />
      </ServerSettings>
    </StaticRouter>
  );
}

function PageContent({
  page,
  locale,
}: {
  readonly page: PageInfo;
  readonly locale: LocaleId;
}) {
  switch (page.path) {
    case Pages.landing.path:
      return <LandingPage />;
    case Pages.help.path:
      return <HelpPage />;
    case Pages.layouts.path:
      return <LayoutsPage />;
    case Pages.practice.path:
      // The trainer and the test need JavaScript; the text about each is what
      // the page shows below it, in the locales where it is written.
      return Pages.indexedLocales(page).includes(locale) ? (
        <PracticeAbout />
      ) : (
        <PageOutline page={page} />
      );
    case Pages.typingTest.path:
      return Pages.indexedLocales(page).includes(locale) ? (
        <TypingTestAbout />
      ) : (
        <PageOutline page={page} />
      );
    case Pages.multiplayer.path:
      return Pages.indexedLocales(page).includes(locale) ? (
        <MultiplayerAbout />
      ) : (
        <PageOutline page={page} />
      );
    case Pages.highScores.path:
      // The table itself needs data and JavaScript; the explanation does not.
      return Pages.indexedLocales(page).includes(locale) ? (
        <Article>
          <HighScoresIntro />
          <HighScoresAbout />
        </Article>
      ) : (
        <PageOutline page={page} />
      );
    case Pages.about.path:
      return <AboutPage />;
    case Pages.contact.path:
      return <ContactPage />;
    case Pages.privacyPolicy.path:
      return <PrivacyPolicyPage />;
    case Pages.termsOfService.path:
      return <TermsOfServicePage />;
    default:
      return <PageOutline page={page} />;
  }
}

/**
 * Default settings for pages that read them. The server knows nothing about the
 * visitor's preferences, and the browser bundle replaces this markup with the
 * real page anyway.
 */
function ServerSettings({ children }: { readonly children: ReactNode }) {
  return (
    <SettingsContext.Provider
      value={{ settings: new Settings(), updateSettings: () => {} }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

/**
 * Fallback for pages whose real component is not server-rendered yet: the
 * heading, the one-line description and the site's internal links. Thin, but a
 * crawler gets a topic and a route into the rest of the site instead of an
 * empty div.
 */
function PageOutline({ page }: { readonly page: PageInfo }) {
  const { formatMessage, locale } = useIntl();
  return (
    <>
      <h1>{formatMessage(page.link.label)}</h1>
      {page.link.title && <p>{formatMessage(page.link.title)}</p>}
      <nav>
        <ul>
          {[
            Pages.practice,
            Pages.typingTest,
            Pages.multiplayer,
            Pages.highScores,
            Pages.layouts,
            Pages.help,
            Pages.blog,
          ].map((target, index) => (
            <li key={index}>
              <a
                href={outlineHref(target, locale)}
                title={target.link.title && formatMessage(target.link.title)}
              >
                {formatMessage(target.link.label)}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}

/**
 * Where an outline link points: the address the target is indexed under.
 *
 * The outline is crawler-facing - the browser bundle replaces it - and it
 * stands in on locale copies that canonicalise to English. Linking each item
 * in the visitor's locale sent crawlers to dozens more such copies, all
 * excluded as duplicates or noindex, and to `/de/blog`, which does not exist:
 * the blog is a separate app without locales. The noindex profile is left out
 * for the same reason.
 */
function outlineHref(target: PageInfo, locale: string): string {
  if (target.link.external) {
    return target.path;
  }
  return Pages.indexedLocales(target).includes(locale as LocaleId)
    ? Pages.intlPath(target.path, locale)
    : target.path;
}
