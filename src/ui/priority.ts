import { esc } from '../charts/svg.ts';
import { RULES } from '../data/rules.ts';
import {
  PRIORITY_LIST,
  verdictFor,
  isPriorityId,
  parsePriorityParam,
  type PriorityId,
  type Verdict,
} from '../lib/priorities.ts';
import { loadPriority, savePriority } from '../lib/store.ts';

export function verdictHtml(v: Verdict): string {
  const rule = RULES[v.ruleId];
  return `<article class="verdict" data-rule="${v.ruleId}">
    <p class="verdict-eyebrow"><span class="verdict-swatch" style="background: var(${rule.colorVar})" aria-hidden="true"></span>${esc(v.eyebrow)}</p>
    <h3 class="verdict-headline">${esc(v.headline)}</h3>
    <p class="verdict-body">${esc(v.body)}</p>
    <dl class="verdict-dl">
      <div class="verdict-row"><dt>What it costs</dt><dd>${esc(v.cost)}</dd></div>
      <div class="verdict-row"><dt>Threshold</dt><dd>${esc(v.threshold)}</dd></div>
    </dl>
    <p class="verdict-caveat">${esc(v.caveat)}</p>
  </article>`;
}

function controlHtml(name: string): string {
  const opts = PRIORITY_LIST.map((p, i) => {
    return `<label class="priority-opt" data-priority="${p.id}">
      <input type="radio" name="${esc(name)}" value="${p.id}" aria-describedby="${esc(name)}-hint">
      <span class="opt-body">
        <span class="opt-top"><span class="opt-index" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span><span class="opt-label">${esc(p.label)}</span></span>
        <span class="opt-blurb">${esc(p.blurb)}</span>
      </span>
    </label>`;
  }).join('');
  return `<fieldset class="priority">
    <legend class="priority-legend">What matters most tonight?</legend>
    <div class="priority-options">${opts}</div>
    <p class="priority-hint" id="${esc(name)}-hint">Your choice carries to the Frontier and Decision table. <button type="button" class="link-btn" data-clear>Clear priority</button></p>
  </fieldset>`;
}

export interface PriorityControlOptions {
  mount: HTMLElement;
  /** Stable element that receives the verdict HTML (should have aria-live). */
  verdictMount: HTMLElement;
  name: string;
  /** Force an initial value (null = no priority). Default: URL param, then saved value. */
  initial?: PriorityId | null;
  persist?: boolean;
  syncUrl?: boolean;
  onChange?: (priority: PriorityId | null, verdict: Verdict) => void;
}

export interface PriorityControl {
  get(): PriorityId | null;
  verdict(): Verdict;
  set(priority: PriorityId | null): void;
}

/**
 * Render the three-way priority selector and wire it to the verdict card.
 * Keyboard: native radio-group arrow keys work; Clear priority returns to the neutral state.
 */
export function initPriorityControl(opts: PriorityControlOptions): PriorityControl {
  const { mount, verdictMount, name } = opts;
  mount.innerHTML = controlHtml(name);
  const inputs = Array.from(mount.querySelectorAll<HTMLInputElement>('input[type="radio"]'));
  const clearBtn = mount.querySelector<HTMLButtonElement>('[data-clear]');

  let current: PriorityId | null;
  if (opts.initial !== undefined) {
    current = opts.initial;
  } else {
    const fromUrl = opts.syncUrl ? parsePriorityParam(window.location.search) : null;
    current = fromUrl ?? loadPriority();
  }

  function syncUrl(p: PriorityId | null): void {
    if (!opts.syncUrl) return;
    try {
      const url = new URL(window.location.href);
      if (p) url.searchParams.set('priority', p);
      else url.searchParams.delete('priority');
      window.history.replaceState(null, '', url.toString());
    } catch {
      /* URL sync is optional */
    }
  }

  function paint(): void {
    for (const input of inputs) input.checked = input.value === current;
    const v = verdictFor(current);
    verdictMount.innerHTML = verdictHtml(v);
    opts.onChange?.(current, v);
  }

  for (const input of inputs) {
    input.addEventListener('change', () => {
      if (!input.checked) return;
      const next = isPriorityId(input.value) ? input.value : null;
      current = next;
      if (opts.persist !== false) savePriority(current);
      syncUrl(current);
      paint();
    });
  }

  clearBtn?.addEventListener('click', () => {
    current = null;
    if (opts.persist !== false) savePriority(null);
    syncUrl(null);
    paint();
  });

  const api: PriorityControl = {
    get: () => current,
    verdict: () => verdictFor(current),
    set: (p) => {
      if (p !== null && !isPriorityId(p)) return;
      current = p;
      if (opts.persist !== false) savePriority(current);
      syncUrl(current);
      paint();
    },
  };

  // Initial paint: checks the matching radio (saved value or deep link) and notifies listeners.
  paint();
  return api;
}
