import { describe, expect, it } from 'vitest';
import { DEMO, DEMO_SET, HERO_NIGHT, clockLabel, heroOxygenAt } from '../src/data/illustrative.ts';
import {
  TABLE_THRESHOLDS,
  clampThreshold,
  demoCounts,
  demoFrontierSweep,
  demoSummary,
  suggestThreshold,
  tableThresholds,
  weightExplanation,
  weightsForPriority,
} from '../src/lib/frontier.ts';

describe('illustrative demo set', () => {
  it('has 100 synthetic demo nights: 20 low-oxygen and 80 safe', () => {
    expect(DEMO.totalCount).toBe(100);
    expect(DEMO.lowCount).toBe(20);
    expect(DEMO.safeCount).toBe(80);
    expect(DEMO_SET.lowScores).toHaveLength(20);
    expect(DEMO_SET.safeScores).toHaveLength(80);
    for (const s of [...DEMO_SET.lowScores, ...DEMO_SET.safeScores]) {
      expect(Number.isInteger(s)).toBe(true);
      expect(s).toBeGreaterThanOrEqual(0);
      expect(s).toBeLessThanOrEqual(100);
    }
  });

  it('is deterministic', () => {
    expect(suggestThreshold('misses')).toBe(suggestThreshold('misses'));
    expect(demoFrontierSweep()).toEqual(demoFrontierSweep());
  });
});

describe('demo threshold mechanics', () => {
  it('returns exact counts at the extremes', () => {
    // Threshold 0: every demo night alarms.
    expect(demoCounts(0)).toEqual({ threshold: 0, caught: 20, missed: 0, falseAlarms: 80, quiet: 0 });
    // No demo score reaches 100, so threshold 100 means no demo night alarms.
    expect(demoCounts(100)).toEqual({ threshold: 100, caught: 0, missed: 20, falseAlarms: 0, quiet: 80 });
  });

  it('is monotone across every threshold: raising it never lowers misses and never raises false alarms', () => {
    let prev = demoCounts(0);
    for (let t = 1; t <= 100; t++) {
      const c = demoCounts(t);
      expect(c.missed).toBeGreaterThanOrEqual(prev.missed);
      expect(c.falseAlarms).toBeLessThanOrEqual(prev.falseAlarms);
      expect(c.caught).toBe(20 - c.missed);
      expect(c.quiet).toBe(80 - c.falseAlarms);
      expect(c.caught + c.missed).toBe(20);
      expect(c.falseAlarms + c.quiet).toBe(80);
      prev = c;
    }
  });

  it('pins the exact counts at the three suggested thresholds', () => {
    // Misses-first (3:1): threshold 22 catches 19 of 20 lows with 22 false alarms (weighted cost 25).
    expect(demoCounts(22)).toMatchObject({ missed: 1, caught: 19, falseAlarms: 22, quiet: 58 });
    // Balance (1:1): threshold 50 loses 7 lows and raises 11 false alarms (total 18).
    expect(demoCounts(50)).toMatchObject({ missed: 7, caught: 13, falseAlarms: 11, quiet: 69 });
    // False-alarms-first (1:3): threshold 90 catches 2 lows, misses 18, raises 0 false alarms.
    expect(demoCounts(90)).toMatchObject({ missed: 18, caught: 2, falseAlarms: 0, quiet: 80 });
  });

  it('suggests a threshold for each priority using the stated teaching weights', () => {
    expect(weightsForPriority('misses')).toEqual({ weightMissed: 3, weightFalseAlarm: 1 });
    expect(weightsForPriority('balance')).toEqual({ weightMissed: 1, weightFalseAlarm: 1 });
    expect(weightsForPriority('false-alarms')).toEqual({ weightMissed: 1, weightFalseAlarm: 3 });
    expect(weightsForPriority(null)).toEqual({ weightMissed: 1, weightFalseAlarm: 1 });

    expect(suggestThreshold('misses')).toBe(22);
    expect(suggestThreshold('balance')).toBe(50);
    expect(suggestThreshold(null)).toBe(50);
    expect(suggestThreshold('false-alarms')).toBe(90);
  });

  it('chooses the lowest weighted cost at each suggestion (exhaustive check)', () => {
    const cases: [Parameters<typeof suggestThreshold>[0], number, number][] = [
      ['misses', 3, 1],
      ['balance', 1, 1],
      ['false-alarms', 1, 3],
    ];
    for (const [p, wm, wf] of cases) {
      const chosen = suggestThreshold(p);
      const chosenCost = wm * demoCounts(chosen).missed + wf * demoCounts(chosen).falseAlarms;
      for (let t = 0; t <= 100; t++) {
        const c = demoCounts(t);
        expect(wm * c.missed + wf * c.falseAlarms).toBeGreaterThanOrEqual(chosenCost);
      }
    }
  });

  it('clamps and sanitizes thresholds', () => {
    expect(clampThreshold(-5)).toBe(0);
    expect(clampThreshold(150)).toBe(100);
    expect(clampThreshold(50.6)).toBe(51);
    expect(clampThreshold(Number.NaN)).toBe(0);
    expect(clampThreshold(Number.POSITIVE_INFINITY)).toBe(0);
  });

  it('builds synchronized table rows: fixed grid plus current and suggested, sorted descending', () => {
    const rows = tableThresholds(37, 42);
    expect(rows).toEqual([100, 90, 80, 70, 60, 50, 42, 40, 37, 30, 20, 10, 0]);
    expect(new Set(rows).size).toBe(rows.length);
    for (let i = 1; i < rows.length; i++) expect(rows[i]!).toBeLessThan(rows[i - 1]!);
    // When current and suggested coincide, the row appears once.
    expect(tableThresholds(42, 42).filter((t) => t === 42)).toHaveLength(1);
    expect(TABLE_THRESHOLDS).toHaveLength(11);
  });

  it('sweep has no duplicate points and spans from alarm-everywhere to never-alarm', () => {
    const sweep = demoFrontierSweep();
    expect(sweep[0]).toEqual({ threshold: 100, missed: 20, falseAlarms: 0 });
    expect(sweep[sweep.length - 1]).toEqual({ threshold: 0, missed: 0, falseAlarms: 80 });
    const keys = sweep.map((d) => `${d.missed}:${d.falseAlarms}`);
    expect(new Set(keys).size).toBe(keys.length);
    // Along the sweep from never-alarm to alarm-everywhere, misses fall and false alarms rise.
    for (let i = 1; i < sweep.length; i++) {
      expect(sweep[i]!.missed).toBeLessThanOrEqual(sweep[i - 1]!.missed);
      expect(sweep[i]!.falseAlarms).toBeGreaterThanOrEqual(sweep[i - 1]!.falseAlarms);
      expect(sweep[i]!.threshold).toBeLessThan(sweep[i - 1]!.threshold);
    }
  });

  it('describes the state in words with both denominators', () => {
    const s = demoSummary(demoCounts(50));
    expect(s).toBe('Threshold 50: 7 of 20 demo low-oxygen nights missed, 11 of 80 demo safe nights flagged as false alarms.');
    expect(weightExplanation('misses')).toContain('3×');
    expect(weightExplanation('false-alarms')).toContain('3×');
    expect(weightExplanation('balance')).toContain('equally');
  });
});

describe('illustrative hero curve', () => {
  it('starts at 9pm above the line and ends below the example line at dawn', () => {
    expect(HERO_NIGHT.startHour).toBe(21);
    expect(HERO_NIGHT.endHour).toBe(30);
    expect(heroOxygenAt(21)).toBeCloseTo(7.6, 5);
    expect(heroOxygenAt(29.5)).toBeCloseTo(2.62, 5);
    expect(heroOxygenAt(29.5)).toBeLessThan(HERO_NIGHT.exampleLineMgL);
    expect(heroOxygenAt(21)).toBeGreaterThan(HERO_NIGHT.exampleLineMgL);
  });

  it('interpolates between points and clamps outside the window', () => {
    expect(heroOxygenAt(20)).toBeCloseTo(7.6, 5);
    expect(heroOxygenAt(31)).toBeCloseTo(2.7, 5);
    expect(heroOxygenAt(21.5)).toBeCloseTo(7.35, 5);
    expect(heroOxygenAt(28.5)).toBeGreaterThan(2.75);
    expect(heroOxygenAt(28.5)).toBeLessThan(3.2);
  });

  it('formats clock labels for the overnight window', () => {
    expect(clockLabel(21)).toBe('9:00 PM');
    expect(clockLabel(24)).toBe('12:00 AM');
    expect(clockLabel(27)).toBe('3:00 AM');
    expect(clockLabel(29.5)).toBe('5:30 AM');
    expect(clockLabel(30)).toBe('6:00 AM');
  });
});
