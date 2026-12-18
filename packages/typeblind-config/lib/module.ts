import { type Binder, type Module } from "@fastr/invert";
import Knex from "knex";
import { Env } from "./env.ts";
import { makeKnex } from "./knex.ts";

export class ConfigModule implements Module {
  configure({ bind }: Binder): void {
    bind(Knex).toValue(makeKnex());
    bind("dataDir").toValue(
      Env.getPath("DATA_DIR", "/var/lib/typeblind"), //
    );
    bind("publicDir").toValue(
      Env.getPath("PUBLIC_DIR", "/opt/typeblind/public"), //
    );
    bind("canonicalUrl").toValue(
      // No `www`: this value is the canonical URL, and the `www` host answers
      // 301. It also seeds `base`, from which every canonical link, hreflang
      // and og:url is built - a redirecting host there would put a redirect
      // inside the tags that exist to resolve duplicates.
      Env.getString("APP_URL", "https://typeblind.com/"), //
    );
  }
}
