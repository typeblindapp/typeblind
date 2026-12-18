import { injectable } from "@fastr/invert";
import { Logger } from "@typeblind/logger";
import { Mailer } from "./types.ts";

/**
 * Refuses to send, loudly, when no mail provider is configured on a public
 * deployment.
 *
 * The alternative used to be {@link LogMailer}, which writes the message — and
 * therefore the passwordless sign-in link — to the server log. That is exactly
 * right on a developer's machine and exactly wrong anywhere else: a sign-in
 * link is a bearer credential, and the log is the one place that gets shipped
 * off the host, fanned out to an aggregator and read by people who were never
 * meant to hold anybody's credentials. A misconfigured `MAIL_KEY` would have
 * turned every sign-in attempt into a credential written to that pipeline,
 * while the site carried on looking healthy.
 *
 * Failing here breaks sign-in and nothing else. That is a loud, contained
 * failure the operator can see and fix, rather than a quiet one nobody notices.
 */
@injectable()
export class UnconfiguredMailer extends Mailer {
  async sendMail({ to }: Mailer.Message): Promise<void> {
    Logger.error(
      "No mail provider is configured, so no e-mail can be sent to '%s'. " +
        "Set MAIL_DOMAIN and MAIL_KEY. " +
        "The message is deliberately NOT written to this log: it carries a " +
        "sign-in link, which is a credential.",
      to,
    );
    throw new Error("No mail provider is configured");
  }
}
