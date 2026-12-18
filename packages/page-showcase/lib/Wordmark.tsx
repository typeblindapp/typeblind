import * as styles from "./showcase.module.less";

/**
 * The TypeBlind caret wordmark, reused across the showcase screens.
 * `type` + a blinking accent block caret + `blind`, set in IBM Plex Mono.
 */
export function Wordmark({ size = 21 }: { readonly size?: number }) {
  return (
    <span
      className={styles.wordmark}
      style={{ fontSize: `${size}px` }}
      aria-label="TypeBlind"
    >
      <span>type</span>
      <span className={styles.caret} aria-hidden="true" />
      <span>blind</span>
    </span>
  );
}
