# Claims and numbers audit — The 9pm Aerator Call

Generated: 2026-12-27 by `scripts/claims-audit.ts` (`npm run claims`).

**Result: PASS** — 0 unexpected numeric tokens on rendered pages, 0 unexpected numeric tokens in docs, 0 un-negated forbidden phrases (15 negated mentions explained below), thumbnail text exact match.

## Method

- **Rendered pages.** All five pages are loaded in Chromium at 1440×900, every `<details>` table is opened, and the home page trace is advanced to its final readout. Every numeric token in the rendered text is extracted and must belong to one of four computed categories: verified facts from `src/data/facts.ts`, transparent arithmetic restatements from `src/lib/derive.ts`, illustrative values computed from `src/data/illustrative.ts` and `src/lib/frontier.ts`, or the documented chart-axis/numbering list below. Nothing is hard-coded twice: the allowed sets are recomputed from the data modules on every run.
- **Docs.** `FACT_CARD.md`, `deliverables/MODELING_WRITEUP.md`, `deliverables/DEVPOST_PACKET.md`, `deliverables/QA_LOG.md`, `deliverables/VIDEO_SCRIPT.md`, and `README.md` are scanned the same way. Numbers that are not product claims (dates, viewports, ports, tool versions, honest test counts) must still be listed with a reason in `DOC_ALLOW` inside `scripts/claims-audit.ts`.
- **Forbidden phrases.** A phrase list runs over every rendered page and every doc (see table below).
- **Thumbnail.** The visible text of `deliverables/thumbnail-source.html` is extracted in Chromium, whitespace-normalized, and compared for exact equality with the allowed text from `FACT_CARD.md` §8.

## Allowed numeric vocabulary on rendered pages

| Category | Distinct tokens | Tokens |
| --- | --- | --- |
| Verified facts (FACT_CARD.md) | 17 of 17 | `112`, `56`, `6387`, `2024`, `0.539`, `0.508`, `1.499`, `6.1`, `13.9`, `1.3`, `64`, `352`, `276`, `227`, `390`, `262`, `7` |
| Transparent arithmetic restatements (src/lib/derive.ts) | 20 of 26 | `112`, `56`, `6387`, `2024`, `0.539`, `0.508`, `1.499`, `6.1`, `13.9`, `1.3`, `64`, `352`, `276`, `227`, `390`, `262`, `49`, `125`, `128`, `2.78` |
| Illustrative demo / hero curve (computed from src/data/illustrative.ts) | 45 of 107 | `100`, `0`, `20`, `80`, `90`, `2`, `18`, `4`, `16`, `3`, `77`, `70`, `7`, `13`, `6`, `74`, `60`, `10`, `8`, `72`, `50`, `11`, `69`, `40`, `15`, `5`, `65`, `30`, `17`, `62`, `19`, `1`, `23`, `57`, `31`, `49`, `22`, `58`, `7.6`, `2.7`, `9`, `00`, `6.1`, `12`, `3.0` |
| Chart axis ticks, numbering, licence (documented presentation values) | 12 of 13 | `0`, `200`, `300`, `400`, `0.4`, `0.8`, `1.2`, `1.6`, `01`, `02`, `03`, `1.1` |
| Boundary statements (2025 explicitly excluded) | 1 of 1 | `2025` |

Rendered pages contain **75 distinct numeric tokens** and **0 unexpected tokens**.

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

Scanned 6 documents (all present): **124 distinct tokens, 0 unexpected**.

Every doc number outside the product vocabulary is a date, viewport/pixel dimension, local port, tool version, or an honest count of tests, checks, files, headings, or rubric points. They are listed in `DOC_ALLOW` in `scripts/claims-audit.ts` with a reason.

## Forbidden phrase scan

| Pattern | Why it is forbidden | Un-negated hits | Negated mentions (allowed) |
| --- | --- | --- | --- |
| `beats? persistence` | claims the physics model beats persistence | 0 | 4 |
| `beats? last night` | claims the physics model beats last night’s minimum | 0 | 4 |
| `beat(s)? the last-night` | claims the physics model beats persistence | 0 | 4 |
| `pond[- ]validated` | claims pond validation | 0 | 3 |
| `field[- ]validated` | claims field validation | 0 | 0 |
| `validated (in\|on) ponds` | claims pond validation | 0 | 3 |
| `95% confidence` | unverified 95% confidence level | 0 | 0 |
| `confidence interval of 95` | unverified confidence level | 0 | 0 |
| `\bAI[- ]powered\b` | calls the rule-based product AI | 0 | 0 |
| `\b(revolutionary\|game[- ]chang\w*\|seamless\w*\|state[- ]of[- ]the[- ]art\|cutting[- ]edge)\b` | generic hype word | 0 | 0 |
| `\b(delve\|leverage)\b` | AI filler word | 0 | 0 |
| `\bguarantee[sd]?\b` | unsupported guarantee | 0 | 0 |
| `live forecast (gives\|shows\|says\|tells)` | treats a backtest as today’s forecast | 0 | 0 |
| `universal winner` | claims a universal winner | 0 | 4 |

Negated mentions (each is a denial, a boundary rule, or a recording instruction — never a claim):

- **Decision table** — claims the physics model beats last night’s minimum: …sus two-point current practice, but it does not beat last night’s minimum. You want the lowest average error re…
- **Decision table** — claims a universal winner: …d record points to for your choice. It is not a universal winner: read its cost in the same table. WHAT MATTERS…
- **Write-up** — claims the physics model beats last night’s minimum: …the physics model’s. The physics model does not beat last night’s minimum. Persistence has the lowest recorded …
- **FACT_CARD.md** — claims the physics model beats persistence: …rbidden claims - Never claim the physics model beats persistence or last night's minimum. It does not: 0.539 vs …
- **FACT_CARD.md** — claims a universal winner: …arning model is running here. - Never present a universal winner. MAE points to persistence; missed nights point…
- **deliverables/MODELING_WRITEUP.md** — claims the physics model beats last night’s minimum: …hysics model’s. 2. **The physics model does not beat last night’s minimum.** Persistence has the lowest recorde…
- **deliverables/DEVPOST_PACKET.md** — claims a universal winner: …tablish pond performance, a live forecast, or a universal winner: every rule has at least one missing count, and…
- **deliverables/DEVPOST_PACKET.md** — claims a universal winner: … and alarm fatigue are different objectives; no universal winner | Write-up §1, §3, §4, §8; Decision table; home…
- **deliverables/QA_LOG.md** — claims the physics model beats persistence: …ight's minimum", "Never claim the physics model beats persistence", "Do not call the 112 USGS sites ponds or say …
- **deliverables/QA_LOG.md** — claims the physics model beats last night’s minimum: … instruction (e.g., "The physics model does not beat last night's minimum", "Never claim the physics model beat…
- **deliverables/QA_LOG.md** — claims pond validation: …l the 112 USGS sites ponds or say the result is pond-validated"). Each is listed with its context in the audit…
- **deliverables/QA_LOG.md** — claims pond validation: …th real users or real ponds?" | Nothing here is pond-validated: the 112 sites are USGS rivers, lakes, or monit…
- **deliverables/VIDEO_SCRIPT.md** — claims the physics model beats persistence: …not say or show - Do not say the physics model beats persistence or last night's minimum. - Do not call the 112 …
- **deliverables/VIDEO_SCRIPT.md** — claims pond validation: …l the 112 USGS sites ponds or say the result is pond-validated. - Do not call the threshold lab live, real, or…
- **README.md** — claims the physics model beats persistence: …tor controller. - Never claim the physics model beats persistence. Its MAE is 0.539 mg/L versus 0.508 mg/L (6.1% …

Note: the QA harness (`scripts/qa.ts`) separately checks every sentence containing "2025" on the rendered pages for a negation or boundary word, and checks the evidence page text for the same forbidden phrases at runtime.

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
| USGS sites described as rivers/lakes/monitoring sites, not ponds; no pond validation | Home boundary band, footer, evidence, write-up §9, packet | Pass |
| No PSI dataset, no 2025 data; historical backtest not a live forecast | Boundary band, write-up §5/§9, evidence "does not establish" list | Pass |
| Threshold lab and hero curve labeled illustrative / synthetic / not USGS data at the point of use, and labels persist after interaction | Frontier lab (badge, chart note, grid note, table caption), home curve card | Pass — verified in `scripts/qa.ts` after slider interaction |
| No universal winner; each priority points to a different leader, two of them partial or with a stated cost | Decision table, home verdicts, write-up §6/§8 | Pass |
| No invented pond outcomes, fish losses, costs, site names, thresholds, or interviews | Whole repository | Pass — none present |
| AI-use disclosure says AI helped draft code/tests/figures/copy under Aaron’s direction; no AI in runtime | Write-up §10, packet, README | Pass |

## Open items that cannot be audited automatically (Aaron / Muse)

1. Name, definition, and missed-night count of the "comparison rule in the project record".
2. Sensitivity values over k, R, history, cooling, and altitude (Figure 3 structure is ready).
3. Numeric low-oxygen cutoff and each rule’s alarm threshold / predicted values at the operating point.
4. Definition, confidence level, and centering of the reported interval −13.9% to +1.3%.
5. USGS dataset title, DOI, access date, and license; whether the evaluation plan was preregistered.
6. Confirmation that the line-by-line oxygen-budget formula matches the project code.

These items are marked "Not in workspace" or "Open item" in the product and packet; none is filled with an estimate.
