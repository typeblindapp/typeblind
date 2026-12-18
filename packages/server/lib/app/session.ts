import { type Binder, type Module, provides } from "@fastr/invert";
import { type SessionOptions } from "@fastr/middleware-session";
import { FileStore } from "@fastr/middleware-session-file-store";
import { DataDir, Env } from "@typeblind/config";

export class SessionModule implements Module {
  configure(binder: Binder) {}

  @provides({ id: "sessionOptions", singleton: true })
  provideSessionOptions(dataDir: DataDir): SessionOptions {
    return {
      store: new FileStore({
        directory: dataDir.dataPath("sessions"),
      }),
      rolling: true,
      key: Env.getString("COOKIE_NAME", "session"),
      maxAge: Env.getNumber("COOKIE_MAX_AGE", 1209600), // 14 days in seconds
      // `.typeblind.com`, not `.www.typeblind.com`: the latter scopes the
      // cookie to hosts under `www`, so a session set there is invisible on
      // the canonical host the site actually serves from.
      domain: Env.getString("COOKIE_DOMAIN", ".typeblind.com"),
      path: Env.getString("COOKIE_PATH", "/"),
      httpOnly: Env.getBoolean("COOKIE_HTTP_ONLY", true),
      secure: Env.getBoolean("COOKIE_SECURE", true),
      sameSite: "Lax",
    } as SessionOptions;
  }
}
