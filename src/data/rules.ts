import { FACTS } from './facts.ts';

export type RuleId = 'physics' | 'persistence' | 'currentPractice' | 's6' | 'comparison';

export const MISSING = 'Not in workspace';

export interface RuleProfile {
  id: RuleId;
  /** Card heading for the decision table. */
  name: string;
  /** Short label used in tight chart rows. */
  shortName: string;
  /** One-line role in the record. */
  role: string;
  predicts: string;
  definition: string;
  mae: number | null;
  missed: number | null;
  falseAlarms: number | null;
  dataNeeds: string;
  complexity: string;
  failureMode: string;
  winsWhen: string;
  evidenceNote: string;
  colorVar: string;
  /** Marks the rule as belonging to the three-rule MAE comparison. */
  inErrorComparison: boolean;
}

export const RULES: Record<RuleId, RuleProfile> = {
  physics: {
    id: 'physics',
    name: 'Physics model',
    shortName: 'Physics model',
    role: 'Overnight oxygen-budget calculation',
    predicts: 'Dawn oxygen from an overnight oxygen budget.',
    definition:
      'Estimates overnight oxygen with a reaeration–respiration budget and alarms when the predicted dawn low falls below the project’s low-oxygen line.',
    mae: FACTS.mae.physics,
    missed: FACTS.missed.physics,
    falseAlarms: null,
    dataNeeds:
      'Oxygen-budget inputs: k, R, site conditions, cooling and altitude (the five sensitivity dimensions in the project record).',
    complexity: 'High',
    failureMode:
      'When budget assumptions break: stratification, a storm or mixing event, new oxygen demand, or a poor 9pm reading.',
    winsWhen:
      'You want a mechanism-based forecast. It cuts MAE 64% versus two-point current practice, but it does not beat last night’s minimum.',
    evidenceNote: 'False-alarm count not in workspace.',
    colorVar: '--c-physics',
    inErrorComparison: true,
  },
  persistence: {
    id: 'persistence',
    name: 'Last night’s minimum',
    shortName: 'Last night’s minimum',
    role: 'Persistence benchmark',
    predicts: 'Tonight’s low repeats last night’s minimum.',
    definition:
      'Persistence rule: predicts tonight’s dawn low by repeating last night’s minimum dissolved oxygen.',
    mae: FACTS.mae.persistence,
    missed: FACTS.missed.persistence,
    falseAlarms: null,
    dataNeeds: 'Last night’s minimum oxygen reading.',
    complexity: 'Low',
    failureMode:
      'Ignores tonight. A new drop or a new recovery at 9pm does not change the forecast.',
    winsWhen:
      'You want the lowest average error recorded (0.508 mg/L) with almost no data or computation.',
    evidenceNote: 'Lowest MAE recorded. False-alarm count not in workspace.',
    colorVar: '--c-persistence',
    inErrorComparison: true,
  },
  currentPractice: {
    id: 'currentPractice',
    name: 'Two-point current practice',
    shortName: 'Two-point practice',
    role: 'Existing-practice baseline',
    predicts: 'Existing practice, using two oxygen readings.',
    definition:
      'The baseline in the project record: a rule built on two dissolved-oxygen readings. The exact reading times are not in the workspace.',
    mae: FACTS.mae.currentPractice,
    missed: null,
    falseAlarms: null,
    dataNeeds: 'Two oxygen readings.',
    complexity: 'Low',
    failureMode:
      'Largest recorded average error: MAE 1.499 mg/L, 2.78× the physics model’s MAE.',
    winsWhen:
      'Not on the recorded error metric: the physics model’s MAE is 64% lower (0.539 vs 1.499 mg/L).',
    evidenceNote: 'Missed-night and false-alarm counts not in workspace.',
    colorVar: '--c-practice',
    inErrorComparison: true,
  },
  s6: {
    id: 's6',
    name: 'S6 rule',
    shortName: 'S6 rule',
    role: '7-night drop rule',
    predicts: '9pm value minus the 7-night average drop.',
    definition:
      'Predicted dawn low = the 9pm oxygen value minus the average overnight drop over the previous 7 nights.',
    mae: null,
    missed: FACTS.missed.s6,
    falseAlarms: FACTS.falseAlarms.s6,
    dataNeeds: 'Tonight’s 9pm value plus 7 nights of history.',
    complexity: 'Medium',
    failureMode:
      'Most recorded false alarms (390 of 6,387 test nights). Needs 7 nights of history, and a misleading 9pm reading carries straight into the forecast.',
    winsWhen:
      'You can least afford a missed low-oxygen night: 227 missed, the fewest recorded (49 fewer than last night’s minimum, 125 fewer than physics). The cost is alarm fatigue.',
    evidenceNote: 'MAE not in workspace.',
    colorVar: '--c-s6',
    inErrorComparison: false,
  },
  comparison: {
    id: 'comparison',
    name: FACTS.comparisonRule.label,
    shortName: 'Comparison rule',
    role: 'S6 false-alarm comparison in the project record',
    predicts: MISSING + '.',
    definition:
      'The rule the project record compares with S6 on false alarms. The fact record does not give its name or definition; confirm before submission.',
    mae: null,
    missed: null,
    falseAlarms: FACTS.falseAlarms.comparison,
    dataNeeds: MISSING + '.',
    complexity: 'Not recorded',
    failureMode:
      'Not recorded. Only its false-alarm count (262) is in the workspace, so its safety side cannot be judged.',
    winsWhen:
      'You are minimizing false alarms on the recorded counts: 262 vs S6’s 390 (128 fewer). Its missed-night count is needed before trusting this choice.',
    evidenceNote: 'Name, definition and missed-night count not in workspace.',
    colorVar: '--c-comparison',
    inErrorComparison: false,
  },
};

/** Order used on the decision table and most charts. */
export const RULE_ORDER: readonly RuleId[] = [
  'physics',
  'persistence',
  'currentPractice',
  's6',
  'comparison',
];

/** The three rules from the central sentence (MAE comparison). */
export const THREE_RULES: readonly RuleId[] = ['physics', 'persistence', 'currentPractice'];

export interface CriterionRow {
  key: string;
  label: string;
  /** Short label for the stacked mobile cards. */
  shortLabel: string;
  value: (rule: RuleProfile) => string;
  /** Present the value as a missing-data note. */
  missing?: (rule: RuleProfile) => boolean;
  numeric?: boolean;
}

const of = <T>(n: number | null, fmt: (v: number) => string): string =>
  n === null ? MISSING : fmt(n);

const int = (n: number) => new Intl.NumberFormat('en-US').format(n);
const maeFmt = (n: number) => `${n.toFixed(3)} mg/L`;

/** Rows of the "Which rule for which manager" decision table. */
export const DECISION_ROWS: readonly CriterionRow[] = [
  {
    key: 'mae',
    label: 'MAE — average forecast error (lower is better)',
    shortLabel: 'MAE (average error)',
    value: (r) => of(r.mae, maeFmt),
    missing: (r) => r.mae === null,
    numeric: true,
  },
  {
    key: 'missed',
    label: 'Missed low-oxygen nights (of 6,387 test nights; lower is better)',
    shortLabel: 'Missed low-oxygen nights (of 6,387)',
    value: (r) => of(r.missed, int),
    missing: (r) => r.missed === null,
    numeric: true,
  },
  {
    key: 'falseAlarms',
    label: 'False alarms (of 6,387 test nights; lower is better)',
    shortLabel: 'False alarms (of 6,387)',
    value: (r) => of(r.falseAlarms, int),
    missing: (r) => r.falseAlarms === null,
    numeric: true,
  },
  {
    key: 'predicts',
    label: 'What it predicts',
    shortLabel: 'What it predicts',
    value: (r) => r.predicts,
  },
  {
    key: 'dataNeeds',
    label: 'Data it needs',
    shortLabel: 'Data it needs',
    value: (r) => r.dataNeeds,
  },
  {
    key: 'complexity',
    label: 'Complexity',
    shortLabel: 'Complexity',
    value: (r) => r.complexity,
  },
  {
    key: 'failureMode',
    label: 'Main failure mode',
    shortLabel: 'Main failure mode',
    value: (r) => r.failureMode,
  },
  {
    key: 'winsWhen',
    label: 'When it wins',
    shortLabel: 'When it wins',
    value: (r) => r.winsWhen,
  },
];
