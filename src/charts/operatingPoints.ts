import { FACTS } from '../data/facts.ts';
import { NUM } from '../lib/derive.ts';
import { C, T, line, p, rect } from './svg.ts';
import { operatingPointsNarrowSvg } from './narrow.ts';
import type { FigureBlock } from './types.ts';

/**
 * Figure 2 — missed low-oxygen nights vs false alarms.
 * Only S6 has both coordinates in the workspace, so it is the only point
 * plotted in the plane. Rules with one recorded coordinate appear on
 * one-axis rails below; nothing is estimated or interpolated.
 */
export function operatingPointsFigure(): FigureBlock {
  const W = 900;
  const H = 616;
  const L = 84;
  const R = 860;
  const Tp = 64;
  const B = 380;
  const xMax = 400;
  const yMax = 450;
  const X = (v: number) => L + (v / xMax) * (R - L);
  const Y = (v: number) => B - (v / yMax) * (B - Tp);

  const parts: string[] = [];
  parts.push(`<svg viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="fig2-title fig2-desc" xmlns="http://www.w3.org/2000/svg">`);
  parts.push('<title id="fig2-title">Missed low-oxygen nights versus false alarms on 6,387 held-out test nights</title>');
  parts.push(
    '<desc id="fig2-desc">One verified operating point is plotted: S6 at 227 missed low-oxygen nights and 390 false alarms. Last night’s minimum (276 missed) and the physics model (352 missed) have no false-alarm count in the workspace. The comparison rule in the project record (262 false alarms) has no missed-night count in the workspace. Two-point current practice has neither count in the workspace. Missing values are not estimated.</desc>',
  );

  // Grid
  for (const v of [0, 100, 200, 300, 400]) {
    const gx = X(v);
    parts.push(line(gx, Tp, gx, B, C.lineSoft, 1));
    parts.push(T(gx, B + 20, String(v), { family: 'mono', size: 11.5, fill: C.muted, anchor: 'middle' }));
  }
  for (const v of [0, 100, 200, 300, 400]) {
    const gy = Y(v);
    parts.push(line(L, gy, R, gy, C.lineSoft, 1));
    parts.push(T(L - 10, gy + 4, String(v), { family: 'mono', size: 11.5, fill: C.muted, anchor: 'end' }));
  }
  // Axes
  parts.push(line(L, B, R, B, C.line, 1.4));
  parts.push(line(L, Tp, L, B, C.line, 1.4));

  // Axis titles
  parts.push(
    T((L + R) / 2, B + 48, 'Missed low-oxygen nights (count of 6,387 test nights) → worse', {
      size: 12.5,
      weight: 600,
      anchor: 'middle',
    }),
  );
  parts.push(
    `<text x="22" y="${p((Tp + B) / 2)}" font-family="Public Sans Variable, Public Sans, sans-serif" font-size="12.5" font-weight="600" fill="${C.ink}" text-anchor="middle" transform="rotate(-90 22 ${p((Tp + B) / 2)})">False alarms (count of 6,387 test nights) → worse</text>`,
  );

  // Desired direction note (no rule is claimed to reach it)
  parts.push(
    T(R - 4, Tp + 24, 'Desired direction: fewer of both', {
      size: 11.5,
      fill: C.muted,
      anchor: 'end',
      italic: true,
    }),
  );
  parts.push(
    `<path d="M ${p(R - 22)} ${p(Tp + 30)} L ${p(R - 52)} ${p(Tp + 58)} M ${p(R - 52)} ${p(Tp + 58)} l 12 -1 M ${p(R - 52)} ${p(Tp + 58)} l 1 -12" stroke="${C.muted}" stroke-width="1.4" fill="none" stroke-linecap="round"/>`,
  );

  // S6 point
  const sx = X(FACTS.missed.s6);
  const sy = Y(FACTS.falseAlarms.s6);
  parts.push(line(L, sy, sx, sy, C.s6, 1.3, 'stroke-dasharray="3 5"'));
  parts.push(line(sx, sy, sx, B, C.s6, 1.3, 'stroke-dasharray="3 5"'));
  parts.push(rect(sx - 8.5, sy - 8.5, 17, 17, C.s6, `stroke="${C.paper}" stroke-width="3"`));
  parts.push(T(sx, B + 20, '227', { family: 'mono', size: 12, weight: 600, anchor: 'middle' }));

  // Direct label with paper backing so the guide line passes behind it
  parts.push(rect(sx - 272, 60, 256, 68, C.paper, 'opacity="0.94"'));
  parts.push(T(sx - 24, 86, 'S6', { family: 'serif', size: 27, weight: 650, anchor: 'end' }));
  parts.push(
    T(sx - 24, 106, '227 missed · 390 false alarms', { family: 'mono', size: 12.5, weight: 600, anchor: 'end' }),
  );
  parts.push(
    T(sx - 24, 123, 'only complete pair in the workspace', {
      size: 11,
      fill: C.muted,
      anchor: 'end',
      italic: true,
    }),
  );

  // Partial-coordinate panel
  parts.push(rect(16, 448, 868, 152, C.paper2, `rx="4" stroke="${C.lineSoft}"`));
  parts.push(
    T(32, 472, 'Recorded on one axis only — the other coordinate is not in the workspace', {
      size: 13,
      weight: 700,
    }),
  );
  const rails: { color: string; name: string; rest: string }[] = [
    { color: C.persistence, name: 'Last night’s minimum', rest: 'missed 276 recorded · false alarms not in workspace' },
    { color: C.physics, name: 'Physics model', rest: 'missed 352 recorded · false alarms not in workspace' },
    {
      color: C.comparison,
      name: 'Comparison rule (project record)',
      rest: 'false alarms 262 recorded · missed nights not in workspace',
    },
    {
      color: C.practice,
      name: 'Two-point current practice',
      rest: 'missed and false alarms not in workspace · MAE 1.499 mg/L only',
    },
  ];
  rails.forEach((r, i) => {
    const by = 498 + i * 25;
    parts.push(rect(32, by - 10, 10, 10, r.color));
    parts.push(T(50, by, r.name, { size: 12.5, weight: 650 }));
    parts.push(T(292, by, r.rest, { size: 12, fill: C.muted }));
  });

  parts.push('</svg>');

  return {
    id: 'figure-2',
    kicker: 'Figure 2 · Real held-out USGS data',
    title: 'Missed nights and false alarms: one complete operating point in the record.',
    subtitle:
      'Both axes count nights out of 6,387 held-out test nights. Lower-left is better on both. Missing coordinates are shown as missing, never estimated.',
    evidence: `Real held-out USGS data · ${NUM.testNights} test nights · ${NUM.testSites} unseen sites · ${NUM.year}`,
    svg: parts.join(''),
    svgNarrow: operatingPointsNarrowSvg(),
    caption:
      'S6 is the only rule with both counts in the workspace: 227 missed low-oxygen nights and 390 false alarms, at the project-record threshold (numeric cutoff not in workspace). The other rules have one or zero coordinates recorded, shown on the rails below the plane. No interpolation is drawn through them. Counts are not rates among low-oxygen nights: the number of low-oxygen test nights is not in the workspace.',
    table: {
      caption: 'Figure 2 data: decision counts out of 6,387 test nights',
      head: ['Rule', 'Missed low-oxygen nights', 'False alarms', 'Recorded evidence'],
      rows: [
        ['S6 rule', '227', '390', 'Both counts verified (project record)'],
        ['Last night’s minimum (persistence)', '276', 'Not in workspace', 'Missed nights only'],
        ['Physics model', '352', 'Not in workspace', 'Missed nights only'],
        ['Comparison rule (project record)', 'Not in workspace', '262', 'False alarms only; rule name unverified'],
        ['Two-point current practice', 'Not in workspace', 'Not in workspace', 'MAE 1.499 mg/L only'],
      ],
      rowRules: ['s6', 'persistence', 'physics', 'comparison', 'currentPractice'],
    },
    summary:
      'Out of 6,387 held-out test nights, S6 recorded the fewest missed low-oxygen nights among recorded rules (227) and 390 false alarms. Last night’s minimum missed 276 and the physics model missed 352. The comparison rule in the project record had 262 false alarms, 128 fewer than S6, but its missed-night count is not in the workspace. No other false-alarm counts are in the workspace.',
    rules: ['s6', 'comparison', 'physics', 'persistence', 'currentPractice'],
  };
}
