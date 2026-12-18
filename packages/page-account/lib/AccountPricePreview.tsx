import { type PricePreviewResponse } from "@paddle/paddle-js";
import { paddlePriceId } from "@typeblind/thirdparties";
import { Para } from "@typeblind/widget";
import { useEffect, useState } from "react";
import { FormattedMessage } from "react-intl";
import { usePaddle } from "./paddle/use-paddle.ts";

/**
 * The list price of a premium account. Shown immediately so the price is always
 * visible on the page; when Paddle is configured its localized live total (which
 * may include tax/currency conversion) overrides this.
 */
export const PREMIUM_PRICE = "$14.99";

export function AccountPricePreview() {
  const paddle = usePaddle();
  const [preview, setPreview] = useState<PricePreviewResponse | null>(null);
  useEffect(() => {
    let didCancel = false;
    if (paddle != null) {
      paddle
        .PricePreview({
          items: [
            {
              priceId: paddlePriceId,
              quantity: 1,
            },
          ],
        })
        .then((preview) => {
          if (!didCancel) {
            setPreview(preview);
          }
        })
        .catch((err) => {
          // Keep the static list price — a missing live total is not worth a
          // broken page. But say why in the console: swallowing this silently
          // makes a misconfigured price id, an unapproved domain or the wrong
          // environment all look identical to a working setup.
          console.error("Paddle price preview failed", err);
        });
    }
    return () => {
      didCancel = true;
    };
  }, [paddle]);
  const [item = null] = preview?.data?.details?.lineItems ?? [];
  return (
    <Para>
      <FormattedMessage
        id="t_Premium_account_price:"
        defaultMessage="Premium account price:"
      />{" "}
      <strong>{item?.formattedTotals?.total ?? PREMIUM_PRICE}</strong>
    </Para>
  );
}
