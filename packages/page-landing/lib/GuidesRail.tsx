import { type BlogGuide } from "@typeblind/pages-shared";
import { useCallback, useEffect, useRef, useState } from "react";
import { useIntl } from "react-intl";
import * as styles from "./LandingPage.module.less";

/**
 * The newest blog articles in one row, moved by the reader and never by itself.
 *
 * Native horizontal scrolling with snap points: swipe on touch, trackpad or
 * the arrow buttons elsewhere. Rendered on the server with the rest of the
 * landing page, so every article link is in the HTML crawlers read.
 */
export function GuidesRail({ guides }: { guides: readonly BlogGuide[] }) {
  const { formatMessage } = useIntl();
  const trackRef = useRef<HTMLUListElement | null>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  const update = useCallback(() => {
    const el = trackRef.current;
    if (el == null) {
      return;
    }
    // A pixel of slack: fractional widths leave scrollLeft a hair short of the end.
    const scrolled = Math.abs(el.scrollLeft);
    setAtStart(scrolled <= 1);
    setAtEnd(scrolled + el.clientWidth >= el.scrollWidth - 1);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (el == null) {
      return;
    }
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [update]);

  const page = (direction: 1 | -1) => {
    const el = trackRef.current;
    if (el == null) {
      return;
    }
    const rtl = getComputedStyle(el).direction === "rtl";
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    el.scrollBy({
      left: (rtl ? -direction : direction) * el.clientWidth * 0.85,
      behavior: reduce ? "auto" : "smooth",
    });
  };

  return (
    <div className={styles.rail}>
      <div className={styles.railControls}>
        <button
          type="button"
          className={styles.railBtn}
          onClick={() => page(-1)}
          disabled={atStart}
          aria-label={formatMessage({
            id: "landing.blog.prev",
            defaultMessage: "Previous articles",
          })}
        >
          <Arrow flip={true} />
        </button>
        <button
          type="button"
          className={styles.railBtn}
          onClick={() => page(1)}
          disabled={atEnd}
          aria-label={formatMessage({
            id: "landing.blog.next",
            defaultMessage: "Next articles",
          })}
        >
          <Arrow />
        </button>
      </div>

      {/* The articles are written in English whatever the page language. */}
      <ul className={styles.railTrack} ref={trackRef} lang="en">
        {guides.map((g) => (
          <li className={styles.railItem} key={g.url}>
            <a className={styles.railCard} href={g.url}>
              <span className={styles.railMedia}>
                {g.image != null && (
                  <img
                    src={g.image}
                    alt={g.imageAlt ?? ""}
                    width={g.imageWidth ?? 1376}
                    height={g.imageHeight ?? 768}
                    loading="lazy"
                    decoding="async"
                  />
                )}
              </span>
              <span className={styles.railTitle}>{g.title}</span>
              {g.excerpt != null && (
                <span className={styles.railExcerpt}>{g.excerpt}</span>
              )}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Arrow({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={true}
      className={flip ? styles.railArrowFlip : undefined}
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}
