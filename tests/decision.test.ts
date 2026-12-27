import { describe, expect, it } from 'vitest';
import { DECISION_ROWS, MISSING, RULES, RULE_ORDER, THREE_RULES } from '../src/data/rules.ts';
import { FACTS } from '../src/data/facts.ts';

describe('decision table data', () => {
  it('has five rules and keeps the three error rules in the verified order', () => {
    expect(RULE_ORDER).toEqual(['physics', 'persistence', 'currentPractice', 's6', 'comparison']);
    expect(THREE_RULES).toEqual(['physics', 'persistence', 'currentPractice']);
    expect(Object.keys(RULES)).toHaveLength(5);
  });

  it('matches the fact card for every recorded value', () => {
    expect(RULES.physics.mae).toBe(FACTS.mae.physics);
    expect(RULES.persistence.mae).toBe(FACTS.mae.persistence);
    expect(RULES.currentPractice.mae).toBe(FACTS.mae.currentPractice);
    expect(RULES.physics.missed).toBe(FACTS.missed.physics);
    expect(RULES.persistence.missed).toBe(FACTS.missed.persistence);
    expect(RULES.s6.missed).toBe(FACTS.missed.s6);
    expect(RULES.s6.falseAlarms).toBe(FACTS.falseAlarms.s6);
    expect(RULES.comparison.falseAlarms).toBe(FACTS.falseAlarms.comparison);
  });

  it('leaves every unverified value null, never guessed', () => {
    expect(RULES.physics.falseAlarms).toBeNull();
    expect(RULES.persistence.falseAlarms).toBeNull();
    expect(RULES.currentPractice.missed).toBeNull();
    expect(RULES.currentPractice.falseAlarms).toBeNull();
    expect(RULES.s6.mae).toBeNull();
    expect(RULES.comparison.mae).toBeNull();
    expect(RULES.comparison.missed).toBeNull();
  });

  it('renders every null as "Not in workspace" in the decision rows', () => {
    const rows = ['mae', 'missed', 'falseAlarms'].map((k) => DECISION_ROWS.find((r) => r.key === k)!);
    for (const row of rows) {
      for (const id of RULE_ORDER) {
        const r = RULES[id];
        const raw = row.key === 'mae' ? r.mae : row.key === 'missed' ? r.missed : r.falseAlarms;
        const text = row.value(r);
        if (raw === null) {
          expect(text).toBe(MISSING);
          expect(row.missing?.(r)).toBe(true);
        } else {
          expect(text).not.toBe(MISSING);
          expect(row.missing?.(r)).toBe(false);
        }
      }
    }
  });

  it('has no universal winner: three different rules lead the three recorded measures', () => {
    const mae = RULE_ORDER.filter((id) => RULES[id].mae !== null);
    const lowestMae = mae.reduce((a, b) => (RULES[a].mae! <= RULES[b].mae! ? a : b));
    expect(lowestMae).toBe('persistence');

    const missed = RULE_ORDER.filter((id) => RULES[id].missed !== null);
    const fewestMissed = missed.reduce((a, b) => (RULES[a].missed! <= RULES[b].missed! ? a : b));
    expect(fewestMissed).toBe('s6');

    const fa = RULE_ORDER.filter((id) => RULES[id].falseAlarms !== null);
    const fewestFa = fa.reduce((a, b) => (RULES[a].falseAlarms! <= RULES[b].falseAlarms! ? a : b));
    expect(fewestFa).toBe('comparison');

    // And S6 has the most recorded false alarms.
    const mostFa = fa.reduce((a, b) => (RULES[a].falseAlarms! >= RULES[b].falseAlarms! ? a : b));
    expect(mostFa).toBe('s6');
  });

  it('pins the comparison rule label to the sourced wording and keeps its open questions visible', () => {
    expect(RULES.comparison.name).toBe('Comparison rule (project record)');
    expect(RULES.comparison.definition.toLowerCase()).toContain('does not give its name or definition');
    expect(RULES.comparison.evidenceNote).toContain('not in workspace');
  });

  it('states the verified losses and wins in the right direction', () => {
    expect(RULES.physics.winsWhen).toContain('64%');
    expect(RULES.physics.winsWhen).toContain('does not beat last night’s minimum');
    expect(RULES.persistence.winsWhen).toContain('lowest average error recorded');
    expect(RULES.currentPractice.failureMode).toContain('2.78×');
    expect(RULES.currentPractice.winsWhen).toContain('Not on the recorded error metric');
    expect(RULES.s6.winsWhen).toContain('227');
    expect(RULES.s6.winsWhen).toContain('The cost is alarm fatigue');
  });
});
