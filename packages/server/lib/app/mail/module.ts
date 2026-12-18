import {
  type Binder,
  Container,
  inject,
  type Module,
  provides,
} from "@fastr/invert";
import { Logger } from "@typeblind/logger";
import { LogMailer } from "./logmailer.ts";
import { MailgunMailer } from "./mailgun.ts";
import { SmtpConfig, SmtpMailer } from "./smtp.ts";
import { Mailer } from "./types.ts";
import { UnconfiguredMailer } from "./unconfigured.ts";

/** Whether the site is being served from a developer's own machine. */
function isLocal(canonicalUrl: string): boolean {
  let hostname: string;
  try {
    ({ hostname } = new URL(canonicalUrl));
  } catch {
    return false;
  }
  return (
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname === "[::1]" ||
    hostname === "::1" ||
    hostname.endsWith(".localhost")
  );
}

export class MailModule implements Module {
  configure(binder: Binder) {}

  /**
   * Picks how mail gets out, and refuses to guess.
   *
   * SMTP comes first because it is the setting an operator chooses on purpose:
   * it points wherever they say — a mail server on this host, or a relay — and
   * moving between the two is a change of `.env`, not of code. Mailgun stays
   * ahead of the fallbacks for deployments already using it.
   *
   * Neither can be decided by `NODE_ENV`: webpack bakes it into the server
   * bundle at build time, so it reads "production" even on a laptop. Without a
   * provider the choice turns on the address the site answers to, which the
   * operator has already had to get right. On localhost the sign-in link goes
   * to the log, which is what makes local sign-up possible at all. Anywhere
   * else, sending fails loudly rather than writing credentials to a log that
   * leaves the machine.
   */
  @provides({ id: Mailer, singleton: true })
  provideMailer(
    container: Container,
    @inject("canonicalUrl") canonicalUrl: string,
  ): Mailer {
    const smtp = container.get(SmtpConfig);
    if (smtp.configured) {
      return container.get(SmtpMailer);
    }
    const domain = process.env.MAIL_DOMAIN ?? "";
    const key = process.env.MAIL_KEY ?? "";
    if (domain !== "" && domain !== "localhost" && key !== "") {
      return container.get(MailgunMailer);
    }
    if (isLocal(canonicalUrl)) {
      return container.get(LogMailer);
    }
    Logger.error(
      "No mail provider is configured for '%s'. Sign-in by e-mail will fail " +
        "until MAIL_SMTP_HOST (with MAIL_FROM_ADDRESS) or MAIL_DOMAIN and " +
        "MAIL_KEY are set.",
      canonicalUrl,
    );
    return container.get(UnconfiguredMailer);
  }
}
