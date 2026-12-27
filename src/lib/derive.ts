import { FACTS } from '../data/facts.ts';

/** Formatting helpers shared by charts, copy, and tests. */

const intFmt = new Intl.NumberFormat('en-US');

export function fmtInt(n: number): string {
  return intFmt.format(n);
}

/** Fixed decimals with an explicit sign where useful; uses a true minus sign. */
export function fmtSigned(n: number, digits = 1): string {
  const abs = Math.abs(n).toFixed(digits);
  if (n > 0) return `+${abs}`;
  if (n < 0) return `\u2212${abs}`;
  return abs;
}

export function fmtFixed(n: number, digits = 3): string {
  return n.toFixed(digits);
}

export function pctText(n: number, digits = 1): string {
  return `${n.toFixed(digits)}%`;
}

export function signedPctText(n: number, digits = 1): string {
  return `${fmtSigned(n, digits)}%`;
}

/* ------------------------------------------------------------------ */
/* Transparent arithmetic restatements of the verified facts.          */
/* Tests pin each value to the reported figure in the fact card.       */
/* ------------------------------------------------------------------ */

/** (0.539 − 0.508) / 0.508 = +6.1% worse for the physics model. */
export const physicsVsPersistenceRelPct =
  ((FACTS.mae.physics - FACTS.mae.persistence) / FACTS.mae.persistence) * 100;

/** 1 − 0.539 / 1.499 = 64.0% lower error for the physics model vs current practice. */
export const physicsVsPracticeRelPct =
  (1 - FACTS.mae.physics / FACTS.mae.currentPractice) * 100;

/** 1.499 / 0.539 = 2.78× the physics model's MAE. */
export const practiceToPhysicsRatio = FACTS.mae.currentPractice / FACTS.mae.physics;

export const missedDiff = {
  physicsMoreThanPersistence: FACTS.missed.physics - FACTS.missed.persistence,
  persistenceMoreThanS6: FACTS.missed.persistence - FACTS.missed.s6,
  physicsMoreThanS6: FACTS.missed.physics - FACTS.missed.s6,
} as const;

export const falseAlarmDiff = FACTS.falseAlarms.s6 - FACTS.falseAlarms.comparison;

/** 128 / 262 = +49% more false alarms for S6 than the comparison rule. */
export const falseAlarmRelPct = (falseAlarmDiff / FACTS.falseAlarms.comparison) * 100;

/** Share of ALL test nights (not a rate among low-oxygen nights). */
export function shareOfTestNights(count: number): number {
  return (count / FACTS.evaluation.testNights) * 100;
}

/** Shared, pre-formatted strings so no two surfaces drift. */
export const NUM = {
  sites: fmtInt(FACTS.evaluation.totalSites),
  split: `${FACTS.evaluation.devSites}/${FACTS.evaluation.testSites}`,
  testSites: fmtInt(FACTS.evaluation.testSites),
  testNights: fmtInt(FACTS.evaluation.testNights),
  year: String(FACTS.evaluation.testYear),
  maePhysics: fmtFixed(FACTS.mae.physics),
  maePersistence: fmtFixed(FACTS.mae.persistence),
  maePractice: fmtFixed(FACTS.mae.currentPractice),
  physicsWorsePct: pctText(FACTS.comparisons.physicsVsPersistence.pctWorse, 1),
  ciLow: signedPctText(FACTS.comparisons.physicsVsPersistence.ciLowPct, 1),
  ciHigh: signedPctText(FACTS.comparisons.physicsVsPersistence.ciHighPct, 1),
  physicsLowerPct: pctText(FACTS.comparisons.physicsVsCurrentPractice.pctLowerError, 0),
  missedPhysics: fmtInt(FACTS.missed.physics),
  missedPersistence: fmtInt(FACTS.missed.persistence),
  missedS6: fmtInt(FACTS.missed.s6),
  faS6: fmtInt(FACTS.falseAlarms.s6),
  faComparison: fmtInt(FACTS.falseAlarms.comparison),
  dPhysicsPersistence: fmtInt(missedDiff.physicsMoreThanPersistence),
  dPersistenceS6: fmtInt(missedDiff.persistenceMoreThanS6),
  dPhysicsS6: fmtInt(missedDiff.physicsMoreThanS6),
  dFalseAlarms: fmtInt(falseAlarmDiff),
  ratioPracticePhysics: practiceToPhysicsRatio.toFixed(2),
  faRelPct: `${Math.round(falseAlarmRelPct)}%`,
} as const;
