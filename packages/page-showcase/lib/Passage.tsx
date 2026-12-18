import { clsx } from "clsx";
import * as styles from "./showcase.module.less";

/**
 * Renders a typing passage per-character: completed / current (with accent
 * caret) / error / pending — exactly the states of the design mockup.
 */
export function Passage({
  text,
  typed,
  errors = new Set<number>(),
  className,
}: {
  readonly text: string;
  readonly typed: number;
  readonly errors?: ReadonlySet<number>;
  readonly className?: string;
}) {
  return (
    <div className={clsx(styles.passage, className)}>
      {[...text].map((ch, i) => {
        let cls = styles.chPending;
        if (i < typed) cls = errors.has(i) ? styles.chError : styles.chDone;
        else if (i === typed) cls = styles.chCurrent;
        return (
          <span key={i} className={cls}>
            {ch}
          </span>
        );
      })}
    </div>
  );
}
