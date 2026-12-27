import { describe, expect, it } from 'vitest';
import writeup from '../src/content/writeup.md?raw';

const required = [
  '6,387',
  '112 USGS monitoring sites',
  '56/56',
  '56 unseen',
  '0.539',
  '0.508',
  '1.499',
  '6.1%',
  '−13.9% to +1.3%',
  '64%',
  '352',
  '276',
  '227',
  '390',
  '262',
  '9pm value minus the 7-night average drop',
  'temperature',
  'altitude',
  'Not in workspace',
  'not aquaculture ponds',
  'AI-use disclosure',
  'USGS',
];

describe('modeling write-up content', () => {
  it('contains every verified fact and required section', () => {
    for (const s of required) {
      expect(writeup, `missing: ${s}`).toContain(s);
    }
    for (const h of [
      '## 1. The decision',
      '## 2. Variables and units',
      '## 3. Oxygen-budget formulation',
      '## 4. The rules',
      '## 5. Held-out test design',
      '## 6. Results',
      '## 7. Sensitivity appendix',
      '## 8. Why persistence is hard to beat',
      '## 9. Limitations and responsible use',
      '## 10. AI-use disclosure, sources and credit',
    ]) {
      expect(writeup).toContain(h);
    }
  });

  it('keeps every sensitivity dimension and does not fill in sensitivity values', () => {
    for (const d of ['| k |', '| R |', '| history |', '| cooling |', '| altitude |']) {
      expect(writeup).toContain(d);
    }
    expect(writeup).toContain('Source table required');
    expect(writeup).toContain('The actual table is not in this workspace.');
  });

  it('does not claim preregistration, pond validation, or a physics win over persistence', () => {
    expect(writeup).toMatch(/does not claim preregistration/i);
    expect(writeup).toMatch(/does not beat last night’s minimum/i);
    expect(writeup).not.toMatch(/beats (persistence|last night)/i);
    expect(writeup).not.toMatch(/pond[- ]validated/i);
    expect(writeup).not.toMatch(/preregistered (study|analysis|plan) (that|which)/i);
    expect(writeup).not.toMatch(/95%|99% confidence/i);
  });

  it('states the limits on the reported interval, comparison rule and formula without authoring to-dos', () => {
    expect(writeup).toContain('**Not verified here:** the interval’s confidence level and centering are not recorded in this workspace.');
    expect(writeup).toContain('**Not verified here:** the rule’s name, definition, and missed-night count are not recorded in this workspace.');
    expect(writeup).toContain('**Not verified here:** the parameter names and constants should be checked against the project code, which is not in this workspace.');
    expect(writeup).not.toMatch(/before submission/i);
  });

  it('declares AI use and includes the no-2025 boundary', () => {
    expect(writeup).toContain('Freebuff, an AI coding agent');
    expect(writeup).toContain('No 2025 data was used');
    expect(writeup).toContain('No PSI dataset was used');
  });
});
