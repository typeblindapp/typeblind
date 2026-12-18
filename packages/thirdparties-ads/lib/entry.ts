/*
 * Third-party consent orchestrator (loaded as the "ads" webpack entry, injected
 * into the SSR shell for non-premium users). It reads the decision made in our
 * own cookie banner and loads the analytics scripts (Google Tag Manager,
 * Cloudflare) only if the visitor allowed them. It re-applies whenever the
 * decision changes (the banner dispatches a window event that reaches this
 * bundle too).
 *
 * Ads are not loaded here any more. The AdSense script is placed in the page
 * head by <SetupAds>, and consent for ads is collected by Google's certified
 * CMP, which that script shows to visitors in regions that require it.
 */

import {
  type ConsentState,
  getConsent,
  loadAnalytics,
  onConsentChange,
} from "@typeblind/thirdparties";

main();

function main(): void {
  apply(getConsent());
  onConsentChange((state) => {
    apply(state);
  });
}

function apply(consent: ConsentState | null): void {
  // No decision yet: load nothing (opt-in). The banner is shown by the app.
  if (consent?.analytics) {
    loadAnalytics();
  }
}
