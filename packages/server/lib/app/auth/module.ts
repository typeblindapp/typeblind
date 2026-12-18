import { type Binder, inject, type Module, provides } from "@fastr/invert";
import { Env } from "@typeblind/config";
import { type AbstractAdapter, GoogleAdapter } from "@typeblind/oauth";

export abstract class AdapterFactory {
  abstract makeAdapter(redirectUri: string): AbstractAdapter;
}

export class AuthModule implements Module {
  configure(binder: Binder) {}

  @provides({ id: AdapterFactory, name: "google", singleton: true })
  provideGoogleAdapter(
    @inject("canonicalUrl") canonicalUrl: string,
  ): AdapterFactory {
    const clientId = Env.getString("AUTH_GOOGLE_CLIENT_ID");
    const clientSecret = Env.getString("AUTH_GOOGLE_CLIENT_SECRET");
    const scope = ["email", "profile"].join(" ");
    return new (class GoogleAdapterFactory extends AdapterFactory {
      makeAdapter(redirectUri: string): AbstractAdapter {
        return new GoogleAdapter({
          clientId,
          clientSecret,
          scope,
          redirectUri: String(new URL(redirectUri, canonicalUrl)),
        });
      }
    })();
  }
}
