import { keyboardProps } from "@typeblind/keyboard";
import { useSettings } from "@typeblind/settings";
import { type CodePoint } from "@typeblind/unicode";
import { withDeferred } from "@typeblind/widget";
import { memo, type ReactNode } from "react";
import { DesignKeyboard } from "./DesignKeyboard.tsx";
import { type LastLesson } from "./state/index.ts";

export const KeyboardPresenter = memo(function KeyboardPresenter({
  focus,
  depressedKeys,
  suffix,
}: {
  readonly focus: boolean;
  readonly depressedKeys: readonly string[];
  readonly toggledKeys: readonly string[];
  readonly suffix: readonly CodePoint[];
  readonly lastLesson: LastLesson | null;
}): ReactNode {
  const { settings } = useSettings();
  const colors = settings.get(keyboardProps.colors);
  const pointers = settings.get(keyboardProps.pointers);
  return (
    <DesignKeyboard
      suffix={suffix}
      depressedKeys={depressedKeys}
      showColors={colors}
      showNext={focus && pointers}
    />
  );
});

export const DeferredKeyboardPresenter = withDeferred(KeyboardPresenter);
