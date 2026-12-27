import '../styles/main.css';
import { parsePriorityParam, type PriorityId, type Verdict } from '../lib/priorities.ts';
import { loadPriority } from '../lib/store.ts';
import { initSite } from '../ui/site.ts';
import { initPriorityControl } from '../ui/priority.ts';
import { decisionTableHtml, highlightDecisionTable } from '../ui/decisionTable.ts';

initSite();

const initial: PriorityId | null = parsePriorityParam(window.location.search) ?? loadPriority();

const mount = document.getElementById('decision-table-mount');
const note = document.getElementById('dt-note');
let shell: HTMLElement | null = null;

if (mount) {
  mount.innerHTML = decisionTableHtml();
  shell = mount.querySelector<HTMLElement>('.dt-shell');
}

function paint(priority: PriorityId | null, v: Verdict): void {
  if (shell) highlightDecisionTable(shell, priority, v);
  if (!note) return;
  if (priority === null) {
    note.dataset.state = 'none';
    note.innerHTML = `<span class="ar-tag">No priority set</span><span>All five rules are shown equally. Pick a priority above to mark the rule the verified record supports for that choice — and read its cost.</span>`;
  } else {
    note.dataset.state = 'set';
    note.dataset.rule = v.ruleId;
    note.innerHTML = `<span class="ar-tag">${v.partial ? 'Partial fit' : 'Fits your priority'}</span><span><strong>${v.headline}</strong> ${v.cost}</span>`;
  }
}

const pcMount = document.getElementById('priority-control');
const verdictMount = document.getElementById('verdict');
if (pcMount && verdictMount) {
  initPriorityControl({
    mount: pcMount,
    verdictMount,
    name: 'priority-decision',
    initial,
    syncUrl: true,
    onChange: paint,
  });
}

/* Keep the note styled like the active-rule strip on the frontier page */
if (note) note.classList.add('active-rule');
