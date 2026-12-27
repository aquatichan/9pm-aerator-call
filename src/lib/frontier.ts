import { DEMO, DEMO_SET } from '../data/illustrative.ts';
import { DEFAULT_WEIGHTS, priorityById, type PriorityId } from './priorities.ts';

/**
 * Threshold-lab mechanics on the synthetic demo set.
 * A demo night alarms when its illustrative risk score is >= threshold.
 */
export interface DemoCounts {
  threshold: number;
  caught: number;
  missed: number;
  falseAlarms: number;
  quiet: number;
}

export function clampThreshold(t: number): number {
  if (!Number.isFinite(t)) return DEMO.thresholdMin;
  return Math.min(DEMO.thresholdMax, Math.max(DEMO.thresholdMin, Math.round(t)));
}

export function demoCounts(threshold: number): DemoCounts {
  const t = clampThreshold(threshold);
  const caught = DEMO_SET.lowScores.filter((s) => s >= t).length;
  const missed = DEMO_SET.lowScores.length - caught;
  const falseAlarms = DEMO_SET.safeScores.filter((s) => s >= t).length;
  const quiet = DEMO_SET.safeScores.length - falseAlarms;
  return { threshold: t, caught, missed, falseAlarms, quiet };
}

export interface DemoWeights {
  weightMissed: number;
  weightFalseAlarm: number;
}

export function weightsForPriority(priority: PriorityId | null): DemoWeights {
  if (priority === null) return { ...DEFAULT_WEIGHTS };
  const def = priorityById(priority);
  return { weightMissed: def.weightMissed, weightFalseAlarm: def.weightFalseAlarm };
}

/**
 * Pick the demo threshold with the lowest weighted error.
 * Tie-break: fewer missed low-oxygen nights, then the higher threshold (fewer false alarms).
 */
export function suggestThreshold(priority: PriorityId | null): number {
  const { weightMissed, weightFalseAlarm } = weightsForPriority(priority);
  let best: DemoCounts | null = null;
  let bestCost = Number.POSITIVE_INFINITY;
  for (let t = DEMO.thresholdMin; t <= DEMO.thresholdMax; t++) {
    const c = demoCounts(t);
    const cost = weightMissed * c.missed + weightFalseAlarm * c.falseAlarms;
    if (
      best === null ||
      cost < bestCost - 1e-9 ||
      (Math.abs(cost - bestCost) < 1e-9 &&
        (c.missed < best.missed || (c.missed === best.missed && c.threshold > best.threshold)))
    ) {
      best = c;
      bestCost = cost;
    }
  }
  return best ? best.threshold : 0;
}

/** Thresholds shown in the synced accessible table (every 10, descending). */
export const TABLE_THRESHOLDS: readonly number[] = Array.from({ length: 11 }, (_, i) => 100 - i * 10);

/** Table rows: fixed grid plus the current threshold and the suggestion, sorted descending. */
export function tableThresholds(current: number, suggested: number): number[] {
  const set = new Set<number>([...TABLE_THRESHOLDS, clampThreshold(current), clampThreshold(suggested)]);
  return [...set].sort((a, b) => b - a);
}

export interface DemoFrontierPoint {
  threshold: number;
  missed: number;
  falseAlarms: number;
}

/** Full illustrative sweep, ordered by threshold descending (missed 0 → 20). */
export function demoFrontierSweep(): DemoFrontierPoint[] {
  const out: DemoFrontierPoint[] = [];
  let prev: string | null = null;
  for (let t = DEMO.thresholdMax; t >= DEMO.thresholdMin; t--) {
    const c = demoCounts(t);
    const key = `${c.missed}:${c.falseAlarms}`;
    if (key !== prev) {
      out.push({ threshold: t, missed: c.missed, falseAlarms: c.falseAlarms });
      prev = key;
    }
  }
  return out;
}

/** Human sentence for the current demo state. */
export function demoSummary(c: DemoCounts): string {
  return `Threshold ${c.threshold}: ${c.missed} of ${DEMO.lowCount} demo low-oxygen nights missed, ${c.falseAlarms} of ${DEMO.safeCount} demo safe nights flagged as false alarms.`;
}

/** Weight explanation shown next to the slider. */
export function weightExplanation(priority: PriorityId | null): string {
  const w = weightsForPriority(priority);
  if (w.weightMissed === w.weightFalseAlarm) return 'missed nights and false alarms weigh equally';
  return w.weightMissed > w.weightFalseAlarm
    ? `a missed low-oxygen night weighs ${w.weightMissed}× a false alarm`
    : `a false alarm weighs ${w.weightFalseAlarm}× a missed low-oxygen night`;
}
