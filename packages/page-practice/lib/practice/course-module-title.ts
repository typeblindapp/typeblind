import { type CourseModule } from "@typeblind/lesson";
import { useIntl } from "react-intl";

/**
 * Localized titles of the intro-course modules, shared by the practice-screen
 * strip and the course settings panel.
 *
 * The `formatMessage` calls must take LITERAL descriptors: the FormatJS
 * transformer only hashes ids it can see statically, so building a descriptor
 * from `module.id` would leave the raw id in the bundle, which never matches the
 * hashed catalog and silently falls back to English.
 */
export function useModuleTitle(): (module: CourseModule) => string {
  const { formatMessage } = useIntl();
  return (module: CourseModule): string => {
    switch (module.id) {
      case "homeRow":
        return formatMessage({
          id: "course.module.homeRow",
          defaultMessage: "Home row",
        });
      case "topRow":
        return formatMessage({
          id: "course.module.topRow",
          defaultMessage: "Top row",
        });
      case "bottomRow":
        return formatMessage({
          id: "course.module.bottomRow",
          defaultMessage: "Bottom row",
        });
      case "capitals":
        return formatMessage({
          id: "course.module.capitals",
          defaultMessage: "Capital letters",
        });
      case "digits":
        return formatMessage({
          id: "course.module.digits",
          defaultMessage: "Numbers",
        });
      default:
        return formatMessage({
          id: "course.module.punctuation",
          defaultMessage: "Punctuation",
        });
    }
  };
}
