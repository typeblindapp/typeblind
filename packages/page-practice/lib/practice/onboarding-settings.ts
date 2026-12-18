import { Enum, type EnumItem } from "@typeblind/lang";
import { itemProp } from "@typeblind/settings";

/**
 * How the learner describes their own touch-typing experience, asked once on the
 * first visit. Drives whether they start in the structured intro course or go
 * straight to the adaptive guided lessons.
 *
 * `UNKNOWN` is the default and means "has not been asked yet" — it is a real
 * enum member on purpose: `itemProp` requires a non-null default value, so a
 * `null` default (as one might expect) does not typecheck.
 */
export class ExperienceLevel implements EnumItem {
  /** Not asked yet — the onboarding question is still pending. */
  static readonly UNKNOWN = new ExperienceLevel("unknown");
  /** "Just starting out" — gets the structured course. */
  static readonly BEGINNER = new ExperienceLevel("beginner");
  /** "I already type without looking" — goes straight to guided lessons. */
  static readonly EXPERIENCED = new ExperienceLevel("experienced");
  static readonly ALL = new Enum<ExperienceLevel>(
    ExperienceLevel.UNKNOWN,
    ExperienceLevel.BEGINNER,
    ExperienceLevel.EXPERIENCED,
  );

  private constructor(readonly id: string) {
    Object.freeze(this);
  }

  toString() {
    return this.id;
  }

  toJSON() {
    return this.id;
  }
}

/**
 * Onboarding state that must survive reloads and follow the user across devices.
 *
 * It rides the ordinary settings machinery, which already persists to
 * localStorage for guests and syncs to `/_/sync/settings` for signed-in accounts
 * — so no server-side change is needed (settings are stored as an opaque blob).
 */
export const onboardingProps = {
  experienceLevel: itemProp(
    "onboarding.experienceLevel",
    ExperienceLevel.ALL,
    ExperienceLevel.UNKNOWN,
  ),
} as const;
