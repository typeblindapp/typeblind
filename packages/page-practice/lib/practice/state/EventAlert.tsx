import { Key } from "@typeblind/lesson-ui";
import { Award, toast } from "@typeblind/widget";
import { FormattedMessage } from "react-intl";
import { AccuracyIcon, DailyGoalIcon, TrophyIcon } from "./event-icons.tsx";
import { type LessonEvent } from "./event-types.ts";

export function EventAlert({ event }: { readonly event: LessonEvent }) {
  switch (event.type) {
    case "new-letter":
      return (
        <Award icon={<Key lessonKey={event.lessonKey} size="announcement" />}>
          <FormattedMessage
            id="t_ev_New_letter_unlocked"
            defaultMessage="New letter unlocked!"
          />
        </Award>
      );
    case "top-speed":
      return (
        <Award icon={<TrophyIcon />} tone="gold">
          <FormattedMessage id="t_ev_Top_speed" defaultMessage="Top speed!" />
        </Award>
      );
    case "top-score":
      return (
        <Award icon={<TrophyIcon />} tone="gold">
          <FormattedMessage id="t_ev_Top_score" defaultMessage="Top score!" />
        </Award>
      );
    case "daily-goal":
      return (
        <Award icon={<DailyGoalIcon />}>
          <FormattedMessage
            id="t_ev_Daily_goal_reached"
            defaultMessage="Daily goal reached!"
          />
        </Award>
      );
    case "perfect-accuracy":
      return (
        <Award icon={<AccuracyIcon />} tone="success">
          <FormattedMessage
            id="event.perfectAccuracy"
            defaultMessage="{streak, plural, one {Perfect accuracy!} other {# flawless lessons in a row!}}"
            values={{ streak: event.streak }}
          />
        </Award>
      );
    case "course-complete":
      return (
        <Award icon={<TrophyIcon />} tone="gold">
          <FormattedMessage
            id="course.event.complete"
            defaultMessage="Course complete! Lessons now adapt to you."
          />
        </Award>
      );
  }
}

export function displayEvent(event: LessonEvent): void {
  toast(<EventAlert event={event} />, {
    autoClose: 4000,
    closeOnClick: true,
    pauseOnHover: true,
    backdrop: true,
  });
}
