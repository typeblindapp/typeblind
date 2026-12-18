import { useKeyboard } from "@typeblind/keyboard";
import { KeyLayer, VirtualKeyboard } from "@typeblind/keyboard-ui";
import { useSettings } from "@typeblind/settings";
import { ModifierState, useDepressedKeys } from "@typeblind/textinput-events";
import { Box } from "@typeblind/widget";

export function KeyboardPreview() {
  const { settings } = useSettings();
  const keyboard = useKeyboard();
  const depressedKeys = useDepressedKeys(settings, keyboard);
  return (
    <Box alignItems="center" justifyContent="center">
      <VirtualKeyboard keyboard={keyboard}>
        <KeyLayer
          depressedKeys={depressedKeys}
          toggledKeys={ModifierState.modifiers}
          showColors={true}
        />
      </VirtualKeyboard>
    </Box>
  );
}
