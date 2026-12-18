import { clsx } from "clsx";
import { fingerColor, keyboardRows, legend } from "./keys.ts";
import * as styles from "./showcase.module.less";

const rowPad = [0, 26, 40, 58];

/**
 * The finger-guided on-screen keyboard. The key at `nextKey` is filled with
 * the accent + glow ring; every other key carries its finger-zone bottom
 * border. Colors resolve from the active theme.
 */
export function Keyboard({ nextKey }: { readonly nextKey: string }) {
  const next = nextKey.toLowerCase();
  return (
    <div className={styles.keyboard}>
      {keyboardRows.map((row, i) => (
        <div
          key={i}
          className={styles.kbdRow}
          style={{ paddingInlineStart: rowPad[i] }}
        >
          {row.map(({ label, width }, j) => {
            const isNext = label.toLowerCase() === next;
            return (
              <div
                key={j}
                className={clsx(styles.key, isNext && styles.keyNext)}
                style={{
                  minInlineSize: width,
                  ...(isNext
                    ? {}
                    : { borderBlockEndColor: `var(${fingerColor(label)})` }),
                }}
              >
                {label}
              </div>
            );
          })}
        </div>
      ))}
      <div className={styles.kbdRow}>
        <div className={clsx(styles.key, styles.keySpace)}>space</div>
      </div>
      <div className={styles.legend}>
        <span>next key</span>
        <div className={styles.legendItems}>
          {legend.map(({ name, cssVar }) => (
            <span key={name} className={styles.legendItem}>
              <span
                className={styles.legendDot}
                style={{ background: `var(${cssVar})` }}
              />
              {name}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
