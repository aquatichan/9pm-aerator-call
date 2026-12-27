/**
 * Illustrative material — synthetic values used only where an interface needs
 * an example. Every use must carry a visible "illustrative / not USGS data" label.
 */

/* ------------------------------------------------------------------ */
/* 1. Hero night curve (home page)                                     */
/* ------------------------------------------------------------------ */

export interface HeroPoint {
  /** Hour on a 21–30 clock (21 = 9pm, 30 = 6am). */
  hour: number;
  /** Dissolved oxygen, mg/L. */
  doMgL: number;
}

export const HERO_NIGHT = {
  label: 'Illustrative night — not a USGS record',
  caption:
    'Synthetic curve drawn to show the 9pm decision. Axis values and the 3.0 mg/L example line are illustrative, not USGS measurements and not the project’s low-oxygen definition.',
  startHour: 21,
  endHour: 30,
  yMax: 10,
  /** Example placement of the low-oxygen line on the illustrative axis. */
  exampleLineMgL: 3.0,
  points: [
    { hour: 21, doMgL: 7.6 },
    { hour: 22, doMgL: 7.1 },
    { hour: 23, doMgL: 6.5 },
    { hour: 24, doMgL: 5.9 },
    { hour: 25, doMgL: 5.2 },
    { hour: 26, doMgL: 4.5 },
    { hour: 27, doMgL: 3.8 },
    { hour: 28, doMgL: 3.2 },
    { hour: 29, doMgL: 2.75 },
    { hour: 29.5, doMgL: 2.62 },
    { hour: 30, doMgL: 2.7 },
  ] as const satisfies readonly HeroPoint[],
  /** Illustrative hardest moment used for labels and the trace readout. */
  dawnLow: { hour: 29.5, doMgL: 2.62 },
} as const;

export function clockLabel(hour: number): string {
  const h = ((Math.floor(hour) % 24) + 24) % 24;
  const minutes = Math.round((hour - Math.floor(hour)) * 60);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(minutes).padStart(2, '0')} ${suffix}`;
}

/** Piecewise-linear interpolation on the illustrative hero curve. */
export function heroOxygenAt(hour: number): number {
  const pts = HERO_NIGHT.points;
  const first = pts[0]!;
  const last = pts[pts.length - 1]!;
  if (hour <= first.hour) return first.doMgL;
  if (hour >= last.hour) return last.doMgL;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1]!;
    const b = pts[i]!;
    if (hour <= b.hour) {
      const t = (hour - a.hour) / (b.hour - a.hour);
      return a.doMgL + (b.doMgL - a.doMgL) * t;
    }
  }
  return last.doMgL;
}

/* ------------------------------------------------------------------ */
/* 2. Threshold lab demo set (frontier page)                           */
/* ------------------------------------------------------------------ */

export interface DemoSet {
  label: string;
  /** Synthetic low-oxygen night risk scores, 0–100. */
  lowScores: readonly number[];
  /** Synthetic safe night risk scores, 0–100. */
  safeScores: readonly number[];
}

const LOW_SCORES = [94, 90, 86, 83, 79, 76, 72, 68, 65, 61, 57, 54, 50, 46, 42, 37, 33, 28, 22, 14] as const;

/** 48 higher safe scores plus 32 zero scores = 80 synthetic safe nights. */
const SAFE_SCORES: readonly number[] = [
  88, 84, 80, 77, 73, 70, 66, 63, 59, 56, 52, 49, 46, 43, 40, 37, 34, 31, 28, 26, 24, 22, 20, 18, 16,
  15, 14, 13, 12, 11, 10, 9, 8, 8, 7, 7, 6, 6, 5, 5, 4, 4, 3, 3, 2, 2, 1, 1, ...new Array<number>(32).fill(0),
];

export const DEMO_SET: DemoSet = {
  label: 'Illustrative lab · synthetic demo nights · not USGS data',
  lowScores: LOW_SCORES,
  safeScores: SAFE_SCORES,
};

export const DEMO = {
  thresholdMin: 0,
  thresholdMax: 100,
  lowCount: LOW_SCORES.length,
  safeCount: SAFE_SCORES.length,
  totalCount: LOW_SCORES.length + SAFE_SCORES.length,
} as const;
