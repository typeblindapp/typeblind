import {
  body,
  controller,
  http,
  pathParam,
  queryParam,
  use,
} from "@fastr/controller";
import { Context } from "@fastr/core";
import {
  ApplicationError,
  BadRequestError,
  ForbiddenError,
} from "@fastr/errors";
import { inject, injectable } from "@fastr/invert";
import { type RouterState } from "@fastr/middleware-router";
import { randomString, type SessionState } from "@fastr/middleware-session";
import { Env } from "@typeblind/config";
import { User, UserLoginRequest } from "@typeblind/database";
import { Logger } from "@typeblind/logger";
import { type AbstractAdapter } from "@typeblind/oauth";
import { z } from "zod";
import { Mailer } from "../mail/index.ts";
import { messageWithLink } from "./email.ts";
import { pAdapter } from "./pipe.ts";
import { checkRateLimit, clientAddress, rateLimit } from "./rate-limit.ts";
import { type AuthState } from "./types.ts";
import { zod } from "./zod.ts";

const jsonOpts = { maxLength: 4096 };

/**
 * Asking for a login link sends mail to an address the caller chose, and
 * redeeming one is an unauthenticated guess at a credential. Both are worth
 * only a few attempts a minute from any one client.
 */
const registerEmailLimit = {
  name: "register-email",
  limit: 5,
  windowMs: 60_000,
} as const;

const loginLimit = {
  name: "login",
  limit: 5,
  windowMs: 60_000,
} as const;

/**
 * How many accounts one address may bring into existence per hour.
 *
 * Deliberately separate from, and far tighter than, the limit on signing in:
 * a person signs in from the same address every day, but creates an account
 * once. Note that an address is a blunt instrument for this — a school or an
 * office behind one address shares the budget, so `SIGN_UP_LIMIT` can raise it.
 */
const signUpLimit = {
  name: "sign-up",
  limit: Env.getInteger("SIGN_UP_LIMIT", 3),
  windowMs: 3600_000,
} as const;

const TCreateToken = z.object({
  // The 64 is the width of the `email` column, in both `user` and
  // `user_login_request`. Without it a longer address passes validation here
  // and fails inside the insert, turning a typo into a 500 with no explanation
  // for the person who made it.
  email: z.string().min(1).max(64).email(),
});
type TCreateToken = z.infer<typeof TCreateToken>;
const PCreateToken = zod(TCreateToken, () => {
  throw new ApplicationError("Invalid e-mail address");
});

const TPatchAccount = z.object({
  anonymized: z.boolean(),
});
type TPatchAccount = z.infer<typeof TPatchAccount>;
const PPatchAccount = zod(TPatchAccount, () => {
  throw new ApplicationError("Invalid request");
});

@injectable()
@controller()
export class Controller {
  constructor(
    @inject("canonicalUrl") readonly canonicalUrl: string,
    readonly mailer: Mailer,
  ) {}

  @http.GET({ name: "oauth-init", path: "/auth/oauth-init/{adapter}" })
  async oAuthInit(
    ctx: Context<RouterState & SessionState & AuthState>,
    @pathParam("adapter", pAdapter) adapter: AbstractAdapter,
  ) {
    const state = randomString(20);
    ctx.state.session.start();
    ctx.state.session.set("authState", state);
    ctx.response.redirect(adapter.getAuthorizationUrl({ state }));
  }

  @http.GET({ name: "oauth-callback", path: "/auth/oauth-callback/{adapter}" })
  async oAuthCallback(
    ctx: Context<RouterState & SessionState & AuthState>,
    @pathParam("adapter", pAdapter) adapter: AbstractAdapter,
    @queryParam("code", zod(z.string().min(1))) code: string,
    @queryParam("state", zod(z.string().min(1))) state: string,
  ) {
    const authState = ctx.state.session.pull("authState");
    ctx.state.session.destroy();
    if (state === authState) {
      const token = await adapter.getAccessToken({ code });
      const resourceOwner = await adapter.getProfile(token);
      if (resourceOwner.email == null) {
        // Either the provider gave us no address, or it gave us one it has not
        // verified. Accounts here are matched by address alone, so an
        // unverified one cannot be allowed to claim an existing account.
        throw new ForbiddenError("Cannot sign in", {
          description:
            "Your account with this sign-in provider has no confirmed e-mail address, " +
            "so we cannot tell which account it belongs to. " +
            "Please confirm your e-mail address with the provider, " +
            "or sign in with an e-mail login link instead.",
        });
      }
      const user = await User.ensure(resourceOwner);
      ctx.state.session.start();
      ctx.state.session.set("userId", user.id!);
      ctx.response.redirect("/account");
    } else {
      throw new BadRequestError();
    }
  }

  @use(rateLimit(registerEmailLimit))
  @http.POST({ name: "create-token", path: "/auth/login/register-email" })
  async createToken(
    ctx: Context<RouterState & SessionState & AuthState>,
    @body.json(PCreateToken, jsonOpts) { email }: TCreateToken,
  ) {
    // The middleware above counts per client; this counts per target inbox, so
    // a caller with many addresses still cannot flood one victim with mail.
    await checkRateLimit(ctx, registerEmailLimit, email.toLowerCase());
    const token = String(await UserLoginRequest.init(email));
    const link = String(
      new URL(ctx.state.router.makePath("login", { token }), this.canonicalUrl),
    );
    try {
      await this.mailer.sendMail(messageWithLink({ email, link }));
    } catch (err: any) {
      Logger.warn(err, "Error sending e-mail message to '%s'", email);
      throw new ApplicationError("Error sending e-mail message");
    }
    ctx.response.body = { email };
  }

  @use(rateLimit(loginLimit))
  @http.GET({ name: "login", path: "/login/{token}" })
  async loginWithToken(
    ctx: Context<RouterState & SessionState & AuthState>,
    @pathParam("token", zod(z.string().min(1))) token: string,
  ) {
    ctx.state.session.destroy();
    // Signing in again is an everyday act; bringing a new account into
    // existence is the one worth rationing, so it is counted separately and far
    // more tightly. The guard runs before the token is spent, so a refusal
    // leaves the link usable once the hour is up.
    const result = await UserLoginRequest.login(token, async () => {
      await checkRateLimit(ctx, signUpLimit, clientAddress(ctx));
    });
    if (result != null) {
      const { user } = result;
      ctx.state.session.start();
      ctx.state.session.set("userId", user.id!);
      ctx.response.redirect("/account");
    } else {
      throw new ForbiddenError("Invalid login link", {
        description:
          "The login link that you are currently using is either expired or invalid. " +
          "Please enter your e-mail address again to receive a new login link. " +
          "Don’t worry, your account is safe! " +
          "You likely got here because you used an old link that does not work anymore.",
      });
    }
  }

  @http.GET({ name: "logout", path: "/auth/logout" })
  async logout(ctx: Context<RouterState & SessionState & AuthState>) {
    ctx.state.session.destroy();
    ctx.response.redirect("/account");
  }

  @http.PATCH({ name: "patch-account", path: "/_/account" })
  async patchAccount(
    ctx: Context<RouterState & SessionState & AuthState>,
    @body.json(PPatchAccount, jsonOpts) { anonymized }: TPatchAccount,
  ) {
    const user = ctx.state.requireUser();
    await user.$query().patch({ anonymized: Number(anonymized) });
    const result = await User.findById(user.id!);
    if (result == null) {
      throw new ForbiddenError();
    }
    ctx.response.body = {
      user: result.toDetails(),
      publicUser: User.toPublicUser(result, 0),
    };
  }

  @http.DELETE({ name: "delete-account", path: "/_/account" })
  async deleteAccount(ctx: Context<RouterState & SessionState & AuthState>) {
    const user = ctx.state.requireUser();
    await user.$query().delete();
    ctx.state.session.destroy();
    ctx.response.status = 204;
  }
}
