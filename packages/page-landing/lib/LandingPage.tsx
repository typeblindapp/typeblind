import { Pages, usePageData } from "@typeblind/pages-shared";
import { defineMessages, FormattedMessage, useIntl } from "react-intl";
import { NavLink } from "react-router";
import { GuidesRail } from "./GuidesRail.tsx";
import * as styles from "./LandingPage.module.less";

// Every string on this page goes through the message catalogue, including the
// ones inside these arrays. They used to be plain literals, which meant the
// landing page rendered identical English at all 39 locale prefixes while the
// rest of the site translated - see `landingLocales` in @typeblind/intl for
// what that cost in search results.
const messages = defineMessages({
  eyebrow: {
    id: "landing.eyebrow",
    defaultMessage: "TOUCH TYPING, ACTUALLY LEARNED",
  },
  statLanguages: { id: "landing.stat.languages", defaultMessage: "Languages" },
  statLayouts: {
    id: "landing.stat.layouts",
    defaultMessage: "Keyboard layouts",
  },
  statZones: { id: "landing.stat.zones", defaultMessage: "Finger zones" },
  statRaces: { id: "landing.stat.races", defaultMessage: "Live races" },

  featureKeysTitle: {
    id: "landing.feature.keys.title",
    defaultMessage: "Finger-guided keys",
  },
  featureKeysDesc: {
    id: "landing.feature.keys.desc",
    defaultMessage:
      "Every key is coloured by the finger that should hit it, so the right muscle memory forms from lesson one.",
  },
  featureAdaptiveTitle: {
    id: "landing.feature.adaptive.title",
    defaultMessage: "Adaptive lessons",
  },
  featureAdaptiveDesc: {
    id: "landing.feature.adaptive.desc",
    defaultMessage:
      "The engine watches your weak keys and quietly rebuilds each lesson around the ones slowing you down.",
  },
  featureBlindTitle: {
    id: "landing.feature.blind.title",
    defaultMessage: "Type blind",
  },
  featureBlindDesc: {
    id: "landing.feature.blind.desc",
    defaultMessage:
      "Lessons train you to trust your fingers instead of glancing down - the whole point of TypeBlind.",
  },
  featureAnalyticsTitle: {
    id: "landing.feature.analytics.title",
    defaultMessage: "Deep analytics",
  },
  featureAnalyticsDesc: {
    id: "landing.feature.analytics.desc",
    defaultMessage:
      "WPM, accuracy, per-key heatmaps and a practice calendar, all tracked over time on your profile.",
  },
  featureStreaksTitle: {
    id: "landing.feature.streaks.title",
    defaultMessage: "Achievements & streaks",
  },
  featureStreaksDesc: {
    id: "landing.feature.streaks.desc",
    defaultMessage:
      "Unlock milestones and keep a daily streak alive - small wins that make five minutes a day stick.",
  },
  featureScoresTitle: {
    id: "landing.feature.scores.title",
    defaultMessage: "Global high scores",
  },
  featureScoresDesc: {
    id: "landing.feature.scores.desc",
    defaultMessage:
      "Measure yourself against the worldwide leaderboard across every layout and text type.",
  },

  stepLayoutTitle: {
    id: "landing.step.layout.title",
    defaultMessage: "Pick your layout",
  },
  stepLayoutDesc: {
    id: "landing.step.layout.desc",
    defaultMessage:
      "QWERTY, Dvorak, Colemak and 90+ more, in 32 languages. Bring your own or design a custom one.",
  },
  stepPracticeTitle: {
    id: "landing.step.practice.title",
    defaultMessage: "Practice five minutes",
  },
  stepPracticeDesc: {
    id: "landing.step.practice.desc",
    defaultMessage:
      "Finger-guided, adaptive lessons that target your weak spots instead of drilling what you already know.",
  },
  stepRaceTitle: {
    id: "landing.step.race.title",
    defaultMessage: "Race & track progress",
  },
  stepRaceDesc: {
    id: "landing.step.race.desc",
    defaultMessage:
      "Challenge others in real-time races and watch your speed, accuracy and streaks climb week over week.",
  },
});

/** The marketing landing page shown at "/". */
export function LandingPage() {
  const { formatMessage } = useIntl();
  const { latestGuides = [] } = usePageData();

  const stats = [
    { value: "47", label: formatMessage(messages.statLanguages) },
    { value: "90+", label: formatMessage(messages.statLayouts) },
    { value: "10", label: formatMessage(messages.statZones) },
    { value: "∞", label: formatMessage(messages.statRaces) },
  ];

  const features = [
    {
      icon: "⌨",
      title: formatMessage(messages.featureKeysTitle),
      desc: formatMessage(messages.featureKeysDesc),
    },
    {
      icon: "🧠",
      title: formatMessage(messages.featureAdaptiveTitle),
      desc: formatMessage(messages.featureAdaptiveDesc),
    },
    {
      icon: "🙈",
      title: formatMessage(messages.featureBlindTitle),
      desc: formatMessage(messages.featureBlindDesc),
    },
    {
      icon: "📊",
      title: formatMessage(messages.featureAnalyticsTitle),
      desc: formatMessage(messages.featureAnalyticsDesc),
    },
    {
      icon: "🏆",
      title: formatMessage(messages.featureStreaksTitle),
      desc: formatMessage(messages.featureStreaksDesc),
    },
    {
      icon: "🌍",
      title: formatMessage(messages.featureScoresTitle),
      desc: formatMessage(messages.featureScoresDesc),
    },
  ];

  const steps = [
    {
      title: formatMessage(messages.stepLayoutTitle),
      desc: formatMessage(messages.stepLayoutDesc),
    },
    {
      title: formatMessage(messages.stepPracticeTitle),
      desc: formatMessage(messages.stepPracticeDesc),
    },
    {
      title: formatMessage(messages.stepRaceTitle),
      desc: formatMessage(messages.stepRaceDesc),
    },
  ];

  return (
    <div className={styles.page}>
      {/* ── Hero ── */}
      <section className={styles.hero}>
        <div className={styles.eyebrow}>{formatMessage(messages.eyebrow)}</div>
        <h1 className={styles.title}>
          <FormattedMessage
            id="landing.title"
            defaultMessage="Type without looking down."
          />
        </h1>
        <p className={styles.lead}>
          <FormattedMessage
            id="landing.lead"
            defaultMessage="By feel, not by sight. 5 minutes a day, finger-guided lessons, and real speed you'll notice by next week."
          />
        </p>
        <div className={styles.ctas}>
          <NavLink
            to={Pages.practice.path}
            className={`${styles.btn} ${styles.btnPrimary}`}
          >
            <FormattedMessage
              id="landing.cta.start"
              defaultMessage="Start typing free"
            />
          </NavLink>
          <NavLink
            to={Pages.help.path}
            className={`${styles.btn} ${styles.btnGhost}`}
          >
            <FormattedMessage
              id="landing.cta.how"
              defaultMessage="▷ See how it works"
            />
          </NavLink>
        </div>

        <div className={styles.stats}>
          {stats.map((s) => (
            <div key={s.label} className={styles.stat}>
              <div className={styles.statValue}>{s.value}</div>
              <div className={styles.statLabel}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features ── */}
      <section className={styles.section}>
        <div className={styles.sectionHead}>
          <span className={styles.kicker}>
            <FormattedMessage
              id="landing.kicker.why"
              defaultMessage="WHY TYPEBLIND"
            />
          </span>
          <h2 className={styles.h2}>
            <FormattedMessage
              id="landing.features.heading"
              defaultMessage="Everything you need to get fast"
            />
          </h2>
        </div>
        <div className={styles.features}>
          {features.map((f) => (
            <div key={f.title} className={styles.featureCard}>
              <div className={styles.featureIcon}>{f.icon}</div>
              <div className={styles.featureTitle}>{f.title}</div>
              <p className={styles.featureDesc}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Multiplayer racing ── */}
      <section className={styles.race}>
        <div className={styles.raceCopy}>
          <span className={styles.kicker}>
            <FormattedMessage
              id="landing.kicker.race"
              defaultMessage="HEAD-TO-HEAD"
            />
          </span>
          <h2 className={styles.h2}>
            <FormattedMessage
              id="landing.race.heading"
              defaultMessage="Race your typing, live."
            />
          </h2>
          <p className={styles.raceLead}>
            <FormattedMessage
              id="landing.race.lead"
              defaultMessage="Drop into a real-time multiplayer race, get your own driver number, and pull ahead one clean keystroke at a time. Every typo costs you metres - accuracy wins races."
            />
          </p>
          <NavLink
            to={Pages.multiplayer.path}
            className={`${styles.btn} ${styles.btnPrimary}`}
          >
            <FormattedMessage
              id="landing.race.cta"
              defaultMessage="Enter a race"
            />
          </NavLink>
        </div>
        <div className={styles.raceStage}>
          <img
            src="/landing-bolide.png"
            alt={formatMessage({
              id: "landing.race.image.alt",
              defaultMessage: "TypeBlind Formula 1 racing car",
            })}
            className={styles.bolideImg}
            loading="lazy"
          />
        </div>
      </section>

      {/* ── How it works ── */}
      <section className={styles.section}>
        <div className={styles.sectionHead}>
          <span className={styles.kicker}>
            <FormattedMessage
              id="landing.kicker.how"
              defaultMessage="HOW IT WORKS"
            />
          </span>
          <h2 className={styles.h2}>
            <FormattedMessage
              id="landing.steps.heading"
              defaultMessage="Fast to start, hard to put down"
            />
          </h2>
        </div>
        <ol className={styles.steps}>
          {steps.map((s, i) => (
            <li key={s.title} className={styles.step}>
              <div className={styles.stepNum}>{i + 1}</div>
              <div className={styles.stepTitle}>{s.title}</div>
              <p className={styles.stepDesc}>{s.desc}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* ── Latest articles ── */}
      {latestGuides.length > 0 && (
        <section className={styles.section}>
          <div className={styles.sectionHead}>
            <span className={styles.kicker}>
              <FormattedMessage
                id="landing.kicker.blog"
                defaultMessage="FROM THE BLOG"
              />
            </span>
            <h2 className={styles.h2}>
              <FormattedMessage
                id="landing.blog.heading"
                defaultMessage="Research-backed guides to typing faster"
              />
            </h2>
          </div>
          <GuidesRail guides={latestGuides} />
          <div className={styles.railMore}>
            {/* A plain link: the blog is a separate app, not a client route. */}
            <a
              href={Pages.blog.path}
              className={`${styles.btn} ${styles.btnGhost}`}
            >
              <FormattedMessage
                id="landing.blog.all"
                defaultMessage="All articles"
              />
            </a>
          </div>
        </section>
      )}

      {/* ── Final CTA ── */}
      <section className={styles.finalCta}>
        <h2 className={styles.finalTitle}>
          <FormattedMessage
            id="landing.final.heading"
            defaultMessage="Ready to type without looking down?"
          />
        </h2>
        <p className={styles.finalLead}>
          <FormattedMessage
            id="landing.final.lead"
            defaultMessage="It's free, runs in your browser, and the first lesson takes two minutes."
          />
        </p>
        <NavLink
          to={Pages.practice.path}
          className={`${styles.btn} ${styles.btnPrimary}`}
        >
          <FormattedMessage
            id="landing.cta.start"
            defaultMessage="Start typing free"
          />
        </NavLink>
      </section>
    </div>
  );
}
