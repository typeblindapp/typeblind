import {
  KeyCharacters,
  type KeyId,
  type KeyShape,
  useKeyboard,
} from "@typeblind/keyboard";
import { type CodePoint } from "@typeblind/unicode";
import { clsx } from "clsx";
import { memo, type ReactNode, useMemo } from "react";
import * as styles from "./DesignKeyboard.module.less";

const UNIT = 44; // pixels per key cell
const GAP = 5;

// Map a finger zone to its theme colour variable.
const fingerVar: Record<string, string> = {
  pinky: "--pinky-zone-color",
  ring: "--ring-zone-color",
  middle: "--middle-zone-color",
  leftIndex: "--left-index-zone-color",
  rightIndex: "--right-index-zone-color",
  thumb: "--thumb-zone-color",
};

const LEGEND: readonly { name: string; cssVar: string }[] = [
  { name: "index", cssVar: "--left-index-zone-color" },
  { name: "middle", cssVar: "--middle-zone-color" },
  { name: "ring", cssVar: "--ring-zone-color" },
  { name: "pinky", cssVar: "--pinky-zone-color" },
];

/**
 * The finger-guided keyboard rendered in the TypeBlind design style, driven by
 * the real keyboard geometry (so it honours the active layout). The next key to
 * press is filled with the accent + glow; pressed keys sink like real keycaps.
 */
export const DesignKeyboard = memo(function DesignKeyboard({
  suffix,
  depressedKeys,
  showColors = true,
  showNext = true,
}: {
  readonly suffix: readonly CodePoint[];
  readonly depressedKeys: readonly KeyId[];
  readonly showColors?: boolean;
  readonly showNext?: boolean;
}): ReactNode {
  const keyboard = useKeyboard();
  const { letterName } = keyboard.layout.language;

  const shapes = useMemo(() => [...keyboard.shapes.values()], [keyboard]);

  const nextId =
    showNext && suffix.length > 0
      ? (keyboard.getCombo(suffix[0])?.id ?? null)
      : null;

  const cols = Math.max(...shapes.map((s) => s.x + s.w));
  const rows = Math.max(...shapes.map((s) => s.y + s.h));
  const depressed = new Set(depressedKeys);

  const label = (shape: KeyShape): string => {
    const text = shape.labels[0]?.text;
    if (text != null && text !== "") {
      return text;
    }
    if (KeyCharacters.isCodePoint(shape.a)) {
      return letterName(shape.a);
    }
    return "";
  };

  return (
    <div className={styles.scroller}>
      <div
        className={styles.board}
        style={{ inlineSize: cols * UNIT, blockSize: rows * UNIT }}
      >
        {shapes.map((shape) => {
          const isNext = shape.id === nextId;
          const isDown = depressed.has(shape.id);
          const finger = shape.finger;
          return (
            <div
              key={shape.id}
              className={clsx(
                styles.key,
                isNext && styles.keyNext,
                isDown && styles.keyDown,
              )}
              style={{
                insetInlineStart: shape.x * UNIT,
                insetBlockStart: shape.y * UNIT,
                inlineSize: shape.w * UNIT - GAP,
                blockSize: shape.h * UNIT - GAP,
                ...(showColors && finger != null && !isNext
                  ? { borderBlockEndColor: `var(${fingerVar[finger]})` }
                  : null),
              }}
            >
              {label(shape)}
              {shape.homing && <span className={styles.bump} />}
            </div>
          );
        })}
      </div>
      {showColors && (
        <div className={styles.legend}>
          <span>next key</span>
          {LEGEND.map(({ name, cssVar }) => (
            <span key={name} className={styles.legendItem}>
              <span
                className={styles.legendDot}
                style={{ background: `var(${cssVar})` }}
              />
              {name}
            </span>
          ))}
        </div>
      )}
    </div>
  );
});
