# Google OAuth & e-mail setup

TypeBlind lets people sign in two ways: **Google** (OAuth) and **e-mail** (a
passwordless "magic link"). Both are configured with environment variables in
the project's `.env` file. This guide walks through both.

> The variable **names below are the exact ones the server reads** — they are
> not interchangeable with other conventions (e.g. it is `AUTH_GOOGLE_CLIENT_ID`,
> **not** `GOOGLE_CLIENT_ID`). After changing `.env`, rebuild and restart the
> server for the values to take effect.

The app's public URL is set by `APP_URL` (no trailing slash). Everything below
assumes local development at `APP_URL=http://localhost:8080`. For production,
substitute your real domain, e.g. `https://typeblind.com`.

---

## 1. Google OAuth

The server reads:

| Variable | Description |
| --- | --- |
| `AUTH_GOOGLE_CLIENT_ID` | OAuth 2.0 Client ID |
| `AUTH_GOOGLE_CLIENT_SECRET` | OAuth 2.0 Client secret |

The OAuth **redirect (callback) URL** is always:

```
<APP_URL>/auth/oauth-callback/google
```

e.g. locally `http://localhost:8080/auth/oauth-callback/google`.

### Steps

1. Go to the **Google Cloud Console** → <https://console.cloud.google.com/>.
2. Create (or pick) a project — top bar project selector → **New project**.
3. **APIs & Services → OAuth consent screen**:
   - User type: **External** → Create.
   - Fill App name (`TypeBlind`), user support e-mail, and developer contact.
   - Scopes: the app only needs the default **`email`** and **`profile`** — you
     don't need to add restricted scopes. Save.
   - While the app is in **Testing**, add your own Google account under
     **Test users** so you can sign in. Publish the app when you go live.
4. **APIs & Services → Credentials → Create credentials → OAuth client ID**:
   - Application type: **Web application**.
   - **Authorized JavaScript origins**: `http://localhost:8080`
     (and your production origin, e.g. `https://typeblind.com`).
   - **Authorized redirect URIs**: `http://localhost:8080/auth/oauth-callback/google`
     (and `https://typeblind.com/auth/oauth-callback/google` for production).
   - Create → copy the **Client ID** and **Client secret**.
5. Put them in `.env`:
   ```dotenv
   AUTH_GOOGLE_CLIENT_ID=1234567890-abc123.apps.googleusercontent.com
   AUTH_GOOGLE_CLIENT_SECRET=GOCSPX-xxxxxxxxxxxxxxxxxxxx
   ```
6. Rebuild + restart. The **Sign-in with Google** button on `/account` now works.

> If a variable is left blank, `/auth/oauth-init/google` returns an error when
> the button is clicked. Microsoft and Facebook were intentionally removed —
> only Google + e-mail remain.

---

## 2. E-mail (passwordless sign-in / registration)

Entering an e-mail address on `/account` calls
`POST /auth/login/register-email`, which e-mails a one-time `/login/<token>`
link. Opening the link creates the account (if new) and signs the user in.

The server reads:

| Variable | Description | Default |
| --- | --- | --- |
| `MAIL_DOMAIN` | Mailgun **sending domain** | — |
| `MAIL_KEY` | Mailgun **API key** | — |
| `MAIL_FROM_ADDRESS` | From address | `k@typeblind.com` |
| `MAIL_FROM_NAME` | From display name | `typeblind.com` |

### Development — no provider needed

When `MAIL_DOMAIN` is empty or set to `localhost` (the default in `.env`), the
app uses a **LogMailer**: instead of sending, it **prints the sign-in link to
the server console**. To register/sign in locally:

1. Enter an e-mail on `/account` and click **Send a sign-in link**.
2. Look at the `npm start` server output for a line like:
   ```
   INFO: [LogMailer] No mail provider configured; e-mail was not sent.
     ...
     Here is the link to log you in into the web-site: http://localhost:8080/login/AbC123...
   ```
3. Open that link in the browser — you're signed in, account created.

### Production — real delivery via Mailgun

The bundled mailer uses the **Mailgun HTTP API**
(`https://api.mailgun.net/v3/<MAIL_DOMAIN>/messages`).

1. Create a Mailgun account → <https://www.mailgun.com/>.
2. **Sending → Domains → Add new domain** (e.g. `mg.typeblind.com`). Follow
   Mailgun's DNS instructions: add the **TXT** (SPF + DKIM), **MX**, and
   **CNAME** tracking records at your DNS provider, then verify the domain.
3. Get your **API key**: Mailgun dashboard → **API keys** (a key that can send).
4. Set `.env` (note: `MAIL_DOMAIN` must **not** be empty or `localhost`, or the
   LogMailer fallback stays active):
   ```dotenv
   MAIL_DOMAIN=mg.typeblind.com
   MAIL_KEY=your-mailgun-sending-api-key
   MAIL_FROM_ADDRESS=hello@typeblind.com
   MAIL_FROM_NAME=TypeBlind
   ```
5. Rebuild + restart. Registration e-mails are now delivered for real.

> **Using a different provider (generic SMTP)?** The default mailer only speaks
> the Mailgun API. To use plain SMTP (Postmark, SendGrid SMTP, Amazon SES, your
> own server, etc.), add a `nodemailer`-based `Mailer` implementation next to
> `packages/server/lib/app/mail/mailgun.ts` and bind it in
> `packages/server/lib/app/mail/module.ts` (the same place that chooses Mailgun
> vs. the dev LogMailer).

---

## 3. Apply changes

`.env` is read at build **and** run time, and the bundler bakes some values in,
so after editing `.env`:

```bash
npm run build      # production bundle
npm start          # http 3000 / ws 3001  (or your process manager)
```

For the single-origin local setup, keep the reverse proxy running
(`node scripts/dev-proxy.mjs`, port 8080) so `APP_URL=http://localhost:8080`
matches the OAuth redirect URI and the login links.
