import '../styles/main.css';
import { operatingPointsFigure } from '../charts/operatingPoints.ts';
import { esc } from '../charts/svg.ts';
import { RULES } from '../data/rules.ts';
import { NUM, fmtInt } from '../lib/derive.ts';
import { parsePriorityParam, type PriorityId, type Verdict } from '../lib/priorities.ts';
import { loadPriority } from '../lib/store.ts';
import { initSite } from '../ui/site.ts';
import { initPriorityControl, type PriorityControl } from '../ui/priority.ts';
import { mountFigure } from '../ui/figure.ts';
import { initThresholdLab } from '../ui/thresholdLab.ts';

initSite();

const initial: PriorityId | null = parsePriorityParam(window.location.search) ?? loadPriority();
let priorityApi: PriorityControl | null = null;

/* ---------------- Verified operating points ---------------- */

const figMount = document.getElementById('figure-2-mount');
mountFigure(figMount, operatingPointsFigure());
const fig2 = document.getElementById('figure-2');
const fig2Title = fig2?.querySelector<HTMLElement>('.fig-title') ?? null;
fig2Title?.setAttribute('tabindex', '-1');

const activeRule = document.getElementById('active-rule');

function activeRuleHtml(priority: PriorityId | null, v: Verdict): string {
  const r = RULES[v.ruleId];
  if (priority === null) {
    return `<span class="ar-tag">Reference point</span><span><strong>${esc(r.name)}</strong> — both counts recorded (${NUM.missedS6} missed, ${NUM.faS6} false alarms). Pick a priority in step 01 to highlight the rule the record points to.</span>`;
  }
  const tag = v.partial ? 'Partial fit' : 'Fits your priority';
  let detail: string;
  if (r.missed !== null && r.falseAlarms !== null)
    detail = `both counts recorded (${fmtInt(r.missed)} missed, ${fmtInt(r.falseAlarms)} false alarms).`;
  else if (r.falseAlarms !== null)
    detail = `false alarms recorded (${fmtInt(r.falseAlarms)}); missed nights not in workspace.`;
  else if (r.missed !== null)
    detail = `missed nights recorded (${fmtInt(r.missed)}); false alarms not in workspace.`;
  else detail = 'no decision counts recorded in the workspace.';
  return `<span class="ar-tag">${tag}</span><span><strong>${esc(r.name)}</strong> — ${detail}</span>`;
}

function paintVerified(priority: PriorityId | null, v: Verdict): void {
  if (activeRule) {
    activeRule.dataset.rule = v.ruleId;
    activeRule.innerHTML = activeRuleHtml(priority, v);
  }
  if (fig2) {
    fig2.dataset.highlight = v.ruleId;
    fig2.querySelectorAll<HTMLElement>('tr[data-row-rule]').forEach((tr) => {
      tr.classList.toggle('is-active-row', tr.dataset.rowRule === v.ruleId);
    });
  }
}

/* ---------------- Threshold lab ---------------- */

const labMount = document.getElementById('lab-mount');
const lab = labMount ? initThresholdLab(labMount, initial) : null;

/* ---------------- Priority control ---------------- */

const pcMount = document.getElementById('priority-control');
const verdictMount = document.getElementById('verdict');
if (pcMount && verdictMount) {
  priorityApi = initPriorityControl({
    mount: pcMount,
    verdictMount,
    name: 'priority-frontier',
    initial,
    syncUrl: true,
    onChange: (priority, v) => {
      paintVerified(priority, v);
      lab?.setPriority(priority);
    },
  });
}

/* ---------------- Reset to verified point ---------------- */

const resetBtn = document.getElementById('reset-verified');
const resetStatus = document.getElementById('reset-status');
resetBtn?.addEventListener('click', () => {
  priorityApi?.set(null);
  lab?.reset();
  if (resetStatus) {
    resetStatus.textContent = `Reset to the verified point: priority cleared, demo lab reset. Showing S6: ${NUM.missedS6} missed low-oxygen nights and ${NUM.faS6} false alarms out of ${NUM.testNights} test nights.`;
  }
  if (fig2Title && fig2) {
    fig2Title.focus({ preventScroll: true });
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    fig2.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  }
});
