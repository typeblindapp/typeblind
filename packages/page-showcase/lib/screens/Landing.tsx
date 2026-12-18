import * as styles from "../showcase.module.less";
import { Wordmark } from "../Wordmark.tsx";

const FEATURES = [
  {
    icon: "⌨",
    title: "Finger-guided keys",
    desc: "Every key coloured by the finger that should hit it.",
  },
  {
    icon: "🔥",
    title: "Streaks that stick",
    desc: "Five minutes a day beats an hour once a month.",
  },
  {
    icon: "📈",
    title: "See real progress",
    desc: "WPM, accuracy and your weak keys, tracked over time.",
  },
];

/** 3f — marketing landing page. */
export function Landing() {
  return (
    <section
      className={styles.screen}
      style={{ maxInlineSize: 1000, marginInline: "auto" }}
    >
      <nav className={styles.landingNav}>
        <Wordmark size={20} />
        <div className={styles.navLinks}>
          <span>How it works</span>
          <span>Curriculum</span>
          <span>Pricing</span>
          <button
            type="button"
            className={`${styles.btn} ${styles.btnAccent} ${styles.btnSmall}`}
          >
            Start free
          </button>
        </div>
      </nav>

      <div className={styles.hero}>
        <div className={styles.eyebrow}>TOUCH TYPING, ACTUALLY LEARNED</div>
        <h1
          className={styles.h1}
          style={{ maxInlineSize: 620, margin: "20px auto 0" }}
        >
          Type without
          <br />
          looking down.
        </h1>
        <p
          className={styles.lead}
          style={{ maxInlineSize: 440, margin: "22px auto 0" }}
        >
          By feel, not by sight. 5 minutes a day, finger-guided lessons, and
          real speed you&rsquo;ll notice by next week.
        </p>
        <div className={styles.heroCtas}>
          <button type="button" className={`${styles.btn} ${styles.btnAccent}`}>
            Start typing free
          </button>
          <button type="button" className={`${styles.btn} ${styles.btnGhost}`}>
            ▷ See how it works
          </button>
        </div>
      </div>

      <div className={styles.shot}>
        <span className={styles.metaLabel}>
          [ product screenshot — the practice screen ]
        </span>
      </div>

      <div className={styles.features}>
        {FEATURES.map((f) => (
          <div key={f.title}>
            <div className={styles.featureIcon}>{f.icon}</div>
            <div className={styles.featureTitle}>{f.title}</div>
            <p className={styles.featureDesc}>{f.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
