import { describe, expect, it } from 'vitest';
import {
  decisionCountsFigure,
  heroNightCurve,
  heroNightCurveNarrow,
  heroTraceReadout,
  heroTraceSamples,
  labFrontierSvg,
  maeBarWidths,
  maeFigure,
  maeNarrowSvg,
  operatingPointsFigure,
  sensitivityFigure,
} from '../src/charts/index.ts';
import { demoCounts } from '../src/lib/frontier.ts';
import { figureHtml } from '../src/ui/figure.ts';
import { FACTS } from '../src/data/facts.ts';

describe('Figure 1 — MAE by rule with reported interval', () => {
  const fig = maeFigure();

  it('has accessible SVG labelling and the verified values', () => {
    expect(fig.svg).toContain('role="img"');
    expect(fig.svg).toContain('aria-labelledby="fig1-title fig1-desc"');
    expect(fig.svg).toContain('id="fig1-title"');
    expect(fig.svg).toContain('id="fig1-desc"');
    for (const s of ['1.499 mg/L', '0.539 mg/L', '0.508 mg/L', '64% lower error', '6.1% worse', '−13.9% to +1.3%', 'includes zero', 'mg/L']) {
      expect(fig.svg).toContain(s);
    }
  });

  it('shows units, denominator, sample and evidence label in title/caption/table', () => {
    expect(fig.kicker).toContain('Figure 1');
    expect(fig.evidence).toContain('Real held-out USGS data');
    expect(fig.evidence).toContain('6,387 test nights');
    expect(fig.evidence).toContain('56 unseen sites');
    expect(fig.caption).toContain('Denominator: 6,387 unseen test nights');
    expect(fig.caption).toContain('interval’s confidence level or centering');
    expect(fig.table.head).toEqual(['Rule', 'MAE (mg/L)', 'Physics model vs this rule']);
    expect(fig.table.rows).toEqual([
      ['Physics model', '0.539', 'Reference'],
      ['Last night’s minimum (persistence)', '0.508', '6.1% worse for the physics model (reported interval −13.9% to +1.3%, includes zero)'],
      ['Two-point current practice', '1.499', '64% lower error for the physics model'],
    ]);
    expect(fig.summary).toContain('56 unseen USGS sites');
  });

  it('draws zero-based bars with widths proportional to MAE', () => {
    const w = maeBarWidths();
    expect(w.practice).toBeCloseTo((1.499 / 1.6) * 520, 6);
    expect(w.physics).toBeCloseTo((0.539 / 1.6) * 520, 6);
    expect(w.persistence).toBeCloseTo((0.508 / 1.6) * 520, 6);
    expect(w.practice / w.physics).toBeCloseTo(1.499 / 0.539, 6);
    // Three bars, each anchored at the zero line x=208.
    expect(fig.svg.match(/<rect x="208" /g)).toHaveLength(3);
  });

  it('ships a narrow variant with the same values', () => {
    expect(fig.svgNarrow).toBe(maeNarrowSvg());
    expect(fig.svgNarrow).toContain('aria-labelledby="fig1n-title fig1n-desc"');
    for (const s of ['1.499 mg/L', '0.539 mg/L', '0.508 mg/L', '64% lower error', '−13.9% to +1.3%']) {
      expect(fig.svgNarrow).toContain(s);
    }
  });
});

describe('Figure 2 — operating points with missing coordinates shown as missing', () => {
  const fig = operatingPointsFigure();

  it('plots only S6 and names both coordinates with the denominator', () => {
    expect(fig.svg).toContain('S6');
    expect(fig.svg).toContain('227 missed · 390 false alarms');
    expect(fig.svg).toContain('only complete pair in the workspace');
    expect(fig.svg).toContain('count of 6,387 test nights');
    expect(fig.svg).toContain('not in the workspace');
    // Only one plotted point marker in the plane (the S6 square).
    expect(fig.svg.match(/width="17" height="17"/g)).toHaveLength(1);
  });

  it('shows partial rules on one-axis rails without inventing values', () => {
    expect(fig.svg).toContain('missed 276 recorded · false alarms not in workspace');
    expect(fig.svg).toContain('missed 352 recorded · false alarms not in workspace');
    expect(fig.svg).toContain('false alarms 262 recorded · missed nights not in workspace');
    expect(fig.svg).toContain('missed and false alarms not in workspace · MAE 1.499 mg/L only');
  });

  it('has an accessible table with missing cells marked, not filled', () => {
    expect(fig.table.rows).toEqual([
      ['S6 rule', '227', '390', 'Both counts verified (project record)'],
      ['Last night’s minimum (persistence)', '276', 'Not in workspace', 'Missed nights only'],
      ['Physics model', '352', 'Not in workspace', 'Missed nights only'],
      ['Comparison rule (project record)', 'Not in workspace', '262', 'False alarms only; rule name unverified'],
      ['Two-point current practice', 'Not in workspace', 'Not in workspace', 'MAE 1.499 mg/L only'],
    ]);
    expect(fig.table.rowRules).toEqual(['s6', 'persistence', 'physics', 'comparison', 'currentPractice']);
    expect(fig.caption).toContain('No interpolation is drawn');
  });

  it('ships a narrow variant with the same data', () => {
    expect(fig.svgNarrow).toContain('aria-labelledby="fig2n-title fig2n-desc"');
    expect(fig.svgNarrow).toContain('227 missed');
    expect(fig.svgNarrow).toContain('390 false alarms');
    expect(fig.svgNarrow).toContain('false alarms 262 recorded');
    expect(fig.svgNarrow).toContain('not in the workspace');
  });
});

describe('decision counts figure', () => {
  const fig = decisionCountsFigure();

  it('shows missed low-oxygen nights and false alarms together', () => {
    for (const s of ['352', '276', '227', '390', '262', 'Not in workspace', 'Missed low-oxygen nights', 'False alarms']) {
      expect(fig.svg).toContain(s);
    }
    // 2 missing slots in the missed panel (practice, comparison) + 3 in the false-alarm panel.
    expect(fig.svg.match(/Not in workspace/g)).toHaveLength(5);
  });

  it('has a paired table with the same counts', () => {
    expect(fig.table.rows).toEqual([
      ['Physics model', '352', 'Not in workspace'],
      ['Last night’s minimum (persistence)', '276', 'Not in workspace'],
      ['Two-point current practice', 'Not in workspace', 'Not in workspace'],
      ['S6 rule', '227', '390'],
      ['Comparison rule (project record)', 'Not in workspace', '262'],
    ]);
    expect(fig.svgNarrow).toContain('Not in workspace');
    expect(fig.summary).toContain('6,387');
  });
});

describe('Figure 3 — sensitivity appendix structure', () => {
  const fig = sensitivityFigure();

  it('lists the five dimensions and invents no values', () => {
    for (const d of FACTS.sensitivity) {
      expect(fig.svg).toContain(`>${d}</text>`);
    }
    expect(fig.svg.match(/>Source table required<\/text>/g)).toHaveLength(5);
    expect(fig.table.rows).toEqual([
      ['k', 'Not in workspace', 'Not in workspace', 'Source table required'],
      ['R', 'Not in workspace', 'Not in workspace', 'Source table required'],
      ['history', 'Not in workspace', 'Not in workspace', 'Source table required'],
      ['cooling', 'Not in workspace', 'Not in workspace', 'Source table required'],
      ['altitude', 'Not in workspace', 'Not in workspace', 'Source table required'],
    ]);
    expect(fig.svg).toContain('No sensitivity values are plotted.');
    expect(fig.summary).toContain('no values');
  });
});

describe('hero night curve (illustrative)', () => {
  it('is labeled illustrative and carries an accessible description', () => {
    const svg = heroNightCurve();
    expect(svg).toContain('role="img"');
    expect(svg).toContain('Illustrative curve, not a USGS record');
    expect(svg).toContain('Low-oxygen line*');
    expect(svg).toContain('9:00 PM — the call');
    expect(svg).toContain('data-trace-dot="wide"');
    expect(svg).toContain('aria-labelledby="hero-title-w hero-desc-w"');
  });

  it('has a narrow variant with unique ids', () => {
    const svg = heroNightCurveNarrow();
    expect(svg).toContain('data-trace-dot="narrow"');
    expect(svg).toContain('aria-labelledby="hero-title-n hero-desc-n"');
    expect(svg).not.toContain('id="hero-title-w"');
    expect(svg).toContain('Low-oxygen line*');
    // Label moved to the safe left side in both variants (no right-anchored collision).
    expect(svg).toContain('text-anchor="start"');
  });

  it('produces deterministic trace samples covering 9pm to 6am', () => {
    const s = heroTraceSamples();
    expect(s).toHaveLength(73);
    expect(s[0]!.hour).toBe(21);
    expect(s[s.length - 1]!.hour).toBe(30);
    expect(s[s.length - 1]!.y).toBeGreaterThan(s[0]!.y); // lower oxygen = lower on the chart
    expect(heroTraceReadout(21)).toContain('9:00 PM');
    expect(heroTraceReadout(21)).toContain('above the example low-oxygen line');
    expect(heroTraceReadout(29.5)).toContain('5:30 AM');
    expect(heroTraceReadout(29.5)).toContain('2.6 mg/L');
    expect(heroTraceReadout(29.5)).toContain('below the example low-oxygen line');
  });
});

describe('lab frontier chart (illustrative)', () => {
  const current = demoCounts(50);

  it('is explicitly synthetic and never shows verified USGS counts', () => {
    const wide = labFrontierSvg(current, false);
    const narrow = labFrontierSvg(current, true);
    for (const svg of [wide, narrow]) {
      expect(svg).toContain('Synthetic demo data, not USGS results');
      expect(svg).toContain('of 20');
      expect(svg).toContain('of 80');
      expect(svg).not.toContain('227');
      expect(svg).not.toContain('390');
      expect(svg).not.toContain('6,387');
      expect(svg).not.toContain('262');
    }
    expect(wide).toContain('t=50: 7 missed · 11 false alarms');
    expect(wide).toContain('aria-labelledby="lab-title-w lab-desc-w"');
    expect(narrow).toContain('aria-labelledby="lab-title-n lab-desc-n"');
    expect(narrow).toContain('t=50');
    expect(narrow).toContain('7 missed · 11 false alarms');
  });

  it('moves the marker and updates the description with the threshold', () => {
    const a = labFrontierSvg(demoCounts(42), false);
    const b = labFrontierSvg(demoCounts(90), false);
    expect(a).toContain('t=42: 5 missed · 14 false alarms');
    expect(b).toContain('t=90: 18 missed · 0 false alarms');
    expect(a).not.toBe(b);
  });
});

describe('figure renderer', () => {
  it('renders evidence labels, caption, summary, both layouts and a data table', () => {
    const html = figureHtml(maeFigure());
    expect(html).not.toContain('fig--illustrative');
    expect(html).toContain('only-wide');
    expect(html).toContain('only-narrow');
    expect(html).toContain('Real held-out USGS data');
    expect(html).toContain('<figcaption');
    expect(html).toContain('View data table: Figure 1');
    expect(html).toContain('<th scope="row">Physics model</th>');
    expect(html).toContain('In words');
  });

  it('marks missing table cells and adds rule ids on rows for highlighting', () => {
    const html = figureHtml(operatingPointsFigure());
    expect(html).toContain('class="is-missing">Not in workspace</td>');
    expect(html).toContain('data-row-rule="s6"');
    expect(html).toContain('data-row-rule="comparison"');
    expect(html).toContain('data-rules="s6 comparison physics persistence currentPractice"');
    expect((html.match(/<tr data-row-rule=/g) ?? []).length).toBe(5);
  });
});
