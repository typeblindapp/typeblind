/*
 * Static cookie declaration for the Privacy Policy page. Previously this loaded
 * Cookiebot's `cd.js` widget; since we run our own consent banner now, it renders
 * a self-authored, honest summary of the cookie categories we use. The visitor
 * controls the analytics/advertising categories via the banner (footer →
 * "Cookie settings").
 */

import { adsEnabled } from "./config.ts";

type Row = {
  readonly category: string;
  readonly purpose: string;
  readonly examples: string;
  readonly optional: boolean;
  readonly status?: string;
};

const rows: readonly Row[] = [
  {
    category: "Strictly necessary",
    purpose:
      "Keep you signed in, remember your settings and theme, protect against " +
      "cross-site request forgery, and store your cookie choice.",
    examples: "session, prefs, tb_consent",
    optional: false,
  },
  {
    category: "Analytics",
    purpose:
      "Anonymous, aggregated usage statistics (via Google Tag Manager / Google " +
      "Analytics and Cloudflare) that help us understand traffic and improve the app.",
    examples: "_ga, _gid, Cloudflare beacon",
    optional: true,
  },
  {
    category: "Advertising",
    purpose:
      "Set by Google AdSense to display ads, limit repetition and measure ad " +
      "performance. Visitors in the EEA, the UK and Switzerland choose in Google's " +
      "consent message whether ads may be personalised; elsewhere you can turn " +
      "off personalised ads in Google Ads Settings.",
    examples: "__gads, __gpi, IDE",
    optional: true,
    status: "Set by Google's consent message (EEA, UK, Switzerland)",
  },
];

export const CookieDeclaration = () => {
  // Listing advertising cookies while advertising is switched off would state
  // something untrue on the Privacy Policy page.
  const visible = rows.filter(
    (row) => adsEnabled || row.category !== "Advertising",
  );
  return (
    <table>
      <thead>
        <tr>
          <th>Category</th>
          <th>Purpose</th>
          <th>Examples</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        {visible.map((row) => (
          <tr key={row.category}>
            <td>{row.category}</td>
            <td>{row.purpose}</td>
            <td>{row.examples}</td>
            <td>
              {row.status ??
                (row.optional ? "Optional (opt-in)" : "Always active")}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};
