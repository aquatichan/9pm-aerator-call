import '../styles/main.css';
import { esc } from '../charts/svg.ts';
import {
  heroNightCurve,
  heroNightCurveNarrow,
  heroTraceReadout,
  heroX,
  heroXNarrow,
  heroY,
  heroYNarrow,
} from '../charts/nightCurve.ts';
import { heroOxygenAt } from '../data/illustrative.ts';
import { RULES } from '../data/rules.ts';
import { NUM, fmtInt } from '../lib/derive.ts';
import { PRIORITY_LIST, verdictFor } from '../lib/priorities.ts';
import { initSite } from '../ui/site.ts';
import { initPriorityControl } from '../ui/priority.ts';

initSite();

/* ---------------- Hero proof band ---------------- */

const proof = document.getElementById('proof');
if (proof) {
  proof.innerHTML = `<div class="proof">
    <div class="proof-main">
      <span class="proof-num" aria-hidden="true">${NUM.physicsLowerPct}</span>
      <div class="proof-copy">
        <p class="proof-claim"><span class="visually-hidden">${NUM.physicsLowerPct} </span>lower error than two-point current practice</p>
        <p class="proof-base">Physics model MAE ${NUM.maePhysics} vs ${NUM.maePractice} mg/L · ${NUM.testNights} unseen test nights · ${NUM.testSites} held-out USGS sites (${NUM.year})</p>
      </div>
    </div>
    <p class="proof-honest"><span class="honest-mark" aria-hidden="true">!</span><span><strong>Last night’s minimum still wins on error.</strong> Its MAE is ${NUM.maePersistence} mg/L; the physics model is ${NUM.physicsWorsePct} worse (reported interval ${NUM.ciLow} to ${NUM.ciHigh}).</span></p>
  </div>`;
}

/* ---------------- Priority selector + verdict ---------------- */

const pcMount = document.getElementById('priority-control');
const verdictMount = document.getElementById('verdict');
if (pcMount && verdictMount) {
  initPriorityControl({
    mount: pcMount,
    verdictMount,
    name: 'priority-home',
    syncUrl: false,
    onChange: () => {
      /* home needs no extra sync */
    },
  });
}

/* ---------------- Hero curve + trace ---------------- */

const curveMount = document.getElementById('hero-curve');
if (curveMount) {
  curveMount.innerHTML = `<div class="only-wide">${heroNightCurve()}</div><div class="only-narrow">${heroNightCurveNarrow()}</div>`;
}

const traceBtn = document.getElementById('trace-btn') as HTMLButtonElement | null;
const traceStatus = document.getElementById('trace-status');
const traceAnnounce = document.getElementById('trace-announce');
if (traceBtn && traceStatus) {
  const DURATION = 5200;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const dots = () => Array.from(document.querySelectorAll<SVGCircleElement>('[data-trace-dot]'));
  let raf = 0;
  let progress = 0;
  let playing = false;
  let lastTs = 0;

  const hourAt = (p: number) => 21 + p * 9;
  /** Announce sparingly (start, pause, finish) so screen readers are not flooded each frame. */
  const announce = (msg: string) => {
    if (traceAnnounce) traceAnnounce.textContent = msg;
  };

  function paint(p: number): void {
    const hour = hourAt(p);
    const doMgL = heroOxygenAt(hour);
    for (const dot of dots()) {
      const narrow = dot.dataset.traceDot === 'narrow';
      dot.setAttribute('cx', String(narrow ? heroXNarrow(hour) : heroX(hour)));
      dot.setAttribute('cy', String(narrow ? heroYNarrow(doMgL) : heroY(doMgL)));
      dot.setAttribute('opacity', '1');
    }
    traceStatus!.textContent = `${heroTraceReadout(hour)} · illustrative`;
  }

  function label(): void {
    if (playing) traceBtn!.textContent = 'Pause the night';
    else if (progress >= 1) traceBtn!.textContent = 'Replay the night';
    else if (progress > 0) traceBtn!.textContent = 'Continue the night';
    else traceBtn!.textContent = 'Play the night';
  }

  function stop(): void {
    playing = false;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    label();
  }

  function tick(ts: number): void {
    if (!playing) return;
    if (!lastTs) lastTs = ts;
    progress = Math.min(1, progress + (ts - lastTs) / DURATION);
    lastTs = ts;
    paint(progress);
    if (progress >= 1) {
      stop();
      announce(`${heroTraceReadout(hourAt(1))} · illustrative night. Trace finished.`);
      return;
    }
    raf = requestAnimationFrame(tick);
  }

  traceBtn.addEventListener('click', () => {
    if (playing) {
      stop();
      announce(`Paused at ${heroTraceReadout(hourAt(progress))} · illustrative night.`);
      return;
    }
    if (reduced.matches) {
      progress = 1;
      paint(1);
      label();
      announce(`${heroTraceReadout(hourAt(1))} · illustrative night. Trace finished.`);
      return;
    }
    const resuming = progress > 0;
    if (progress >= 1) progress = 0;
    playing = true;
    lastTs = 0;
    label();
    announce(
      resuming
        ? `Continuing the illustrative night from ${heroTraceReadout(hourAt(progress))}.`
        : 'Tracing the illustrative night from 9pm to 6am. Illustrative, not a USGS record.',
    );
    raf = requestAnimationFrame(tick);
  });

  label();
}

/* ---------------- Rule teasers ---------------- */

const rulesMount = document.getElementById('rules-overview');
if (rulesMount) {
  const ids = ['physics', 'persistence', 'currentPractice', 's6'] as const;
  rulesMount.innerHTML = ids
    .map((id) => {
      const r = RULES[id];
      const stat = (label: string, value: string | null, suffix = '') =>
        value === null
          ? `<div class="rt-stat"><span>${label}</span><em>Not in workspace</em></div>`
          : `<div class="rt-stat"><span>${label}</span><strong>${value}</strong>${suffix ? `<span>${suffix}</span>` : ''}</div>`;
      return `<article class="rule-teaser" data-rule="${id}">
        <p class="rt-role">${esc(r.role)}</p>
        <h3 class="rt-name">${esc(r.name)}</h3>
        <p class="rt-text">${esc(r.definition)}</p>
        <div class="rt-stats">
          ${stat('MAE', r.mae === null ? null : `${r.mae.toFixed(3)} mg/L`)}
          ${stat('Missed low nights', r.missed === null ? null : fmtInt(r.missed), `of ${NUM.testNights} test nights`)}
          ${stat('False alarms', r.falseAlarms === null ? null : fmtInt(r.falseAlarms), `of ${NUM.testNights} test nights`)}
        </div>
        <a class="rt-link" href="./decision.html">Compare all rules in the decision table →</a>
      </article>`;
    })
    .join('');
}

/* ---------------- Call sheet ---------------- */

const callMount = document.getElementById('callsheet');
if (callMount) {
  callMount.innerHTML = PRIORITY_LIST.map((p) => {
    const v = verdictFor(p.id);
    return `<a class="call-item" href="./frontier.html?priority=${p.id}">
      <span class="call-prio">${esc(p.label)}</span>
      <span class="call-mid">
        <span class="call-rule">${esc(v.headline)}</span>
        <span class="call-cost">${esc(v.cost)}</span>
      </span>
      <span class="call-go">Open this priority →</span>
    </a>`;
  }).join('');
}
