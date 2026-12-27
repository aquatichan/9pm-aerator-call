import { describe, expect, it } from 'vitest';
import { FACTS } from '../src/data/facts.ts';
import {
  NUM,
  falseAlarmDiff,
  falseAlarmRelPct,
  fmtInt,
  fmtSigned,
  missedDiff,
  physicsVsPersistenceRelPct,
  physicsVsPracticeRelPct,
  practiceToPhysicsRatio,
  shareOfTestNights,
  signedPctText,
} from '../src/lib/derive.ts';

describe('verified fact card', () => {
  it('locks the evaluation frame', () => {
    expect(FACTS.evaluation).toEqual({
      totalSites: 112,
      devSites: 56,
      testSites: 56,
      testNights: 6387,
      testYear: 2024,
    });
  });

  it('locks MAE, comparisons and decision counts', () => {
    expect(FACTS.mae.physics).toBe(0.539);
    expect(FACTS.mae.persistence).toBe(0.508);
    expect(FACTS.mae.currentPractice).toBe(1.499);
    expect(FACTS.comparisons.physicsVsPersistence.pctWorse).toBe(6.1);
    expect(FACTS.comparisons.physicsVsPersistence.ciLowPct).toBe(-13.9);
    expect(FACTS.comparisons.physicsVsPersistence.ciHighPct).toBe(1.3);
    expect(FACTS.comparisons.physicsVsCurrentPractice.pctLowerError).toBe(64);
    expect(FACTS.missed).toEqual({ physics: 352, persistence: 276, s6: 227 });
    expect(FACTS.falseAlarms).toEqual({ s6: 390, comparison: 262 });
    expect(FACTS.s6.windowNights).toBe(7);
    expect(FACTS.sensitivity).toEqual(['k', 'R', 'history', 'cooling', 'altitude']);
  });

  it('never claims the comparison rule name is verified', () => {
    expect(FACTS.comparisonRule.nameVerified).toBe(false);
    expect(FACTS.comparisonRule.label).toBe('Comparison rule (project record)');
  });
});

describe('transparent arithmetic restatements', () => {
  it('reproduces the reported 6.1% physics-vs-persistence loss', () => {
    expect(physicsVsPersistenceRelPct).toBeCloseTo(6.1024, 3);
    expect(FACTS.comparisons.physicsVsPersistence.pctWorse).toBeCloseTo(physicsVsPersistenceRelPct, 1);
    expect(NUM.physicsWorsePct).toBe('6.1%');
    // Physics MAE is higher (worse) than persistence.
    expect(FACTS.mae.physics).toBeGreaterThan(FACTS.mae.persistence);
  });

  it('reproduces the reported 64% physics-vs-current-practice gain', () => {
    expect(physicsVsPracticeRelPct).toBeCloseTo(64.0427, 3);
    expect(FACTS.comparisons.physicsVsCurrentPractice.pctLowerError).toBeCloseTo(physicsVsPracticeRelPct, 0);
    expect(NUM.physicsLowerPct).toBe('64%');
  });

  it('computes the mismatch multipliers and differences', () => {
    expect(practiceToPhysicsRatio).toBeCloseTo(2.7811, 4);
    expect(NUM.ratioPracticePhysics).toBe('2.78');
    expect(missedDiff).toEqual({ physicsMoreThanPersistence: 76, persistenceMoreThanS6: 49, physicsMoreThanS6: 125 });
    expect(falseAlarmDiff).toBe(128);
    expect(falseAlarmRelPct).toBeCloseTo(48.855, 2);
    expect(NUM.faRelPct).toBe('49%');
  });

  it('computes shares of ALL test nights, not rates among low-oxygen nights', () => {
    expect(shareOfTestNights(227)).toBeCloseTo(3.554, 3);
    expect(shareOfTestNights(390)).toBeCloseTo(6.106, 3);
    expect(NUM.testNights).toBe('6,387');
    expect(fmtInt(352)).toBe('352');
  });

  it('formats signed numbers with a true minus sign for the interval', () => {
    expect(signedPctText(-13.9)).toBe('\u221213.9%');
    expect(signedPctText(1.3)).toBe('+1.3%');
    expect(fmtSigned(0)).toBe('0.0');
    expect(NUM.ciLow).toBe('\u221213.9%');
    expect(NUM.ciHigh).toBe('+1.3%');
  });
});
