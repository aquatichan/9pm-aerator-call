import { labFrontierSvg } from '../charts/labFrontier.ts';
import { DEMO, DEMO_SET } from '../data/illustrative.ts';
import {
  clampThreshold,
  demoCounts,
  demoSummary,
  suggestThreshold,
  tableThresholds,
  weightExplanation,
  type DemoCounts,
} from '../lib/frontier.ts';
import type { PriorityId } from '../lib/priorities.ts';

export interface ThresholdLab {
  setPriority(priority: PriorityId | null): void;
  reset(): void;
  getThreshold(): number;
}

interface Cell {
  el: HTMLElement;
  kind: 'low' | 'safe';
  score: number;
  index: number;
}

const LOW_SORTED = [...DEMO_SET.lowScores].sort((a, b) => b - a);
const SAFE_SORTED = [...DEMO_SET.safeScores].sort((a, b) => b - a);

function skeleton(): string {
  const low = DEMO.lowCount;
  const safe = DEMO.safeCount;
  const cells: string[] = [];
  LOW_SORTED.forEach((score, i) => {
    cells.push(
      `<span class="cell is-missed" data-kind="low" data-score="${score}" data-index="${i}" aria-hidden="true" title="Demo low-oxygen night ${i + 1} · illustrative risk score ${score}"></span>`,
    );
  });
  SAFE_SORTED.forEach((score, i) => {
    cells.push(
      `<span class="cell is-quiet" data-kind="safe" data-score="${score}" data-index="${i}" aria-hidden="true" title="Demo safe night ${i + 1} · illustrative risk score ${score}"></span>`,
    );
  });
  return `<div class="lab" data-priority="none">
    <header class="lab-head">
      <p class="demo-badge"><span class="demo-mark" aria-hidden="true"></span>Illustrative lab · synthetic ${DEMO.totalCount}-night demo set · not USGS data</p>
      <h3 class="lab-title">Move the threshold. Watch one mistake trade for the other.</h3>
      <p class="lab-intro">A demo night alarms when its illustrative risk score is at or above the threshold. The ${low} demo low-oxygen nights and ${safe} demo safe nights have invented scores. None of these numbers are USGS results, and this is not a prediction about a real pond.</p>
    </header>
    <div class="lab-grid">
      <div class="lab-controls">
        <div class="threshold-readout">
          <label class="t-label" for="lab-threshold">Alarm threshold on the demo risk score</label>
          <output class="t-value" id="lab-threshold-out" for="lab-threshold">50</output>
        </div>
        <input class="range" type="range" id="lab-threshold" min="${DEMO.thresholdMin}" max="${DEMO.thresholdMax}" step="1" value="50" aria-describedby="lab-weight-note">
        <div class="range-scale" aria-hidden="true"><span>0 · alarm on every demo night</span><span>100</span></div>
        <p class="lab-weight" id="lab-weight-note"><span class="cap-label">Suggestion for this priority</span><span id="lab-weight-text"></span></p>
        <div class="lab-buttons">
          <button type="button" class="btn btn-small" id="lab-snap">Use suggested threshold</button>
          <button type="button" class="btn btn-small btn-ghost-dark" id="lab-reset">Reset lab</button>
        </div>
        <p class="lab-status" id="lab-status"></p>
        <p class="visually-hidden" id="lab-announce" role="status" aria-live="polite"></p>
        <div class="lab-stats">
          <div class="lstat lstat--missed"><span class="lstat-num" id="lab-missed">0</span><span class="lstat-den">of ${low}</span><span class="lstat-label">Missed low-oxygen demo nights</span></div>
          <div class="lstat lstat--caught"><span class="lstat-num" id="lab-caught">0</span><span class="lstat-den">of ${low}</span><span class="lstat-label">Low-oxygen demo nights caught</span></div>
          <div class="lstat lstat--false"><span class="lstat-num" id="lab-false">0</span><span class="lstat-den">of ${safe}</span><span class="lstat-label">False alarms</span></div>
          <div class="lstat lstat--quiet"><span class="lstat-num" id="lab-quiet">0</span><span class="lstat-den">of ${safe}</span><span class="lstat-label">Quiet demo nights</span></div>
        </div>
        <ul class="cell-legend" aria-label="Grid legend">
          <li><span class="lg-swatch is-caught" aria-hidden="true"></span>Low-oxygen night, alarmed (caught)</li>
          <li><span class="lg-swatch is-missed" aria-hidden="true">×</span>Low-oxygen night, not alarmed (missed)</li>
          <li><span class="lg-swatch is-false" aria-hidden="true"></span>Safe night, alarmed (false alarm)</li>
          <li><span class="lg-swatch is-quiet" aria-hidden="true"></span>Safe night, not alarmed (quiet)</li>
        </ul>
      </div>
      <div class="lab-visual">
        <div class="lab-frontier" id="lab-frontier"></div>
        <p class="lab-chart-note"><strong>Illustrative demo curve</strong> — computed from the synthetic demo set, not USGS data. Each dot is a threshold setting; the dark marker is the current slider value.</p>
        <div class="dot-grid" id="lab-grid" role="img" aria-label="Synthetic demo grid of 100 nights">${cells.join('')}</div>
        <p class="lab-grid-note">Illustrative demo — synthetic data, not USGS. First ${low} cells: demo low-oxygen nights (highest risk first). Last ${safe} cells: demo safe nights (highest risk first).</p>
      </div>
    </div>
    <div class="lab-table-block">
      <h4 class="lab-table-title">Demo threshold table — synchronized with the slider</h4>
      <p class="lab-table-note">Every row is computed from the synthetic ${DEMO.totalCount}-night demo set (not USGS data). The highlighted row is the current threshold; the tagged row is the suggestion for your priority.</p>
      <div class="table-scroll" tabindex="0" role="region" aria-label="Demo threshold table, synchronized with the slider">
        <table class="data-table lab-table">
          <caption>Synthetic demo counts by alarm threshold (illustrative, not USGS results)</caption>
          <thead><tr><th scope="col">Threshold</th><th scope="col">Caught (of ${low})</th><th scope="col">Missed (of ${low})</th><th scope="col">False alarms (of ${safe})</th><th scope="col">Quiet (of ${safe})</th></tr></thead>
          <tbody id="lab-table-body"></tbody>
        </table>
      </div>
    </div>
  </div>`;
}

/**
 * Threshold lab: range slider + priority-weighted suggestion + synchronized
 * counts, dot grid, illustrative frontier and accessible table.
 */
export function initThresholdLab(
  mount: HTMLElement,
  initialPriority: PriorityId | null = null,
): ThresholdLab {
  mount.innerHTML = skeleton();
  const q = <T extends HTMLElement>(sel: string): T => {
    const el = mount.querySelector<T>(sel);
    if (!el) throw new Error(`Threshold lab is missing ${sel}`);
    return el;
  };
  const slider = q<HTMLInputElement>('#lab-threshold');
  const out = q<HTMLOutputElement>('#lab-threshold-out');
  const frontier = q<HTMLElement>('#lab-frontier');
  const grid = q<HTMLElement>('#lab-grid');
  const tableBody = q<HTMLTableSectionElement>('#lab-table-body');
  const snapBtn = q<HTMLButtonElement>('#lab-snap');
  const resetBtn = q<HTMLButtonElement>('#lab-reset');
  const status = q<HTMLElement>('#lab-status');
  const announce = q<HTMLElement>('#lab-announce');
  const weightText = q<HTMLElement>('#lab-weight-text');
  const nums = {
    missed: q<HTMLElement>('#lab-missed'),
    caught: q<HTMLElement>('#lab-caught'),
    falseAlarms: q<HTMLElement>('#lab-false'),
    quiet: q<HTMLElement>('#lab-quiet'),
  };
  const focusRing = q<HTMLElement>('.lab');

  const cells: Cell[] = Array.from(mount.querySelectorAll<HTMLElement>('.cell')).map((el) => ({
    el,
    kind: el.dataset.kind === 'low' ? 'low' : 'safe',
    score: Number(el.dataset.score),
    index: Number(el.dataset.index),
  }));

  let priority: PriorityId | null = initialPriority;
  let threshold = suggestThreshold(priority);
  let lastCounts: DemoCounts = demoCounts(threshold);

  const narrowMq = typeof window !== 'undefined' && typeof window.matchMedia === 'function' ? window.matchMedia('(max-width: 720px)') : null;
  const isNarrow = (): boolean => Boolean(narrowMq?.matches);

  function paint(withAnnouncement: boolean): void {
    const c = demoCounts(threshold);
    lastCounts = c;
    const suggested = suggestThreshold(priority);
    const isSuggested = c.threshold === suggested;

    slider.value = String(c.threshold);
    slider.setAttribute('aria-valuetext', `${c.threshold}. ${c.missed} of ${DEMO.lowCount} demo low-oxygen nights missed; ${c.falseAlarms} of ${DEMO.safeCount} demo safe nights flagged as false alarms.`);
    out.textContent = String(c.threshold);

    frontier.innerHTML = labFrontierSvg(c, isNarrow());
    nums.missed.textContent = String(c.missed);
    nums.caught.textContent = String(c.caught);
    nums.falseAlarms.textContent = String(c.falseAlarms);
    nums.quiet.textContent = String(c.quiet);

    // Cells: state = color + glyph/border, never color alone.
    for (const cell of cells) {
      const alarmed = cell.score >= c.threshold;
      let cls: string;
      let desc: string;
      if (cell.kind === 'low') {
        cls = alarmed ? 'is-caught' : 'is-missed';
        desc = alarmed ? 'alarm, caught' : 'no alarm, missed';
      } else {
        cls = alarmed ? 'is-false' : 'is-quiet';
        desc = alarmed ? 'alarm, false alarm' : 'no alarm, quiet';
      }
      cell.el.className = `cell ${cls}`;
      const label = cell.kind === 'low' ? 'Demo low-oxygen night' : 'Demo safe night';
      cell.el.title = `${label} ${cell.index + 1} · illustrative risk score ${cell.score} · ${desc}`;
    }
    grid.setAttribute(
      'aria-label',
      `Synthetic demo grid, not USGS data: ${c.caught} of ${DEMO.lowCount} demo low-oxygen nights caught and ${c.missed} missed; ${c.falseAlarms} of ${DEMO.safeCount} demo safe nights flagged as false alarms and ${c.quiet} quiet.`,
    );

    // Synced table
    const rows = tableThresholds(c.threshold, suggested).map((t) => {
      const tc = demoCounts(t);
      const current = t === c.threshold;
      const suggestedRow = t === suggested;
      const tag = suggestedRow ? ' <span class="row-tag">suggested</span>' : '';
      return `<tr${current ? ' class="is-current" aria-current="true"' : ''}>
        <th scope="row">${t}${tag}</th>
        <td>${tc.caught}</td><td>${tc.missed}</td><td>${tc.falseAlarms}</td><td>${tc.quiet}</td>
      </tr>`;
    });
    tableBody.innerHTML = rows.join('');

    focusRing.dataset.priority = priority ?? 'none';
    weightText.textContent = `${priority === null ? 'No priority set' : 'Weighting'}: ${weightExplanation(priority)}. Suggested threshold: ${suggested}${isSuggested ? ' (applied)' : ''}.`;
    snapBtn.disabled = isSuggested;
    status.textContent = `${demoSummary(c)} ${isSuggested ? 'This is the suggested setting for this priority.' : `Custom setting — the suggested threshold for this priority is ${suggested}.`}`;
    if (withAnnouncement) announce.textContent = status.textContent;
  }

  slider.addEventListener('input', () => {
    threshold = clampThreshold(Number(slider.value));
    paint(false);
  });
  slider.addEventListener('change', () => {
    threshold = clampThreshold(Number(slider.value));
    paint(true);
  });
  snapBtn.addEventListener('click', () => {
    threshold = suggestThreshold(priority);
    paint(true);
  });
  resetBtn.addEventListener('click', () => {
    threshold = suggestThreshold(priority);
    paint(true);
    announce.textContent = `Lab reset. ${lastCounts.threshold} is the suggested demo threshold. ${demoSummary(lastCounts)}`;
  });

  if (narrowMq && typeof narrowMq.addEventListener === 'function') {
    narrowMq.addEventListener('change', () => paint(false));
  }

  paint(false);

  return {
    setPriority(p: PriorityId | null): void {
      priority = p;
      threshold = suggestThreshold(priority);
      paint(true);
    },
    reset(): void {
      threshold = suggestThreshold(priority);
      paint(true);
    },
    getThreshold: () => threshold,
  };
}
