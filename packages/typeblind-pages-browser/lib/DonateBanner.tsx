import {
  defaultDonateAmount,
  donateAmounts,
  donateEnabled,
  donateUrl,
} from "@typeblind/thirdparties";
import { Dialog } from "@typeblind/widget";
import { useEffect, useState } from "react";
import { useIntl } from "react-intl";
import * as styles from "./DonateBanner.module.less";

const HIDDEN_UNTIL_KEY = "tb_donate_hidden_until";
const HIDE_FOR_MS = 7 * 24 * 60 * 60 * 1000; // one week

function isHidden(): boolean {
  try {
    const until = Number(localStorage.getItem(HIDDEN_UNTIL_KEY));
    return Number.isFinite(until) && until > Date.now();
  } catch {
    return false;
  }
}

function hideForAWeek(): void {
  try {
    localStorage.setItem(HIDDEN_UNTIL_KEY, String(Date.now() + HIDE_FOR_MS));
  } catch {
    // Private mode or blocked storage: the banner simply comes back next visit.
  }
}

/**
 * A one-line "say thank you" strip at the very top of every app page.
 *
 * Shown only when a PayPal account is configured (see `donateEnabled`). The
 * close button hides it for a week, remembered in `localStorage`. It renders
 * nothing on the server and on the first client render, so a visitor who
 * closed it never sees it flash in, and server and client markup match.
 */
export function DonateBanner() {
  const { formatMessage } = useIntl();
  const [visible, setVisible] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    if (donateEnabled && !isHidden()) {
      setVisible(true);
    }
  }, []);

  if (!visible) {
    return null;
  }

  return (
    <>
      <div
        className={styles.banner}
        role="region"
        aria-label={formatMessage({
          id: "donate.banner.aria",
          defaultMessage: "Support Typeblind",
        })}
      >
        <p className={styles.text}>
          {formatMessage({
            id: "donate.banner.text",
            defaultMessage:
              "Typeblind is absolutely free for you, but if you would like to say thank you, you can make a small donation with PayPal.",
          })}
        </p>
        <button
          type="button"
          className={styles.donateButton}
          onClick={() => setDialogOpen(true)}
        >
          {formatMessage({
            id: "donate.banner.button",
            defaultMessage: "Donate",
          })}
        </button>
        <button
          type="button"
          className={styles.closeButton}
          aria-label={formatMessage({
            id: "donate.banner.close",
            defaultMessage: "Hide for a week",
          })}
          title={formatMessage({
            id: "donate.banner.close",
            defaultMessage: "Hide for a week",
          })}
          onClick={() => {
            hideForAWeek();
            setVisible(false);
          }}
        >
          ×
        </button>
      </div>
      {dialogOpen && <DonateDialog onClose={() => setDialogOpen(false)} />}
    </>
  );
}

function DonateDialog({ onClose }: { readonly onClose: () => void }) {
  const { formatMessage } = useIntl();
  const [amount, setAmount] = useState(defaultDonateAmount);

  useEffect(() => {
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <Dialog onClose={onClose}>
      <div
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="donate-dialog-title"
      >
        <button
          type="button"
          className={styles.dialogClose}
          aria-label={formatMessage({
            id: "donate.dialog.close",
            defaultMessage: "Close",
          })}
          onClick={onClose}
        >
          ×
        </button>
        <h2 id="donate-dialog-title" className={styles.dialogTitle}>
          {formatMessage({
            id: "donate.dialog.title",
            defaultMessage: "Thank you for choosing Typeblind",
          })}
        </h2>
        <p className={styles.dialogText}>
          {formatMessage({
            id: "donate.dialog.text",
            defaultMessage:
              "We are really glad you practice with Typeblind, and it will stay free for everyone. If it helps you, you can thank us with a small donation through PayPal. Every dollar helps us keep improving the trainer.",
          })}
        </p>
        <p className={styles.dialogLabel}>
          {formatMessage({
            id: "donate.dialog.amount",
            defaultMessage: "Choose an amount (USD)",
          })}
        </p>
        <div className={styles.amounts} role="radiogroup">
          {donateAmounts.map((value) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={value === amount}
              className={
                value === amount ? styles.amountSelected : styles.amount
              }
              onClick={() => setAmount(value)}
            >
              ${value}
            </button>
          ))}
        </div>
        <div className={styles.dialogActions}>
          <button
            type="button"
            className={styles.buttonGhost}
            onClick={onClose}
          >
            {formatMessage({
              id: "donate.dialog.later",
              defaultMessage: "Maybe later",
            })}
          </button>
          <a
            className={styles.buttonPrimary}
            href={donateUrl(amount)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onClose}
          >
            {formatMessage(
              {
                id: "donate.dialog.pay",
                defaultMessage: "Donate ${amount} with PayPal",
              },
              { amount },
            )}
          </a>
        </div>
        <p className={styles.dialogNote}>
          {formatMessage({
            id: "donate.dialog.note",
            defaultMessage:
              "You will finish the payment on PayPal's secure page. We never see your card details.",
          })}
        </p>
      </div>
    </Dialog>
  );
}
