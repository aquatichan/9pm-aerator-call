/* Browser QA: drives every control like a judge. Run after `npm run build`. */
import { chromium, type Browser, type BrowserContext, type Page } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import { startPreview } from './lib/preview.ts';
import { demoCounts } from '../src/lib/frontier.ts';

interface Result {
  group: string;
  name: string;
  status: 'PASS' | 'FAIL';
  detail?: string;
}

const results: Result[] = [];
let currentGroup = 'general';
function group(name: string): void {
  currentGroup = name;
}
function check(name: string, cond: boolean, detail = ''): void {
  results.push({ group: currentGroup, name, status: cond ? 'PASS' : 'FAIL', detail });
  if (!cond) console.log(`  FAIL [${currentGroup}] ${name}${detail ? ` — ${detail}` : ''}`);
}

const PAGES: [string, string][] = [
  ['home', '/'],
  ['frontier', '/frontier.html'],
  ['decision', '/decision.html'],
  ['evidence', '/evidence.html'],
  ['rules', '/rules.html'],
];

const preview = await startPreview(4181);
const browser: Browser = await chromium.launch();

async function newCtx(viewport: { width: number; height: number }, opts: Record<string, unknown> = {}): Promise<BrowserContext> {
  return browser.newContext({ viewport, ...opts });
}

async function ready(page: Page, path: string): Promise<void> {
  await page.goto(preview.url + path, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
}

/** Visible chart text must stay inside its SVG viewBox (clipped labels are invisible failures). */
async function svgTextOverflow(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const bad: string[] = [];
    for (const svg of Array.from(document.querySelectorAll<SVGSVGElement>('svg[role="img"]'))) {
      if (svg.getClientRects().length === 0) continue;
      const vb = svg.viewBox.baseVal;
      if (!vb || vb.width === 0) continue;
      for (const t of Array.from(svg.querySelectorAll('text'))) {
        if (t.getClientRects().length === 0) continue;
        if ((t.getAttribute('transform') ?? '').includes('rotate')) continue;
        let b: DOMRect;
        try {
          b = (t as SVGGraphicsElement).getBBox();
        } catch {
          continue;
        }
        if (b.x < -0.5 || b.x + b.width > vb.width + 0.5 || b.y < -0.5 || b.y + b.height > vb.height + 0.5) {
          bad.push(`${(t.textContent ?? '').slice(0, 44)} [x ${Math.round(b.x)}..${Math.round(b.x + b.width)} of ${vb.width}]`);
        }
      }
    }
    return bad;
  });
}

try {
  /* ---------------------------------------------------------------- */
  group('load, console, layout, semantics (1440 / 768 / 390 / 375)');
  for (const [label, viewport] of [
    ['desktop', { width: 1440, height: 900 }],
    ['tablet', { width: 768, height: 1024 }],
    ['mobile', { width: 390, height: 844 }],
    ['small', { width: 375, height: 812 }],
  ] as const) {
    const ctx = await newCtx(viewport);
    for (const [name, path] of PAGES) {
      const page = await ctx.newPage();
      const errors: string[] = [];
      const external: string[] = [];
      const failed: string[] = [];
      page.on('console', (m) => {
        if (m.type() === 'error') errors.push(m.text());
      });
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('request', (req) => {
        const u = req.url();
        if (!u.startsWith(preview.url) && !u.startsWith('data:') && !u.startsWith('blob:')) external.push(u);
      });
      page.on('requestfailed', (req) => failed.push(req.url()));
      await ready(page, path);
      const info = await page.evaluate(() => {
        const ids = Array.from(document.querySelectorAll('[id]')).map((e) => e.id);
        const dupIds = ids.filter((id, i) => ids.indexOf(id) !== i);
        const h1s = Array.from(document.querySelectorAll('h1')).map((h) => h.textContent?.trim() ?? '');
        const overflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
        const navLinks = Array.from(document.querySelectorAll('.site-nav a')).map((a) => ({
          text: a.textContent?.trim() ?? '',
          current: a.getAttribute('aria-current'),
          href: a.getAttribute('href') ?? '',
        }));
        const inputs = Array.from(document.querySelectorAll('input')).map((i) => ({
          type: i.type,
          labelled: Boolean(i.labels && i.labels.length > 0) || Boolean(i.getAttribute('aria-label')),
        }));
        const buttons = Array.from(document.querySelectorAll('button')).map((b) => (b.textContent ?? '').trim());
        const emptyLinks = Array.from(document.querySelectorAll('a')).filter((a) => !(a.getAttribute('href') ?? '').trim() || a.getAttribute('href') === '#').length;
        const svgs = Array.from(document.querySelectorAll('svg[role="img"]')).map((s) => {
          const ids = (s.getAttribute('aria-labelledby') ?? '').split(/\s+/).filter(Boolean);
          return {
            labelled: ids.length > 0 && ids.every((id) => Boolean(s.querySelector(`#${CSS.escape(id)}`))),
          };
        });
        const tablesWithoutCaption = Array.from(document.querySelectorAll('table')).filter((t) => !t.querySelector('caption')).length;
        const tables = document.querySelectorAll('table').length;
        const title = document.title;
        const lang = document.documentElement.lang;
        const main = Boolean(document.getElementById('main'));
        const skip = document.querySelector('.skip-link')?.getAttribute('href');
        return { dupIds, h1s, overflow, navLinks, inputs, buttons, emptyLinks, svgs, tables, tablesWithoutCaption, title, lang, main, skip };
      });
      check(`${label}/${name}: no console or page errors`, errors.length === 0, errors.join(' | '));
      check(`${label}/${name}: no external requests`, external.length === 0, external.join(' | '));
      check(`${label}/${name}: no failed requests`, failed.length === 0, failed.join(' | '));
      check(`${label}/${name}: no horizontal overflow`, info.overflow <= 1, `${info.overflow}px`);
      check(`${label}/${name}: exactly one h1`, info.h1s.length === 1, info.h1s.join(' | '));
      check(`${label}/${name}: no duplicate ids`, info.dupIds.length === 0, info.dupIds.join(', '));
      check(`${label}/${name}: 5 primary nav links + aria-current`, info.navLinks.length === 5 && info.navLinks.some((n) => n.current === 'page'), JSON.stringify(info.navLinks));
      check(`${label}/${name}: every input has a label`, info.inputs.every((i) => i.labelled), JSON.stringify(info.inputs));
      check(`${label}/${name}: every button has a text name`, info.buttons.every((b) => b.length > 0), JSON.stringify(info.buttons));
      check(`${label}/${name}: no empty or '#' links`, info.emptyLinks === 0, String(info.emptyLinks));
      check(`${label}/${name}: every role=img SVG has a resolving label`, info.svgs.every((s) => s.labelled), JSON.stringify(info.svgs));
      check(`${label}/${name}: every table has a caption`, info.tables === 0 || info.tablesWithoutCaption === 0, `${info.tablesWithoutCaption}/${info.tables}`);
      check(`${label}/${name}: lang=en, skip link, main landmark`, info.lang === 'en' && info.skip === '#main' && info.main);
      if (label === 'mobile' || label === 'small') {
        const svgBad = await svgTextOverflow(page);
        check(`${label}/${name}: chart text stays inside every visible SVG viewBox`, svgBad.length === 0, svgBad.join(' | '));
      }
      await page.close();
    }
    await ctx.close();
  }

  /* ---------------------------------------------------------------- */
  group('cold five-second test (home)');
  {
    const ctx = await newCtx({ width: 1440, height: 900 });
    const page = await ctx.newPage();
    await ready(page, '/');
    const folded = await page.evaluate(() => {
      const text = document.body.innerText;
      const box = (sel: string) => {
        const el = document.querySelector(sel);
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { top: r.top, bottom: r.bottom };
      };
      const radios = Array.from(document.querySelectorAll<HTMLInputElement>('#priority-control input[type="radio"]'));
      return {
        h1: document.querySelector('h1')?.textContent?.trim(),
        has64: text.includes('64%'),
        hasBaseline: text.includes('lower error than two-point current practice'),
        hasBase: text.includes('MAE 0.539 vs 1.499 mg/L') && text.includes('6,387 unseen test nights') && text.includes('56 held-out USGS sites'),
        hasHonest: text.includes('Last night’s minimum still wins on error.') && text.includes('6.1% worse') && text.includes('−13.9% to +1.3%'),
        hasUser: text.includes('pond manager'),
        hasNext: box('#verdict'),
        proof: box('#proof'),
        priority: box('#priority-control'),
        radioCount: radios.length,
        radioNames: radios.map((r) => r.labels?.[0]?.textContent?.replace(/\s+/g, ' ').trim() ?? ''),
      };
    });
    check('home: h1 asks the user decision', folded.h1 === 'Run the aerator tonight?', String(folded.h1));
    check('home: names the user and decision', folded.hasUser === true);
    check('home: 64% stat with named baseline', folded.has64 && folded.hasBaseline);
    check('home: denominator + sample in the same proof block', folded.hasBase);
    check('home: honest persistence loss with interval adjacent', folded.hasHonest);
    check('home: three priority choices above the fold', folded.radioCount === 3 && Boolean(folded.priority) && folded.priority!.bottom <= 900, JSON.stringify(folded.priority));
    check('home: proof block above the fold', Boolean(folded.proof) && folded.proof!.bottom <= 900);
    check('home: verdict begins within the first screen (1440×900)', Boolean(folded.hasNext) && folded.hasNext!.top < 900, JSON.stringify(folded.hasNext));
    await ctx.close();

    // Mobile fold: the proof and the first priority option fit in 390×844.
    const mctx = await newCtx({ width: 390, height: 844 });
    const mp = await mctx.newPage();
    await ready(mp, '/');
    const mfold = await mp.evaluate(() => {
      const proof = document.querySelector<HTMLElement>('#proof')?.getBoundingClientRect();
      const first = document.querySelector<HTMLElement>('#priority-control .priority-opt')?.getBoundingClientRect();
      const second = document.querySelectorAll<HTMLElement>('#priority-control .priority-opt')[1]?.getBoundingClientRect();
      return {
        proofBottom: proof ? Math.round(proof.bottom) : null,
        firstBottom: first ? Math.round(first.bottom) : null,
        secondTop: second ? Math.round(second.top) : null,
        secondBottom: second ? Math.round(second.bottom) : null,
      };
    });
    check('mobile cold test: proof block fits above the 844px fold', mfold.proofBottom !== null && mfold.proofBottom <= 844, JSON.stringify(mfold));
    check('mobile cold test: first priority option fits above the 844px fold', mfold.firstBottom !== null && mfold.firstBottom <= 844, JSON.stringify(mfold));
    await mctx.close();
  }

  /* ---------------------------------------------------------------- */
  group('home interactions + trace + storage');
  {
    const ctx = await newCtx({ width: 1440, height: 900 });
    const page = await ctx.newPage();
    await ready(page, '/');
    await page.locator('#priority-control label[data-priority="misses"]').click();
    let state = await page.evaluate(() => ({
      verdict: document.querySelector('#verdict')?.textContent ?? '',
      checked: document.querySelector<HTMLInputElement>('#priority-control input:checked')?.value,
      stored: localStorage.getItem('ninepm.priority.v1'),
    }));
    check('home: clicking "Avoid missed low nights" checks it', state.checked === 'misses');
    check('home: verdict updates to S6 + cost', state.verdict.includes('S6 has the fewest recorded missed low-oxygen nights.') && state.verdict.includes('390 false alarms, 128 more than the 262 recorded'));
    check('home: priority saved to storage', state.stored === 'misses');

    await page.locator('#verdict').scrollIntoViewIfNeeded();
    await page.getByRole('button', { name: 'Clear priority' }).click();
    state = await page.evaluate(() => ({
      verdict: document.querySelector('#verdict')?.textContent ?? '',
      checked: document.querySelector<HTMLInputElement>('#priority-control input:checked')?.value,
      stored: localStorage.getItem('ninepm.priority.v1'),
    }));
    check('home: Clear priority returns to the designed empty state', state.verdict.includes('No priority set') && state.checked === undefined && state.stored === null);

    // Keyboard: arrow keys move between radios in the native radio group.
    const first = page.locator('#priority-control input[value="misses"]');
    await first.focus();
    await page.keyboard.press('Space');
    check('home: keyboard selects a priority (Space)', (await page.locator('#priority-control input:checked').inputValue()) === 'misses');
    await page.keyboard.press('ArrowDown');
    check('home: arrow key moves to the next priority', (await page.locator('#priority-control input:checked').inputValue()) === 'false-alarms');
    const focusedOutline = await page.evaluate(() => {
      const el = document.querySelector<HTMLInputElement>('#priority-control input:checked');
      const body = el?.nextElementSibling as HTMLElement | null;
      return body ? getComputedStyle(body).outlineStyle !== 'none' && getComputedStyle(body).outlineWidth !== '0px' : false;
    });
    check('home: keyboard focus ring is visible on the selected option after keyboard use', focusedOutline === true);

    // Trace button: play → pause → continue → finish, with sparing live announcements.
    const live = await page.evaluate(() => ({
      role: document.getElementById('trace-announce')?.getAttribute('role'),
      live: document.getElementById('trace-announce')?.getAttribute('aria-live'),
    }));
    check('home: trace live region exists with role=status and aria-live=polite', live.role === 'status' && live.live === 'polite', JSON.stringify(live));
    const before = await page.locator('#trace-status').textContent();
    await page.locator('#trace-btn').scrollIntoViewIfNeeded();
    await page.locator('#trace-btn').click();
    await page.waitForTimeout(600);
    const during = await page.locator('#trace-status').textContent();
    const labelDuring = await page.locator('#trace-btn').textContent();
    const announceStart = (await page.locator('#trace-announce').textContent()) ?? '';
    check('home: trace starts and shows a time + reading', during !== before && /(PM|AM) · \d\.\d mg\/L/.test(during ?? ''), `${during}`);
    check('home: trace button becomes Pause while playing', labelDuring === 'Pause the night', String(labelDuring));
    check('home: live region announces the start only (not each frame)', announceStart.includes('Tracing the illustrative night from 9pm to 6am') && !/\d\.\d mg\/L/.test(announceStart), announceStart);
    await page.locator('#trace-btn').click();
    const pausedAt = await page.locator('#trace-status').textContent();
    const labelPaused = await page.locator('#trace-btn').textContent();
    const announcePaused = (await page.locator('#trace-announce').textContent()) ?? '';
    await page.waitForTimeout(400);
    const stillPaused = await page.locator('#trace-status').textContent();
    check('home: Pause freezes the night and offers Continue', labelPaused === 'Continue the night' && pausedAt === stillPaused && /(PM|AM) · \d\.\d mg\/L/.test(pausedAt ?? ''), `${pausedAt} / ${labelPaused}`);
    check('home: live region announces the paused time and reading', announcePaused.startsWith('Paused at ') && announcePaused.includes('illustrative night'), announcePaused);
    await page.locator('#trace-btn').click();
    const announceResume = (await page.locator('#trace-announce').textContent()) ?? '';
    check('home: Continue resumes from the paused point', announceResume.startsWith('Continuing the illustrative night from'), announceResume);
    await page.waitForFunction(() => document.getElementById('trace-btn')?.textContent === 'Replay the night', undefined, { timeout: 8000 });
    const after = await page.locator('#trace-status').textContent();
    const labelAfter = await page.locator('#trace-btn').textContent();
    const announceEnd = (await page.locator('#trace-announce').textContent()) ?? '';
    check('home: trace finishes at 6:00 AM and offers Replay', (after ?? '').includes('6:00 AM') && labelAfter === 'Replay the night', `${after} / ${labelAfter}`);
    check('home: live region announces the finished trace', announceEnd.includes('6:00 AM') && announceEnd.includes('Trace finished'), announceEnd);
    const dots = await page.evaluate(() => Array.from(document.querySelectorAll('[data-trace-dot]')).map((d) => d.getAttribute('opacity')));
    check('home: trace dot is visible after tracing', dots.every((o) => o === '1'), JSON.stringify(dots));
    await ctx.close();
  }

  /* ---------------------------------------------------------------- */
  group('reduced motion + blocked storage fallbacks');
  {
    const ctx = await newCtx({ width: 1440, height: 900 }, { reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await ready(page, '/');
    await page.locator('#trace-btn').click();
    const after = await page.locator('#trace-status').textContent();
    const label = await page.locator('#trace-btn').textContent();
    const announced = (await page.locator('#trace-announce').textContent()) ?? '';
    check('reduced motion: Play jumps straight to the final 6:00 AM state', (after ?? '').includes('6:00 AM') && label === 'Replay the night', `${after} / ${label}`);
    check('reduced motion: live region announces the finished trace', announced.includes('6:00 AM') && announced.includes('Trace finished'), announced);
    await ctx.close();

    const ctx2 = await newCtx({ width: 1440, height: 900 });
    await ctx2.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        configurable: true,
        get() {
          throw new Error('storage disabled for QA');
        },
      });
    });
    const page2 = await ctx2.newPage();
    const errs: string[] = [];
    page2.on('pageerror', (e) => errs.push(e.message));
    await ready(page2, '/');
    await page2.locator('#priority-control label[data-priority="false-alarms"]').click();
    const txt = await page2.locator('#verdict').textContent();
    check('blocked storage: page still loads without errors', errs.length === 0, errs.join(' | '));
    check('blocked storage: priority control still updates the verdict', (txt ?? '').includes('The comparison rule has the fewest recorded false alarms.'));
    await ctx2.close();
  }

  /* ---------------------------------------------------------------- */
  group('frontier: priorities, slider, reset, deep links, highlight');
  {
    const ctx = await newCtx({ width: 1440, height: 900 });
    const page = await ctx.newPage();
    await ready(page, '/frontier.html');
    const neutral = await page.evaluate(() => ({
      verdict: document.querySelector('#verdict')?.textContent ?? '',
      active: document.querySelector('#active-rule')?.textContent ?? '',
      fig: document.getElementById('figure-2')?.dataset.highlight,
      threshold: document.querySelector<HTMLInputElement>('#lab-threshold')?.value,
      s6row: document.querySelector('#figure-2 tr[data-row-rule="s6"]')?.classList.contains('is-active-row'),
    }));
    check('frontier neutral: verdict is the designed empty state', neutral.verdict.includes('No priority set'));
    check('frontier neutral: active-rule line names S6 as reference point', neutral.active.includes('Reference point') && neutral.active.includes('S6 rule') && neutral.active.includes('227 missed, 390 false alarms'));
    check('frontier neutral: Figure 2 highlights S6 row', neutral.fig === 's6' && neutral.s6row === true);
    check('frontier neutral: lab starts at 50 (balanced suggestion)', neutral.threshold === '50');

    // Select false-alarms first (partial rule)
    await page.locator('#priority-control label[data-priority="false-alarms"]').click();
    let fa = await page.evaluate(() => ({
      verdict: document.querySelector('#verdict')?.textContent ?? '',
      active: document.querySelector('#active-rule')?.textContent ?? '',
      fig: document.getElementById('figure-2')?.dataset.highlight,
      row: document.querySelector('#figure-2 tr[data-row-rule="comparison"]')?.classList.contains('is-active-row'),
      threshold: document.querySelector<HTMLInputElement>('#lab-threshold')?.value,
      missed: document.querySelector('#lab-missed')?.textContent,
      falseAlarms: document.querySelector('#lab-false')?.textContent,
      currentRow: document.querySelector('#lab-table-body tr[aria-current="true"] th')?.textContent,
      search: location.search,
    }));
    check('frontier false-alarms: verdict names comparison rule + missing safety side', fa.verdict.includes('The comparison rule has the fewest recorded false alarms.') && fa.verdict.includes('missed low-oxygen nights are not in the workspace'));
    check('frontier false-alarms: active-rule line is a partial fit', fa.active.includes('Partial fit') && fa.active.includes('Comparison rule (project record)'));
    check('frontier false-alarms: Figure 2 highlights the comparison-rule row', fa.fig === 'comparison' && fa.row === true);
    check('frontier false-alarms: lab suggestion jumps to threshold 90 (18 missed, 0 false alarms)', fa.threshold === '90' && fa.missed === '18' && fa.falseAlarms === '0');
    check('frontier false-alarms: synced table highlights row 90', (fa.currentRow ?? '').includes('90'));
    check('frontier false-alarms: URL deep link updated', fa.search === '?priority=false-alarms', fa.search);

    // Select misses first and drive the slider by keyboard.
    await page.locator('#priority-control label[data-priority="misses"]').click();
    let misses = await page.evaluate(() => ({
      threshold: document.querySelector<HTMLInputElement>('#lab-threshold')?.value,
      missed: document.querySelector('#lab-missed')?.textContent,
      falseAlarms: document.querySelector('#lab-false')?.textContent,
      active: document.querySelector('#active-rule')?.textContent ?? '',
      fig: document.getElementById('figure-2')?.dataset.highlight,
    }));
    check('frontier misses: suggestion is threshold 22 (1 missed, 22 false alarms)', misses.threshold === '22' && misses.missed === '1' && misses.falseAlarms === '22');
    check('frontier misses: active-rule line marks S6 as fitting the priority', misses.active.includes('Fits your priority') && misses.active.includes('S6 rule'));
    check('frontier misses: Figure 2 highlight returns to S6', misses.fig === 's6');

    await page.locator('#lab-threshold').scrollIntoViewIfNeeded();
    await page.locator('#lab-threshold').focus();
    await page.keyboard.press('ArrowLeft');
    const kb: Record<string, string> = await page.evaluate(() => ({
      value: document.querySelector<HTMLInputElement>('#lab-threshold')?.value ?? '',
      out: document.querySelector('#lab-threshold-out')?.textContent ?? '',
      missed: document.querySelector('#lab-missed')?.textContent ?? '',
      falseAlarms: document.querySelector('#lab-false')?.textContent ?? '',
      current: document.querySelector('#lab-table-body tr[aria-current="true"] th')?.textContent ?? '',
      status: document.querySelector('#lab-status')?.textContent ?? '',
      valuetext: document.querySelector('#lab-threshold')?.getAttribute('aria-valuetext') ?? '',
      badge: document.querySelector('.demo-badge')?.textContent ?? '',
      chartNote: document.querySelector('.lab-chart-note')?.textContent ?? '',
      gridLabel: document.querySelector('#lab-grid')?.getAttribute('aria-label') ?? '',
    }));
    check('frontier slider: ArrowLeft lowers threshold to 21', kb.value === '21' && kb.out === '21');
    check('frontier slider: numeric readout and counts update together', kb.missed === '1' && kb.falseAlarms === '22', `${kb.missed}/${kb.falseAlarms}`);
    check('frontier slider: synced table row follows the slider', (kb.current ?? '').includes('21'));
    check('frontier slider: custom-setting status appears', (kb.status ?? '').includes('Custom setting') && (kb.status ?? '').includes('suggested threshold for this priority is 22'));
    check('frontier slider: aria-valuetext carries counts', (kb.valuetext ?? '').includes('21.') && (kb.valuetext ?? '').includes('demo low-oxygen nights missed'));
    check('frontier slider: illustrative labels remain visible after interaction', (kb.badge ?? '').includes('Illustrative lab') && (kb.badge ?? '').includes('not USGS data') && (kb.chartNote ?? '').includes('not USGS data') && (kb.gridLabel ?? '').includes('not USGS data'));
    const sliderRing = await page.evaluate(() => {
      const s = document.querySelector<HTMLInputElement>('#lab-threshold')!;
      const cs = getComputedStyle(s);
      return cs.outlineStyle === 'solid' && parseFloat(cs.outlineWidth) >= 2;
    });
    check('frontier slider: visible focus ring after keyboard use', sliderRing === true);

    // Move further with keyboard: Home key → 0 (missed 0, false alarms 80).
    await page.locator('#lab-threshold').focus();
    await page.keyboard.press('Home');
    Object.assign(kb, await page.evaluate(() => ({
      value: document.querySelector<HTMLInputElement>('#lab-threshold')?.value ?? '',
      missed: document.querySelector('#lab-missed')?.textContent ?? '',
      caught: document.querySelector('#lab-caught')?.textContent ?? '',
      falseAlarms: document.querySelector('#lab-false')?.textContent ?? '',
      quiet: document.querySelector('#lab-quiet')?.textContent ?? '',
      current: document.querySelector('#lab-table-body tr[aria-current="true"] th')?.textContent ?? '',
    })));
    check('frontier slider: Home key jumps to 0 (alarm on every demo night)', kb.value === '0');
    check('frontier slider: threshold 0 counts are exact (0 missed, 20 caught, 80 false alarms, 0 quiet)', kb.missed === '0' && kb.caught === '20' && kb.falseAlarms === '80' && kb.quiet === '0');
    check('frontier slider: table current row is 0', (kb.current ?? '').includes('0') && (kb.current ?? '').includes('suggested') === false);

    // ArrowRight from 0 → 1, End → 100, then a pointer click on the track.
    await page.locator('#lab-threshold').focus();
    await page.keyboard.press('ArrowRight');
    const readCounts = () => page.evaluate(() => ({
      value: document.querySelector<HTMLInputElement>('#lab-threshold')?.value ?? '',
      out: document.querySelector('#lab-threshold-out')?.textContent ?? '',
      missed: document.querySelector('#lab-missed')?.textContent ?? '',
      caught: document.querySelector('#lab-caught')?.textContent ?? '',
      falseAlarms: document.querySelector('#lab-false')?.textContent ?? '',
      quiet: document.querySelector('#lab-quiet')?.textContent ?? '',
      current: document.querySelector('#lab-table-body tr[aria-current="true"] th')?.textContent ?? '',
    }));
    const step1 = await readCounts();
    const e1 = demoCounts(1);
    check('frontier slider: ArrowRight steps to 1 with counts matching demoCounts(1)', step1.value === '1' && step1.out === '1' && step1.missed === String(e1.missed) && step1.caught === String(e1.caught) && step1.falseAlarms === String(e1.falseAlarms) && step1.quiet === String(e1.quiet), JSON.stringify(step1));
    await page.keyboard.press('End');
    const end = await readCounts();
    check('frontier slider: End jumps to 100 (20 missed, 0 caught, 0 false alarms, 80 quiet)', end.value === '100' && end.missed === '20' && end.caught === '0' && end.falseAlarms === '0' && end.quiet === '80', JSON.stringify(end));
    const track = await page.locator('#lab-threshold').boundingBox();
    await page.mouse.click(track!.x + track!.width * 0.25, track!.y + track!.height / 2);
    const clicked = await readCounts();
    const ec = demoCounts(Number(clicked.value));
    check(
      'frontier slider: pointer click moves the threshold and all counts stay consistent',
      Number(clicked.value) > 5 && Number(clicked.value) < 55 && clicked.out === clicked.value && clicked.missed === String(ec.missed) && clicked.caught === String(ec.caught) && clicked.falseAlarms === String(ec.falseAlarms) && clicked.quiet === String(ec.quiet) && (clicked.current === clicked.value || clicked.current.startsWith(clicked.value + ' ')),
      JSON.stringify(clicked),
    );

    // Reset lab → suggested 22; move off it, then snap back.
    await page.locator('#lab-reset').click();
    const labReset = await page.evaluate(() => ({
      value: document.querySelector<HTMLInputElement>('#lab-threshold')?.value ?? '',
      status: document.querySelector('#lab-status')?.textContent ?? '',
      announce: document.querySelector('#lab-announce')?.textContent ?? '',
      snapDisabled: document.querySelector<HTMLButtonElement>('#lab-snap')?.disabled ?? false,
    }));
    check('frontier lab: Reset lab returns to suggested 22, disables Snap, and announces it', labReset.value === '22' && labReset.status.includes('suggested setting for this priority') && labReset.announce.includes('Lab reset') && labReset.snapDisabled === true, JSON.stringify(labReset));
    await page.locator('#lab-threshold').focus();
    await page.keyboard.press('ArrowLeft');
    const beforeSnap = await page.locator('#lab-threshold').inputValue();
    await page.getByRole('button', { name: 'Use suggested threshold' }).click();
    const snapped = await page.evaluate(() => ({
      value: document.querySelector<HTMLInputElement>('#lab-threshold')?.value,
      disabled: document.querySelector<HTMLButtonElement>('#lab-snap')?.disabled,
    }));
    check('frontier slider: "Use suggested threshold" restores 22 and disables itself', beforeSnap === '21' && snapped.value === '22' && snapped.disabled === true, `${beforeSnap} → ${snapped.value}`);

    // Reset to verified point
    await page.locator('#verdict').scrollIntoViewIfNeeded();
    await page.evaluate(() => document.getElementById('reset-verified')!.scrollIntoView());
    await page.getByRole('button', { name: 'Reset to verified point' }).click();
    await page.waitForTimeout(350);
    const reset = await page.evaluate(() => ({
      verdict: document.querySelector('#verdict')?.textContent ?? '',
      active: document.querySelector('#active-rule')?.textContent ?? '',
      fig: document.getElementById('figure-2')?.dataset.highlight,
      threshold: document.querySelector<HTMLInputElement>('#lab-threshold')?.value,
      stored: localStorage.getItem('ninepm.priority.v1'),
      search: location.search,
      checked: document.querySelector('#priority-control input:checked'),
      status: document.querySelector('#reset-status')?.textContent ?? '',
      focus: document.activeElement?.classList.contains('fig-title'),
    }));
    check('frontier reset: verdict returns to neutral', reset.verdict.includes('No priority set'));
    check('frontier reset: active rule returns to S6 verified reference point', reset.active.includes('Reference point') && reset.fig === 's6');
    check('frontier reset: lab returns to threshold 50 and storage/URL clear', reset.threshold === '50' && reset.stored === null && reset.search === '' && reset.checked === null);
    check('frontier reset: status announces the verified point and focus moves to Figure 2 heading', reset.status.includes('Reset to the verified point') && reset.focus === true, `${reset.status} / focus=${reset.focus}`);

    // Expand Figure 2 data table and check missing cells
    const details = page.locator('#figure-2 details summary');
    await details.scrollIntoViewIfNeeded();
    await details.click();
    const tableInfo = await page.evaluate(() => {
      const fig = document.getElementById('figure-2')!;
      return {
        open: fig.querySelector('details')?.hasAttribute('open'),
        rows: fig.querySelectorAll('tbody tr').length,
        missing: fig.querySelectorAll('td.is-missing').length,
        text: fig.querySelector('tbody')?.textContent ?? '',
      };
    });
    check('frontier figure: data table opens and has 5 rows + 5 missing cells', tableInfo.open === true && tableInfo.rows === 5 && tableInfo.missing === 5, JSON.stringify({ ...tableInfo, text: '' }));
    await ctx.close();
  }

  /* ---------------------------------------------------------------- */
  group('deep links');
  {
    const ctx = await newCtx({ width: 1440, height: 900 });
    const page = await ctx.newPage();
    await ready(page, '/frontier.html?priority=false-alarms');
    const dl = await page.evaluate(() => ({
      checked: document.querySelector<HTMLInputElement>('#priority-control input:checked')?.value,
      verdict: document.querySelector('#verdict')?.textContent ?? '',
      threshold: document.querySelector<HTMLInputElement>('#lab-threshold')?.value,
    }));
    check('deep link /frontier.html?priority=false-alarms selects the radio, verdict and lab', dl.checked === 'false-alarms' && dl.verdict.includes('fewest recorded false alarms') && dl.threshold === '90');
    await ready(page, '/decision.html?priority=balance');
    const dl2 = await page.evaluate(() => ({
      checked: document.querySelector<HTMLInputElement>('#priority-control input:checked')?.value,
      highlight: document.querySelector('.dt-shell')?.getAttribute('data-highlight'),
      note: document.querySelector('#dt-note')?.textContent ?? '',
    }));
    check('deep link /decision.html?priority=balance selects balance and highlights S6', dl2.checked === 'balance' && dl2.highlight === 's6' && dl2.note.includes('Fits your priority'));
    await ready(page, '/?priority=misses');
    const dl3 = await page.locator('#priority-control input:checked').count();
    check('home ignores/rejects priority params by design (carries only saved choice)', dl3 === 0);
    await ready(page, '/frontier.html?priority=bogus');
    check('invalid priority param falls back to neutral', (await page.locator('#priority-control input:checked').count()) === 0);
    await ctx.close();
  }

  /* ---------------------------------------------------------------- */
  group('decision table: highlight, clear, responsive layout');
  {
    const ctx = await newCtx({ width: 1440, height: 900 });
    const page = await ctx.newPage();
    await ready(page, '/decision.html');
    const base = await page.evaluate(() => {
      const table = document.querySelector<HTMLElement>('.dt-table-wrap')!;
      const cards = document.querySelector<HTMLElement>('.dt-cards')!;
      const shell = document.querySelector<HTMLElement>('.dt-shell')!;
      return {
        tableVisible: getComputedStyle(table).display !== 'none',
        cardsVisible: getComputedStyle(cards).display !== 'none',
        colHeads: Array.from(document.querySelectorAll('.dt thead th[data-rule]')).map((th) => th.getAttribute('data-rule')),
        rows: document.querySelectorAll('.dt tbody tr').length,
        missingCells: document.querySelectorAll('.dt td.is-missing').length,
        missingCardRows: document.querySelectorAll('.dt-card-row.is-missing').length,
        cards: document.querySelectorAll('.dt-card').length,
        highlight: shell.dataset.highlight,
        note: document.querySelector('#dt-note')?.textContent ?? '',
        tableScroll: (() => {
          const wrap = document.querySelector<HTMLElement>('.dt-table-wrap')!;
          return wrap.scrollWidth - wrap.clientWidth;
        })(),
      };
    });
    check('decision desktop: table visible, cards hidden', base.tableVisible === true && base.cardsVisible === false);
    check('decision: five rule columns in fixed order', JSON.stringify(base.colHeads) === JSON.stringify(['physics', 'persistence', 'currentPractice', 's6', 'comparison']), JSON.stringify(base.colHeads));
    check('decision: 8 criteria rows, 5 cards, 7 missing cells in table and cards', base.rows === 8 && base.cards === 5 && base.missingCells === 7 && base.missingCardRows === 7, JSON.stringify(base));
    check('decision: neutral highlight and note before choosing', base.highlight === 'none' && base.note.includes('No priority set'));
    check('decision desktop: table fits without horizontal scroll at 1440', base.tableScroll <= 1, `${base.tableScroll}px`);

    await page.locator('#priority-control label[data-priority="misses"]').click();
    const d: Record<string, string | null | undefined> = await page.evaluate(() => ({
      highlight: document.querySelector('.dt-shell')?.getAttribute('data-highlight'),
      tag: document.querySelector('.dt-rule-head[data-rule="s6"] [data-fit-tag]')?.textContent,
      tagDisplay: getComputedStyle(document.querySelector('.dt-rule-head[data-rule="s6"] [data-fit-tag]')!).display,
      note: document.querySelector('#dt-note')?.textContent ?? '',
      search: location.search,
    }));
    check('decision misses: S6 column highlighted with visible text tag', d.highlight === 's6' && d.tag === 'Fits your priority' && d.tagDisplay !== 'none');
    check('decision misses: note explains the cost', (d.note ?? '').includes('Fits your priority') && (d.note ?? '').includes('128 more than the 262 recorded'));
    check('decision misses: URL updated', d.search === '?priority=misses');

    await page.locator('#priority-control label[data-priority="false-alarms"]').click();
    const d2 = await page.evaluate(() => ({
      highlight: document.querySelector('.dt-shell')?.getAttribute('data-highlight'),
      tag: document.querySelector('.dt-rule-head[data-rule="comparison"] [data-fit-tag]')?.textContent,
      note: document.querySelector('#dt-note')?.textContent ?? '',
    }));
    check('decision false-alarms: comparison column highlighted as a partial fit', d2.highlight === 'comparison' && d2.tag === 'Fits on the recorded side · partial data' && d2.note.includes('Partial fit'));
    check('decision false-alarms: note states safety side unverified', d2.note.includes('missed low-oxygen nights are not in the workspace'));

    await page.getByRole('button', { name: 'Clear priority' }).click();
    const d3 = await page.evaluate(() => ({
      highlight: document.querySelector('.dt-shell')?.getAttribute('data-highlight'),
      note: document.querySelector('#dt-note')?.textContent ?? '',
      checked: document.querySelector('#priority-control input:checked'),
    }));
    check('decision: Clear priority returns to neutral', d3.highlight === 'none' && d3.note.includes('No priority set') && d3.checked === null);

    // Callout accordions? There are no dead controls: check links in the page resolve.
    const links = await page.evaluate(() => Array.from(document.querySelectorAll('main a[href]')).map((a) => a.getAttribute('href')!));
    check('decision: all in-page links are real targets', links.every((h) => !h.startsWith('#')), links.join(', '));
    await ctx.close();

    // Mobile layout: cards visible, table hidden, no overflow.
    const mctx = await newCtx({ width: 390, height: 844 });
    const mp = await mctx.newPage();
    await ready(mp, '/decision.html?priority=misses');
    const mob = await mp.evaluate(() => ({
      tableVisible: getComputedStyle(document.querySelector<HTMLElement>('.dt-table-wrap')!).display !== 'none',
      cardsVisible: getComputedStyle(document.querySelector<HTMLElement>('.dt-cards')!).display !== 'none',
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      s6TagDisplay: getComputedStyle(document.querySelector('.dt-card[data-rule="s6"] [data-fit-tag]')!).display,
      cardWidth: document.querySelector<HTMLElement>('.dt-card')!.getBoundingClientRect().width,
      viewport: window.innerWidth,
      highlight: document.querySelector('.dt-shell')?.getAttribute('data-highlight'),
      cardsRole: document.querySelector('.dt-cards')?.getAttribute('role'),
      cardsLabel: document.querySelector('.dt-cards')?.getAttribute('aria-label') ?? '',
    }));
    check('decision mobile: card list is a labeled group for assistive tech', mob.cardsRole === 'group' && mob.cardsLabel.length > 0, JSON.stringify({ role: mob.cardsRole, label: mob.cardsLabel }));
    check('decision mobile: stacked cards replace the wide table', mob.tableVisible === false && mob.cardsVisible === true);
    check('decision mobile: no horizontal scrolling', mob.overflow <= 1, `${mob.overflow}px`);
    check('decision mobile: highlighted card shows the fits tag', mob.highlight === 's6' && mob.s6TagDisplay !== 'none');
    check('decision mobile: cards span the content width', mob.cardWidth > 300 && mob.cardWidth <= mob.viewport);
    await mctx.close();
  }

  /* ---------------------------------------------------------------- */
  group('evidence figures + rules write-up');
  {
    const ctx = await newCtx({ width: 1440, height: 900 });
    const page = await ctx.newPage();
    await ready(page, '/evidence.html');
    const ev = await page.evaluate(() => {
      const text = document.body.innerText;
      const figs = Array.from(document.querySelectorAll('figure.fig')).map((f) => f.id);
      const wideVisible = Array.from(document.querySelectorAll('.fig-canvas--wide')).map((c) => getComputedStyle(c).display !== 'none');
      const narrowVisible = Array.from(document.querySelectorAll('.fig-canvas--narrow')).map((c) => getComputedStyle(c).display !== 'none');
      return {
        figs,
        wideVisible,
        narrowVisible,
        strip: Array.from(document.querySelectorAll('#design-strip .ss-num')).map((e) => e.textContent),
        hasValues: ['1.499', '0.539', '0.508', '64%', '6.1%', '−13.9% to +1.3%', '352', '276', '227', '390', '262', 'Not in workspace'].every((s) => text.includes(s)),
        forbidden: /beats persistence|beats last night|pond-validated|lake-validated|live forecast gives/i.test(text),
        captions: document.querySelectorAll('figcaption').length,
        words: document.querySelectorAll('.fig-summary').length,
      };
    });
    check('evidence: Figure 1 + decision counts rendered', ev.figs.includes('figure-1') && ev.figs.includes('figure-counts'));
    check('evidence: wide layouts at 1440, no narrow duplicates exposed', ev.wideVisible.every(Boolean) && ev.narrowVisible.every((v) => v === false));
    check('evidence: design strip reads 112, 56/56, 6,387, 56', JSON.stringify(ev.strip) === JSON.stringify(['112', '56/56', '6,387', '56']));
    check('evidence: all verified values present and named', ev.hasValues);
    check('evidence: no forbidden claim in visible text', ev.forbidden === false);
    check('evidence: every figure has a caption and an "In words" summary', ev.captions === 2 && ev.words === 2);

    // Expand the Figure 1 data table
    await page.locator('#figure-1 details summary').scrollIntoViewIfNeeded();
    await page.locator('#figure-1 details summary').click();
    const t1 = await page.evaluate(() => ({
      open: document.querySelector('#figure-1 details')?.hasAttribute('open'),
      rows: document.querySelectorAll('#figure-1 tbody tr').length,
      text: document.querySelector('#figure-1 tbody')?.textContent ?? '',
      head: document.querySelector('#figure-1 thead')?.textContent ?? '',
    }));
    check('evidence: Figure 1 data table opens with units and 3 rules', t1.open === true && t1.rows === 3 && t1.head.includes('MAE (mg/L)') && t1.text.includes('0.539') && t1.text.includes('0.508') && t1.text.includes('1.499') && t1.text.includes('−13.9% to +1.3%'));
    await ctx.close();

    // Mobile evidence: narrow layouts visible, wide hidden
    const mctx = await newCtx({ width: 390, height: 844 });
    const mp = await mctx.newPage();
    await ready(mp, '/evidence.html');
    const mev = await mp.evaluate(() => ({
      wide: Array.from(document.querySelectorAll('.fig-canvas--wide')).map((c) => getComputedStyle(c).display !== 'none'),
      narrow: Array.from(document.querySelectorAll('.fig-canvas--narrow')).map((c) => getComputedStyle(c).display !== 'none'),
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    }));
    check('evidence mobile: narrow chart layouts shown, wide hidden', mev.wide.every((v) => v === false) && mev.narrow.every(Boolean));
    check('evidence mobile: no horizontal overflow', mev.overflow <= 1, `${mev.overflow}px`);
    await mctx.close();

    // Rules page
    const rctx = await newCtx({ width: 1440, height: 900 });
    const rp = await rctx.newPage();
    await ready(rp, '/rules.html');
    const ru = await rp.evaluate(() => ({
      h2: Array.from(document.querySelectorAll('#writeup h2')).map((h) => h.id),
      toc: Array.from(document.querySelectorAll('#toc-list a')).map((a) => a.getAttribute('href')),
      fig3: Boolean(document.querySelector('#writeup #figure-3 svg')),
      fig3Kicker: document.querySelector('#figure-3 .kicker')?.textContent ?? '',
      tablesWrapped: Array.from(document.querySelectorAll('#writeup table')).every((t) => t.parentElement?.classList.contains('table-scroll')),
      dims: ['k', 'R', 'history', 'cooling', 'altitude'].every((d) => document.querySelector('#writeup')?.textContent?.includes(d)),
      notVerified: (document.querySelector('#writeup')?.textContent?.match(/Not verified here:/g) ?? []).length,
      authoringTodo: /before submission|Open item:/i.test(document.querySelector('#writeup')?.textContent ?? ''),
      ai: document.querySelector('#writeup')?.textContent?.includes('AI-use disclosure') ?? false,
      formula: document.querySelector('#writeup pre')?.textContent ?? '',
    }));
    check('rules: 10 headed sections with ids', ru.h2.length === 10 && ru.h2.every((id) => id.length > 0), JSON.stringify(ru.h2));
    check('rules: TOC has 10 links matching every heading id', ru.toc.length === 10 && ru.toc.every((href, i) => href === `#${ru.h2[i]}`));
    check('rules: Figure 3 mounted inside the sensitivity section', ru.fig3 === true && ru.fig3Kicker.includes('Figure 3'));
    check('rules: every rendered markdown table is wrapped in a scroll region', ru.tablesWrapped === true);
    check('rules: oxygen-budget formula rendered', ru.formula.includes('dO/dt') && ru.formula.includes('O_sat'));
    check('rules: sensitivity dimensions + 3 "Not verified here" limits + AI disclosure present', ru.dims && ru.notVerified === 3 && ru.ai, `notVerified=${ru.notVerified}`);
    check('rules: no authoring to-dos ("before submission" / "Open item:") on the public write-up', ru.authoringTodo === false);
    // TOC link navigates to the section
    await rp.locator('#toc-list a').nth(6).click();
    await rp.waitForTimeout(600);
    const hash = await rp.evaluate(() => location.hash);
    check('rules: clicking a TOC link updates the hash to the section', hash === '#part-7', hash);
    await rctx.close();
  }

  /* ---------------------------------------------------------------- */
  group('keyboard, skip link, touch targets, internal links');
  {
    const ctx = await newCtx({ width: 1440, height: 900 });
    const page = await ctx.newPage();
    await ready(page, '/decision.html');
    await page.keyboard.press('Tab');
    const firstFocus = await page.evaluate(() => ({ cls: document.activeElement?.className, text: document.activeElement?.textContent }));
    check('keyboard: first Tab lands on the skip link', firstFocus.cls === 'skip-link', JSON.stringify(firstFocus));
    await page.keyboard.press('Enter');
    const afterSkip = await page.evaluate(() => document.activeElement?.id || document.activeElement?.tagName);
    check('keyboard: Enter on skip link moves focus to main', afterSkip === 'main', String(afterSkip));

    // Tab through primary controls on the home page and confirm reachability
    await ready(page, '/');
    const reached: string[] = [];
    for (let i = 0; i < 14; i++) {
      await page.keyboard.press('Tab');
      reached.push(await page.evaluate(() => {
        const el = document.activeElement as HTMLElement | null;
        if (!el) return 'none';
        return `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}${el.getAttribute('type') ? `[${el.getAttribute('type')}]` : ''}`;
      }));
    }
    check('keyboard: tab order reaches nav, priority radios, links and trace button', reached.some((r) => r.includes('radio')) && reached.some((r) => r.includes('#trace-btn') || r.includes('button')), reached.join(' > '));
    await ctx.close();

    // Touch targets + links at mobile width
    const mctx = await newCtx({ width: 390, height: 844 });
    const mp = await mctx.newPage();
    await ready(mp, '/decision.html');
    const targets = await mp.evaluate(() => {
      const measure = (sel: string) => Array.from(document.querySelectorAll<HTMLElement>(sel)).map((e) => e.getBoundingClientRect().height);
      return {
        nav: measure('.site-nav a'),
        buttons: measure('button, .btn'),
        options: measure('.priority-opt .opt-body'),
        range: measure('#lab-threshold'),
      };
    });
    check('touch: nav links, buttons and priority options are at least 40px tall', [...targets.nav, ...targets.buttons, ...targets.options].every((h) => h >= 40), JSON.stringify(targets));
    await ready(mp, '/frontier.html');
    const labTouch = await mp.evaluate(() => {
      const h = (sel: string) => document.querySelector<HTMLElement>(sel)!.getBoundingClientRect().height;
      return { range: h('#lab-threshold'), snap: h('#lab-snap'), reset: h('#lab-reset'), overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth };
    });
    check('touch: frontier slider and lab buttons are usable targets (slider ≥ 24px, buttons ≥ 40px)', labTouch.range >= 24 && labTouch.snap >= 40 && labTouch.reset >= 40, JSON.stringify(labTouch));
    check('touch: frontier has no horizontal overflow at 390px', labTouch.overflow <= 1, `${labTouch.overflow}px`);
    await mctx.close();

    // Every internal link resolves (200)
    const lctx = await newCtx({ width: 1440, height: 900 });
    const lp = await lctx.newPage();
    const hrefs = new Set<string>();
    for (const [, path] of PAGES) {
      await ready(lp, path);
      const list = await lp.evaluate(() => Array.from(document.querySelectorAll('a[href]')).map((a) => a.getAttribute('href') ?? ''));
      for (const h of list) {
        if (h.startsWith('#') || h.startsWith('http')) continue;
        hrefs.add(h.split('#')[0]!);
      }
    }
    let badLinks: string[] = [];
    for (const h of hrefs) {
      const res = await fetch(new URL(h, preview.url + '/').toString());
      if (!res.ok) badLinks.push(`${h} → ${res.status}`);
    }
    check(`links: all ${hrefs.size} unique internal targets resolve (200)`, badLinks.length === 0, badLinks.join(', '));
    await lctx.close();
  }

  /* ---------------------------------------------------------------- */
  group('claim scan in rendered text');
  {
    const ctx = await newCtx({ width: 1440, height: 900 });
    const page = await ctx.newPage();
    const bad: string[] = [];
    for (const [name, path] of PAGES) {
      await ready(page, path);
      const text = await page.evaluate(() => document.body.innerText);
      const patterns: [RegExp, string][] = [
        [/beats? persistence|outperforms? (the )?persistence|surpasses? (the )?persistence|better than (the )?persistence|lower error than (the )?persistence/i, 'claims physics beats persistence'],
        [/beats? last night|outperforms? last night|better than last night|lower error than last night|last[\s-]night(?:'s)? minimum (is|was) beaten/i, 'claims physics beats last night\u2019s minimum'],
        [/pond[- ]validated|validated (in|on) (real )?ponds|tested in (real )?ponds|pond[- ]proven/i, 'claims pond validation'],
        [/field[- ]validated/i, 'claims field validation'],
        [/95% confidence/i, 'unverified confidence level'],
        [/confidence interval of 95/i, 'unverified confidence level'],
        [/\bAI[- ]powered\b/i, 'calls rules AI'],
        [/\bgame[- ]chang/i, 'generic hype'],
        [/\brevolutionary\b/i, 'generic hype'],
        [/\bseamless/i, 'generic hype'],
        [/\bleverage\b/i, 'filler'],
        [/\b(clear winner|undisputed|unbeatable)\b/i, 'claims a universal winner'],
      ];
      // A claim match is allowed only when a negation word sits in the same clause before it
      // (for example "it does not beat last night's minimum" or "why persistence is hard to beat").
      const negatedAt = (idx: number): boolean => {
        const before = text.slice(Math.max(0, idx - 70), idx).split(/[.!?]\s+|\n/).pop() ?? '';
        return /\b(not|never|no|nothing|without|cannot|avoid)\b|n't\b/i.test(before);
      };
      for (const [re, why] of patterns) {
        for (const m of text.matchAll(new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g'))) {
          if (!negatedAt(m.index ?? 0)) {
            bad.push(`${name}: ${why} (${re}) — …${text.slice(Math.max(0, (m.index ?? 0) - 40), (m.index ?? 0) + m[0].length + 40).replace(/\s+/g, ' ')}…`);
            break;
          }
        }
      }
      // Every occurrence of 2025 must be a boundary statement (negated / not-used).
      const sentences = text.split(/(?<=[.!?])\s+/).filter((s) => /\b2025\b/.test(s));
      for (const s of sentences) {
        if (!/not|no |nothing|never|does not/i.test(s)) bad.push(`${name}: 2025 used without boundary: "${s.slice(0, 120)}"`);
      }
    }
    check('claims: no forbidden or hype phrase in rendered text of any page', bad.length === 0, bad.join(' | '));
    await ctx.close();
  }
} finally {
  await browser.close();
  preview.stop();
}

const passed = results.filter((r) => r.status === 'PASS').length;
const failed = results.filter((r) => r.status === 'FAIL');
await mkdir('deliverables', { recursive: true });
await writeFile(
  'deliverables/qa-report.json',
  JSON.stringify({ ranAt: new Date().toISOString(), total: results.length, passed, failed: failed.length, results }, null, 2) + '\n',
);
console.log(`\nQA: ${passed}/${results.length} checks passed, ${failed.length} failed. Report: deliverables/qa-report.json`);
if (failed.length > 0) process.exit(1);
