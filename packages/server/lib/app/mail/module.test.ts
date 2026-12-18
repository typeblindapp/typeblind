import { test } from "node:test";
import { Container } from "@fastr/invert";
import { equal, isInstanceOf, isTrue, rejects } from "rich-assert";
import { LogMailer } from "./logmailer.ts";
import { MailgunMailer } from "./mailgun.ts";
import { MailModule } from "./module.ts";
import { SmtpConfig, SmtpMailer } from "./smtp.ts";
import { Mailer } from "./types.ts";
import { UnconfiguredMailer } from "./unconfigured.ts";

const MAIL_VARS = [
  "MAIL_DOMAIN",
  "MAIL_KEY",
  "MAIL_SMTP_HOST",
  "MAIL_SMTP_PORT",
  "MAIL_SMTP_USER",
  "MAIL_SMTP_PASSWORD",
  "MAIL_FROM_ADDRESS",
] as const;

function mailerFor(
  canonicalUrl: string,
  env: Partial<Record<(typeof MAIL_VARS)[number], string>> = {},
): Mailer {
  const saved = Object.fromEntries(MAIL_VARS.map((k) => [k, process.env[k]]));
  for (const k of MAIL_VARS) {
    // Every run starts from a clean slate, otherwise a variable left over from
    // the developer's own .env decides the outcome instead of the test.
    delete process.env[k];
  }
  Object.assign(process.env, env);
  try {
    const container = new Container();
    container.bind("canonicalUrl").toValue(canonicalUrl);
    container.load(new MailModule());
    return container.get(Mailer);
  } finally {
    for (const k of MAIL_VARS) {
      if (saved[k] === undefined) {
        delete process.env[k];
      } else {
        process.env[k] = saved[k];
      }
    }
  }
}

test("a configured provider is always preferred", () => {
  isInstanceOf(
    mailerFor("https://www.typeblind.com/", {
      MAIL_DOMAIN: "mail.typeblind.com",
      MAIL_KEY: "key",
    }),
    MailgunMailer,
  );
});

test("SMTP is used when a host and a sender are given", () => {
  isInstanceOf(
    mailerFor("https://www.typeblind.com/", {
      MAIL_SMTP_HOST: "mail.typeblind.com",
      MAIL_FROM_ADDRESS: "support@typeblind.com",
    }),
    SmtpMailer,
  );
});

test("SMTP wins over Mailgun when both are configured", () => {
  // The operator sets SMTP on purpose and expects mail to go where they
  // pointed it; leftover Mailgun keys in the environment must not silently
  // redirect sign-in links through a third party.
  isInstanceOf(
    mailerFor("https://www.typeblind.com/", {
      MAIL_SMTP_HOST: "mail.typeblind.com",
      MAIL_FROM_ADDRESS: "support@typeblind.com",
      MAIL_DOMAIN: "mg.typeblind.com",
      MAIL_KEY: "key",
    }),
    SmtpMailer,
  );
});

test("an SMTP host without a sender is not enough", () => {
  // Nodemailer would happily connect and then be refused by the server for a
  // missing From. Failing here is louder and closer to the mistake.
  isInstanceOf(
    mailerFor("https://www.typeblind.com/", {
      MAIL_SMTP_HOST: "mail.typeblind.com",
    }),
    UnconfiguredMailer,
  );
});

test("SMTP works on localhost too, when asked for", () => {
  // A developer testing real delivery must be able to have it; the log
  // fallback is for when nothing was configured, not a hard rule.
  isInstanceOf(
    mailerFor("http://localhost:8080/", {
      MAIL_SMTP_HOST: "mail.typeblind.com",
      MAIL_FROM_ADDRESS: "support@typeblind.com",
    }),
    SmtpMailer,
  );
});

test("port decides implicit TLS unless told otherwise", () => {
  const implicit = new SmtpConfig();
  // 465 is implicit TLS, 587 upgrades with STARTTLS.
  equal(implicit.port, 465);
  isTrue(implicit.secure);
});

test("locally the sign-in link goes to the log", () => {
  // Without this there is no way to sign up on a developer's machine at all.
  isInstanceOf(mailerFor("http://localhost:8080/"), LogMailer);
  isInstanceOf(mailerFor("http://127.0.0.1:3000/"), LogMailer);
});

test("a public deployment never falls back to the log", async () => {
  // A sign-in link is a bearer credential, and the log is the one place that
  // gets shipped off the host. A missing MAIL_KEY must break sign-in loudly
  // rather than quietly turn every attempt into a credential in the log.
  const mailer = mailerFor("https://www.typeblind.com/");
  isInstanceOf(mailer, UnconfiguredMailer);
  await rejects(
    mailer.sendMail({ to: "victim@example.com", subject: "s", text: "link" }),
  );
});

test("a placeholder mail domain does not count as configured", () => {
  isInstanceOf(
    mailerFor("https://www.typeblind.com/", {
      MAIL_DOMAIN: "localhost",
      MAIL_KEY: "key",
    }),
    UnconfiguredMailer,
  );
});
