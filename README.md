# The 9pm Aerator Call

A decision table and light interactive site for an aquaculture pond manager deciding at 9pm whether to run an aerator overnight — and which overnight oxygen rule to trust.

**Central sentence.** The 9pm Aerator Call compares three overnight oxygen decision rules on 6,387 unseen test nights: a physics model cuts error 64% versus two-point current practice but honestly loses 6.1% to last night's minimum, so the entry is a decision table showing when each rule wins and what alarm fatigue costs.

The proof is held-out aggregate results on 6,387 test nights in 2024 at 56 unseen USGS monitoring sites (112 sites, 56/56 split). Those sites are rivers and lakes, not ponds. Missing values (sensitivity table, several decision counts, numeric thresholds) are shown as **"Not in workspace"** and are never estimated. Synthetic demo material is labeled **"Illustrative"** at the point of use.

## Quick start

Requirements: Node 26+ (the `scripts/*.ts` files run with Node's built-in TypeScript stripping) and npm. `ffmpeg` is needed only for the optional `npm run deliverables` GIF step.

```bash
npm install
npm run dev        # http://127.0.0.1:5180  (dedicated port; strictPort)
npm run build      # tsc --noEmit && vite build → dist/
npm run preview    # http://127.0.0.1:4180  (dedicated port; strictPort)
```

The ports 5180 (dev) and 4180 (preview) are set in `vite.config.ts` to avoid collisions with other local apps. Override with `npm run dev -- --port <n>` if needed.

No environment variables, API keys, or network calls are required at runtime. All fonts are self-hosted; all charts are hand-built SVG.

## Test, QA, and audit commands

Run `npm run build` first for the browser-based commands (`qa`, `deliverables`).

| Command | What it does | Output |
| --- | --- | --- |
| `npm test` | Vitest unit tests: facts, derived arithmetic, verdict logic, threshold math, charts, contrast, write-up, UI (8 files, 74 tests) | terminal |
| `npm run qa` | Playwright browser QA against `dist/` on port 4181: 5 pages × 4 viewports, every control, keyboard, reduced motion, blocked storage, deep links, links, claim scan | `deliverables/qa-report.json` |
| `npm run claims` | Numeric-token and forbidden-claim audit of rendered pages, thumbnail, and docs | `deliverables/CLAIMS_AUDIT.md` |
| `npm run figures` | Standalone SVG figures (wide + narrow) and the figure data appendix | `deliverables/figures/*.svg`, `figure-data.json` |
| `npm run deliverables` | Captures final screenshots, 2× figure PNGs, the threshold-slider GIF, and the 3:2 thumbnail | `deliverables/screenshots/`, `figures/`, `gifs/`, `thumbnail-9pm-aerator-call.png` |

Optional environment variable for `npm run deliverables`: `FFMPEG` (path to the ffmpeg binary; defaults to `ffmpeg` on `PATH`).

## Pages

| Route | Job |
| --- | --- |
| `/` (Tonight) | Cold five-second answer: who, which decision, the 64% result with baseline and denominator, the honest persistence loss, priority selector → verdict, and an illustrative 9pm–6am oxygen curve with a trace control |
| `/frontier.html` (Frontier) | Alarm frontier: priority → active rule; Figure 2 verified operating points (no fabricated curve); illustrative threshold lab on 100 synthetic demo nights with a keyboard slider, synced counts, chart, dot grid, and table; "Reset to verified point" |
| `/decision.html` (Decision table) | "Which rule for which manager": physics model, last night's minimum, two-point current practice, S6, and the comparison rule on MAE, missed nights, false alarms, complexity, data needs, and failure mode; stacked cards on phones |
| `/evidence.html` (Evidence) | Figure 1 (MAE with reported interval), Figure S1 (decision counts), design strip (112 sites · 56/56 split · 6,387 test nights · 56 unseen test sites), accessible data tables |
| `/rules.html` (Write-up) | The full modeling write-up (10 sections), auto table of contents, and Figure 3 (sensitivity appendix structure) |

State such as the selected priority (`?priority=misses|false-alarms|balance`) and the threshold slider is shared across pages through `localStorage` (`ninepm.priority.v1`) and URL parameters.

## Project layout

```
FACT_CARD.md                 Locked contract: facts, arithmetic restatements, open items, forbidden claims
index.html, frontier.html, decision.html, evidence.html, rules.html
src/
  data/facts.ts              Verified facts (single source of truth for numbers)
  data/rules.ts              Rule profiles and decision-table rows
  data/illustrative.ts       Synthetic hero curve and the 100-night demo set
  lib/derive.ts              Derived arithmetic and shared number strings
  lib/priorities.ts          Priority → verdict logic
  lib/frontier.ts            Threshold-lab math (counts, suggestions, sweep)
  lib/store.ts               localStorage wrapper with safe fallbacks
  charts/                    Hand-built SVG charts (wide + narrow variants)
  ui/                        Site chrome, figure renderer, priority control, decision table, threshold lab
  pages/                     One entry module per page
  content/writeup.md         Full modeling write-up (single source; rendered on /rules.html)
  styles/main.css            Design system and responsive layout
tests/                       Vitest suites (8 files, 74 tests)
scripts/
  export-figures.ts          SVG + JSON figure export
  thumbnail.ts               Self-contained 3:2 thumbnail poster (embedded fonts)
  deliverables.ts            Screenshots, figure PNGs, GIF, thumbnail
  qa.ts                      Browser QA harness
  claims-audit.ts            Number and claim audit
  shot.ts                    Quick dev screenshots to qa-tmp/ (not part of the packet)
  lib/preview.ts             Starts `vite preview` on a QA port
deliverables/
  DEVPOST_PACKET.md          Complete submission packet (paste-ready fields + long description)
  MODELING_WRITEUP.md        Copy of the full modeling write-up
  QA_LOG.md                  Eight QA passes with issues, fixes, retests
  CLAIMS_AUDIT.md            Generated number/claim audit
  VIDEO_SCRIPT.md            Optional 75-second video script and shot list (not recorded)
  qa-report.json             Machine-readable QA results
  thumbnail-9pm-aerator-call.png / thumbnail-source.html
  figures/                   Publication figures: SVG, narrow SVG, 2× PNG, figure-data.json
  screenshots/               15 desktop + mobile screenshots
  gifs/frontier-threshold-slider.gif
```

## Deployment (not yet done)

The production build in `dist/` is a static site (`base: './'`), so it works from any subpath. Nothing has been published — publishing and devpost submission are Aaron's steps.

Netlify Drop (no account needed until you claim the site):

1. `npm run build`
2. Open <https://app.netlify.com/drop> and drag the `dist/` folder onto the page.
3. Copy the live URL, click it once to confirm the home page and `/frontier.html` load, then add it to the Devpost packet.

Any static host works the same way (Cloudflare Pages, GitHub Pages, Vercel, S3). No redirects or server code are needed; every page is a real HTML file.

## Boundaries

- The 112 USGS sites are rivers, lakes, or monitoring sites — **not aquaculture ponds**. This is not pond validation, fish-health advice, or an aerator controller.
- Never claim the physics model beats persistence. Its MAE is 0.539 mg/L versus 0.508 mg/L (6.1% worse; reported interval −13.9% to +1.3%, includes zero).
- No PSI dataset and no 2025 data was used.
- The threshold lab, the hero night curve, and the 3.0 mg/L example line are illustrative synthetic material, labeled at the point of use.
- Open items that require Aaron or Muse are listed in `FACT_CARD.md` §4 (comparison-rule name, sensitivity table values, numeric cutoff/thresholds, interval definition, USGS citation).
