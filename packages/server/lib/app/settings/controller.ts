import { body, controller, http } from "@fastr/controller";
import { Context } from "@fastr/core";
import { BadRequestError } from "@fastr/errors";
import { injectable } from "@fastr/invert";
import { type RouterState } from "@fastr/middleware-router";
import { Settings } from "@typeblind/settings";
import { SettingsDatabase } from "@typeblind/settings-database";
import { z } from "zod";
import { type AuthState } from "../auth/index.ts";
import { zod } from "../auth/zod.ts";

/** Longest value any property serialises to — the custom lesson text. */
const maxValueLength = 16_384;
/** Comfortably above the number of properties the app declares. */
const maxProperties = 256;

/**
 * The synchronised settings document.
 *
 * The keys are deliberately not an allowlist: every package declares its own
 * properties, and adding one must not require a server change. The values are
 * another matter — every property serialises to a string, a number or a boolean
 * and never to a nested object or an array (see `props.ts`). Saying so keeps
 * the stored document flat and predictable rather than whatever the caller felt
 * like sending, and it is what turns a malformed request into an answer instead
 * of an exception: the handler used to hand the body straight to `new
 * Settings()`, which threw a bare `TypeError` — a 500 — for anything that was
 * not a plain object.
 *
 * `null` is accepted because it is what a dropped property looks like in JSON.
 */
const TSettings = z
  .record(
    z.string().min(1).max(64),
    z.union([
      z.string().max(maxValueLength),
      z.number(),
      z.boolean(),
      z.null(),
    ]),
  )
  .refine((json) => Object.keys(json).length <= maxProperties, {
    message: `Too many properties, at most ${maxProperties} are allowed`,
  });
type TSettings = z.infer<typeof TSettings>;
const PSettings = zod(TSettings, (error) => {
  throw new BadRequestError("Malformed settings", {
    description:
      "Settings must be a flat JSON object whose values are strings, numbers " +
      `or booleans. ${error.issues[0]?.message ?? ""}`.trim(),
  });
});

@injectable()
@controller()
export class Controller {
  constructor(readonly database: SettingsDatabase) {}

  @http.GET("/_/sync/settings")
  async getSettings(ctx: Context<RouterState & AuthState>) {
    const user = ctx.state.requireUser();
    ctx.response.body = (await this.database.get(user.id!))?.toJSON() ?? {};
    ctx.response.headers.set("Cache-Control", "private, no-cache");
  }

  @http.PUT("/_/sync/settings")
  async putSettings(
    ctx: Context<RouterState & AuthState>,
    @body.json(PSettings, { maxLength: 65536 }) value: TSettings,
  ) {
    const user = ctx.state.requireUser();
    await this.database.set(user.id!, new Settings(value));
    ctx.response.status = 204;
  }

  @http.DELETE("/_/sync/settings")
  async deleteSettings(ctx: Context<RouterState & AuthState>) {
    const user = ctx.state.requireUser();
    await this.database.set(user.id!, null);
    ctx.response.status = 204;
  }
}
