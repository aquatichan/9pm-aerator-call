import { FACTS } from '../data/facts.ts';
import { C, T, line, rect } from './svg.ts';
import { sensitivityNarrowSvg } from './narrow.ts';
import type { FigureBlock } from './types.ts';

/**
 * Figure 3 — sensitivity appendix structure.
 * The workspace has no sensitivity table, so no values are plotted.
 * Only the five dimension names from the fact card are shown.
 */
export function sensitivityFigure(): FigureBlock {
  const W = 900;
  const H = 430;
  const parts: string[] = [];
  parts.push(`<svg viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="fig3-title fig3-desc" xmlns="http://www.w3.org/2000/svg">`);
  parts.push('<title id="fig3-title">Sensitivity appendix structure over k, R, history, cooling and altitude: no values in the workspace</title>');
  parts.push(
    '<desc id="fig3-desc">A ledger with five rows: k, R, history, cooling, altitude. Values tested and effect are shown as dashes, and every row has the status Source table required. No sensitivity values are plotted because the source table is not in the workspace.</desc>',
  );

  parts.push(rect(16, 16, 868, 398, C.paper, `rx="4" stroke="${C.lineSoft}"`));
  parts.push(T(40, 56, 'No sensitivity values are plotted.', { family: 'serif', size: 23, weight: 650 }));
  parts.push(
    T(40, 78, 'The source table over k, R, history, cooling and altitude is not in the workspace.', {
      size: 12.5,
      fill: C.muted,
    }),
  );

  // Header
  const col = { dim: 40, range: 250, effect: 470, status: 720 } as const;
  const headY = 116;
  parts.push(T(col.dim, headY, 'Dimension', { family: 'mono', size: 10.5, fill: C.muted, spacing: 0.6 }));
  parts.push(T(col.range, headY, 'Values tested', { family: 'mono', size: 10.5, fill: C.muted, spacing: 0.6 }));
  parts.push(T(col.effect, headY - 2, 'Effect on MAE / missed /', { family: 'mono', size: 10, fill: C.muted, spacing: 0.5 }));
  parts.push(T(col.effect, headY + 11, 'false alarms', { family: 'mono', size: 10, fill: C.muted, spacing: 0.5 }));
  parts.push(T(col.status, headY, 'Status', { family: 'mono', size: 10.5, fill: C.muted, spacing: 0.6 }));
  parts.push(line(40, headY + 24, 860, headY + 24, C.line, 1.2));

  const dims = FACTS.sensitivity;
  dims.forEach((d, i) => {
    const base = 166 + i * 44;
    if (i > 0) parts.push(line(40, base - 28, 860, base - 28, C.lineSoft, 1));
    parts.push(T(col.dim, base, d, { family: 'serif', size: 22, weight: 600 }));
    parts.push(T(col.range, base, '—', { family: 'mono', size: 15, fill: C.muted }));
    parts.push(T(col.effect, base, '—', { family: 'mono', size: 15, fill: C.muted }));
    parts.push(rect(col.status, base - 14, 138, 22, C.paper2, 'rx="2"'));
    parts.push(T(col.status + 10, base + 1, 'Source table required', { size: 11.5, weight: 650, fill: C.cautionText }));
  });

  parts.push(
    T(40, 394, 'Named sensitivity dimensions: k · R · history · cooling · altitude. Add the source values; do not estimate them.', {
      size: 11.5,
      fill: C.muted,
    }),
  );

  parts.push('</svg>');

  return {
    id: 'figure-3',
    kicker: 'Figure 3 · Appendix structure · source table required',
    title: 'Sensitivity: five dimensions are named, but no values are in the workspace.',
    subtitle:
      'This is the structure for the sensitivity appendix over k, R, history, cooling and altitude. It shows no results because the source table is not available here.',
    evidence: 'Project-record scope · no sensitivity values in workspace · nothing estimated',
    svg: parts.join(''),
    svgNarrow: sensitivityNarrowSvg(),
    caption:
      'The project record contains a sensitivity analysis over k, R, history, cooling and altitude (fact card). The actual table is absent from this workspace, so this figure plots no values. Copy the source values into this structure before submission; do not fill it with estimates.',
    table: {
      caption: 'Figure 3 data: sensitivity appendix structure (no values available)',
      head: ['Dimension', 'Values tested', 'Effect on MAE / missed nights / false alarms', 'Status'],
      rows: dims.map((d) => [d, 'Not in workspace', 'Not in workspace', 'Source table required']),
    },
    summary:
      'The project record names k, R, history, cooling and altitude as sensitivity dimensions. The workspace contains no values, ranges or results for them, so none are shown.',
  };
}
