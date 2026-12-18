/*
 * The bundler fills in these constants at build time
 * with the values taken from an `env` file.
 */

export const googleTagManagerId = process.env.GOOGLE_TAG_MANAGER_ID || "0";
export const cloudflareAnalyticsId = process.env.CLOUDFLARE_ANALYTICS_ID || "0";
export const cookiebotClientId = process.env.COOKIEBOT_CLIENT_ID || "0";
export const paddleToken = process.env.PADDLE_TOKEN || "0";
export const paddlePriceId = process.env.PADDLE_PRICE_ID || "0";

/**
 * Whether to offer the premium account at all.
 *
 * Off by default, so a site with no payment provider set up never shows a price
 * or a buy button that could only fail. Turn it on — `PREMIUM_ENABLED=1` — once
 * Paddle is registered and `PADDLE_TOKEN` and `PADDLE_PRICE_ID` are filled in.
 *
 * This lives beside the other Paddle client settings rather than in the root
 * `.env` because it is read by code that runs in the browser: the bundler
 * substitutes the value at build time, so a change here needs a rebuild, not
 * just a restart. That is true of `PADDLE_TOKEN` itself, so switching premium
 * on was always going to mean rebuilding anyway.
 */
export const premiumEnabled = (process.env.PREMIUM_ENABLED || "0") !== "0";

/**
 * Google AdSense.
 *
 * `ADSENSE_CLIENT_ID` is the publisher id (`ca-pub-...`). As soon as it is set
 * every page carries the `google-adsense-account` meta tag that AdSense uses to
 * verify the site, even while ads are still off.
 *
 * `ADS_ENABLED=1` turns ads on: the AdSense script loads on every page for
 * non-premium visitors and the two banner slots (top and left) render, using
 * the ad unit ids `ADSENSE_SLOT_TOP` and `ADSENSE_SLOT_LEFT` created in the
 * AdSense dashboard (Ads -> By ad unit -> Display ads). A slot without an id
 * renders nothing.
 *
 * Consent for ads is collected by Google's own certified CMP (AdSense ->
 * Privacy & messaging), which the AdSense script shows to visitors from the
 * EEA, the UK and Switzerland. Our own cookie banner therefore covers analytics
 * only — see `adsConsentInOwnBanner`.
 *
 * Baked into the bundle at build time — changing any of these needs a rebuild.
 */
export const adsenseClientId = process.env.ADSENSE_CLIENT_ID || "0";
export const adsenseSlotTop = process.env.ADSENSE_SLOT_TOP || "0";
export const adsenseSlotLeft = process.env.ADSENSE_SLOT_LEFT || "0";
export const adsEnabled =
  (process.env.ADS_ENABLED || "0") !== "0" && adsenseClientId !== "0";

/**
 * Whether our own cookie banner asks for advertising consent.
 *
 * It does not: Google's certified CMP asks for it instead, and two consent
 * dialogs for the same thing would confuse visitors. The "ads" category in the
 * stored decision is kept for compatibility but is always recorded as false.
 */
export const adsConsentInOwnBanner = false;

/**
 * Where PayPal donations go.
 *
 * `PAYPAL_DONATE_BUSINESS` is the PayPal account that receives donations: the
 * account's e-mail address or, better, its Merchant ID (Account settings ->
 * Business information), which keeps the e-mail out of the page source. It
 * opens PayPal's checkout page with the chosen amount.
 *
 * `PAYPAL_ME_USERNAME` is an alternative for accounts that use a PayPal.Me link
 * (paypal.me/<username>). It is used only when `PAYPAL_DONATE_BUSINESS` is not
 * set.
 *
 * With neither set, the donation banner is not shown at all. Baked into the
 * bundle at build time — changing it needs a rebuild.
 */
export const paypalDonateBusiness = process.env.PAYPAL_DONATE_BUSINESS || "0";
export const paypalMeUsername = process.env.PAYPAL_ME_USERNAME || "0";
export const donateEnabled =
  paypalDonateBusiness !== "0" || paypalMeUsername !== "0";
