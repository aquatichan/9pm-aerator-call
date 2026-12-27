import { FACTS } from '../data/facts.ts';
import { NUM } from '../lib/derive.ts';
import { C, T, line, p, rect, tick } from './svg.ts';
import { maeNarrowSvg } from './narrow.ts';
import type { FigureBlock } from './types.ts';

/**
 * Figure 1 — MAE by rule (bars start at zero) plus the reported
 * physics-vs-persistence comparison with its interval, exactly as recorded.
 */
export function maeFigure(): FigureBlock {
  const W = 900;
  const H = 506;

  // ---- Bar chart geometry ------------------------------------------------
  const x0 = 208;
  const plotW = 520;
  const maxMae = 1.6;
  const sx = (v: number) => x0 + (v / maxMae) * plotW;
  const ticks = [0, 0.4, 0.8, 1.2, 1.6];
  const rows = [
    {
      name: 'Two-point current practice',
      sub: 'existing-practice baseline',
      value: FACTS.mae.currentPractice,
      fill: C.practice,
      y: 56,
    },
    {
      name: 'Physics model',
      sub: 'overnight oxygen budget',
      value: FACTS.mae.physics,
      fill: C.physics,
      y: 140,
    },
    {
      name: 'Last night’s minimum',
      sub: 'persistence — lowest MAE',
      value: FACTS.mae.persistence,
      fill: C.persistence,
      y: 224,
    },
  ] as const;
  const barH = 44;
  const topAxis = 44;
  const barBottom = 224 + barH;

  const parts: string[] = [];
  parts.push(`<svg viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="fig1-title fig1-desc" xmlns="http://www.w3.org/2000/svg">`);
  parts.push('<title id="fig1-title">Mean absolute error by rule on 6,387 held-out test nights</title>');
  parts.push(
    '<desc id="fig1-desc">Bars from zero: two-point current practice 1.499 mg/L, physics model 0.539 mg/L, last night’s minimum 0.508 mg/L. Physics model error is 64% lower than current practice and 6.1% worse than last night’s minimum, with a reported interval of −13.9% to +1.3% that includes zero.</desc>',
  );

  // Axis title
  parts.push(T(x0, 22, 'MAE (mg/L) — lower is better', { size: 13, weight: 700 }));

  // Grid + ticks
  for (const t of ticks) {
    const gx = sx(t);
    parts.push(line(gx, topAxis, gx, barBottom, C.lineSoft, 1));
    parts.push(T(gx, topAxis - 8, tick(t), { family: 'mono', size: 11.5, fill: C.muted, anchor: 'middle' }));
  }
  parts.push(line(x0, topAxis, x0 + plotW, topAxis, C.line, 1.2));

  // Bars
  for (const r of rows) {
    const w = sx(r.value) - x0;
    const cy = r.y + barH / 2;
    parts.push(T(x0 - 14, cy - 1, r.name, { size: 13.5, weight: 650, anchor: 'end' }));
    parts.push(T(x0 - 14, cy + 15, r.sub, { family: 'mono', size: 10.5, fill: C.muted, anchor: 'end' }));
    parts.push(rect(x0, r.y, w, barH, r.fill));
    parts.push(
      T(x0 + w + 9, cy + 5, `${r.value.toFixed(3)} mg/L`, {
        family: 'mono',
        size: 14.5,
        weight: 600,
      }),
    );
  }

  // 64% bracket between physics bar end and current-practice bar end
  const physEnd = sx(FACTS.mae.physics);
  const pracEnd = sx(FACTS.mae.currentPractice);
  const bY = 118;
  parts.push(line(physEnd, bY - 7, physEnd, bY + 3, C.ink, 1.4));
  parts.push(line(pracEnd, bY - 7, pracEnd, bY + 3, C.ink, 1.4));
  parts.push(line(physEnd, bY, pracEnd, bY, C.ink, 1.4));
  parts.push(
    T((physEnd + pracEnd) / 2, bY - 8, '64% lower error than two-point current practice', {
      size: 12.5,
      weight: 700,
      anchor: 'middle',
    }),
  );

  // ---- Reported interval panel -------------------------------------------
  const panelX = 28;
  const panelY = 300;
  const panelW = 844;
  const panelH = 182;
  parts.push(rect(panelX, panelY, panelW, panelH, C.paper2, `rx="4" stroke="${C.lineSoft}"`));
  parts.push(
    T(panelX + 20, panelY + 28, 'Physics model vs last night’s minimum — reported comparison', {
      size: 13,
      weight: 700,
    }),
  );
  parts.push(
    T(panelX + panelW - 20, panelY + 28, 'Point estimate: 6.1% worse for the physics model', {
      size: 12.5,
      weight: 650,
      anchor: 'end',
      fill: C.caustic,
    }),
  );

  const axL = 230;
  const axR = 810;
  const mid = (axL + axR) / 2;
  const perPct = (axR - axL) / 40; // −20% … +20%
  const relX = (v: number) => mid + v * perPct;
  const zeroX = relX(0);
  const ciL = relX(-13.9);
  const ciR = relX(1.3);
  const axisY = panelY + 100;

  // Zero line (vertical reference)
  parts.push(line(zeroX, panelY + 66, zeroX, axisY + 8, C.ink, 1.6));
  // Interval bar
  parts.push(
    `<line x1="${p(ciL)}" y1="${p(axisY - 22)}" x2="${p(ciR)}" y2="${p(axisY - 22)}" stroke="${C.ink}" stroke-width="10" stroke-linecap="round"/>`,
  );
  parts.push(line(ciL, axisY - 34, ciL, axisY - 10, C.ink, 2));
  parts.push(line(ciR, axisY - 34, ciR, axisY - 10, C.ink, 2));
  // Interval label
  parts.push(
    T((ciL + ciR) / 2, axisY - 42, 'Reported interval: −13.9% to +1.3% (includes zero)', {
      size: 12.5,
      weight: 650,
      anchor: 'middle',
    }),
  );
  // Scale
  parts.push(line(axL, axisY, axR, axisY, C.line, 1.2));
  for (const v of [-20, -10, 0, 10, 20]) {
    const tx = relX(v);
    parts.push(line(tx, axisY, tx, axisY + 6, C.line, 1.2));
    const lab = v === 0 ? '0' : `${v > 0 ? '+' : '−'}${Math.abs(v)}%`;
    parts.push(T(tx, axisY + 22, lab, { family: 'mono', size: 11.5, fill: C.muted, anchor: 'middle' }));
  }
  parts.push(
    T(mid, axisY + 42, 'Relative MAE difference (physics vs persistence), %', {
      size: 11.5,
      fill: C.muted,
      anchor: 'middle',
    }),
  );
  parts.push(
    T(panelX + 20, panelY + panelH - 14, 'Interval shown exactly as recorded; its level and centering are not in the workspace.', {
      size: 10.5,
      fill: C.muted,
      italic: true,
    }),
  );

  parts.push('</svg>');

  return {
    id: 'figure-1',
    kicker: 'Figure 1 · Real held-out USGS data',
    title: 'Physics cuts error 64% vs current practice — last night’s minimum still has the lowest MAE.',
    subtitle: 'Mean absolute error (MAE) by rule on the same held-out test nights. Lower is better.',
    evidence: `Real held-out USGS data · ${NUM.testNights} test nights · ${NUM.testSites} unseen sites · ${NUM.year}`,
    svg: parts.join(''),
    svgNarrow: maeNarrowSvg(),
    caption:
      'Bars start at zero. MAE is the average absolute gap between the predicted and observed low, in mg/L. Denominator: 6,387 unseen test nights at 56 held-out USGS sites (2024). Physics vs current practice: 64% lower error. Physics vs last night’s minimum: 6.1% worse; the reported interval (−13.9% to +1.3%) includes zero. The fact record does not state the interval’s confidence level or centering, so it is shown exactly as recorded.',
    table: {
      caption: 'Figure 1 data: MAE by rule and comparison with the physics model',
      head: ['Rule', 'MAE (mg/L)', 'Physics model vs this rule'],
      rows: [
        ['Physics model', '0.539', 'Reference'],
        ['Last night’s minimum (persistence)', '0.508', '6.1% worse for the physics model (reported interval −13.9% to +1.3%, includes zero)'],
        ['Two-point current practice', '1.499', '64% lower error for the physics model'],
      ],
    },
    summary:
      'On 6,387 held-out test nights at 56 unseen USGS sites, the physics model’s MAE was 0.539 mg/L: 64% lower than two-point current practice (1.499 mg/L) but 6.1% worse than last night’s minimum (0.508 mg/L). The reported interval for the physics-vs-persistence comparison is −13.9% to +1.3%, which includes zero.',
    rules: ['physics', 'persistence', 'currentPractice'],
  };
}

/** Small helper used by tests: proportional bar widths are zero-based. */
export function maeBarWidths(): { practice: number; physics: number; persistence: number } {
  const plotW = 520;
  const maxMae = 1.6;
  return {
    practice: (FACTS.mae.currentPractice / maxMae) * plotW,
    physics: (FACTS.mae.physics / maxMae) * plotW,
    persistence: (FACTS.mae.persistence / maxMae) * plotW,
  };
}
