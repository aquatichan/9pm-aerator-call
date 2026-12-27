import { describe, expect, it } from 'vitest';
import {
  PRIORITY_LIST,
  isPriorityId,
  parsePriorityParam,
  priorityById,
  verdictFor,
} from '../src/lib/priorities.ts';
import { RULES } from '../src/data/rules.ts';

describe('priority definitions', () => {
  it('defines exactly three priorities with unique ids and labels', () => {
    expect(PRIORITY_LIST.map((p) => p.id)).toEqual(['misses', 'false-alarms', 'balance']);
    expect(new Set(PRIORITY_LIST.map((p) => p.label)).size).toBe(3);
    expect(PRIORITY_LIST.map((p) => p.label)).toEqual([
      'Avoid missed low nights',
      'Reduce false alarms',
      'Balance both',
    ]);
    for (const p of PRIORITY_LIST) {
      expect(p.blurb.length).toBeGreaterThan(20);
    }
  });

  it('validates priority ids and deep-link params', () => {
    expect(isPriorityId('misses')).toBe(true);
    expect(isPriorityId('winner')).toBe(false);
    expect(isPriorityId(null)).toBe(false);
    expect(parsePriorityParam('?priority=false-alarms')).toBe('false-alarms');
    expect(parsePriorityParam('?priority=balance&x=1')).toBe('balance');
    expect(parsePriorityParam('?priority=nope')).toBeNull();
    expect(parsePriorityParam('')).toBeNull();
    expect(priorityById('misses').label).toBe('Avoid missed low nights');
    expect(() => priorityById('nope' as never)).toThrow();
  });
});

describe('verdicts are built only from verified facts', () => {
  const all = [null, 'misses', 'false-alarms', 'balance'].map((p) => verdictFor(p as never));

  it('points misses-first to S6 and states the cost in false alarms', () => {
    const v = verdictFor('misses');
    expect(v.ruleId).toBe('s6');
    expect(v.partial).toBe(false);
    expect(v.headline).toContain('S6');
    expect(v.body).toContain('227');
    expect(v.body).toContain('6,387');
    expect(v.body).toContain('49');
    expect(v.body).toContain('276');
    expect(v.body).toContain('125');
    expect(v.body).toContain('352');
    expect(v.cost).toContain('390');
    expect(v.cost).toContain('128');
    expect(v.cost).toContain('262');
    expect(v.cost.toLowerCase()).toContain('comparison rule in the project record');
    expect(v.threshold.toLowerCase()).toContain('not in the workspace');
    expect(v.demoNote).toContain('3×');
  });

  it('points false-alarms-first to the comparison rule and flags the missing safety side', () => {
    const v = verdictFor('false-alarms');
    expect(v.ruleId).toBe('comparison');
    expect(v.partial).toBe(true);
    expect(v.headline).toContain('comparison rule');
    expect(v.body).toContain('262');
    expect(v.body).toContain('6,387');
    expect(v.body).toContain('128');
    expect(v.body).toContain('390');
    expect(v.cost.toLowerCase()).toContain('missed low-oxygen nights are not in the workspace');
    expect(v.cost.toLowerCase()).toContain('unverified');
    expect(v.threshold.toLowerCase()).toContain('no numeric threshold');
  });

  it('answers balance with S6 as the only complete pair, not a universal winner', () => {
    const v = verdictFor('balance');
    expect(v.ruleId).toBe('s6');
    expect(v.headline).toContain('Only S6 has both sides recorded');
    expect(v.body).toContain('227');
    expect(v.body).toContain('390');
    expect(v.body).toContain('6,387');
    expect(v.cost).toContain('262');
    expect(v.cost).toContain('276');
    expect(v.cost).toContain('352');
    // Does not declare a winner on MAE.
    expect(v.body.toLowerCase()).not.toContain('best model');
  });

  it('has a designed neutral state when no priority is set', () => {
    const v = verdictFor(null);
    expect(v.priority).toBeNull();
    expect(v.ruleId).toBe('s6');
    expect(v.eyebrow).toBe('No priority set');
    expect(v.body).toContain('only rule with both counts');
    expect(v.cost).toContain('missing coordinate');
  });

  it('always states the sample boundary (USGS sites are not ponds) in the caveat', () => {
    for (const v of all) {
      expect(v.caveat).toContain('6,387 unseen test nights');
      expect(v.caveat).toContain('56 USGS monitoring sites');
      expect(v.caveat).toContain('not aquaculture ponds');
    }
  });

  it('never claims the physics model beats persistence and never uses unverified names', () => {
    for (const v of all) {
      const text = [v.headline, v.body, v.cost, v.threshold].join(' ');
      expect(text).not.toMatch(/beats (last night|persistence)/i);
      expect(text).not.toMatch(/pond[- ]validated/i);
      expect(text).not.toMatch(/\boutperform/i);
      // The comparison rule is never given an invented name.
      expect(text).not.toMatch(/S6 compared rule/);
    }
    // Rules linked by verdicts have the data backing the claim.
    expect(RULES[verdictFor('misses').ruleId].missed).not.toBeNull();
    expect(RULES[verdictFor('false-alarms').ruleId].falseAlarms).not.toBeNull();
  });

  it('produces different explanations for all three priorities', () => {
    const heads = new Set(['misses', 'false-alarms', 'balance'].map((p) => verdictFor(p as never).headline));
    expect(heads.size).toBe(3);
    const ruleIds = new Set(['misses', 'false-alarms', 'balance'].map((p) => verdictFor(p as never).ruleId));
    expect(ruleIds).toEqual(new Set(['s6', 'comparison']));
  });
});
