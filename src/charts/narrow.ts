import { FACTS } from '../data/facts.ts';
import { C, T, line, p, rect } from './svg.ts';

/**
 * Narrow (phone) layouts for the four data figures.
 * Same values as the wide versions, laid out for a 360-unit viewBox so
 * labels stay legible at ~375px wide. Pure string output.
 */

/* ------------------------------------------------------------------ */
/* Figure 1 narrow — MAE bars + reported interval                      */
/* ------------------------------------------------------------------ */
export function maeNarrowSvg(): string {
  const W = 360;
  const H = 540;
  const x0 = 14;
  const plotW = 332;
  const max = 1.6;
  const sx = (v: number) => x0 + (v / max) * plotW;
  const rows = [
    { name: 'Two-point current practice', sub: 'current-practice baseline', value: FACTS.mae.currentPractice, fill: C.practice, y: 40 },
    { name: 'Physics model', sub: 'overnight oxygen budget', value: FACTS.mae.physics, fill: C.physics, y: 124 },
    { name: 'Last night’s minimum', sub: 'persistence — lowest MAE', value: FACTS.mae.persistence, fill: C.persistence, y: 208 },
  ] as const;

  const parts: string[] = [];
  parts.push(`<svg viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="fig1n-title fig1n-desc" xmlns="http://www.w3.org/2000/svg">`);
  parts.push('<title id="fig1n-title">Mean absolute error by rule on 6,387 held-out test nights</title>');
  parts.push(
    '<desc id="fig1n-desc">Bars from zero: two-point current practice 1.499 mg/L, physics model 0.539 mg/L, last night’s minimum 0.508 mg/L. Physics model error is 64% lower than current practice and 6.1% worse than last night’s minimum, with a reported interval of −13.9% to +1.3% that includes zero.</desc>',
  );
  parts.push(T(x0, 18, 'MAE (mg/L) — lower is better', { size: 12.5, weight: 700 }));

  for (const r of rows) {
    parts.push(T(x0, r.y + 10, r.name, { size: 13.5, weight: 650 }));
    parts.push(T(x0 + plotW, r.y + 10, `${r.value.toFixed(3)} mg/L`, { family: 'mono', size: 13, weight: 700, anchor: 'end' }));
    parts.push(rect(x0, r.y + 18, sx(r.value) - x0, 26, r.fill));
    parts.push(T(x0, r.y + 60, r.sub, { family: 'mono', size: 10.5, fill: C.muted }));
  }
  parts.push(T(x0, 298, '64% lower error than two-point current practice', { size: 12, weight: 700 }));

  // Reported interval panel
  parts.push(rect(10, 320, 340, 204, C.paper2, `rx="4" stroke="${C.lineSoft}"`));
  parts.push(T(22, 344, 'Physics vs last night’s minimum', { size: 12.5, weight: 700 }));
  parts.push(T(22, 362, 'Point estimate: 6.1% worse for the physics model', { size: 11.5, weight: 650, fill: C.caustic }));
  parts.push(T(22, 384, 'Reported interval: −13.9% to +1.3% (includes zero)', { size: 11, weight: 650 }));

  const axL = 30;
  const axR = 330;
  const mid = 180;
  const per = 7.5;
  const relX = (v: number) => mid + v * per;
  const ciL = relX(-13.9);
  const ciR = relX(1.3);
  const axisY = 424;
  parts.push(line(mid, 394, mid, axisY + 4, C.ink, 1.4));
  parts.push(
    `<line x1="${p(ciL)}" y1="408" x2="${p(ciR)}" y2="408" stroke="${C.ink}" stroke-width="9" stroke-linecap="round"/>`,
  );
  parts.push(line(ciL, 398, ciL, 418, C.ink, 2));
  parts.push(line(ciR, 398, ciR, 418, C.ink, 2));
  parts.push(line(axL, axisY, axR, axisY, C.line, 1.2));
  for (const v of [-20, -10, 0, 10, 20]) {
    const tx = relX(v);
    parts.push(line(tx, axisY, tx, axisY + 5, C.line, 1.2));
    const lab = v === 0 ? '0' : `${v > 0 ? '+' : '−'}${Math.abs(v)}%`;
    parts.push(T(tx, axisY + 20, lab, { family: 'mono', size: 10.5, fill: C.muted, anchor: 'middle' }));
  }
  parts.push(T(mid, 462, 'Relative MAE difference (physics vs persistence), %', { size: 11, fill: C.muted, anchor: 'middle' }));
  parts.push(T(22, 482, 'Interval shown exactly as recorded; its level and centering', { size: 10, fill: C.muted, italic: true }));
  parts.push(T(22, 495, 'are not in the workspace.', { size: 10, fill: C.muted, italic: true }));
  parts.push(T(22, 512, 'Denominator: 6,387 test nights · 56 unseen USGS sites · 2024', { size: 10.5, fill: C.muted }));
  parts.push('</svg>');
  return parts.join('');
}

/* ------------------------------------------------------------------ */
/* Figure 2 narrow — operating points + partial rails                  */
/* ------------------------------------------------------------------ */
export function operatingPointsNarrowSvg(): string {
  const W = 360;
  const H = 668;
  const L = 46;
  const R = 346;
  const Tp = 52;
  const B = 290;
  const xMax = 400;
  const yMax = 450;
  const X = (v: number) => L + (v / xMax) * (R - L);
  const Y = (v: number) => B - (v / yMax) * (B - Tp);

  const parts: string[] = [];
  parts.push(`<svg viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="fig2n-title fig2n-desc" xmlns="http://www.w3.org/2000/svg">`);
  parts.push('<title id="fig2n-title">Missed low-oxygen nights versus false alarms on 6,387 held-out test nights</title>');
  parts.push(
    '<desc id="fig2n-desc">One verified operating point is plotted: S6 at 227 missed low-oxygen nights and 390 false alarms. Last night’s minimum (276 missed) and the physics model (352 missed) have no false-alarm count in the workspace. The comparison rule in the project record (262 false alarms) has no missed-night count in the workspace. Two-point current practice has neither count. Missing values are not estimated.</desc>',
  );

  for (const v of [0, 100, 200, 300, 400]) {
    const gx = X(v);
    parts.push(line(gx, Tp, gx, B, C.lineSoft, 1));
    parts.push(T(gx, B + 16, String(v), { family: 'mono', size: 11, fill: C.muted, anchor: 'middle' }));
  }
  for (const v of [0, 100, 200, 300, 400]) {
    const gy = Y(v);
    parts.push(line(L, gy, R, gy, C.lineSoft, 1));
    parts.push(T(L - 7, gy + 4, String(v), { family: 'mono', size: 11, fill: C.muted, anchor: 'end' }));
  }
  parts.push(line(L, B, R, B, C.line, 1.4));
  parts.push(line(L, Tp, L, B, C.line, 1.4));

  parts.push(T((L + R) / 2, B + 38, 'Missed low-oxygen nights', { size: 12.5, weight: 600, anchor: 'middle' }));
  parts.push(T((L + R) / 2, B + 54, 'count of 6,387 test nights → worse', { size: 11, fill: C.muted, anchor: 'middle' }));
  const midY = (Tp + B) / 2;
  parts.push(
    `<text x="13" y="${p(midY)}" font-family="Public Sans Variable, Public Sans, sans-serif" font-size="11.5" font-weight="600" fill="${C.ink}" text-anchor="middle" transform="rotate(-90 13 ${p(midY)})">False alarms (count of 6,387 test nights) → worse</text>`,
  );

  parts.push(T(R, 30, 'Better: fewer of both', { size: 11, fill: C.muted, anchor: 'end', italic: true }));
  parts.push(
    `<path d="M ${p(R - 8)} 36 L ${p(R - 26)} 54 M ${p(R - 26)} 54 l 10 -1 M ${p(R - 26)} 54 l 1 -10" stroke="${C.muted}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`,
  );

  const sx = X(FACTS.missed.s6);
  const sy = Y(FACTS.falseAlarms.s6);
  parts.push(line(L, sy, sx, sy, C.s6, 1.3, 'stroke-dasharray="3 5"'));
  parts.push(line(sx, sy, sx, B, C.s6, 1.3, 'stroke-dasharray="3 5"'));
  parts.push(rect(sx - 8.5, sy - 8.5, 17, 17, C.s6, `stroke="${C.paper}" stroke-width="3"`));
  parts.push(rect(88, 44, 122, 80, C.paper, 'opacity="0.95"'));
  parts.push(T(204, 70, 'S6', { family: 'serif', size: 25, weight: 650, anchor: 'end' }));
  parts.push(T(204, 88, '227 missed', { family: 'mono', size: 11, weight: 600, anchor: 'end' }));
  parts.push(T(204, 103, '390 false alarms', { family: 'mono', size: 11, weight: 600, anchor: 'end' }));
  parts.push(T(204, 118, 'only complete pair', { size: 10, fill: C.muted, anchor: 'end', italic: true }));

  // Partial rails
  parts.push(rect(8, 312, 344, 346, C.paper2, `rx="4" stroke="${C.lineSoft}"`));
  parts.push(T(18, 334, 'Recorded on one axis only', { size: 12.5, weight: 700 }));
  parts.push(T(18, 350, 'the other coordinate is not in the workspace', { size: 11.5, fill: C.muted }));
  const rails: { color: string; name: string; lines: string[] }[] = [
    { color: C.persistence, name: 'Last night’s minimum', lines: ['missed 276 recorded', 'false alarms not in workspace'] },
    { color: C.physics, name: 'Physics model', lines: ['missed 352 recorded', 'false alarms not in workspace'] },
    { color: C.comparison, name: 'Comparison rule (project record)', lines: ['false alarms 262 recorded', 'missed nights not in workspace'] },
    { color: C.practice, name: 'Two-point current practice', lines: ['missed and false alarms not in workspace', 'MAE 1.499 mg/L only'] },
  ];
  rails.forEach((r, i) => {
    const base = 382 + i * 68;
    parts.push(rect(18, base - 10, 10, 10, r.color));
    parts.push(T(34, base, r.name, { size: 12.5, weight: 650 }));
    r.lines.forEach((ln, j) => {
      parts.push(T(34, base + 17 + j * 15, ln, { size: 11.5, fill: C.muted }));
    });
  });

  parts.push('</svg>');
  return parts.join('');
}

/* ------------------------------------------------------------------ */
/* Figure 3 narrow — sensitivity ledger                                */
/* ------------------------------------------------------------------ */
export function sensitivityNarrowSvg(): string {
  const W = 360;
  const H = 506;
  const parts: string[] = [];
  parts.push(`<svg viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="fig3n-title fig3n-desc" xmlns="http://www.w3.org/2000/svg">`);
  parts.push('<title id="fig3n-title">Sensitivity appendix structure over k, R, history, cooling and altitude: no values in the workspace</title>');
  parts.push(
    '<desc id="fig3n-desc">Five rows: k, R, history, cooling, altitude. Values tested and effect are dashes; every row has the status Source table required. No values are plotted.</desc>',
  );
  parts.push(rect(8, 8, 344, 490, C.paper, `rx="4" stroke="${C.lineSoft}"`));
  parts.push(T(18, 40, 'No sensitivity values are plotted.', { family: 'serif', size: 19.5, weight: 650 }));
  parts.push(T(18, 60, 'The source table is not in the workspace.', { size: 12, fill: C.muted }));
  parts.push(T(18, 84, 'Dimensions named in the project record:', { size: 11.5, fill: C.muted }));

  FACTS.sensitivity.forEach((d, i) => {
    const base = 126 + i * 70;
    parts.push(line(18, base - 30, 342, base - 30, C.lineSoft, 1));
    parts.push(T(18, base, d, { family: 'serif', size: 24, weight: 600 }));
    parts.push(rect(198, base - 17, 144, 22, C.paper2, 'rx="2"'));
    parts.push(T(208, base - 2, 'Source table required', { size: 11.5, weight: 650, fill: C.cautionText }));
    parts.push(T(18, base + 20, 'Values tested: —   ·   Effect: —', { size: 12, fill: C.muted }));
  });
  parts.push(T(18, 478, 'Add the source values; do not estimate them.', { size: 11.5, fill: C.muted, italic: true }));
  parts.push('</svg>');
  return parts.join('');
}

/* ------------------------------------------------------------------ */
/* Decision counts narrow — two stacked panels                         */
/* ------------------------------------------------------------------ */
export function decisionCountsNarrowSvg(): string {
  const W = 360;
  const H = 616;
  const parts: string[] = [];
  parts.push(`<svg viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="dcn-title dcn-desc" xmlns="http://www.w3.org/2000/svg">`);
  parts.push('<title id="dcn-title">Decision counts on 6,387 held-out test nights: missed low-oxygen nights and false alarms</title>');
  parts.push(
    '<desc id="dcn-desc">Missed low-oxygen nights: physics model 352, last night’s minimum 276, S6 227, two-point practice and comparison rule not in workspace. False alarms: S6 390, comparison rule 262, physics model, last night’s minimum and two-point practice not in workspace.</desc>',
  );

  const panels = [
    {
      title: 'Missed low-oxygen nights',
      titleY: 28,
      subY: 46,
      firstRow: 82,
      color: C.danger,
      max: 400,
      rows: [
        { label: 'Physics model', value: FACTS.missed.physics },
        { label: 'Last night’s minimum', value: FACTS.missed.persistence },
        { label: 'Two-point practice', value: null },
        { label: 'S6 rule', value: FACTS.missed.s6 },
        { label: 'Comparison rule', value: null },
      ],
    },
    {
      title: 'False alarms',
      titleY: 322,
      subY: 340,
      firstRow: 376,
      color: C.falseAlarm,
      max: 450,
      rows: [
        { label: 'Physics model', value: null },
        { label: 'Last night’s minimum', value: null },
        { label: 'Two-point practice', value: null },
        { label: 'S6 rule', value: FACTS.falseAlarms.s6 },
        { label: 'Comparison rule', value: FACTS.falseAlarms.comparison },
      ],
    },
  ] as const;

  const barStart = 142;
  const barW = 168;
  parts.push(line(12, 294, 348, 294, C.lineSoft, 1));

  for (const pn of panels) {
    parts.push(T(12, pn.titleY, pn.title, { family: 'serif', size: 19.5, weight: 650 }));
    parts.push(T(12, pn.subY, 'OF 6,387 TEST NIGHTS · FEWER IS BETTER', { family: 'mono', size: 10, fill: C.muted, spacing: 0.4 }));
    pn.rows.forEach((r, i) => {
      const cy = pn.firstRow + i * 44;
      parts.push(T(12, cy + 4, r.label, { size: 12.5, weight: 650 }));
      if (r.value === null) {
        parts.push(rect(barStart, cy - 12, 140, 24, 'none', `stroke="${C.muted}" stroke-width="1.2" stroke-dasharray="4 4" rx="2"`));
        parts.push(T(barStart + 9, cy + 4, 'Not in workspace', { size: 11, fill: C.muted, italic: true }));
      } else {
        const w = (r.value / pn.max) * barW;
        parts.push(rect(barStart, cy - 12, w, 24, pn.color));
        parts.push(
          T(barStart + w + 7, cy + 5, new Intl.NumberFormat('en-US').format(r.value), {
            family: 'mono',
            size: 12.5,
            weight: 600,
          }),
        );
      }
    });
  }

  parts.push(T(12, 590, 'Denominator: 6,387 test nights · 56 unseen USGS sites · 2024', { size: 10.5, fill: C.muted }));
  parts.push(T(12, 606, 'Missing bars: not in the workspace; not estimated.', { size: 10.5, fill: C.muted, italic: true }));
  parts.push('</svg>');
  return parts.join('');
}
