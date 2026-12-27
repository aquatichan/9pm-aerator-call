// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from 'vitest';
import { initPriorityControl } from '../src/ui/priority.ts';
import { initThresholdLab } from '../src/ui/thresholdLab.ts';
import { decisionTableHtml, highlightDecisionTable } from '../src/ui/decisionTable.ts';
import { demoCounts } from '../src/lib/frontier.ts';
import { verdictFor } from '../src/lib/priorities.ts';
import { PRIORITY_STORAGE_KEY } from '../src/lib/store.ts';

function hosts(): { pc: HTMLElement; verdict: HTMLElement } {
  document.body.innerHTML = '<div id="pc"></div><div id="verdict"></div>';
  return { pc: document.getElementById('pc')!, verdict: document.getElementById('verdict')! };
}

beforeEach(() => {
  localStorage.clear();
  window.history.replaceState(null, '', '/');
  document.body.innerHTML = '';
});

describe('priority selector + verdict', () => {
  it('shows the neutral state until the user picks a priority', () => {
    const { pc, verdict } = hosts();
    initPriorityControl({ mount: pc, verdictMount: verdict, name: 't', syncUrl: true });
    expect(pc.querySelectorAll('input[type="radio"]')).toHaveLength(3);
    expect(verdict.textContent).toContain('No priority set');
    expect(verdict.textContent).toContain('Start with the one complete pair in the record.');
    expect(pc.querySelector('input:checked')).toBeNull();
  });

  it('updates the verdict, selection and saved state when a priority is chosen', () => {
    const { pc, verdict } = hosts();
    const seen: (string | null)[] = [];
    initPriorityControl({
      mount: pc,
      verdictMount: verdict,
      name: 't',
      syncUrl: true,
      onChange: (p) => seen.push(p),
    });

    const misses = pc.querySelector<HTMLInputElement>('input[value="misses"]')!;
    misses.checked = true;
    misses.dispatchEvent(new Event('change', { bubbles: true }));

    expect(verdict.textContent).toContain('S6 has the fewest recorded missed low-oxygen nights.');
    expect(verdict.textContent).toContain('227');
    expect(verdict.textContent).toContain('390');
    expect(localStorage.getItem(PRIORITY_STORAGE_KEY)).toBe('misses');
    expect(seen[seen.length - 1]).toBe('misses');
    expect(window.location.search).toBe('?priority=misses');

    const fa = pc.querySelector<HTMLInputElement>('input[value="false-alarms"]')!;
    fa.checked = true;
    fa.dispatchEvent(new Event('change', { bubbles: true }));
    expect(verdict.textContent).toContain('The comparison rule has the fewest recorded false alarms.');
    expect(localStorage.getItem(PRIORITY_STORAGE_KEY)).toBe('false-alarms');
    expect(misses.checked).toBe(false);

    // Clear priority returns to the designed empty state.
    pc.querySelector<HTMLButtonElement>('[data-clear]')!.click();
    expect(verdict.textContent).toContain('No priority set');
    expect(localStorage.getItem(PRIORITY_STORAGE_KEY)).toBeNull();
    expect(window.location.search).toBe('');
    expect(pc.querySelector('input:checked')).toBeNull();
  });

  it('reads the initial priority from storage, and a valid URL param overrides it', () => {
    localStorage.setItem(PRIORITY_STORAGE_KEY, 'balance');
    const a = hosts();
    const api = initPriorityControl({ mount: a.pc, verdictMount: a.verdict, name: 't', syncUrl: true });
    expect(api.get()).toBe('balance');
    expect(a.pc.querySelector<HTMLInputElement>('input[value="balance"]')!.checked).toBe(true);

    window.history.replaceState(null, '', '/?priority=false-alarms');
    const b = hosts();
    const api2 = initPriorityControl({ mount: b.pc, verdictMount: b.verdict, name: 't2', syncUrl: true });
    expect(api2.get()).toBe('false-alarms');
    expect(b.verdict.textContent).toContain('fewest recorded false alarms');
  });

  it('programmatic set() updates the checked radio and verdict', () => {
    const { pc, verdict } = hosts();
    const api = initPriorityControl({ mount: pc, verdictMount: verdict, name: 't', syncUrl: false });
    api.set('misses');
    expect(pc.querySelector<HTMLInputElement>('input[value="misses"]')!.checked).toBe(true);
    expect(verdict.textContent).toContain('S6 has the fewest recorded missed low-oxygen nights.');
    api.set(null);
    expect(pc.querySelector('input:checked')).toBeNull();
    expect(verdict.textContent).toContain('No priority set');
    expect(api.verdict().priority).toBeNull();
  });
});

describe('threshold lab', () => {
  it('starts at the priority suggestion and keeps readouts, grid, ARIA and table synchronized', () => {
    document.body.innerHTML = '<div id="lab"></div>';
    const mount = document.getElementById('lab')!;
    const lab = initThresholdLab(mount, 'misses');
    const slider = mount.querySelector<HTMLInputElement>('#lab-threshold')!;
    const out = mount.querySelector<HTMLOutputElement>('#lab-threshold-out')!;

    // Suggested threshold for misses-first is 22: 1 missed, 22 false alarms, 19 caught, 58 quiet.
    expect(slider.value).toBe('22');
    expect(out.textContent).toBe('22');
    expect(mount.querySelector('#lab-missed')!.textContent).toBe('1');
    expect(mount.querySelector('#lab-caught')!.textContent).toBe('19');
    expect(mount.querySelector('#lab-false')!.textContent).toBe('22');
    expect(mount.querySelector('#lab-quiet')!.textContent).toBe('58');
    expect(slider.getAttribute('aria-valuetext')).toContain('1 of 20 demo low-oxygen nights missed');
    expect(mount.querySelector('#lab-grid')!.getAttribute('aria-label')).toContain('Synthetic demo grid, not USGS data');
    expect(mount.querySelectorAll('.cell.is-caught')).toHaveLength(19);
    expect(mount.querySelectorAll('.cell.is-missed')).toHaveLength(1);
    expect(mount.querySelectorAll('.cell.is-false')).toHaveLength(22);
    expect(mount.querySelectorAll('.cell.is-quiet')).toHaveLength(58);

    // Current row is highlighted and matches the counts.
    const cur = mount.querySelector<HTMLTableRowElement>('tr[aria-current="true"]')!;
    expect(cur).not.toBeNull();
    expect(cur.querySelector('th')!.textContent).toContain('22');
    expect(Array.from(cur.querySelectorAll('td')).map((td) => td.textContent)).toEqual(['19', '1', '22', '58']);
    // The suggested row carries its visible tag.
    expect(mount.querySelector('.row-tag')!.closest('tr')!.textContent).toContain('22');

    // Move the slider to 90: 18 missed, 0 false alarms.
    slider.value = '90';
    slider.dispatchEvent(new Event('input', { bubbles: true }));
    slider.dispatchEvent(new Event('change', { bubbles: true }));
    expect(out.textContent).toBe('90');
    expect(mount.querySelector('#lab-missed')!.textContent).toBe('18');
    expect(mount.querySelector('#lab-false')!.textContent).toBe('0');
    expect(mount.querySelector('#lab-caught')!.textContent).toBe('2');
    expect(mount.querySelectorAll('.cell.is-false')).toHaveLength(0);
    expect(mount.querySelectorAll('.cell.is-missed')).toHaveLength(18);
    const cur2 = mount.querySelector<HTMLTableRowElement>('tr[aria-current="true"]')!;
    expect(cur2.querySelector('th')!.textContent).toContain('90');
    expect(Array.from(cur2.querySelectorAll('td')).map((td) => td.textContent)).toEqual(['2', '18', '0', '80']);
    expect(mount.querySelector('#lab-status')!.textContent).toContain('Custom setting');
    expect(mount.querySelector<HTMLButtonElement>('#lab-snap')!.disabled).toBe(false);

    // The illustrative label stays visible in the lab after interaction.
    expect(mount.textContent).toContain('Illustrative lab · synthetic 100-night demo set · not USGS data');
    expect(mount.textContent).toContain('not USGS results');

    // Snap back to the suggestion.
    mount.querySelector<HTMLButtonElement>('#lab-snap')!.click();
    expect(slider.value).toBe('22');
    expect(mount.querySelector('#lab-missed')!.textContent).toBe('1');
    expect(mount.querySelector<HTMLButtonElement>('#lab-snap')!.disabled).toBe(true);

    // Reset also returns to the suggested threshold.
    slider.value = '10';
    slider.dispatchEvent(new Event('input', { bubbles: true }));
    mount.querySelector<HTMLButtonElement>('#lab-reset')!.click();
    expect(slider.value).toBe('22');
    expect(mount.querySelector<HTMLButtonElement>('#lab-snap')!.disabled).toBe(true);
  });

  it('changes the suggested threshold when the priority changes', () => {
    document.body.innerHTML = '<div id="lab"></div>';
    const mount = document.getElementById('lab')!;
    const lab = initThresholdLab(mount, null);
    const slider = mount.querySelector<HTMLInputElement>('#lab-threshold')!;
    expect(slider.value).toBe('50');

    lab.setPriority('false-alarms');
    expect(slider.value).toBe('90');
    expect(mount.querySelector('#lab-missed')!.textContent).toBe('18');
    expect(mount.querySelector('#lab-false')!.textContent).toBe('0');
    expect(mount.querySelectorAll('.cell.is-false')).toHaveLength(0);

    lab.setPriority('balance');
    expect(slider.value).toBe('50');
    expect(mount.querySelector('#lab-missed')!.textContent).toBe('7');
    expect(mount.querySelector('#lab-false')!.textContent).toBe('11');

    lab.setPriority('misses');
    expect(slider.value).toBe('22');
    expect(mount.querySelector('#lab-missed')!.textContent).toBe('1');
    expect(mount.querySelector('#lab-false')!.textContent).toBe('22');

    // Every rendered table row matches the pure computation.
    for (const tr of Array.from(mount.querySelectorAll<HTMLTableRowElement>('#lab-table-body tr'))) {
      const t = Number(tr.querySelector('th')!.textContent!.trim().split(/\s+/)[0]);
      const expected = demoCounts(t);
      expect(Array.from(tr.querySelectorAll('td')).map((td) => Number(td.textContent))).toEqual([
        expected.caught,
        expected.missed,
        expected.falseAlarms,
        expected.quiet,
      ]);
    }
  });

  it('includes an illustrative threshold table and a synthetic chart, never USGS counts', () => {
    document.body.innerHTML = '<div id="lab"></div>';
    const mount = document.getElementById('lab')!;
    initThresholdLab(mount, 'balance');
    const table = mount.querySelector('.lab-table')!;
    expect(table.textContent).toContain('Synthetic demo counts by alarm threshold (illustrative, not USGS results)');
    expect(table.querySelectorAll('tbody tr').length).toBeGreaterThanOrEqual(11);
    const frontier = mount.querySelector('#lab-frontier')!;
    expect(frontier.innerHTML).toContain('Synthetic demo data, not USGS results');
    expect(frontier.textContent).not.toContain('227');
    expect(frontier.textContent).not.toContain('390');
  });
});

describe('decision table highlight', () => {
  it('starts neutral and marks the fitting rule with a text tag for each priority', () => {
    document.body.innerHTML = '<div id="m"></div>';
    const mount = document.getElementById('m')!;
    mount.innerHTML = decisionTableHtml();
    const shell = mount.querySelector<HTMLElement>('.dt-shell')!;

    highlightDecisionTable(shell, null, verdictFor(null));
    expect(shell.dataset.highlight).toBe('none');

    highlightDecisionTable(shell, 'misses', verdictFor('misses'));
    expect(shell.dataset.highlight).toBe('s6');
    const s6Tag = shell.querySelector<HTMLElement>('.dt-rule-head[data-rule="s6"] [data-fit-tag]')!;
    expect(s6Tag.textContent).toBe('Fits your priority');

    highlightDecisionTable(shell, 'false-alarms', verdictFor('false-alarms'));
    expect(shell.dataset.highlight).toBe('comparison');
    const cTag = shell.querySelector<HTMLElement>('.dt-rule-head[data-rule="comparison"] [data-fit-tag]')!;
    expect(cTag.textContent).toBe('Fits on the recorded side · partial data');

    // Desktop table and mobile cards both render five rules from the same data.
    expect(shell.querySelectorAll('thead th[data-rule]')).toHaveLength(5);
    expect(shell.querySelectorAll('.dt-card')).toHaveLength(5);
    // Missing values are labeled, not blank.
    const comparisonMae = shell.querySelector('td[data-rule="comparison"].is-missing');
    expect(comparisonMae?.textContent).toBe('Not in workspace');
    expect(shell.textContent).toContain('Comparison rule (project record)');
    expect(shell.textContent).not.toContain('undefined');
    expect(shell.textContent).not.toContain('null');
  });
});
