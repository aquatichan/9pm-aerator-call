# QA log — The 9pm Aerator Call

Date: December 26, 2026 (America/Chicago). Scope: production build in `dist/` (Vite 8 static multi-page build) served by `vite preview` and driven in Playwright 1.66.1 Chromium on macOS (darwin, Node 26.3.0). All checks were run by the AI builder (Freebuff); human review of the final packet, thumbnail, and screenshots by Aaron is still required.

Machine-readable results: `deliverables/qa-report.json` — **380 browser QA checks, 380 passed, 0 failed**, plus **74 unit tests in 8 files, 74 passed** (`npm test`) and a passing production build (`npm run build`).

## Summary of the eight passes

| # | Pass | Result | How it was checked | Evidence |
| --- | --- | --- | --- | --- |
| 1 | Cold five-second | **PASS** (after one fix) | Fresh load at 1440×900 and 390×844; first screen read without small text; automated above-the-fold assertions at desktop and phone widths | QA group "cold five-second test (home)" (10 checks); screenshots `01`, `12` |
| 2 | Every-element | **PASS** (after three fixes) | Every button, link, radio, slider key (ArrowLeft, ArrowRight, Home, End, pointer click), Reset lab, Reset to verified point, trace control, and disclosure driven in Chromium; dead controls: none | QA groups "home interactions + trace + storage" (17), "frontier: priorities, slider, reset, deep links, highlight" (33), "decision table" (17), links check (all internal targets HTTP 200) |
| 3 | State pass | **PASS** | Neutral/empty, partial data, custom setting, suggested setting, saved/deep-linked, reset, completed trace, reduced motion, blocked storage | QA groups "reduced motion + blocked storage fallbacks" (4), "deep links" (4), frontier reset and custom-status assertions |
| 4 | Responsive | **PASS** (after four fixes) | 5 pages × 1440×900, 768×1024, 390×844, 375×812: console errors, external requests, overflow, headings, ids, labels, nav, SVG labels, table captions, landmarks; mobile SVG text-bounds check; screenshots reviewed | QA group "load, console, layout, semantics" (270 checks), screenshots `01`–`15` |
| 5 | Keyboard / accessibility | **PASS** | Tab order, skip link, radio group arrows, slider Arrow/Home/End, focus rings after keyboard use, focus move on reset, `aria-valuetext`, `aria-current` row, trace live-region announcements, group role on mobile cards, alt text, table captions, color never alone, touch targets | QA group "keyboard, skip link, touch targets, internal links" (7) and assertions inside the home/frontier/decision groups |
| 6 | Number / claim | **PASS** | Claims audit over rendered pages (visible text, titles, meta descriptions, SVG text, all priority states), docs, thumbnail; runtime rendered-text claim scan in QA | `deliverables/CLAIMS_AUDIT.md`, QA group "claim scan in rendered text" (1) |
| 7 | Adversary | **PASS** | Ten skeptical-judge challenges answered in product/copy or disclosed as open items (below) | This log, §"Adversary pass" |
| 8 | Packet | **PASS** | Every deliverable opened, counted, dimension-checked, text-checked; 13 long-description headings counted; thumbnail transcript diffed | This log, §"Packet pass"; `deliverables/CLAIMS_AUDIT.md` |

## Defects found, fixed, and retested

No defect was closed without a retest. Unit-test expectations that were initially wrong were corrected to the computed values, never weakened.

| ID | Found in | Issue | Fix | Retest |
| --- | --- | --- | --- | --- |
| D1 | Unit tests / deep-link QA | A saved or deep-linked priority was not selected in the radio group on load (`paint()` was not called on init) | Initial `paint()` in `src/ui/priority.ts`; regression tests | Unit tests pass; QA deep links `?priority=false-alarms` (frontier) and `?priority=balance` (decision) select the radio, verdict, and highlight |
| D2 | Unit tests | Demo frontier sweep repeated the endpoint when consecutive thresholds gave identical counts | Deduplicated identical consecutive points in `demoFrontierSweep()` | Unit tests pass; lab chart endpoint count checked |
| D3 | Cold pass (visual) | Hero curve label "Low-oxygen line*" collided with the descending curve | Moved the label to the left side above the dashed line | Re-captured screenshot `01`; inspected |
| D4 | Responsive (visual) | Narrow (phone) lab-chart callout overlapped the marker and chart labels | Two-line callout with side-aware placement | Re-captured `13`; inspected |
| D5 | Responsive (visual) | Figure 3 header "Effect on MAE / missed / false alarms" collided with the "Status" header and boxes hugged the panel edge | Split the effect header across two lines; moved the status column to x=720 (26px inner margin) | Re-exported `figure-3-sensitivity-structure.png`, re-captured `11`; inspected |
| D6 | Responsive / QA | 6 of 7 Markdown tables on `/rules.html` had no `<caption>` | `src/pages/rules.ts` now prepends a caption derived from the nearest heading before wrapping tables | QA "every table has a caption" passes at all four viewports (7/7) |
| D7 | Every-element / QA | Mobile decision cards never displayed the "Fits your priority" text tag (CSS only targeted the desktop table) | Added `.dt-card[data-rule=…] .fit-tag` display selectors | QA at 390px confirms the S6 card's tag is visible with `?priority=misses`; screenshot `14` |
| D8 | Keyboard / accessibility | "Clear priority" text button measured 25px tall, below the 40px touch target floor | `.link-btn` → inline-flex with `min-height: 44px` | QA touch check passes on decision and frontier pages at 390px |
| D9 | Responsive (visual) | Narrow Figure 1 footnote was clipped at the right edge of the SVG viewBox | Split into two lines inside the panel; added an automated check that every visible SVG `<text>` bounding box stays inside its viewBox at 390px and 375px on all pages | New QA check passes on all five pages at both phone widths; screenshot `15` inspected |
| D10 | Responsive (visual) | Mobile header nav wrapped to two rows with an orphan "Write-up" item | Tightened mobile-only nav padding, gap, and size (links stay 44px tall) | Nav fits one row at 390px and 375px; screenshots `12` inspected; QA overflow and touch checks pass |
| D11 | GIF frame inspection | Wide lab-chart callout sat on top of the demo curve at thresholds 70–90 | Collision-aware candidate placement (marker-relative spots, then empty top corners) with a paper plate behind the text | Re-captured frames 0/30/50 of the GIF and screenshot `05`; callout clear at 50, 80, 90 |
| D12 | Claims QA | Copy sentence "Anything about 2025 or other years: …" lacked a negation cue in the same sentence (flagged by the 2025 boundary scan) | Rewrote to "No claim about 2025 or other years: the proof covers 2024 test nights only, and no 2025 data was used." | Rendered-text claim scan passes; claims audit counts every 2025 mention beside a boundary word |
| D13 | Packet screenshot review | Scripted scrolls triggered `scroll-behavior: smooth`, so a screenshot caught the page mid-scroll with an un-rasterized band | Capture contexts use `reducedMotion: 'reduce'` (site CSS switches scrolling to auto) plus instant scroll; all assets re-captured | Re-inspected `02`, `14` and others; no artifacts |
| D14 | Unit tests | Three test expectations were wrong relative to the data (misses-first demo threshold is 22, not 42; missing labels total 5; monotonic sweep direction) | Corrected the expectations to the computed values; implementation unchanged | 74/74 unit tests pass |

Fixes made after an internal adversarial review, before the final asset capture and QA run:

- **Judge-facing to-dos removed.** Five passages in the write-up, Figure 3 (wide and narrow), and the comparison-rule definition said “Open item: … before submission”. They now state the limit in reader-facing language: “**Not verified here:** …”, “Source table required”, and “not recorded in this workspace”. A QA check and a unit test assert that no “before submission” or “Open item:” text remains on the public write-up.
- **Trace announcements.** The home page has a visually hidden `role="status"` live region (`#trace-announce`) that announces the trace start, pause, resume, and finish state (not every frame). QA asserts the region exists and carries the finished readout.
- **Mobile decision cards.** The stacked card container (`.dt-cards`) is a labelled `role="group"` so its rule cards are not orphaned in the accessibility tree.
- **Claims audit hardened.** The audit now also scans page titles, meta descriptions, SVG `<title>`/`<desc>`/`aria-label`, and every priority verdict state on every page; it adds paraphrase patterns for persistence-win claims, pond-validation claims, and claims of one best rule, tightens the negation look-back to the same clause within 70 characters, and scopes each doc-only number to the documents allowed to use it. The QA runtime claim scan uses the same clause-level negation rule.
- **Extra automated interaction checks.** QA now drives slider ArrowRight (to 1), End (to 100), a pointer click on the track, Reset lab, and “Use suggested threshold”, plus the `.dt-cards` group role and the write-up wording above.
## Pass 1 — Cold five-second

Question asked of a fresh 1440×900 first screen (`01-tonight-desktop-first-screen.png`): who is this for, what decision, what is the proven result, what do I click next?

- **Who / decision:** "Run the aerator tonight?" and "A pond manager has one call at 9pm: will oxygen fall too low before dawn?" — answered by 135px headline and lede.
- **Proven result:** "64% lower error than two-point current practice" with "Physics model MAE 0.539 vs 1.499 mg/L · 6,387 unseen test nights · 56 held-out USGS sites (2024)" in the same block.
- **Honesty:** "Last night's minimum still wins on error. Its MAE is 0.508 mg/L; the physics model is 6.1% worse (reported interval −13.9% to +1.3%)." sits directly beneath the 64%.
- **Next click:** all three priority options are above the fold (the selector ends at y≈845 on a 900px viewport); the top of the verdict card begins at y≈857, and "Open the alarm frontier" follows. On 390×844 the proof block ends at y≈636 and the first priority option ends at y≈763. The second option starts at y≈771 and ends at y≈856, so its last few pixels sit below the 844px fold.
- **Mobile check (`12`):** the headline, lede, proof, honest line, and the first priority option are fully visible in the first 844px; navigation is one row.
- Automated: 10 checks in the cold-test group (h1 text, named user, baseline, denominator, honest line + interval, three priority choices above the fold at desktop, proof block above the fold, verdict starts within the first screen, and both mobile fold assertions).

## Pass 2 — Every-element

| Control | Expected | Result |
| --- | --- | --- |
| Home priority options (3) | Check, verdict updates, `localStorage` saved | Pass (`misses` → S6 + 390 false alarms / 128 more than 262; `false-alarms` → comparison rule, partial + missing safety side; `balance` → S6, only complete pair) |
| Home "Clear priority" | Verdict returns to "No priority set", storage cleared | Pass |
| Home "Play the night" | Plays 9pm→6am with time + reading readout; toggles to Pause; Continue resumes; ends at 6:00 AM with "Replay the night"; trace dot visible; live region announces start, pause, continue, and finish | Pass (5.2 s run; mid-run readout matches `(PM|AM) · n.n mg/L`; `#trace-announce` carries the finished readout) |
| Home links (6 content + nav) | Navigate to real pages | Pass (all internal targets HTTP 200) |
| Frontier priority options (3) | Verdict, active-rule line, Figure 2 highlight + row, lab suggestion, URL `?priority=` | Pass (22 / 50 / 90 with exact counts 1-22, 13-11, 18-0) |
| Lab slider (ArrowLeft, ArrowRight, Home, End, pointer click) | Threshold readout, four counts, grid, chart, table current row, `aria-valuetext`, status text, snap button state all update and match `demoCounts(threshold)` | Pass (ArrowLeft 22→21 keeps 1 missed/22 false alarms; Home → 0 gives 0 missed, 20 caught, 80 false alarms, 0 quiet; ArrowRight from 0 → 1 gives 0 missed, 20 caught, 48 false alarms, 32 quiet; End → 100 gives 20 missed, 0 caught, 0 false alarms, 80 quiet; a pointer click on the track lands at 23 with 2 missed, 18 caught, 21 false alarms, 59 quiet and row 23 current; table row `aria-current` follows) |
| "Use suggested threshold" | Returns to suggestion and disables itself | Pass (21 → 22) |
| "Reset lab" | Returns to the suggested threshold, disables Snap, announces the reset | Pass (22; status text and `#lab-announce` both update) |
| "Reset to verified point" | Clears priority and lab, resets URL + storage, announces the verified point, moves focus to Figure 2 heading | Pass |
| Figure 2 / Figure 1 / Figure S1 / Figure 3 data tables (`<details>`) | Open and show accessible tables | Pass (Figure 2: 5 rows, 5 "Not in workspace" cells; Figure 1: 3 rows with units) |
| Decision table priority options (3) + Clear priority | Highlight column/card with text tag and note; URL sync | Pass (S6 → "Fits your priority"; comparison → "Fits on the recorded side · partial data" + partial note; clear → neutral) |
| Write-up table of contents (10 links) | Jump to section | Pass (link 7 sets `#part-7`) |
| "Play the night" under reduced motion | Instant final state at 6:00 AM, button "Replay the night" | Pass |

Dead controls or placeholder links: **none** (QA asserts every button has a text name, no `href="#"` or empty links, and every internal link returns HTTP 200).

## Pass 3 — State pass

| State | Where | Result |
| --- | --- | --- |
| Empty / no priority | Home verdict, Frontier active-rule line, Decision table note | Pass — designed neutral copy ("No priority set", "Reference point — S6 rule — both counts recorded (227 missed, 390 false alarms)") |
| Partial data | `Reduce false alarms` | Pass — "Partial fit", "missed low-oxygen nights are not in the workspace"; the comparison rule's safety side is never implied |
| Missing values | Decision table (7 cells), Figure 2 rails, Figure 3 (5 rows × 2 columns), cards (7 rows) | Pass — all read "Not in workspace" / "Source table required"; count pinned in QA and tests |
| Custom setting | Slider moved off suggestion | Pass — "Custom setting — the suggested threshold for this priority is 22." and snap button enabled |
| Suggested setting | Priority change or snap | Pass — "(applied)" in the weight note; snap button disabled |
| Saved / deep-linked | `?priority=false-alarms` on Frontier, `?priority=balance` on Decision table, reload after selection | Pass; invalid `?priority=bogus` falls back to neutral; home intentionally ignores URL priority and keeps the saved choice |
| Reset | Clear priority, Reset lab, Reset to verified point | Pass; verified status line and focus move |
| Completed | Home trace end state | Pass |
| Reduced motion | `prefers-reduced-motion: reduce` | Pass — trace jumps to final state; site CSS disables smooth scroll and transitions |
| Storage unavailable | `localStorage` getter throws before page scripts run | Pass — page loads with no errors and the priority control still updates the verdict |
| Loading / no-results / network error | Not applicable: static site, no async data, no external requests | External-request counter is 0 on every page at every viewport; no fake spinners exist |

## Pass 4 — Responsive

- **Viewports:** 1440×900 (desktop), 768×1024 (tablet), 390×844 (phone), 375×812 (small phone). 13 structural checks per page per viewport = 260, plus 10 SVG text-bounds checks at the two phone widths = **270**, all passing.
- **Per-page checks:** no console or page errors, no external requests, no failed requests, no horizontal overflow (≤ 1px), exactly one `h1`, no duplicate ids, 5 primary nav links with `aria-current="page"`, every input labeled, every button named, no empty links, every `role="img"` SVG has a resolving label, every table has a caption, `lang="en"`, skip link to `#main`, main landmark.
- **Visual review of captures:** desktop first screen (`01`), priority verdict (`02`), frontier top (`03`), Figure 2 (`04`), lab (`05`), lab table (`06`), decision table (`07`), Figures 1 and S1 (`08`, `09`), write-up top (`10`), Figure 3 (`11`); mobile first screen (`12`), mobile lab (`13`), mobile decision card (`14`), mobile Figure 1 (`15`); figure PNGs for Figures 1, 2, 3, S1; GIF frames at 50, 60, 80, 90.
- **Issues fixed in this pass:** D3, D4, D5, D9, D10, D11, D13. After fixes: mobile nav one row at 375/390; Figure 1 phone footnote fully visible; Figure 3 headers and status boxes clear of each other and of the panel edge; lab callout clear of the curve at all tested thresholds; decision table fits 1440 without inner horizontal scroll and becomes stacked cards at 390.

## Pass 5 — Keyboard and accessibility

- First Tab lands on "Skip to content"; Enter moves focus to `main` (asserted).
- Tab order reaches the nav, all three priority radios, links, and the trace button (asserted by 14 Tab presses).
- Radio group: Space selects; ArrowDown moves to the next priority (native group behavior, asserted); focus ring is a visible 3px solid outline after keyboard use (asserted via computed style).
- Slider: ArrowLeft changes 22→21 with counts, table row, `aria-valuetext`, status, and grid label all updating; Home jumps to 0; focus ring 3px solid after keyboard use (asserted).
- Reset moves focus to the Figure 2 heading (`.fig-title[tabindex="-1"]`) and announces the reset in a live region.
- Chart accessibility: every `role="img"` SVG has `aria-labelledby` ids that resolve inside the SVG; every figure has caption, "In words" summary, and a data table.
- Color is never the only cue: grid cells use fill + glyph (`×`) + border style + `title`; the priority highlight pairs color with a text tag ("Fits your priority", "Fits on the recorded side · partial data"); the current threshold row uses `aria-current` and a left bar; the "suggested" row has a text tag; chart series carry direct labels.
- Trace live region: `#trace-announce` (`role="status"`, `aria-live="polite"`) announces start, pause, resume, and finish once each, never every frame; QA asserts the region and its finished text.
- Mobile decision cards: `.dt-cards` is a labelled `role="group"`, so the five rule cards stay grouped for assistive technology (asserted in QA).
- Touch targets: nav links 44px, buttons ≥ 46px (or 42–44px small buttons), priority options ≈ 84px, slider track ≥ 24px (asserted at 390px).
- `prefers-reduced-motion` honored (trace jumps to final state; CSS disables smooth scroll/transitions).
- **Not verified:** an actual screen-reader session (VoiceOver/NVDA) was not run, and no manual audit by a person with assistive technology was performed. Semantics, names, labels, live regions, and focus order were checked programmatically and in DOM inspection only.

## Pass 6 — Number and claim pass

Automated audit: `npm run claims` → `deliverables/CLAIMS_AUDIT.md`.

- **Rendered pages:** all five pages, with every `<details>` table open, the home trace at its end state, each priority selector cycled through all three priorities, and page titles, meta descriptions, and SVG `<title>`/`<desc>`/`aria-label` text included; **0 unexpected** numeric tokens (the audit file records the exact token count for each run). Allowed vocabulary is recomputed on each run from `src/data/facts.ts`, `src/lib/derive.ts`, `src/data/illustrative.ts`, and `src/lib/frontier.ts`, plus a documented presentation list (axis ticks 0.4/0.8/1.2/1.6, 200/300/400; step numbers 01–04; SIL OFL 1.1).
- **Boundary year:** every "2025" mention on rendered pages and in docs sits beside a boundary word ("not", "never", "no", "nothing", "without"); a mention without one fails the audit.
- **Forbidden phrases:** 15 patterns, including paraphrases of persistence-win claims, pond-validation claims, and claims of one best rule; **0 un-negated hits**; 23 negated mentions, each a denial, a boundary rule, or a recording instruction, allowed only when a negation word sits in the same clause within the 70 characters before the match (e.g., "The physics model does not beat last night's minimum", "Never claim the physics model beats persistence", "Do not call the 112 USGS sites ponds or say the result is pond-validated"). Each is listed with its context in the audit file.
- **Runtime scan:** QA opens every page and checks 12 forbidden/hype patterns with the same clause-level negation rule, plus the 2025 boundary rule, on rendered text — 0 hits.
- **Docs:** every numeric token across `FACT_CARD.md`, `MODELING_WRITEUP.md`, `DEVPOST_PACKET.md`, `QA_LOG.md`, `VIDEO_SCRIPT.md`, and `README.md` is either in the product vocabulary or a doc-only number (dates, viewports, pixel dimensions, local ports, tool versions, honest counts) scoped to the specific documents allowed to use it in `DOC_ALLOW` inside `scripts/claims-audit.ts`; the audit report lists each doc-only number with its reason and allowed documents — **0 unexpected**.
- **Thumbnail:** normalized DOM text of `deliverables/thumbnail-source.html` equals the five allowed strings joined in order — **exact match**; the PNG is 1536×1024.
- Manual checklist of 16 judge-facing claim patterns is included in `CLAIMS_AUDIT.md` (baseline named in the same sentence, ours-first ordering, interval not mis-rounded, comparison rule never renamed, MAE never alone, no invented values).

## Pass 7 — Adversary pass

| Skeptical judge question | Response (product, copy, or disclosure) |
| --- | --- |
| "Why is this not just a dashboard?" | It is five addressable pages with distinct jobs, not a card grid. The first screen ends in a decision control; choosing a priority changes the verdict, the highlighted rule, the Figure 2 row, the decision-table column/card, and the lab suggestion. No login, no settings, no generic analytics. |
| "Why should I trust the 64%?" | Baseline named in the same sentence (two-point current practice), denominator in the same block (6,387 test nights, 56 unseen sites, 2024), bars from zero, and the same chart shows the comparison the physics model loses. |
| "What baseline did you hide?" | None in the workspace: two-point current practice (1.499 mg/L) and last night's minimum (0.508 mg/L) are both shown; the losing comparison gets its own panel, figure caption, and write-up subsection. |
| "The interval −13.9% to +1.3% doesn't contain +6.1% worse. Did you make a mistake?" | Disclosed in the Figure 1 annotation, caption, write-up §6, packet §12, and FACT_CARD. The site shows the interval exactly as recorded, marks zero, shows the point estimate separately, and attaches no confidence label. Flagged as open item 4. |
| "Where is the sensitivity analysis the rubric asks for?" | The record names five dimensions; the table is not in the workspace. Figure 3 and write-up §7 show the required structure with "Source table required" and plot nothing. Flagged as open item 2 rather than invented. |
| "Is the threshold slider real data?" | No. It is labeled illustrative/synthetic/not USGS data in the lab badge, intro, chart note, grid note, table caption, home curve card, and the GIF caption. It is separated from the verified section and never claims to estimate a real rule's curve. |
| "S6 has the fewest missed nights — why not just crown S6?" | Because it also has the most recorded false alarms (390 vs 262 for the comparison rule; +128, about +49%), and because the comparison rule's missed-night count is missing. The site calls S6 a fit only for the missed-nights priority and states its cost in the same verdict. |
| "What happens with real users or real ponds?" | Nothing here is pond-validated: the 112 sites are USGS rivers, lakes, or monitoring sites. No user testing, pond outcomes, costs, or interviews are claimed. The site is a decision aid, not a controller, and says so on the home boundary band, in the footer, and in write-up §9. |
| "Which screenshot or artifact proves the interaction actually works?" | `05` + `06` (lab at 22 with synced counts and table row), the 7.3-second GIF (slider 50→90→50 with counts 7→18 missed, 11→0 false alarms), `13` (mobile lab), `07`/`14` (priority highlight with text tag), and the 380 QA checks including reset, keyboard, pointer, deep-link, and reduced-motion states. |
| "Could a manager misuse this?" | It could be over-trusted if a reader mistakes it for pond validation. Mitigations: "Not ponds / not today / not a controller / not a leaderboard" band on the home page, footer boundary on every page, responsible-use bullets in write-up §9, and explicit "not pond validation" in the packet. |

Strongest remaining objection (disclosed, not fixable in this workspace): **the entry cannot show sensitivity results or a complete decision table until the project record supplies the missing counts and sensitivity table.** The product turns those gaps into visible, labeled states instead of hiding them.

## Pass 8 — Packet pass

- **Deliverable inventory (captured by `scripts/deliverables.ts`, 21 files + 8 figure SVGs + `figure-data.json`):**
  - Thumbnail: `thumbnail-9pm-aerator-call.png` — 1536×1024, 3:2; transcript diff exact against the five allowed strings; safe margins verified programmatically (all blocks inside 60px margins, no inner overflow, three fonts loaded).
  - Figures: `figure-1-mae-by-rule`, `figure-2-operating-points`, `figure-3-sensitivity-structure`, `figure-s1-decision-counts` — each as `.svg`, `-narrow.svg` (checked for `xmlns`, `role="img"`, `aria-labelledby`, `<title>`, `<desc>`), and 2× `.png` (2140px wide for the 1124px cards; 1394px for the narrower Figure 3 column).
  - Screenshots: 15 files, dimensions listed in the capture log (`01`–`11` desktop; `12`–`15` mobile at 2×), every one opened and inspected after the final capture.
  - GIF: `frontier-threshold-slider.gif` — 1000×766, 73 frames at 10 fps, 7.3 s, 268 KB, clean loop; caption bar inside the frames states the illustrative nature and the 50→90→50 counts.
- **Docs:** `DEVPOST_PACKET.md` long description has exactly **13 required headings** (Inspiration / the decision → Closing decision line), plus title, tagline, 51-word pitch, Built With, data/source/license credits, AI-use disclosure, screenshot list with captions, thumbnail filename, GIF/video plan, blocked-deploy note with exact steps, repository local path, test count, rubric map, claim checklist, open items, and Aaron's submission checklist. `MODELING_WRITEUP.md` mirrors `src/content/writeup.md`. `README.md` lists run/test/build commands, ports, env var (`FFMPEG` optional), and deploy steps.
- **Spelling and numbers:** claims audit scanned every doc; the only non-product numbers are listed with reasons. No spelling errors were observed in the final read-through of the packet, screenshot captions, or thumbnail.
- **Open items carried into the packet:** nine items in §12, including the comparison-rule identity, sensitivity values, cutoff/thresholds, interval definition, preregistration status, USGS citation, formula confirmation, AI disclosure confirmation, and deploy/publish steps.

## Not verified / residual risks

1. **Human review.** All visual inspection was done by the AI builder on captured PNGs. Aaron has not yet reviewed the final thumbnail, screenshots, GIF, or packet.
2. **Browsers and devices.** Testing used Playwright Chromium only. Safari, Firefox, iOS, and Android were not exercised.
3. **Screen readers.** No VoiceOver/NVDA session; accessibility checks are programmatic and structural.
4. **Live deployment.** No URL exists yet; nothing was uploaded or published. The first live check happens at Aaron's deploy step.
5. **Record completeness.** Comparison-rule identity, sensitivity values, numeric cutoff/thresholds, interval definition, and USGS citation remain open (FACT_CARD §4, packet §12). If any fact changes, re-run `npm test && npm run build && npm run qa && npm run claims && npm run figures && npm run deliverables`.
