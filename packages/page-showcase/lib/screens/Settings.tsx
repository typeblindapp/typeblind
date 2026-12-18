import { clsx } from "clsx";
import { useState } from "react";
import * as styles from "../showcase.module.less";

function Toggle({
  on,
  onToggle,
}: {
  readonly on: boolean;
  readonly onToggle: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      className={clsx(styles.switch, on && styles.switchOn)}
      onClick={onToggle}
    >
      <span className={clsx(styles.knob, on && styles.knobOn)} />
    </button>
  );
}

/** 3e — settings. */
export function Settings() {
  const [theme, setTheme] = useState<"Dark" | "Light">("Dark");
  const [keyboard, setKeyboard] = useState(true);
  const [sound, setSound] = useState(false);

  return (
    <section
      className={styles.screen}
      style={{ maxInlineSize: 560, marginInline: "auto" }}
    >
      <div
        style={{
          padding: "1.375rem 1.75rem 1rem",
          borderBlockEnd: "1px solid var(--primary-d1)",
        }}
      >
        <h2 className={styles.h2} style={{ fontSize: 20 }}>
          Settings
        </h2>
      </div>

      <div style={{ padding: "0.5rem 1.75rem 1.5rem" }}>
        <div className={styles.settingRow}>
          <div>
            <div className={styles.settingTitle}>Theme</div>
            <div className={styles.settingDesc}>
              Match your mood or your room
            </div>
          </div>
          <div className={styles.segToggle}>
            {(["Dark", "Light"] as const).map((t) => (
              <button
                key={t}
                type="button"
                className={clsx(
                  styles.segOption,
                  theme === t && styles.segOptionOn,
                )}
                onClick={() => setTheme(t)}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.settingRow}>
          <div>
            <div className={styles.settingTitle}>Show on-screen keyboard</div>
            <div className={styles.settingDesc}>Finger-guided key hints</div>
          </div>
          <Toggle on={keyboard} onToggle={() => setKeyboard((v) => !v)} />
        </div>

        <div className={styles.settingRow}>
          <div>
            <div className={styles.settingTitle}>Sound feedback</div>
            <div className={styles.settingDesc}>
              Click on keypress, chime on errors
            </div>
          </div>
          <Toggle on={sound} onToggle={() => setSound((v) => !v)} />
        </div>

        <div className={styles.settingRow}>
          <div>
            <div className={styles.settingTitle}>Keyboard layout</div>
            <div className={styles.settingDesc}>
              Physical layout you type on
            </div>
          </div>
          <div className={styles.select}>
            QWERTY <span style={{ color: "var(--secondary-f1)" }}>▾</span>
          </div>
        </div>
      </div>
    </section>
  );
}
