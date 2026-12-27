# Devpost submission packet — The 9pm Aerator Call

**Status: packet complete locally; nothing has been submitted, published, or deployed.** Aaron approves the final packet and performs the upload, deployment, and Devpost submission steps. Open items that need Aaron or Muse are listed in §12.

Deadline: December 27, 2026, 11:00am (America/Chicago). Packet frozen the night of December 26, 2026. Dates and times use the brief's frame.

---

## 1. Paste-ready fields

| Field | Value |
| --- | --- |
| **Project title** | The 9pm Aerator Call |
| **Tagline (one line)** | A decision table for the 9pm call: run the aerator tonight? |
| **Approx. 50-word pitch** | At 9pm, a pond manager decides whether to run an aerator overnight. The 9pm Aerator Call tests three oxygen rules on 6,387 unseen USGS test nights: the physics model cuts error 64% versus two-point current practice but loses 6.1% to last night's minimum. A decision table shows when each rule wins. |
| **Live demo URL** | **BLOCKED — not deployed.** No hosting credentials or approval exist in the workspace. Static production build is ready in `dist/`; exact deploy steps are in §7. |
| **Repository URL** | **Not published.** Local path: `/Users/aaronqin/.config/freebuff-desktop/local-projects/21a584e8-bb4a-46f5-9525-41180d2c9c21` (local git repository; no remote). Publishing is Aaron's step. |
| **Test count** | **74 unit tests** in 8 files (`npm test`, all passing) + **380 browser QA checks** (`npm run qa`, 0 failed; `deliverables/qa-report.json`). |
| **Build result** | `npm run build` (`tsc --noEmit && vite build`) passes; static output in `dist/`. |
| **Thumbnail filename** | `thumbnail-9pm-aerator-call.png` (1536×1024, 3:2; path `deliverables/thumbnail-9pm-aerator-call.png`) |
| **GIF filename** | `frontier-threshold-slider.gif` (1000×766, 7.3 s loop; path `deliverables/gifs/frontier-threshold-slider.gif`) |
| **Video** | Optional; not recorded. A 75-second script and shot list is in `deliverables/VIDEO_SCRIPT.md`. |
| **Packet files** | `deliverables/DEVPOST_PACKET.md`, `MODELING_WRITEUP.md`, `QA_LOG.md`, `CLAIMS_AUDIT.md`, `VIDEO_SCRIPT.md`, `qa-report.json`, `thumbnail-9pm-aerator-call.png`, `thumbnail-source.html`, `figures/` (4 figures × SVG, narrow SVG, PNG + `figure-data.json`), `screenshots/` (15), `gifs/` (1) |

---

## 2. Long description

The thirteen headings below follow the required structure and can be pasted into Devpost as a whole.

### Inspiration / the decision

At 9pm, an aquaculture pond manager makes one call: run the aerator overnight, or not. Dissolved oxygen falls after dark as respiration outpaces reaeration, and the lowest point usually arrives near dawn. Two mistakes are possible, and they cost different things. A missed low-oxygen night can hurt the stock. A false alarm spends energy and labor, and a rule that cries wolf stops being trusted. Current two-point practice makes that call with a large average error, so better overnight rules exist — but "better on average" is not the same as "better for tonight's decision." The question behind this entry is which rule a manager should trust given the mistake they can least afford.

### What it does

The 9pm Aerator Call is a five-page static site built around one proof. **Tonight** (`/`) states the decision, the headline result, and the honest loss above the fold; the visitor picks a management priority (avoid missed low nights, reduce false alarms, or balance) and the verdict card names the rule the record points to and what it costs. **Frontier** (`/frontier.html`) shows the verified operating points and adds an interactive threshold lab on a synthetic 100-night demo set: a keyboard-accessible slider moves the alarm threshold and the missed count, false-alarm count, chart, dot grid, and data table all update together; "Reset to verified point" clears the choice and returns to the verified S6 point. **Decision table** (`/decision.html`) answers "which rule for which manager." **Evidence** (`/evidence.html`) holds the two data figures, and **Write-up** (`/rules.html`) renders the full modeling write-up and the sensitivity appendix structure. A priority chosen on one page carries to the others through a URL parameter and `localStorage`.

### How we built it / mechanism

All numbers live in one typed data module (`src/data/facts.ts`) copied from a locked fact card; shared arithmetic restatements live in `src/lib/derive.ts`; verdicts live in `src/lib/priorities.ts`; threshold math lives in `src/lib/frontier.ts`. Charts are hand-built SVG strings with separate wide and phone layouts that plot the same values. The site is Vite 8 + plain TypeScript with no UI framework and no runtime network calls; fonts are self-hosted through Fontsource; the write-up is Markdown rendered with `marked`.

Mechanism: the physics rule forecasts the overnight low with a reaeration–respiration oxygen budget, `dO/dt = k · (O_sat − O(t)) − R`, integrated over the 9pm-to-dawn window; the alarm depends on whether the predicted low falls below a low-oxygen cutoff. Last night's minimum (persistence) predicts tonight's low with last night's low. Two-point current practice is the existing baseline. S6 predicts the low as the 9pm value minus the 7-night average drop. The threshold lab is separate and clearly labeled: it uses 100 synthetic demo nights (20 low-oxygen, 80 safe) with invented risk scores, and the suggested thresholds (22, 50, 90) come from teaching weights over missed nights versus false alarms on that synthetic set. No machine-learning model, sensor, weather API, or LLM runs in the product.

### The proof

Held-out evaluation: **112 USGS monitoring sites**, split **56/56** between development and test; **6,387 test nights in 2024**, all at the **56 unseen test sites**. Lower is better in every comparison.

| Rule | MAE (mg/L) | Missed low-oxygen nights (of 6,387) | False alarms (of 6,387) |
| --- | --- | --- | --- |
| Physics model | 0.539 | 352 | Not in workspace |
| Last night's minimum (persistence) | 0.508 | 276 | Not in workspace |
| Two-point current practice | 1.499 | Not in workspace | Not in workspace |
| S6 (9pm value − 7-night average drop) | Not in workspace | 227 | 390 |
| Comparison rule (project record) | Not in workspace | Not in workspace | 262 |

- **Physics model versus two-point current practice:** 64% lower error (MAE 0.539 vs 1.499 mg/L; current-practice error is 2.78× the physics model's).
- **Physics model versus last night's minimum:** the physics model is 6.1% worse (MAE 0.539 vs 0.508 mg/L). The reported interval for this comparison is −13.9% to +1.3% and includes zero; its confidence level and centering are not in the workspace and are not assumed.
- **Decision counts:** S6 has the fewest recorded missed low-oxygen nights (227), which is 49 fewer than last night's minimum (276) and 125 fewer than the physics model (352). S6 also recorded 390 false alarms, 128 more than the 262 recorded for the comparison rule (about 49% more relative to 262). That comparison rule's name, definition, and missed-night count are not in the workspace, so it appears as "Comparison rule (project record)" and its safety side stays unverified.

The losing comparison is the point. MAE alone crowns last night's minimum; the decision counts point elsewhere. The test is a historical backtest on USGS monitoring records. It does not establish pond performance, a live forecast, or a universal winner: every rule has at least one missing count, and the site shows the gaps instead of filling them.

### Features

- **Tonight:** five-second first screen with the 64% result, baseline, denominator, honest persistence loss, priority selector, and an illustrative 9pm–6am oxygen curve with a Play-night trace (pauses, replays, respects reduced motion, ends in a labeled 6:00 AM state).
- **Priority verdicts (shared state):** avoid missed low nights → S6 with the false-alarm cost; reduce false alarms → comparison rule as a partial fit; balance → S6, the only complete recorded pair; no priority → a designed neutral state. State syncs via `?priority=` and `localStorage`.
- **Frontier:** Figure 2 verified operating points (only S6 is plotted as a complete pair; other rules sit on labeled one-axis rails — no interpolated curve), active-rule line, and "Reset to verified point," which clears the priority and lab and moves focus to the Figure 2 heading.
- **Threshold lab (illustrative):** threshold slider (keyboard arrows, Home/End, numeric readout, `aria-valuetext`), suggested-threshold and reset buttons, four live counts, demo frontier chart, 100-cell dot grid with glyph and border cues as well as color, and a synchronized table with `aria-current` on the current row and a "suggested" tag. Illustrative labels stay visible after every interaction.
- **Decision table:** five rules × eight criteria, physics-first ordering, "Not in workspace" for missing cells, priority highlighting with a text "Fits your priority" tag (not color alone), and stacked cards on phones with no horizontal scrolling.
- **Evidence and write-up:** Figure 1 (MAE with reported interval), Figure S1 (decision counts), Figure 3 (sensitivity appendix structure), each with title, units, denominator, caption, "In words" summary, and expandable data table; a 10-section modeling write-up with an auto table of contents.
- **Accessibility:** skip link, landmarks, one `h1` per page, labeled inputs, visible focus rings, 44px touch targets, table captions, SVG text alternatives, and reduced-motion handling.

### Challenges

- **A workspace with no source data.** The build started with an empty workspace. Every fact had to come from the locked fact card, and every missing value had to stay visibly missing. The hard part was resisting the urge to smooth over holes: Figure 2 plots one complete point and four labeled rails, and Figure 3 is a structure with "Source table required" rather than an invented sensitivity chart.
- **An interval that does not contain its point estimate.** The reported range is −13.9% to +1.3% while the point estimate is 6.1% worse, and its level and centering are unrecorded. The figure shows the interval exactly as recorded, with zero marked, plus a separate point-estimate sentence, and attaches no confidence label.
- **Keeping the demo honest.** An interactive threshold trade-off needs more than one operating point, but the workspace has only summary points. The lab uses a synthetic 100-night set, separated from verified evidence by layout, labels at the point of use, and copy, and its suggestion rules are stated as teaching weights.
- **Preventing number drift.** The same statistics appear on five pages, in figures, tables, tests, and docs. One facts module and one formatter module feed all surfaces, and a claims audit recomputes the allowed numeric vocabulary from those modules on every run.
- **Mobile layout.** The decision table needed a different presentation on phones (cards), the charts needed separate phone SVGs so labels stay legible at 390px, and a footnote in the narrow Figure 1 was clipping silently until an automated SVG-bounds check caught it.

### Accomplishments

- **The proof in five seconds:** the first desktop screen shows who the user is, the 64% result with its baseline, the denominator, the honest loss to persistence with its interval, the three-way priority choice, and the start of the verdict card. On mobile, the proof and the first priority option fit in the first 844px.
- **Honesty as structure, not a disclaimer:** missing counts are UI states ("Not in workspace"), partial fits are named as partial, the losing comparison sits beside the winning one, and the reset button returns to the verified point.
- **A real decision interaction:** the priority selector changes the verdict, the highlighted rule, the Figure 2 row, the decision-table column or card, and the lab suggestion — consistently across pages and deep links.
- **Verification depth:** 74 unit tests pin the facts, derived arithmetic, verdict logic, threshold counts and tie-breaks, chart values, contrast ratios, and write-up structure; 380 browser checks drive every control at four viewports, including keyboard and pointer slider use, the trace live region, reduced motion, blocked storage, deep links, internal links, and a negation-aware rendered-text claim scan; a claims audit checks every numeric token on the rendered pages (visible text, titles, meta descriptions, SVG text, and every priority state), in the docs, and in the thumbnail transcription.
- **Packet completeness:** 5 pages, 4 figures (SVG, phone SVG, 2× PNG, data appendix), 15 screenshots including mobile, a 7.3-second GIF, and a text-verified 1536×1024 thumbnail.

### What we learned

- **A low average error does not settle the 9pm call.** The physics model cuts error 64% against current practice and still loses to a one-number rule, last night's minimum, by 6.1%. Persistence already embeds each site's own physics in one number.
- **The metric picks the winner.** MAE favors last night's minimum; missed low-oxygen nights favor S6 (227 vs 276 vs 352); recorded false alarms favor the comparison rule (262 vs S6's 390). A manager needs to choose which mistake they can least afford before choosing a rule.
- **The cost of safety is alarm fatigue.** S6's advantage in missed nights (49 fewer than last night's minimum) comes with the most recorded false alarms — 128 more than the comparison rule. That trade-off is easy to state and hard to feel until you move a threshold and watch the counts move.
- **Missing denominators change advice.** Because the comparison rule has no recorded missed-night count, the site can highlight it for a false-alarm-first manager but must say "partial fit." Pretending otherwise would be the easiest way to mislead.

### What's next

- **Fill the open record items (Aaron/Muse):** the comparison rule's name, definition, and missed-night count; the numeric low-oxygen cutoff and operating thresholds; the sensitivity values over k, R, history, cooling, and altitude; the interval's definition and level; and the USGS dataset citation. The site and Figure 3 already have the slots.
- **Validate on ponds:** the current evidence is USGS rivers and lakes. The next scientific step is calibration and held-out testing on aquaculture pond records with real aeration logs before any pond-use claim.
- **Add alarm-cost accounting:** with the missing counts filled, convert false alarms into site-specific energy and labor cost so a manager can set weights from their own operation.
- **Independent review:** ask a domain reviewer to check the rule definitions, the oxygen-budget formula against the project code, and the verdict copy.

These are future steps, not current features.

### Limitations and responsible use

- **Not ponds.** The 112 sites are USGS rivers, lakes, or monitoring sites, not aquaculture ponds. Nothing here is pond validation, and no pond outcomes, fish losses, or energy costs were measured.
- **One held-out year.** Results cover 6,387 test nights in 2024 at 56 unseen sites. They say nothing about other years, other sites, or 2025, and no 2025 or PSI data was used. This is a historical backtest, not a live forecast.
- **Aggregate only.** No row-level records are in the workspace, so the site shows no named sites and no single nights of USGS data.
- **Missing pieces.** The numeric low-oxygen cutoff, per-rule thresholds, the comparison rule's identity, the interval's confidence level, and the sensitivity table are not in the workspace and are marked "Not in workspace" wherever they would appear.
- **The interval includes zero.** On the reported comparison the direction of the physics-versus-persistence gap is uncertain, and persistence has the lower point estimate.
- **Threshold dependence.** Missed-night and false-alarm counts depend on the operating thresholds in the project record; a different threshold moves both.
- **Use it as a decision aid, not a controller.** Do not wire it to aeration equipment, use it as the only reason to skip aeration, or treat it as fish-health advice. Check it against calibrated pond readings and local experience.
- **Illustrative parts.** The threshold lab (synthetic 100-night set), the hero night curve, and the 3.0 mg/L example line are illustrative, labeled at the point of use, and are not USGS results or the project's low-oxygen definition.

### Sources and licenses

- **USGS monitoring records.** Dissolved-oxygen records from 112 USGS monitoring sites (6,387 held-out test nights in 2024). The exact dataset title, DOI, access date, and license are not recorded in this workspace and must be confirmed from the project record before submission (see §12). USGS information is generally public domain in the United States; confirm the specific product's terms. No PSI dataset was used.
- **Project record results.** The verified aggregate results and the rule/Held-out design come from the project record as supplied in the brief and locked in `FACT_CARD.md`.
- **Typefaces.** Fraunces, Public Sans, and IBM Plex Mono are self-hosted through Fontsource under the SIL Open Font License 1.1.
- **Open-source libraries and tools.** Vite (MIT), TypeScript (Apache-2.0), Vitest (MIT), marked (MIT), Playwright (Apache-2.0), happy-dom (MIT), Fontsource packages (MIT packaging; fonts OFL-1.1), ffmpeg (LGPL/GPL depending on build; tooling only, not distributed), Node.js (MIT). All charts are original hand-built SVG.
- **No other data, images, icons, audio, or third-party APIs were used.**

### AI-use disclosure

Freebuff, an AI coding agent, helped draft the code, tests, charts, copy, screenshots, GIF, thumbnail, and packet text for this entry under Aaron's direction; Aaron is the final decision-maker and reviews the packet before submission. The underlying evaluation results, site split, and rule definitions come from the project record and were not generated by AI. No AI model is part of the runtime product. Before submission, confirm this disclosure matches the event's AI policy and add any tools used earlier in the project.

### Closing decision line

At 9pm the question is not which rule tops a leaderboard; it is which mistake you can afford tonight. Pick the mistake you can least afford, see which rule the recorded evidence points to and what it costs, and test the trade-off on the frontier — then decide.

---

## 3. Built With

Comprehensive list of technologies actually used in the entry:

- **Languages:** TypeScript (strict), HTML5, CSS3, Markdown
- **Frameworks / libraries:** Vite 8 (multi-page build, `base: './'`), marked 18 (write-up rendering), Fontsource packages (`@fontsource-variable/fraunces`, `@fontsource-variable/public-sans`, `@fontsource/ibm-plex-mono`)
- **Charts / graphics:** original hand-built SVG generated in TypeScript (wide + phone layouts), inline SVG favicon and emblem, CSS-only design system
- **Data:** verified aggregate results in `src/data/facts.ts` (USGS dissolved-oxygen monitoring records; 112 sites, 56/56 split, 6,387 test nights, 2024); synthetic illustrative demo set generated in-project (`src/data/illustrative.ts`)
- **Models / AI at runtime:** none. The product is deterministic: hand-coded verdict rules, a weighted threshold search over the synthetic demo set, and static charts. No LLM, ML library, API, sensor, or weather service is integrated.
- **Testing / QA:** Vitest 5 + happy-dom (unit tests), Playwright 1.66 + Chromium (browser QA, screenshots, thumbnail render, GIF frames), custom claims-audit script
- **Build / capture tooling:** Node.js 26, TypeScript compiler 7, ffmpeg (GIF palette encoding), npm
- **Design / assets:** original design system in `src/styles/main.css`; thumbnail rendered from `deliverables/thumbnail-source.html` with embedded fonts
- **Deployment target:** static hosting of `dist/` (Netlify Drop / Cloudflare Pages / GitHub Pages / any static host). **Not deployed.**
- **AI tools:** Freebuff AI coding agent (builder; see AI-use disclosure)

Not used (so not listed): React, Next.js, Tailwind, Three.js, any database, any auth, any cloud service, any sponsor API.

---

## 4. Data, sources and licenses (form-ready summary)

| Source | What was used | License / credit status |
| --- | --- | --- |
| USGS dissolved-oxygen monitoring records (112 sites) | Aggregate held-out results: MAE, missed nights, false alarms | **Citation, DOI, access date, and license not in workspace — Aaron to add.** USGS information is generally public domain in the US; confirm the specific product. |
| Project record (verified fact card) | Headline numbers, rules, 56/56 split, 6,387 test nights in 2024, S6 definition, comparison-rule false alarms, sensitivity dimension names | Supplied in brief; locked in `FACT_CARD.md` |
| Project record sensitivity analysis (k, R, history, cooling, altitude) | Dimension names only — **values not in workspace, none shown** | Source table required |
| Fraunces, Public Sans, IBM Plex Mono (Fontsource) | Self-hosted typefaces | SIL Open Font License 1.1 |
| Vite, TypeScript, Vitest, marked, Playwright, happy-dom, ffmpeg | Build, test, capture tooling | MIT / Apache-2.0 / LGPL-GPL as listed in §2 Sources and licenses |
| PSI dataset (including Jan–Feb 2025) | **Not used** | — |

---

## 5. Screenshots

All screenshots are real captures of the production build (`dist/`) at 1440×900 (desktop) or 390×844 at 2× pixel density (mobile), captured with `scripts/deliverables.ts`. Files live in `deliverables/screenshots/`.

| # | File | Caption / alt text |
| --- | --- | --- |
| 1 | `01-tonight-desktop-first-screen.png` | **First screen (1440×900).** "Run the aerator tonight?" with the 64% result, two-point current-practice baseline, denominator (6,387 test nights, 56 unseen USGS sites, 2024), the honest line that last night's minimum still wins on error (6.1% worse; interval −13.9% to +1.3%), the three-way priority selector, and the illustrative 9pm–6am oxygen curve. |
| 2 | `02-tonight-desktop-priority-misses.png` | **Tonight after choosing "Avoid missed low nights."** The verdict names S6 (227 missed) and states its cost: 390 false alarms, 128 more than the 262 recorded for the comparison rule. |
| 3 | `03-frontier-desktop-priority-misses.png` | **Frontier page, top.** Priority selection, verdict, and the active-rule line for the S6 rule (227 missed, 390 false alarms) with the instruction to read its cost in the same table. |
| 4 | `04-frontier-desktop-figure-2.png` | **Figure 2 — missed low-oxygen nights vs false alarms.** One verified operating point (S6 at 227, 390). Other rules sit on labeled one-axis rails because their other coordinate is not in the workspace; nothing is interpolated. |
| 5 | `05-frontier-desktop-lab.png` | **Threshold lab at the suggested 22.** Illustrative synthetic 100-night set: 1 missed, 19 caught, 22 false alarms, 58 quiet, with the badge, chart note, grid note and legend all labeling the data as synthetic. |
| 6 | `06-frontier-desktop-lab-table.png` | **Synchronized demo threshold table.** The current threshold row (22) is highlighted and marked "current"; the suggested row carries a text tag; every row is computed from the synthetic demo set. |
| 7 | `07-decision-desktop-priority-misses.png` | **Decision table — "Which rule for which manager."** Five rules × eight criteria, physics-first ordering, "Not in workspace" for missing values, S6 column highlighted with a visible "Fits your priority" tag and a note stating its false-alarm cost. |
| 8 | `08-evidence-desktop-figure-1.png` | **Figure 1 — MAE by rule with the reported comparison.** Bars from zero: 1.499, 0.539, 0.508 mg/L; 64% lower error than two-point current practice; 6.1% worse than last night's minimum with the reported interval −13.9% to +1.3% shown as recorded; caption, "In words" summary, and data table. |
| 9 | `09-evidence-desktop-decision-counts.png` | **Figure S1 — decision counts.** Missed low-oxygen nights (352, 276, 227) and false alarms (390, 262) out of 6,387 test nights; missing bars are dashed "Not in workspace" placeholders, not estimates. |
| 10 | `10-writeup-desktop-top.png` | **Write-up page.** The full modeling write-up opens with its table of contents; ten sections from the decision through AI-use disclosure and sources. |
| 11 | `11-writeup-desktop-figure-3.png` | **Figure 3 — sensitivity appendix structure.** k, R, history, cooling, altitude are listed with "Source table required" because no sensitivity values are in the workspace. No values are invented. |
| 12 | `12-tonight-mobile-first-screen.png` | **Mobile first screen (390×844).** The headline, proof statistic with baseline and denominator, honest persistence loss, and the first priority option fit the first screen; navigation stays on one row. |
| 13 | `13-frontier-mobile-lab.png` | **Mobile threshold lab.** Slider, readout, four counts, demo frontier chart with a two-line callout, dot grid, and legend in a 320px-wide column; illustrative labels remain visible. |
| 14 | `14-decision-mobile.png` | **Mobile decision table.** Rules become stacked cards; the S6 card is highlighted with the "Fits your priority" tag at the suggested state. |
| 15 | `15-evidence-mobile-figure-1.png` | **Mobile Figure 1.** A dedicated phone chart layout shows the same MAE values, interval, caption, and summary without clipped labels or horizontal scrolling. |

**Thumbnail:** `deliverables/thumbnail-9pm-aerator-call.png` — 1536×1024, 3:2, flat editorial poster. Visible text is exactly: "The 9pm Aerator Call", "Run the aerator tonight?", "64%", "lower error than current practice", "Last night's minimum still wins — we show when". Verified by DOM transcript diff in `scripts/deliverables.ts` and `scripts/claims-audit.ts`.

**GIF:** `deliverables/gifs/frontier-threshold-slider.gif` — 1000×766, 7.3-second clean loop. Shows the illustrative threshold slider moving 50 → 60 → 70 → 80 → 90 → back to 50 while missed demo nights go 7 → 18 and false alarms go 11 → 0, with the dot grid, chart marker and status updating. A caption bar inside the GIF states: "Illustrative synthetic demo · not USGS data. Threshold 50 → 90 → 50: missed demo low-oxygen nights go 7 → 18; false alarms go 11 → 0."

---

## 6. GIF and video plan

- **GIF (embedded in the description above):**
  `![Threshold slider trade-off on the synthetic demo set: 50 to 90 and back changes missed demo nights from 7 to 18 and false alarms from 11 to 0. Illustrative, not USGS data.](deliverables/gifs/frontier-threshold-slider.gif)`
  Caption to paste beside it: *Moving the illustrative threshold from 50 to 90 and back changes missed demo low-oxygen nights from 7 to 18 and false alarms from 11 to 0. Synthetic demo data — not USGS results.*
- **Video (optional, not recorded):** 75-second script and shot list in `deliverables/VIDEO_SCRIPT.md`. Proof appears before 0:30; the honest boundary is a single beat at 1:08; the close returns to the 9pm decision, never to a bare logo. Recording/uploading is Aaron's step. No video is claimed to exist.

---

## 7. Live demo and repository

**Deploy blocker:** no hosting credentials or authorization are available in the workspace, and the brief forbids publishing without Aaron's approval. Nothing has been uploaded or published. The repository has no remote and has not been pushed.

**Production build:** `npm run build` → `dist/` (static HTML, CSS, JS, fonts; relative asset paths via `base: './'`). No server, no environment variables.

**Exact steps for Aaron (any one):**

1. Build: `npm run build`
2. Deploy `dist/` to a static host — e.g. Netlify Drop (<https://app.netlify.com/drop>: drag `dist/`), Cloudflare Pages, GitHub Pages, or Vercel.
3. Open the live URL, click through `/frontier.html`, `/decision.html`, `/evidence.html`, `/rules.html`, move the slider once, and confirm no console errors.
4. Paste the live URL into §1 and into Devpost.
5. For the repository: `git remote add origin <empty repo URL>` and push when ready. Local commits exist; nothing has been pushed.

---

## 8. Test count and build result

| Check | Result |
| --- | --- |
| `npm run build` (`tsc --noEmit && vite build`) | **Pass** — static output in `dist/` |
| `npm test` (Vitest, 8 files) | **74 tests passed, 0 failed** |
| `npm run qa` (Playwright, 5 pages × 4 viewports + interactions) | **380 checks passed, 0 failed** (`deliverables/qa-report.json`) |
| `npm run claims` | **Pass** (`deliverables/CLAIMS_AUDIT.md`) — 75 distinct numeric tokens on rendered pages, all allowed; every doc token allowed or listed with a reason; 0 un-negated forbidden phrases (negated explainer mentions listed); thumbnail text exact |
| `npm run deliverables` | **21 files captured** (1 thumbnail, 4 figure PNGs, 15 screenshots, 1 GIF) after `npm run figures` (8 SVGs + JSON) |

---

## 9. Rubric mapping

| Criterion | Points | How the entry answers it | Where to look |
| --- | --- | --- | --- |
| **Reasoning** | 30 | Names the 9pm decision and the asymmetric cost of the two mistakes; defines each rule (physics, persistence, two-point current practice, S6, comparison rule); shows the oxygen-budget formulation, its assumptions, and where each assumption fails; explains why persistence is hard to beat and why MAE, missed nights, and alarm fatigue are different objectives; no universal winner | Write-up §1, §3, §4, §8; Decision table; home verdicts |
| **Validation + sensitivity** | 25 | Held-out design: 112 USGS sites, 56/56 split, 6,387 test nights in 2024 at 56 unseen sites; MAE with the reported interval exactly as recorded; decision counts with denominators; honest loss to persistence; sensitivity appendix structure over k, R, history, cooling, altitude, with values shown as "Source table required" instead of invented | Evidence page (Figures 1, S1); Write-up §5–§7; Figure 3 |
| **Formulation** | 20 | Variables and units table; oxygen-budget ODE and integrated solution; S6 defined as 9pm value minus 7-night average drop; assumptions/failure table; explicit flags for the unknown numeric cutoff, thresholds, and model-code confirmation | Write-up §2–§4 |
| **Insight** | 15 | The physics model cuts error 64% vs current practice but loses 6.1% to last night's minimum; MAE ranking disagrees with missed-night ranking; S6 catches the most recorded low nights (227) at the cost of the most recorded false alarms (390 vs 262); the comparison rule is a partial fit because its missed-night count is missing; each priority points to a different leader | Home; Frontier; Decision table; Write-up §6, §8 |
| **Communication** | 10 | Five-second first screen with proven statistic, baseline, denominator; interactive priority selector and threshold lab; five addressable pages; three required figures (plus S1) with title, units, denominator, caption, summary, and data tables; honest boundary stated near claims; screenshots, GIF, thumbnail, packet, QA log | All pages; `deliverables/` |

---

## 10. Final claim-audit checklist

Automated results: **`deliverables/CLAIMS_AUDIT.md`** (generated by `npm run claims`).

- [x] Every number on the five rendered pages is a verified fact, a transparent arithmetic restatement, a computed illustrative demo value, or a documented axis/numbering value — **75 distinct numeric tokens, 0 unexpected**.
- [x] Every number in the docs is one of the above or a listed process/structure number (dates, viewports, ports, tool versions, honest counts) with a reason in `DOC_ALLOW`.
- [x] No un-negated forbidden phrase appears in any page or doc; every literal use of a banned phrase is an explicit denial, a boundary rule, or a recording instruction (all listed with context in `deliverables/CLAIMS_AUDIT.md`).
- [x] Every "2025" mention sits beside a boundary word ("not", "never", "no", "nothing", "without"); no 2025 or PSI data is used.
- [x] Thumbnail visible text equals the five allowed strings exactly (DOM transcript diff); 1536×1024; no extra words, numbers, URLs, or logos.
- [x] "Ours first" ordering for versus statistics (physics model before comparison) in the decision table, Figure 1 data table, write-up results tables, and packet.
- [x] Every percentage names its baseline in the same sentence or visual label (64% vs two-point current practice; 6.1% worse vs last night's minimum; about 49% more false alarms relative to 262).
- [x] The interval is written −13.9% to +1.3% everywhere; no confidence level or centering is claimed.
- [x] Missed nights and false alarms always carry "of 6,387 test nights"; no rate among low-oxygen nights is implied.
- [x] MAE is never presented alone as the decision; decision counts sit beside it on the home screen, decision table, Figure 1 caption/summary, and write-up.
- [x] The comparison rule is labeled "Comparison rule (project record)" everywhere; its name and definition are stated as unverified.
- [x] Sensitivity values are not invented; Figure 3 and the write-up show structure and "Source table required" only.
- [x] No invented sites, pond outcomes, fish losses, costs, thresholds, or interviews anywhere.
- [x] Illustrative material (hero curve, threshold lab, 3.0 mg/L example line) is labeled at the point of use and the labels persist after interaction (verified by browser QA).
- [x] USGS sites are described as rivers, lakes, or monitoring sites, not ponds; no pond or field validation is claimed.
- [x] No runtime AI, model, sensor, weather API, or automated aerator control is claimed; disclosure says AI helped draft code and copy under Aaron's direction.

---

## 11. QA summary

Eight passes are documented in `deliverables/QA_LOG.md`: cold five-second, every-element, state, responsive, keyboard/accessibility, number/claim, adversary, and packet. Machine-readable results are in `deliverables/qa-report.json` (380 checks). Visual QA was performed on the captured screenshots by the AI builder; **human review of the final packet, thumbnail, and screenshots by Aaron is still required** before submission.

---

## 12. Open items for Aaron and Muse before submission

1. **Comparison rule identity.** Name, definition, and missed-night count for the rule with 262 false alarms ("the comparison rule in the project record"). Today the site labels it "Comparison rule (project record)" and marks it as a partial fit.
2. **Sensitivity values.** The table over k, R, history, cooling, and altitude. Paste values into Figure 3's structure and the write-up §7; the site currently says "Source table required" and plots nothing.
3. **Numeric low-oxygen cutoff and operating thresholds** (and predicted values per rule). None are assumed anywhere.
4. **Reported interval definition.** Confidence level, centering, and why −13.9% to +1.3% does not contain the 6.1% point estimate. The site shows both exactly as recorded with no confidence label.
5. **Held-out design details.** Whether the plan was preregistered, split procedure, training window, exact two-point rule definition. The site says "held-out" and does not claim preregistration.
6. **USGS citation and license.** Dataset title, DOI, access date, and license for the 112-site dissolved-oxygen record. Add to §2 Sources and licenses above and to write-up §10.
7. **Formula confirmation.** The oxygen-budget ODE is the standard constant-coefficient form matching the record's k and R sensitivity dimensions; it is not a line-by-line transcription of project code. Confirm names and constants.
8. **AI-use disclosure.** Confirm the wording matches the event's policy and add any tools used earlier in the project.
9. **Deploy and publish.** Deploy `dist/`, verify the live URL, publish the repository, paste URLs into §1, then submit to Devpost.

---

## 13. Submission checklist (Aaron's steps)

1. [ ] Resolve the open items in §12 that can be resolved from the project record (at minimum: comparison rule, USGS citation).
2. [ ] `npm install && npm test && npm run build && npm run qa && npm run claims` — confirm 74 tests, 380 QA checks, and the claims audit pass.
3. [ ] `npm run figures && npm run deliverables` if any fact changed (requires ffmpeg); re-check the thumbnail and the 15 screenshots.
4. [ ] Deploy `dist/` to a static host and verify the live URL (see §7).
5. [ ] Review the thumbnail `deliverables/thumbnail-9pm-aerator-call.png` and screenshots in `deliverables/screenshots/` visually.
6. [ ] Paste title, tagline, ~50-word pitch, long description (§2), Built With (§3), and sources into Devpost.
7. [ ] Upload the thumbnail and screenshots with the captions in §5; embed the GIF with its caption; optionally attach the video from `VIDEO_SCRIPT.md`.
8. [ ] Add the live URL and repository URL.
9. [ ] Submit before December 27, 2026, 11:00am America/Chicago.
