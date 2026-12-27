import { FACTS } from '../data/facts.ts';
import type { RuleId } from '../data/rules.ts';
import { C, T, line, rect } from './svg.ts';
import { decisionCountsNarrowSvg } from './narrow.ts';
import type { FigureBlock } from './types.ts';

interface CountRow {
  id: RuleId;
  label: string;
  value: number | null;
}

/**
 * Decision counts — missed low-oxygen nights and false alarms side by side.
 * Missing counts are drawn as empty dashed slots, never estimated.
 */
export function decisionCountsFigure(): FigureBlock {
  const W = 900;
  const H = 372;

  const missedRows: CountRow[] = [
    { id: 'physics', label: 'Physics model', value: FACTS.missed.physics },
    { id: 'persistence', label: 'Last night’s minimum', value: FACTS.missed.persistence },
    { id: 'currentPractice', label: 'Two-point practice', value: null },
    { id: 's6', label: 'S6 rule', value: FACTS.missed.s6 },
    { id: 'comparison', label: 'Comparison rule', value: null },
  ];
  const falseRows: CountRow[] = [
    { id: 'physics', label: 'Physics model', value: null },
    { id: 'persistence', label: 'Last night’s minimum', value: null },
    { id: 'currentPractice', label: 'Two-point practice', value: null },
    { id: 's6', label: 'S6 rule', value: FACTS.falseAlarms.s6 },
    { id: 'comparison', label: 'Comparison rule', value: FACTS.falseAlarms.comparison },
  ];

  const parts: string[] = [];
  parts.push(`<svg viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="fig-dc-title fig-dc-desc" xmlns="http://www.w3.org/2000/svg">`);
  parts.push('<title id="fig-dc-title">Decision counts on 6,387 held-out test nights: missed low-oxygen nights and false alarms</title>');
  parts.push(
    '<desc id="fig-dc-desc">Left panel, missed low-oxygen nights: physics model 352, last night’s minimum 276, S6 227, two-point practice and the comparison rule not in workspace. Right panel, false alarms: S6 390, comparison rule 262, physics model, last night’s minimum and two-point practice not in workspace.</desc>',
  );

  const panels = [
    {
      x: 16,
      titleX: 28,
      title: 'Missed low-oxygen nights',
      barColor: C.danger,
      barStart: 178,
      barW: 250,
      max: 400,
      rows: missedRows,
    },
    {
      x: 460,
      titleX: 472,
      title: 'False alarms',
      barColor: C.falseAlarm,
      barStart: 622,
      barW: 250,
      max: 450,
      rows: falseRows,
    },
  ] as const;

  parts.push(line(450, 26, 450, 318, C.lineSoft, 1));

  for (const pn of panels) {
    parts.push(T(pn.titleX, 34, pn.title, { family: 'serif', size: 21, weight: 650 }));
    parts.push(
      T(pn.titleX, 53, 'OF 6,387 TEST NIGHTS · FEWER IS BETTER', {
        family: 'mono',
        size: 10.5,
        fill: C.muted,
        spacing: 0.5,
      }),
    );
    pn.rows.forEach((r, i) => {
      const cy = 92 + i * 52;
      const labelX = pn.barStart - 160;
      parts.push(T(labelX, cy + 4, r.label, { size: 12.5, weight: 650 }));
      if (r.value === null) {
        parts.push(
          rect(pn.barStart, cy - 13, 190, 26, 'none', `stroke="${C.muted}" stroke-width="1.2" stroke-dasharray="4 4" rx="2"`),
        );
        parts.push(T(pn.barStart + 12, cy + 4, 'Not in workspace', { size: 11.5, fill: C.muted, italic: true }));
      } else {
        const w = (r.value / pn.max) * pn.barW;
        parts.push(rect(pn.barStart, cy - 13, w, 26, pn.barColor));
        parts.push(
          T(pn.barStart + w + 8, cy + 5, new Intl.NumberFormat('en-US').format(r.value), {
            family: 'mono',
            size: 13.5,
            weight: 600,
          }),
        );
      }
    });
  }

  parts.push(
    T(28, 352, 'Missing bars: the count is not in the workspace and is not estimated.', {
      size: 11.5,
      fill: C.muted,
      italic: true,
    }),
  );
  parts.push(
    T(872, 352, 'Denominator: 6,387 test nights · 56 unseen USGS sites · 2024', {
      size: 11.5,
      fill: C.muted,
      anchor: 'end',
    }),
  );

  parts.push('</svg>');

  return {
    id: 'figure-counts',
    kicker: 'Decision counts · Real held-out USGS data',
    title: 'MAE alone would pick last night’s minimum. The decision counts tell a different story.',
    subtitle:
      'Missed low-oxygen nights and false alarms count different mistakes. Both panels use the same 6,387 held-out test nights; missing counts stay missing.',
    evidence: 'Real held-out USGS data · 6,387 test nights · 56 unseen sites · 2024',
    svg: parts.join(''),
    svgNarrow: decisionCountsNarrowSvg(),
    caption:
      'Counts are out of all 6,387 held-out test nights and depend on the project-record thresholds (numeric cutoffs not in workspace). S6 has the fewest recorded missed low-oxygen nights (227), the comparison rule has the fewest recorded false alarms (262 vs S6’s 390), and last night’s minimum has the lowest recorded MAE (0.508 mg/L, Figure 1). No single rule is best on every recorded measure.',
    table: {
      caption: 'Decision counts out of 6,387 test nights',
      head: ['Rule', 'Missed low-oxygen nights', 'False alarms'],
      rows: [
        ['Physics model', '352', 'Not in workspace'],
        ['Last night’s minimum (persistence)', '276', 'Not in workspace'],
        ['Two-point current practice', 'Not in workspace', 'Not in workspace'],
        ['S6 rule', '227', '390'],
        ['Comparison rule (project record)', 'Not in workspace', '262'],
      ],
      rowRules: ['physics', 'persistence', 'currentPractice', 's6', 'comparison'],
    },
    summary:
      'Out of 6,387 held-out test nights, S6 recorded 227 missed low-oxygen nights and 390 false alarms. Last night’s minimum recorded 276 missed nights and the physics model 352; neither has a false-alarm count in the workspace. The comparison rule in the project record recorded 262 false alarms, with no missed-night count in the workspace. Two-point current practice has neither count in the workspace.',
    rules: ['physics', 'persistence', 'currentPractice', 's6', 'comparison'],
  };
}
