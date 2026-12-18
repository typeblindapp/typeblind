import { LessonKey, Target } from "@typeblind/lesson";
import { type Letter } from "@typeblind/phonetic-model";
import { type KeyStatsMap } from "@typeblind/result";
import { useSettings } from "@typeblind/settings";
import { type FocusProps, useHotkeysHandler } from "@typeblind/widget";
import { Key } from "./Key.tsx";
import * as styles from "./KeySelector.module.less";

export const KeySelector = ({
  current,
  disabled,
  keyStatsMap,
  tabIndex,
  title,
  onSelect,
  onFocus,
  onBlur,
}: {
  current: Letter;
  keyStatsMap: KeyStatsMap;
  title?: string;
  onSelect?: (letter: Letter) => void;
} & FocusProps) => {
  const { settings } = useSettings();
  const target = new Target(settings);
  const { letters } = keyStatsMap;
  const handlePrev = () => {
    if (onSelect != null) {
      const currentIndex = letters.findIndex(
        (letter) => letter.codePoint === current.codePoint,
      );
      let selectedIndex;
      if (currentIndex === -1 || currentIndex === 0) {
        selectedIndex = letters.length - 1;
      } else {
        selectedIndex = currentIndex - 1;
      }
      onSelect(letters[selectedIndex]);
    }
  };
  const handleNext = () => {
    if (onSelect != null) {
      const currentIndex = letters.findIndex(
        (letter) => letter.codePoint === current.codePoint,
      );
      let selectedIndex;
      if (currentIndex === -1 || currentIndex === letters.length - 1) {
        selectedIndex = 0;
      } else {
        selectedIndex = currentIndex + 1;
      }
      onSelect(letters[selectedIndex]);
    }
  };
  return (
    <span
      className={styles.root}
      tabIndex={disabled ? undefined : (tabIndex ?? 0)}
      title={title}
      onFocus={onFocus}
      onBlur={onBlur}
      onKeyDown={useHotkeysHandler({
        ["ArrowLeft"]: handlePrev,
        ["ArrowUp"]: handlePrev,
        ["ArrowRight"]: handleNext,
        ["ArrowDown"]: handleNext,
      })}
    >
      {letters.map((letter) => (
        <Key
          key={letter.codePoint}
          lessonKey={LessonKey.from(
            keyStatsMap.get(letter),
            target,
          ).asIncluded()}
          isSelectable={true}
          isCurrent={current.codePoint === letter.codePoint}
          onClick={() => {
            if (onSelect != null) {
              onSelect(letter);
            }
          }}
        />
      ))}
    </span>
  );
};
