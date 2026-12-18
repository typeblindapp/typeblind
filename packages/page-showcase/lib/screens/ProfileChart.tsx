import { clsx } from "clsx";
import { useMemo, useState } from "react";
import * as styles from "../showcase.module.less";

const MEAN = 45;
const SD = 20;
const N = 100;
const MAX_W = 150;
const STEP = MAX_W / N;
const L = 64;
const R = 944;
const T = 24;
const B = 384;
const PW = R - L;
const PH = B - T;

const xw = (w: number) => L + (w / MAX_W) * PW;

const HIST = "#7ecb6b";
const HIST_HOVER = "#4fae3e";
const CUM = "#c85a9c";

/** 4c — interactive relative-speed histogram (hover bars, toggle avg/top). */
export function ProfileChart() {
  const [mode, setMode] = useState<"avg" | "top">("avg");
  const [hover, setHover] = useState<number | null>(null);

  const chart = useMemo(() => {
    const userSpeed = mode === "top" ? 81 : 68;
    const pdf: number[] = [];
    let total = 0;
    for (let i = 0; i < N; i++) {
      const w = (i + 0.5) * STEP;
      const p = Math.exp(-0.5 * ((w - MEAN) / SD) ** 2);
      pdf.push(p);
      total += p;
    }
    const maxP = Math.max(...pdf);

    const bars: { x: number; y: number; w: number; h: number }[] = [];
    let cum = 0;
    const cumPts: string[] = [`${L},${B}`];
    for (let i = 0; i < N; i++) {
      const x = xw(i * STEP);
      const bw = PW / N;
      const h = (pdf[i]! / maxP) * PH;
      bars.push({ x, y: B - h, w: bw + 0.7, h });
      cum += pdf[i]! / total;
      cumPts.push(
        `${xw((i + 1) * STEP).toFixed(1)},${(B - cum * PH).toFixed(1)}`,
      );
    }

    let cumU = 0;
    for (let i = 0; i < N; i++) {
      if ((i + 0.5) * STEP <= userSpeed) cumU += pdf[i]! / total;
    }

    const xTicks = [0, 37.5, 75, 112.5, 150].map((w) => ({
      x: xw(w),
      label: `${w.toFixed(1)}wpm`,
      anchor: (w === 0 ? "start" : w === 150 ? "end" : "middle") as
        "start" | "middle" | "end",
    }));
    const yTicks = [0, 25, 50, 75, 100].map((p) => ({
      y: B - (p / 100) * PH,
      label: `${p}%`,
    }));

    return {
      userSpeed,
      pdf,
      maxP,
      bars,
      cumPoints: `${cumPts.join(" ")} ${R},${B}`,
      beatsPct: Math.round(cumU * 100),
      markerX: xw(userSpeed),
      xTicks,
      yTicks,
    };
  }, [mode]);

  const tip =
    hover != null
      ? {
          x: xw(hover * STEP),
          y: B - (chart.pdf[hover]! / chart.maxP) * PH - 14,
          label: `${Math.round((hover + 0.5) * STEP)} wpm`,
        }
      : null;

  return (
    <section
      className={styles.screen}
      style={{ maxInlineSize: 1040, marginInline: "auto" }}
    >
      <div className={styles.chart}>
        <h2 className={styles.chartTitle}>Relative Typing Speed</h2>
        <p className={styles.chartLead}>
          A histogram of every user&rsquo;s typing speed and where you land.
          Your {mode === "top" ? "top" : "all-time average"} speed beats{" "}
          <b>{chart.beatsPct}%</b> of all other people.
        </p>

        <svg
          viewBox="0 0 1000 430"
          className={styles.chartSvg}
          onMouseLeave={() => setHover(null)}
        >
          {chart.yTicks.map((t, i) => (
            <line
              key={`g${i}`}
              x1={L}
              x2={R}
              y1={t.y}
              y2={t.y}
              stroke="var(--Chart-frame__color, rgba(128,128,128,.25))"
              strokeWidth={1}
            />
          ))}
          {chart.bars.map((b, i) => (
            <rect
              key={`b${i}`}
              x={b.x}
              y={b.y}
              width={b.w}
              height={b.h}
              fill={hover === i ? HIST_HOVER : HIST}
              className={styles.chartBar}
              onMouseEnter={() => setHover(i)}
            />
          ))}
          <polyline
            points={chart.cumPoints}
            fill="none"
            stroke={CUM}
            strokeWidth={2.5}
            strokeLinejoin="round"
          />
          <line
            x1={chart.markerX}
            x2={chart.markerX}
            y1={T}
            y2={B}
            stroke="var(--accent)"
            strokeWidth={2.5}
          />
          <text
            x={chart.markerX + 8}
            y={40}
            fill="var(--accent)"
            fontSize={13}
            fontFamily="var(--value-font-family)"
            fontWeight={600}
          >
            you · {chart.userSpeed}wpm
          </text>
          {chart.yTicks.map((t, i) => (
            <text
              key={`y${i}`}
              x={R + 8}
              y={t.y}
              fill={CUM}
              fontSize={11}
              fontFamily="var(--value-font-family)"
              dominantBaseline="middle"
            >
              {t.label}
            </text>
          ))}
          {chart.xTicks.map((t, i) => (
            <text
              key={`x${i}`}
              x={t.x}
              y={406}
              fill="var(--secondary-f1)"
              fontSize={11}
              fontFamily="var(--value-font-family)"
              textAnchor={t.anchor}
            >
              {t.label}
            </text>
          ))}
          {tip && (
            <g transform={`translate(${tip.x},${tip.y})`}>
              <rect
                x={-36}
                y={-24}
                width={72}
                height={24}
                rx={6}
                fill="var(--secondary)"
              />
              <text
                x={0}
                y={-8}
                fill="var(--primary)"
                fontSize={12}
                fontFamily="var(--value-font-family)"
                textAnchor="middle"
              >
                {tip.label}
              </text>
            </g>
          )}
        </svg>

        <div className={styles.radioRow}>
          {(["avg", "top"] as const).map((m) => (
            <button
              key={m}
              type="button"
              className={styles.radioOption}
              onClick={() => setMode(m)}
            >
              <span
                className={clsx(styles.radio, mode === m && styles.radioOn)}
              >
                {mode === m && <span className={styles.radioDot} />}
              </span>
              {m === "avg" ? "Average speed" : "Top speed"}
            </button>
          ))}
        </div>

        <p className={styles.chartFoot}>
          The taller the bar, the more people type at that speed. Your position
          is the accent line; the pink curve is the running percentile.
        </p>
      </div>
    </section>
  );
}
