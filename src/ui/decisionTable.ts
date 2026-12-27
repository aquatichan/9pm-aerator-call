import { esc } from '../charts/svg.ts';
import {
  DECISION_ROWS,
  RULES,
  RULE_ORDER,
  type RuleId,
} from '../data/rules.ts';
import type { PriorityId, Verdict } from '../lib/priorities.ts';

const CAPTION =
  'Which rule for which manager: five rules across error, decision counts, data needs, complexity and failure mode. “Not in workspace” means the verified fact record does not supply the value; it is not estimated.';

function headCell(id: RuleId): string {
  const r = RULES[id];
  return `<th scope="col" class="dt-rule-head" data-rule="${id}" style="--rule-color: var(${r.colorVar})">
    <span class="dt-swatch" aria-hidden="true"></span>
    <span class="dt-rule-name">${esc(r.name)}</span>
    <span class="dt-rule-role">${esc(r.role)}</span>
    <span class="fit-tag" data-fit-tag>Fits your priority</span>
  </th>`;
}

function bodyRow(key: string): string {
  const row = DECISION_ROWS.find((r) => r.key === key);
  if (!row) return '';
  const cells = RULE_ORDER.map((id) => {
    const rule = RULES[id];
    const value = row.value(rule);
    const missing = row.missing ? row.missing(rule) : value === 'Not in workspace';
    const cls = [row.numeric ? 'is-num' : '', missing ? 'is-missing' : ''].filter(Boolean).join(' ');
    return `<td data-rule="${id}"${cls ? ` class="${cls}"` : ''}>${esc(value)}</td>`;
  }).join('');
  return `<tr><th scope="row" class="dt-crit"><span class="crit-label">${esc(row.label)}</span></th>${cells}</tr>`;
}

function mobileCard(id: RuleId): string {
  const r = RULES[id];
  const rows = DECISION_ROWS.map((row) => {
    const value = row.value(r);
    const missing = row.missing ? row.missing(r) : value === 'Not in workspace';
    return `<div class="dt-card-row${missing ? ' is-missing' : ''}">
      <dt>${esc(row.shortLabel)}</dt>
      <dd>${esc(value)}</dd>
    </div>`;
  }).join('');
  return `<article class="dt-card" data-rule="${id}" style="--rule-color: var(${r.colorVar})">
    <header class="dt-card-head">
      <span class="dt-swatch" aria-hidden="true"></span>
      <div>
        <h3 class="dt-card-name">${esc(r.name)}</h3>
        <p class="dt-card-role">${esc(r.role)}</p>
      </div>
      <span class="fit-tag" data-fit-tag>Fits your priority</span>
    </header>
    <p class="dt-card-def">${esc(r.definition)}</p>
    <dl class="dt-card-rows">${rows}</dl>
    <p class="dt-card-note"><span class="cap-label">Evidence note</span>${esc(r.evidenceNote)}</p>
  </article>`;
}

export function decisionTableHtml(): string {
  const head = RULE_ORDER.map(headCell).join('');
  const keys = ['mae', 'missed', 'falseAlarms', 'predicts', 'dataNeeds', 'complexity', 'failureMode', 'winsWhen'];
  const body = keys.map(bodyRow).join('');
  const cards = RULE_ORDER.map(mobileCard).join('');
  return `<div class="dt-shell" data-highlight="none">
    <div class="dt-table-wrap">
      <table class="dt">
        <caption>${esc(CAPTION)}</caption>
        <thead><tr><th scope="col" class="dt-crit-head">Criterion</th>${head}</tr></thead>
        <tbody>${body}</tbody>
      </table>
    </div>
    <div class="dt-cards" role="group" aria-label="Decision table as stacked rule cards">${cards}</div>
  </div>`;
}

/** Highlight the rule that fits the current priority (or none). */
export function highlightDecisionTable(
  shell: HTMLElement,
  priority: PriorityId | null,
  verdict: Verdict,
): void {
  const active: RuleId | 'none' = priority === null ? 'none' : verdict.ruleId;
  shell.dataset.highlight = active;
  const tags = Array.from(shell.querySelectorAll<HTMLElement>('[data-fit-tag]'));
  for (const tag of tags) {
    const holder = tag.closest<HTMLElement>('[data-rule]');
    const isActive = holder?.dataset.rule === active;
    tag.textContent = isActive
      ? verdict.partial
        ? 'Fits on the recorded side · partial data'
        : 'Fits your priority'
      : 'Fits your priority';
  }
}
