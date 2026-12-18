import { type ReactNode } from "react";
import { Achievements } from "./screens/Achievements.tsx";
import { Dashboard } from "./screens/Dashboard.tsx";
import { Landing } from "./screens/Landing.tsx";
import { Library } from "./screens/Library.tsx";
import { Onboarding } from "./screens/Onboarding.tsx";
import { Practice } from "./screens/Practice.tsx";
import { ProfileChart } from "./screens/ProfileChart.tsx";
import { Race } from "./screens/Race.tsx";
import { Results } from "./screens/Results.tsx";
import { Settings } from "./screens/Settings.tsx";
import * as styles from "./showcase.module.less";

const SCREENS: readonly { label: string; node: ReactNode }[] = [
  { label: "Landing", node: <Landing /> },
  { label: "Onboarding", node: <Onboarding /> },
  { label: "Practice — gamified", node: <Practice /> },
  { label: "Results", node: <Results /> },
  { label: "Progress dashboard", node: <Dashboard /> },
  { label: "Lesson library", node: <Library /> },
  { label: "Settings", node: <Settings /> },
  { label: "Achievements", node: <Achievements /> },
  { label: "Race mode", node: <Race /> },
  { label: "Profile — relative speed", node: <ProfileChart /> },
];

/**
 * The TypeBlind design showcase: every mockup screen recreated with the app's
 * own design tokens, so each one renders correctly in both the dark "Volt" and
 * light "lite" themes. Interactive screens (library, settings, race, profile
 * chart) are live.
 */
export function ShowcasePage() {
  return (
    <div className={styles.page}>
      {SCREENS.map(({ label, node }) => (
        <div key={label}>
          <div className={styles.sectionLabel}>{label}</div>
          {node}
        </div>
      ))}
    </div>
  );
}
