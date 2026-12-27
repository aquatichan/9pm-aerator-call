# Claims and numbers audit — The 9pm Aerator Call

Generated: 2026-12-27 by `scripts/claims-audit.ts` (`npm run claims`).

**Result: PASS** — 0 unexpected numeric tokens on rendered pages, 0 unexpected numeric tokens in docs, 0 un-negated forbidden phrases (23 negated mentions explained below), thumbnail text exact match.

## Method

- **Rendered pages.** All five pages are loaded in Chromium at 1440×900. Every `<details>` table is opened, the home trace is advanced to its final readout, and each page that has a priority selector is cycled through all three priorities so every verdict state (verdict card, active-rule line, decision-table note) is scanned. The scanned text includes visible text, `<title>`, the meta description, and every SVG `<title>`, `<desc>`, and `aria-label` (including phone-only SVGs). Every numeric token must belong to one of four computed categories: verified facts from `src/data/facts.ts`, transparent arithmetic restatements from `src/lib/derive.ts`, illustrative values computed from `src/data/illustrative.ts` and `src/lib/frontier.ts`, or the documented chart-axis/numbering list below. The allowed sets are recomputed from the data modules on every run.
- **Docs.** `FACT_CARD.md`, `deliverables/MODELING_WRITEUP.md`, `deliverables/DEVPOST_PACKET.md`, `deliverables/QA_LOG.md`, `deliverables/VIDEO_SCRIPT.md`, and `README.md` are scanned the same way. Numbers that are not product claims (dates, viewports, ports, tool versions, honest test counts) must be allowed in that specific document by `DOC_ALLOW` in `scripts/claims-audit.ts`; the table below lists every doc-only number used and where it is allowed.
- **Forbidden phrases.** Claim patterns and their common paraphrases (for example “outperforms persistence”, “better than last night”, “tested in ponds”, “clear winner”) run over every rendered page and every doc. A mention counts as negated only when a negation word appears in the same clause within the 70 characters before it; negated mentions are listed individually so a reviewer can confirm each is a denial, a boundary rule, or a recording instruction.
- **Thumbnail.** The visible text of `deliverables/thumbnail-source.html` is extracted in Chromium, whitespace-normalized, and compared for exact equality with the allowed text from `FACT_CARD.md` §8.

## Allowed numeric vocabulary on rendered pages

| Category | Distinct tokens | Tokens |
| --- | --- | --- |
| Verified facts (FACT_CARD.md) | 17 of 17 | `112`, `56`, `6387`, `2024`, `0.539`, `0.508`, `1.499`, `6.1`, `13.9`, `1.3`, `64`, `352`, `276`, `227`, `390`, `262`, `7` |
| Transparent arithmetic restatements (src/lib/derive.ts) | 20 of 26 | `112`, `56`, `6387`, `2024`, `0.539`, `0.508`, `1.499`, `6.1`, `13.9`, `1.3`, `64`, `352`, `276`, `227`, `390`, `262`, `49`, `125`, `128`, `2.78` |
| Illustrative demo / hero curve (computed from src/data/illustrative.ts) | 46 of 107 | `100`, `0`, `20`, `80`, `90`, `2`, `18`, `4`, `16`, `3`, `77`, `70`, `7`, `13`, `6`, `74`, `60`, `10`, `8`, `72`, `50`, `11`, `69`, `40`, `15`, `5`, `65`, `30`, `17`, `62`, `19`, `1`, `23`, `57`, `31`, `49`, `22`, `58`, `7.6`, `2.62`, `2.7`, `9`, `00`, `6.1`, `12`, `3.0` |
| Chart axis ticks, numbering, licence (documented presentation values) | 12 of 13 | `0`, `200`, `300`, `400`, `0.4`, `0.8`, `1.2`, `1.6`, `01`, `02`, `03`, `1.1` |
| Boundary statements (2025 explicitly excluded) | 1 of 1 | `2025` |

Rendered pages contain **76 distinct numeric tokens** and **0 unexpected tokens**.

Every occurrence of `2025` (5 on rendered pages) sits next to a boundary word (“not”, “never”, “no”, “nothing”, “without”); any mention without one would be listed as unexpected.

### Axis ticks, numbering and licence values (presentation)

| Token | Reason |
| --- | --- |
| `0` | Zero baseline / axis origin |
| `200` | Figure 2 missed-nights axis tick |
| `300` | Figure 2 missed-nights axis tick |
| `400` | Figure 2 missed-nights axis tick (axis maximum) |
| `0.4` | Figure 1 MAE axis tick (0–1.6 mg/L, step 0.4) |
| `0.8` | Figure 1 MAE axis tick |
| `1.2` | Figure 1 MAE axis tick |
| `1.6` | Figure 1 MAE axis tick (axis maximum) |
| `01` | Step / option number 01 |
| `02` | Step / option number 02 |
| `03` | Step / option number 03 |
| `04` | Step / option number 04 |
| `1.1` | SIL Open Font License 1.1 (Fontsource typefaces) |

## Docs numeric audit

Scanned 6 documents (all present): **132 distinct tokens, 0 unexpected**.

### Doc-only numbers used (each allowed only in the listed documents)

| Token | Reason | Allowed in |
| --- | --- | --- |
| `0.1` | Local loopback address fragment 127.0.0.1 | `README.md` |
| `1.66` | Playwright 1.66.1 version | `DEVPOST_PACKET.md`, `QA_LOG.md` |
| `2.0` | Apache-2.0 license version (TypeScript, Playwright) | `DEVPOST_PACKET.md`, `QA_LOG.md` |
| `05` | Screenshot 05 file number (05-frontier-desktop-lab.png) | `DEVPOST_PACKET.md`, `VIDEO_SCRIPT.md`, `QA_LOG.md` |
| `06` | Screenshot 06 file number (06-frontier-desktop-lab-table.png) | `DEVPOST_PACKET.md`, `QA_LOG.md` |
| `07` | Screenshot 07 file number (07-decision-desktop-priority-misses.png) | `DEVPOST_PACKET.md`, `VIDEO_SCRIPT.md`, `QA_LOG.md` |
| `09` | Screenshot 09 file number (09-evidence-desktop-decision-counts.png) | `DEVPOST_PACKET.md`, `QA_LOG.md` |
| `14` | FACT_CARD quotation of a forbidden rounded interval; QA defect D14; screenshot 14 file number | `FACT_CARD.md`, `QA_LOG.md`, `DEVPOST_PACKET.md` |
| `21` | Deliverable files captured by scripts/deliverables.ts | `DEVPOST_PACKET.md`, `QA_LOG.md`, `README.md` |
| `24` | Minimum slider track height in px (touch check) | `QA_LOG.md` |
| `25` | Rubric points label in the rubric mapping | `DEVPOST_PACKET.md`, `FACT_CARD.md` |
| `26` | Packet freeze date (December 26, 2026); also Node 26 runtime | `FACT_CARD.md`, `DEVPOST_PACKET.md`, `QA_LOG.md`, `README.md` |
| `26.3` | Node 26.3.0 version used for QA | `QA_LOG.md` |
| `27` | Deadline date, December 27, 2026 | `FACT_CARD.md`, `DEVPOST_PACKET.md`, `QA_LOG.md` |
| `32` | Illustrative demo quiet nights at threshold 1 quoted in QA log (demoCounts(1)) | `QA_LOG.md` |
| `33` | QA checks in the frontier interaction group | `QA_LOG.md` |
| `42` | Old incorrect test expectation quoted in defect D14 | `QA_LOG.md` |
| `44` | Touch-target floor in px (44px) | `DEVPOST_PACKET.md`, `QA_LOG.md` |
| `46` | Video script timestamp 0:46; measured button height in px (QA log) | `VIDEO_SCRIPT.md`, `DEVPOST_PACKET.md`, `QA_LOG.md` |
| `48` | Illustrative demo false alarms at threshold 1 quoted in QA log (demoCounts(1)) | `QA_LOG.md` |
| `51` | Word count of the 50-word pitch (51 words) | `QA_LOG.md` |
| `59` | Illustrative demo quiet nights at threshold 23 quoted in QA log (demoCounts(23)) | `QA_LOG.md` |
| `73` | Frames in the 10 fps GIF | `QA_LOG.md` |
| `75` | Optional video length in seconds | `VIDEO_SCRIPT.md`, `QA_LOG.md`, `DEVPOST_PACKET.md` |
| `84` | Measured priority option height in px | `QA_LOG.md` |
| `127.0` | Local loopback address 127.0.0.1 in README commands | `README.md` |
| `135` | Measured hero headline size in px (cold-test pass) | `QA_LOG.md` |
| `260` | QA layout/semantics checks before the phone-only SVG bounds checks (20 pages × 13) | `QA_LOG.md` |
| `268` | GIF file size in KB | `QA_LOG.md` |
| `270` | QA layout/semantics checks including the 10 phone SVG bounds checks | `QA_LOG.md` |
| `320` | Mobile lab card width in CSS px (320px at 390 viewport) | `DEVPOST_PACKET.md` |
| `375` | Small-mobile test viewport width | `QA_LOG.md` |
| `380` | Playwright QA checks (honest count, deliverables/qa-report.json) | `QA_LOG.md`, `DEVPOST_PACKET.md` |
| `636` | Measured y-position where the proof block ends at 390×844 | `QA_LOG.md` |
| `720` | Figure 3 status column x-coordinate in the 900-unit wide SVG | `QA_LOG.md` |
| `763` | Measured y-position where the first priority option ends at 390×844 | `QA_LOG.md` |
| `766` | GIF height in pixels | `DEVPOST_PACKET.md`, `QA_LOG.md` |
| `768` | Tablet test viewport width | `QA_LOG.md` |
| `771` | Measured y-position where the second priority option starts at 390×844 | `QA_LOG.md` |
| `812` | Small-mobile test viewport height | `QA_LOG.md` |
| `844` | Mobile capture viewport height | `QA_LOG.md`, `DEVPOST_PACKET.md` |
| `845` | Measured y-position where the priority selector ends at 1440×900 | `QA_LOG.md` |
| `856` | Measured y-position where the second priority option ends at 390×844 | `QA_LOG.md` |
| `857` | Measured y-position where the verdict card starts at 1440×900 | `QA_LOG.md` |
| `900` | Desktop capture viewport height | `QA_LOG.md`, `DEVPOST_PACKET.md` |
| `1000` | GIF width in pixels | `DEVPOST_PACKET.md`, `QA_LOG.md` |
| `1024` | Thumbnail height; tablet viewport height | `DEVPOST_PACKET.md`, `QA_LOG.md` |
| `1124` | Figure card CSS width at 1440 viewport | `QA_LOG.md` |
| `1394` | Figure 3 PNG width (751 viewport at 2× minus padding) | `QA_LOG.md` |
| `1440` | Desktop capture viewport width | `QA_LOG.md`, `DEVPOST_PACKET.md` |
| `1536` | Thumbnail width (3:2, 1536×1024) | `DEVPOST_PACKET.md`, `QA_LOG.md` |
| `2026` | Submission year (December 26–27, 2026) | `FACT_CARD.md`, `DEVPOST_PACKET.md`, `QA_LOG.md`, `VIDEO_SCRIPT.md` |
| `2140` | Figure 1 / S1 PNG width at 2× (1124 viewport) | `QA_LOG.md` |
| `4180` | Dedicated Vite preview port (vite.config.ts) | `README.md` |
| `4181` | QA preview port (scripts/qa.ts) | `README.md` |
| `5180` | Dedicated Vite dev port (vite.config.ts) | `README.md` |

Every doc number outside the product vocabulary is a date, viewport/pixel dimension, local port, tool version, or an honest count of tests, checks, files, headings, or rubric points. None is a product claim.

## Forbidden phrase scan

| Pattern | Why it is forbidden | Un-negated hits | Negated mentions (allowed) |
| --- | --- | --- | --- |
| `beats? persistence` | claims the physics model beats persistence | 0 | 4 |
| `beats? last night` | claims the physics model beats last night’s minimum | 0 | 4 |
| `(?:beat\|beats\|beating\|outperform\|outperforms\|surpass\|surpasses\|tops?\|better than\|lower error than\|more accurate than)[ \t]+(?:the[ \t]+)?(?:persistence\|last[\s-]night(?:'s)?)` | paraphrase that claims the physics model beats persistence or last night’s minimum | 0 | 8 |
| `(?:persistence\|last[\s-]night(?:'s)?\s+minimum)[^.!?\n]{0,40}\b(?:is\|was)\s+(?:beaten\|outperformed\|surpassed)\b` | claims persistence is beaten | 0 | 0 |
| `pond[- ]validated\|validated (in\|on) (real )?ponds` | claims pond validation | 0 | 3 |
| `\b(?:proven\|confirmed\|tested\|works?)\s+(?:in\|on)\s+(?:real\s+)?ponds\b\|pond[- ]proven` | claims pond-proven performance | 0 | 0 |
| `field[- ]validated` | claims field validation | 0 | 0 |
| `95% confidence` | unverified 95% confidence level | 0 | 0 |
| `confidence interval of 95` | unverified confidence level | 0 | 0 |
| `\bAI[- ]powered\b` | calls the rule-based product AI | 0 | 0 |
| `\b(revolutionary\|game[- ]chang\w*\|seamless\w*\|state[- ]of[- ]the[- ]art\|cutting[- ]edge)\b` | generic hype word | 0 | 0 |
| `\b(delve\|leverage)\b` | AI filler word | 0 | 0 |
| `\bguarantee[sd]?\b` | unsupported guarantee | 0 | 0 |
| `live forecast (gives\|shows\|says\|tells)` | treats a backtest as today’s forecast | 0 | 0 |
| `universal winner\|\b(clear winner\|undisputed\|unbeatable)\b` | claims a universal winner | 0 | 4 |

Negated mentions (each is a denial, a boundary rule, or a recording instruction — never a claim):

- **Decision table** — claims the physics model beats last night’s minimum: …sus two-point current practice, but it does not beat last night’s minimum. You want the lowest average error re…
- **Decision table** — paraphrase that claims the physics model beats persistence or last night’s minimum: …sus two-point current practice, but it does not beat last night’s minimum. You want the lowest average error re…
- **Decision table** — claims a universal winner: …d record points to for your choice. It is not a universal winner: read its cost in the same table. WHAT MATTERS…
- **Write-up** — claims the physics model beats last night’s minimum: …the physics model’s. The physics model does not beat last night’s minimum. Persistence has the lowest recorded …
- **Write-up** — paraphrase that claims the physics model beats persistence or last night’s minimum: …the physics model’s. The physics model does not beat last night’s minimum. Persistence has the lowest recorded …
- **FACT_CARD.md** — claims the physics model beats persistence: …rbidden claims - Never claim the physics model beats persistence or last night's minimum. It does not: 0.539 vs …
- **FACT_CARD.md** — paraphrase that claims the physics model beats persistence or last night’s minimum: …rbidden claims - Never claim the physics model beats persistence or last night's minimum. It does not: 0.539 vs …
- **FACT_CARD.md** — claims a universal winner: …arning model is running here. - Never present a universal winner. MAE points to persistence; missed nights point…
- **deliverables/MODELING_WRITEUP.md** — claims the physics model beats last night’s minimum: …hysics model’s. 2. **The physics model does not beat last night’s minimum.** Persistence has the lowest recorde…
- **deliverables/MODELING_WRITEUP.md** — paraphrase that claims the physics model beats persistence or last night’s minimum: …hysics model’s. 2. **The physics model does not beat last night’s minimum.** Persistence has the lowest recorde…
- **deliverables/DEVPOST_PACKET.md** — claims a universal winner: …tablish pond performance, a live forecast, or a universal winner: every rule has at least one missing count, and…
- **deliverables/DEVPOST_PACKET.md** — claims a universal winner: … and alarm fatigue are different objectives; no universal winner | Write-up §1, §3, §4, §8; Decision table; home…
- **deliverables/QA_LOG.md** — claims the physics model beats persistence: …ight's minimum", "Never claim the physics model beats persistence", "Do not call the 112 USGS sites ponds or say …
- **deliverables/QA_LOG.md** — claims the physics model beats last night’s minimum: …re the match (e.g., "The physics model does not beat last night's minimum", "Never claim the physics model beat…
- **deliverables/QA_LOG.md** — paraphrase that claims the physics model beats persistence or last night’s minimum: …re the match (e.g., "The physics model does not beat last night's minimum", "Never claim the physics model beats …
- **deliverables/QA_LOG.md** — paraphrase that claims the physics model beats persistence or last night’s minimum: …ight's minimum", "Never claim the physics model beats persistence", "Do not call the 112 USGS sites ponds or say …
- **deliverables/QA_LOG.md** — claims pond validation: …l the 112 USGS sites ponds or say the result is pond-validated"). Each is listed with its context in the audit…
- **deliverables/QA_LOG.md** — claims pond validation: …th real users or real ponds?" | Nothing here is pond-validated: the 112 sites are USGS rivers, lakes, or monit…
- **deliverables/VIDEO_SCRIPT.md** — claims the physics model beats persistence: …not say or show - Do not say the physics model beats persistence or last night's minimum. - Do not call the 112 …
- **deliverables/VIDEO_SCRIPT.md** — paraphrase that claims the physics model beats persistence or last night’s minimum: …not say or show - Do not say the physics model beats persistence or last night's minimum. - Do not call the 112 …
- **deliverables/VIDEO_SCRIPT.md** — claims pond validation: …l the 112 USGS sites ponds or say the result is pond-validated. - Do not call the threshold lab live, real, or…
- **README.md** — claims the physics model beats persistence: …tor controller. - Never claim the physics model beats persistence. Its MAE is 0.539 mg/L versus 0.508 mg/L (6.1% …
- **README.md** — paraphrase that claims the physics model beats persistence or last night’s minimum: …tor controller. - Never claim the physics model beats persistence. Its MAE is 0.539 mg/L versus 0.508 mg/L (6.1% …

Note: the QA harness (`scripts/qa.ts`) separately checks every rendered page for the same claim paraphrases at runtime, and checks every sentence containing "2025" for a negation or boundary word.

## Thumbnail transcription diff

File: `deliverables/thumbnail-9pm-aerator-call.png` (present), source: `deliverables/thumbnail-source.html`.

| # | Allowed string (FACT_CARD §8) | In rendered thumbnail |
| --- | --- | --- |
| 1 | The 9pm Aerator Call | yes |
| 2 | Run the aerator tonight? | yes |
| 3 | 64% | yes |
| 4 | lower error than current practice | yes |
| 5 | Last night's minimum still wins — we show when | yes |

Rendered thumbnail text (normalized): "The 9pm Aerator Call Run the aerator tonight? 64% lower error than current practice Last night's minimum still wins — we show when"

Exact match with the allowed text: **PASS**. No other words, numbers, URLs, or logos appear.

## Judge-facing claim checklist (manual review against FACT_CARD.md)

| Claim or pattern | Where | Verdict |
| --- | --- | --- |
| "64% lower error than two-point current practice" always names the baseline; MAE values 0.539 vs 1.499 mg/L shown with denominator 6,387 test nights, 56 unseen sites, 2024 | Home proof block, Figure 1, write-up §6, packet | Pass — baseline and denominator in the same visual block or sentence |
| "Last night’s minimum still wins on error" appears next to the 64% result; 6.1% worse with reported interval −13.9% to +1.3% (includes zero) and no confidence-level claim | Home proof block, Figure 1, write-up §6, packet | Pass |
| "Ours first" ordering for versus statistics (physics model first, comparison second) | Decision table columns, Figure 1, write-up tables | Pass |
| Interval written −13.9% to +1.3% (not rounded to "about −14% to 0") | Everywhere | Pass |
| Missed nights always paired with denominator (of 6,387 test nights) and never used as a rate among low-oxygen nights | Evidence, decision table, write-up | Pass |
| Comparison rule is labeled "Comparison rule (project record)" everywhere; its name/definition are stated as unverified | Decision table, Figure 2, lab notes, write-up, packet | Pass |
| Missing values shown as "Not in workspace", never estimated | Decision table, Figure 2, Figure 3, write-up | Pass |
| S6 = 9pm value minus 7-night average drop | Rules data, write-up §4 | Pass |
| Sensitivity over k, R, history, cooling, altitude has no values; structure only; "Source table required" | Figure 3, write-up §7 | Pass |
| USGS sites described as rivers/lakes/monitoring sites, not ponds; no pond validation | Boundary band, footer, evidence, write-up §9, packet | Pass |
| No PSI dataset, no 2025 data; historical backtest not a live forecast | Boundary band, write-up §5/§9, evidence "does not establish" list | Pass |
| Threshold lab and hero curve labeled illustrative / synthetic / not USGS data at the point of use, and labels persist after interaction | Frontier lab (badge, chart note, grid note, table caption), home curve card | Pass — verified in `scripts/qa.ts` after slider interaction |
| No universal winner; each priority points to a different leader, two of them partial or with a stated cost | Decision table, home verdicts, write-up §6/§8 | Pass |
| No invented pond outcomes, fish losses, costs, site names, thresholds, or interviews | Whole repository | Pass — none present |
| No authoring to-dos on public pages; unknowns are stated as limits ("Not verified here", "Not in workspace") | Write-up, Figure 3, comparison-rule definition | Pass — QA checks the write-up text |
| AI-use disclosure says AI helped draft code/tests/figures/copy under Aaron’s direction; no AI in runtime | Write-up §10, packet, README | Pass |

## Open items that cannot be audited automatically (Aaron / Muse)

1. Name, definition, and missed-night count of the "comparison rule in the project record".
2. Sensitivity values over k, R, history, cooling, and altitude (Figure 3 structure is ready).
3. Numeric low-oxygen cutoff and each rule’s alarm threshold / predicted values at the operating point.
4. Definition, confidence level, and centering of the reported interval −13.9% to +1.3%.
5. USGS dataset title, DOI, access date, and license; whether the evaluation plan was preregistered.
6. Confirmation that the line-by-line oxygen-budget formula matches the project code.

These items are marked "Not in workspace", "Source table required", or "Not verified here" in the product and listed for Aaron and Muse in packet §12; none is filled with an estimate.
