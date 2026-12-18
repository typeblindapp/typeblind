import { AbstractAdapter } from "../../adapter.ts";
import { type ResourceOwner } from "../../resource-owner.ts";
import { type ClientConfig } from "../../types.ts";
import { type GoogleProfileResponse } from "./types.ts";

const authorizationUri = "https://accounts.google.com/o/oauth2/v2/auth";
const tokenUri = "https://oauth2.googleapis.com/token";
const profileUri = "https://openidconnect.googleapis.com/v1/userinfo";

export class GoogleAdapter extends AbstractAdapter {
  constructor(config: ClientConfig) {
    super(config, { authorizationUri, tokenUri, profileUri });
  }

  protected override parseProfileResponse(
    response: GoogleProfileResponse,
  ): ResourceOwner<GoogleProfileResponse> {
    const { sub, name, picture, email, email_verified } = response;
    return {
      raw: response,
      provider: "google",
      id: sub,
      // An unverified address proves nothing about who is signing in. Accounts
      // are matched to each other by e-mail alone, so accepting one would let
      // anybody who can claim `victim@example.com` at the provider — without
      // ever receiving mail at it — sign straight into the existing account
      // that owns that address here.
      email: (email_verified && email) || null,
      name: name || null,
      url: null,
      imageUrl: picture || null,
    };
  }
}
