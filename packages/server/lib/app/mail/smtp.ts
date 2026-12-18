import { injectable } from "@fastr/invert";
import { Env } from "@typeblind/config";
import { Logger } from "@typeblind/logger";
import { createTransport, type Transporter } from "nodemailer";
import { Mailer } from "./types.ts";

/**
 * SMTP settings, read once at startup.
 *
 * Deliberately provider-agnostic: the same four values point at a mail server
 * on this host (DirectAdmin, Postfix) or at a relay (Resend, SES, Brevo,
 * Postmark). Moving between them is an `.env` change and a restart — no code,
 * no rebuild. That is the whole reason this exists alongside the Mailgun
 * mailer, which can only ever talk to Mailgun.
 */
@injectable({ singleton: true })
export class SmtpConfig {
  readonly host: string;
  readonly port: number;
  readonly secure: boolean;
  readonly user: string;
  readonly password: string;
  readonly from: string;

  constructor() {
    this.host = Env.getString("MAIL_SMTP_HOST", "");
    this.port = Env.getInteger("MAIL_SMTP_PORT", 465);
    // 465 is implicit TLS; 587 and 25 start in the clear and upgrade with
    // STARTTLS. Deriving it from the port is right far more often than not,
    // and `MAIL_SMTP_SECURE` is there for the rest.
    this.secure = Env.getBoolean("MAIL_SMTP_SECURE", this.port === 465);
    this.user = Env.getString("MAIL_SMTP_USER", "");
    this.password = Env.getString("MAIL_SMTP_PASSWORD", "");
    const fromAddress = Env.getString("MAIL_FROM_ADDRESS", "");
    const fromName = Env.getString("MAIL_FROM_NAME", "TypeBlind");
    this.from = fromAddress ? `${fromName} <${fromAddress}>` : "";
  }

  /** Whether there is enough here to send anything at all. */
  get configured(): boolean {
    return this.host !== "" && this.from !== "";
  }
}

@injectable()
export class SmtpMailer extends Mailer {
  readonly #transport: Transporter;

  constructor(readonly config: SmtpConfig) {
    super();
    this.#transport = createTransport({
      host: config.host,
      port: config.port,
      secure: config.secure,
      // A server with no credentials is a legitimate setup — a relay on
      // localhost that trusts its own host.
      auth: config.user
        ? { user: config.user, pass: config.password }
        : undefined,
      // Enough to notice a dead server, short enough that a hung connection
      // does not hold the sign-in request open until the client gives up.
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 20_000,
    });
  }

  async sendMail({
    from = this.config.from,
    to,
    subject,
    text,
    html,
  }: Mailer.Message): Promise<void> {
    try {
      const info = await this.#transport.sendMail({
        from,
        to,
        subject,
        text,
        html,
      });
      // The message id is what ties a complaint ("no link arrived") to a line
      // in the mail server's log. Self-hosted SMTP has no delivery dashboard,
      // so this is the only thread back to what happened.
      Logger.info("Sent e-mail", { to, messageId: info.messageId });
    } catch (err: any) {
      // Never log the message itself: it carries the sign-in link, which is a
      // credential. The address and the reason are enough to act on.
      Logger.error(err, "Unable to send e-mail to '%s' via SMTP", to);
      throw new Error(`Unable to send email: ${err?.message ?? err}`);
    }
  }

  /** Open a connection and authenticate without sending. For diagnostics. */
  async verify(): Promise<void> {
    await this.#transport.verify();
  }
}
