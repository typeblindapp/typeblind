import { injectable } from "@fastr/invert";
import { Logger } from "@typeblind/logger";
import { Mailer } from "./types.ts";

/**
 * A development fallback mailer used when no real mail provider (Mailgun) is
 * configured. Instead of delivering an e-mail it prints the message — crucially
 * the passwordless sign-in link — to the server log, so sign-in and new-user
 * registration can be completed locally without a Mailgun/SMTP account.
 */
@injectable()
export class LogMailer extends Mailer {
  async sendMail({ to, subject, text, html }: Mailer.Message): Promise<void> {
    Logger.info(
      "[LogMailer] No mail provider configured; e-mail was not sent.\n" +
        "  To:      %s\n" +
        "  Subject: %s\n" +
        "  Body:\n%s",
      to,
      subject,
      text ?? html ?? "(empty)",
    );
  }
}
