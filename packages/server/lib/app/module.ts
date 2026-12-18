import { Application } from "@fastr/core";
import {
  type Binder,
  Container,
  inject,
  type Module,
  provides,
} from "@fastr/invert";
import { compress } from "@fastr/middleware-compress";
import { conditional } from "@fastr/middleware-conditional";
import { SessionHandler } from "@fastr/middleware-session";
import { staticFiles } from "@fastr/middleware-static-files";
import { Env } from "@typeblind/config";
import { ManifestModule } from "./assets.ts";
import { AuthModule, loadUser, rateLimitApi } from "./auth/index.ts";
import { redirectBlogStrays } from "./blog-strays.ts";
import { cacheControl } from "./cachecontrol.ts";
import { ErrorHandler } from "./error/index.ts";
import { headAsGet } from "./head.ts";
import { securityHeaders } from "./headers.ts";
import { MailModule } from "./mail/index.ts";
import { gameRoutes, mainRoutes } from "./routes.ts";
import { SessionModule } from "./session.ts";
import { redirectTrailingSlash } from "./trailing-slash.ts";

export const kMain = Symbol();
export const kGame = Symbol();

export class ApplicationModule implements Module {
  configure({ load }: Binder) {
    load(new AuthModule());
    load(new MailModule());
    load(new ManifestModule());
    load(new SessionModule());
  }

  @provides({ id: Application, name: kMain, singleton: true })
  provideMain(
    container: Container,
    @inject("publicDir") publicDir: string,
  ): Application {
    return (
      new Application(container, { behindProxy: true })
        .use(ErrorHandler)
        // Ahead of everything that routes or serves, so both the static files
        // and the page routes answer HEAD instead of 405.
        .use(headAsGet())
        // Ahead of the static files, so assets carry the headers too.
        .use(securityHeaders())
        // Before anything that matches a path: the router only knows the
        // slashless form, so "/practice/" has to become "/practice" before it
        // reaches either the static files or the routes.
        .use(redirectTrailingSlash())
        .use(conditional())
        .use(compress())
        // Wraps the static files and the routes, so it sees their 404s and acts
        // on nothing else.
        .use(redirectBlogStrays())
        .use(staticFiles(publicDir, { cacheControl }))
        .use(SessionHandler)
        .use(loadUser())
        // After `loadUser`, so a signed-in caller is counted per account.
        .use(
          rateLimitApi({
            name: "api",
            limit: Env.getInteger("API_RATE_LIMIT", 100),
            windowMs: 60_000,
          }),
        )
        .use(mainRoutes())
    );
  }

  @provides({ id: Application, name: kGame, singleton: true })
  provideGame(container: Container): Application {
    return new Application(container, { behindProxy: true })
      .use(ErrorHandler)
      .use(SessionHandler)
      .use(loadUser())
      .use(gameRoutes());
  }
}
