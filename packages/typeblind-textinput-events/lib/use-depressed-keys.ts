import { type Keyboard, type KeyId } from "@typeblind/keyboard";
import { type Settings } from "@typeblind/settings";
import { useWindowEvent } from "@typeblind/widget";
import { useState } from "react";
import { emulateLayout } from "./emulation.ts";
import { mapEvent } from "./events.ts";

export function addKey(keys: readonly KeyId[], key: KeyId): KeyId[] {
  const set = new Set(keys);
  set.add(key);
  return [...set];
}

export function deleteKey(keys: readonly KeyId[], key: KeyId): KeyId[] {
  const set = new Set(keys);
  set.delete(key);
  return [...set];
}

export function useDepressedKeys(
  settings: Settings,
  keyboard: Keyboard,
): readonly KeyId[] {
  const [depressedKeys, setDepressedKeys] = useState<KeyId[]>([]);
  const listener = emulateLayout(settings, keyboard, {
    onKeyDown: ({ code }) => setDepressedKeys(addKey(depressedKeys, code)),
    onKeyUp: ({ code }) => setDepressedKeys(deleteKey(depressedKeys, code)),
    onInput: () => {},
  });
  useWindowEvent("keydown", (event) => {
    listener.onKeyDown(mapEvent(event));
  });
  useWindowEvent("keyup", (event) => {
    listener.onKeyUp(mapEvent(event));
  });
  return depressedKeys;
}
