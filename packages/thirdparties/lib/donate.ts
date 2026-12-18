import { paypalDonateBusiness, paypalMeUsername } from "./config.ts";

/** The donation amounts offered, in US dollars. */
export const donateAmounts: readonly number[] = [1, 5, 10, 15, 20, 25, 50, 100];

/** The amount pre-selected when the donation dialog opens. */
export const defaultDonateAmount = 5;

/**
 * The PayPal page that takes a donation of `amount` US dollars.
 *
 * With `PAYPAL_DONATE_BUSINESS` set this is PayPal's standard checkout page
 * (`cmd=_xclick`) with the amount filled in. Otherwise it is the account's
 * PayPal.Me link with the amount. No PayPal script runs on our pages: the user
 * finishes the payment on PayPal's own site, so there is no secret key here.
 *
 * Not `cmd=_donations`: PayPal accepts that only for registered charities and
 * answers everyone else with "this organisation cannot accept donations".
 */
export function donateUrl(amount: number): string {
  if (paypalDonateBusiness !== "0") {
    const params = new URLSearchParams({
      cmd: "_xclick",
      business: paypalDonateBusiness,
      amount: String(amount),
      currency_code: "USD",
      item_name: "Support Typeblind",
      no_shipping: "1",
    });
    return `https://www.paypal.com/cgi-bin/webscr?${params}`;
  }
  return `https://www.paypal.me/${encodeURIComponent(paypalMeUsername)}/${amount}USD`;
}
