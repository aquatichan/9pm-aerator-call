import { esc } from '../charts/svg.ts';
import type { FigureBlock } from '../charts/types.ts';

/** Render a figure card: title, evidence label, SVG (wide + narrow), caption, data table, words. */
export function figureHtml(f: FigureBlock): string {
  const head = f.table.head.map((h) => `<th scope="col">${esc(h)}</th>`).join('');
  const rows = f.table.rows
    .map((r, ri) => {
      const rowRule = f.table.rowRules?.[ri] ?? null;
      const cells = r
        .map((c, i) => {
          const missing = c === 'Not in workspace';
          if (i === 0) return `<th scope="row">${esc(c)}</th>`;
          return `<td${missing ? ' class="is-missing"' : ''}>${esc(c)}</td>`;
        })
        .join('');
      return `<tr${rowRule ? ` data-row-rule="${rowRule}"` : ''}>${cells}</tr>`;
    })
    .join('');
  const narrow = f.svgNarrow
    ? `<div class="fig-canvas fig-canvas--narrow only-narrow">${f.svgNarrow}</div>`
    : '';
  return `<figure class="fig${f.illustrative ? ' fig--illustrative' : ''}" id="${esc(f.id)}"${f.rules?.length ? ` data-rules="${f.rules.join(' ')}"` : ''}>
    <header class="fig-head">
      <p class="kicker">${esc(f.kicker)}</p>
      <h3 class="fig-title">${esc(f.title)}</h3>
      <p class="fig-sub">${esc(f.subtitle)}</p>
      <p class="ev-tag"><span class="ev-mark" aria-hidden="true"></span>${esc(f.evidence)}</p>
    </header>
    <div class="fig-canvas fig-canvas--wide only-wide">${f.svg}</div>
    ${narrow}
    <figcaption class="fig-cap"><span class="cap-label">Caption</span>${esc(f.caption)}</figcaption>
    <p class="fig-summary"><span class="cap-label">In words</span>${esc(f.summary)}</p>
    <details class="fig-data">
      <summary>View data table: ${esc(f.id.replace('figure-', 'Figure '))}</summary>
      <div class="table-scroll" tabindex="0" role="region" aria-label="Data table for ${esc(f.id)}">
        <table class="data-table">
          <caption>${esc(f.table.caption)}</caption>
          <thead><tr>${head}</tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    </details>
  </figure>`;
}

export function mountFigure(target: Element | null, f: FigureBlock): void {
  if (target) target.innerHTML = figureHtml(f);
}

/** Render a bare data table (for pages that also show the table inline). */
export function simpleTableHtml(
  caption: string,
  head: string[],
  rows: string[][],
  opts: { rowHeaders?: boolean; missingClass?: boolean } = {},
): string {
  const { rowHeaders = true, missingClass = true } = opts;
  const th = head.map((h) => `<th scope="col">${esc(h)}</th>`).join('');
  const body = rows
    .map((r) => {
      const cells = r
        .map((c, i) => {
          const cls = missingClass && c === 'Not in workspace' ? ' class="is-missing"' : '';
          if (i === 0 && rowHeaders) return `<th scope="row">${esc(c)}</th>`;
          return `<td${cls}>${esc(c)}</td>`;
        })
        .join('');
      return `<tr>${cells}</tr>`;
    })
    .join('');
  return `<div class="table-scroll" tabindex="0" role="region" aria-label="${esc(caption)}">
    <table class="data-table"><caption>${esc(caption)}</caption><thead><tr>${th}</tr></thead><tbody>${body}</tbody></table>
  </div>`;
}
