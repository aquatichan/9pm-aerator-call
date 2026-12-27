/**
 * Verified fact card — the single source of truth for every number on the site.
 * Source of truth: FACT_CARD.md (locked). Do not edit a number here without
 * changing FACT_CARD.md first and re-running the claims audit.
 */
export const FACTS = {
  evaluation: {
    totalSites: 112,
    devSites: 56,
    testSites: 56,
    testNights: 6387,
    testYear: 2024,
  },
  mae: {
    physics: 0.539,
    persistence: 0.508,
    currentPractice: 1.499,
  },
  /** Reported comparisons. "Ours first": physics model first. */
  comparisons: {
    physicsVsPersistence: {
      pctWorse: 6.1,
      ciLowPct: -13.9,
      ciHighPct: 1.3,
      /** The fact record does not state the interval's level or centering. */
      intervalLevelKnown: false,
    },
    physicsVsCurrentPractice: {
      pctLowerError: 64,
    },
  },
  missed: {
    physics: 352,
    persistence: 276,
    s6: 227,
  },
  falseAlarms: {
    s6: 390,
    comparison: 262,
  },
  s6: {
    windowNights: 7,
    definition: '9pm value minus the 7-night average drop',
  },
  sensitivity: ['k', 'R', 'history', 'cooling', 'altitude'],
  comparisonRule: {
    /** The fact card names this only as "the comparison rule in the project record". */
    nameVerified: false,
    label: 'Comparison rule (project record)',
  },
} as const;

export type FactRuleKey = 'physics' | 'persistence' | 'currentPractice' | 's6' | 'comparison';
