import { type Settings } from "@typeblind/settings";
import { createContext, useContext } from "react";

/**
 * Applies the edited settings for real and returns to the practice screen —
 * exactly what the "Done" button does.
 *
 * The settings screen edits a COPY of the settings (see `SettingsScreen`), so a
 * control inside it that navigates away on its own would silently throw its
 * changes away. Such controls must go through this callback instead of calling
 * `updateSettings` from the local `SettingsContext`.
 */
export type ApplySettings = (settings: Settings) => void;

export const ApplySettingsContext = createContext<ApplySettings | null>(null);

export function useApplySettings(): ApplySettings {
  const apply = useContext(ApplySettingsContext);
  if (apply == null) {
    throw new Error("Not inside the settings screen");
  }
  return apply;
}
