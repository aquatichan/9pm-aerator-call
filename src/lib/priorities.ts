import { FACTS } from '../data/facts.ts';
import { NUM } from './derive.ts';
import type { RuleId } from '../data/rules.ts';

export type PriorityId = 'misses' | 'false-alarms' | 'balance';

export interface PriorityDef {
  id: PriorityId;
  label: string;
  blurb: string;
  /** Demo-lab suggestion weights (teaching device, not a project finding). */
  weightMissed: number;
  weightFalseAlarm: number;
}

export const PRIORITY_LIST: readonly PriorityDef[] = [
  {
    id: 'misses',
    label: 'Avoid missed low nights',
    blurb: 'A missed low-oxygen night is the cost you least want to pay.',
    weightMissed: 3,
    weightFalseAlarm: 1,
  },
  {
    id: 'false-alarms',
    label: 'Reduce false alarms',
    blurb: 'An unnecessary aerator night is the cost you least want to pay.',
    weightMissed: 1,
    weightFalseAlarm: 3,
  },
  {
    id: 'balance',
    label: 'Balance both',
    blurb: 'Count both mistakes and look for fewer errors in total.',
    weightMissed: 1,
    weightFalseAlarm: 1,
  },
];

export const DEFAULT_WEIGHTS = { weightMissed: 1, weightFalseAlarm: 1 } as const;

export function isPriorityId(v: unknown): v is PriorityId {
  return v === 'misses' || v === 'false-alarms' || v === 'balance';
}

export function priorityById(id: PriorityId): PriorityDef {
  const found = PRIORITY_LIST.find((p) => p.id === id);
  if (!found) throw new Error(`Unknown priority: ${String(id)}`);
  return found;
}

export interface Verdict {
  priority: PriorityId | null;
  /** Rule the verified record points to for this priority (highlight target). */
  ruleId: RuleId;
  /** True when the highlighted rule has a missing coordinate in the workspace. */
  partial: boolean;
  eyebrow: string;
  headline: string;
  body: string;
  cost: string;
  threshold: string;
  caveat: string;
  /** Explanation of the demo-lab suggestion for this priority. */
  demoNote: string;
}

const CAVEAT =
  `Counts cover ${NUM.testNights} unseen test nights at ${NUM.testSites} USGS monitoring sites (${NUM.year}) — rivers and lakes, not aquaculture ponds.`;

const e = FACTS.evaluation;
const n = NUM;

/**
 * Verdicts are built from the fact card only. No rule is crowned universally:
 * each answer names its cost and any missing coordinate.
 */
export function verdictFor(priority: PriorityId | null): Verdict {
  switch (priority) {
    case 'misses':
      return {
        priority,
        ruleId: 's6',
        partial: false,
        eyebrow: 'Your priority · Avoid missed low nights',
        headline: 'S6 has the fewest recorded missed low-oxygen nights.',
        body: `S6 missed ${n.missedS6} low-oxygen nights out of ${n.testNights} test nights — ${n.dPersistenceS6} fewer than last night’s minimum (${n.missedPersistence}) and ${n.dPhysicsS6} fewer than the physics model (${n.missedPhysics}).`,
        cost: `The cost is alarm fatigue: ${n.faS6} false alarms, ${n.dFalseAlarms} more than the ${n.faComparison} recorded for the comparison rule in the project record.`,
        threshold:
          'Use S6 at the project-record threshold. The numeric cutoff is not in the workspace, so confirm it before field use.',
        caveat: CAVEAT,
        demoNote:
          'The lab below weighs a missed low-oxygen night 3× a false alarm and snaps the demo threshold to the lowest-cost setting.',
      };
    case 'false-alarms':
      return {
        priority,
        ruleId: 'comparison',
        partial: true,
        eyebrow: 'Your priority · Reduce false alarms',
        headline: 'The comparison rule has the fewest recorded false alarms.',
        body: `It recorded ${n.faComparison} false alarms out of ${n.testNights} test nights — ${n.dFalseAlarms} fewer than S6 (${n.faS6}).`,
        cost:
          'What it costs: its missed low-oxygen nights are not in the workspace, so the safety side of this choice is unverified. The rule’s own name and definition are also unconfirmed.',
        threshold:
          'No numeric threshold is recorded for this rule in the workspace. Confirm both counts before relying on this option.',
        caveat: CAVEAT,
        demoNote:
          'The lab below weighs a false alarm 3× a missed low-oxygen night. It shows what zero false alarms can cost in missed nights.',
      };
    case 'balance':
      return {
        priority,
        ruleId: 's6',
        partial: false,
        eyebrow: 'Your priority · Balance both',
        headline: 'Only S6 has both sides recorded, so it is the only balanced point we can score.',
        body: `S6: ${n.missedS6} missed low-oxygen nights and ${n.faS6} false alarms out of ${n.testNights} test nights.`,
        cost: `What is missing: the comparison rule’s missed nights (it has ${n.faComparison} false alarms), plus false-alarm counts for last night’s minimum (${n.missedPersistence} missed) and the physics model (${n.missedPhysics} missed).`,
        threshold:
          'S6 at the project-record threshold is the only verified balanced option; the numeric cutoff is not in the workspace.',
        caveat: CAVEAT,
        demoNote:
          'The lab below weighs missed nights and false alarms equally and snaps the demo threshold to the lowest-cost setting.',
      };
    case null:
    default:
      return {
        priority: null,
        ruleId: 's6',
        partial: false,
        eyebrow: 'No priority set',
        headline: 'Start with the one complete pair in the record.',
        body: `S6 recorded ${n.missedS6} missed low-oxygen nights and ${n.faS6} false alarms out of ${n.testNights} test nights. It is the only rule with both counts in the workspace.`,
        cost:
          'The other rules each have a missing coordinate. Choose a priority to see which way the verified record points — and what that choice costs.',
        threshold:
          'S6 at the project-record threshold; the numeric cutoff is not in the workspace.',
        caveat: CAVEAT,
        demoNote:
          'The lab below weighs missed nights and false alarms equally until you pick a priority.',
      };
  }
}

/** Parse `?priority=` for deep links. Invalid or absent values return null. */
export function parsePriorityParam(search: string): PriorityId | null {
  const value = new URLSearchParams(search).get('priority');
  return isPriorityId(value) ? value : null;
}

/** Short baseline sentence for charts and proof blocks. */
export const SAMPLE_LABEL = `${n.testNights} test nights · ${n.testSites} unseen USGS sites · ${e.testYear}`;
