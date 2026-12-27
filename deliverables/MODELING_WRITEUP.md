# The 9pm Aerator Call — full modeling write-up

> This is the submission copy of `src/content/writeup.md`, the single source rendered at `/rules.html`. Numbers come from `FACT_CARD.md`. Limits that need Aaron or Muse are marked “Not verified here” in the text.

## 1. The decision

At 9pm, a pond manager decides whether to run an aerator overnight. The question is not "what will dissolved oxygen be at 3am?" in the abstract. It is: **will oxygen fall below the low-oxygen line before dawn, and can I afford to be wrong?** A missed low-oxygen night can hurt the stock. A false alarm spends energy and labor, and a rule that cries wolf stops getting trusted.

> The 9pm Aerator Call compares three overnight oxygen decision rules on 6,387 unseen test nights: a physics model cuts error 64% versus two-point current practice but honestly loses 6.1% to last night’s minimum, so the entry is a decision table showing when each rule wins and what alarm fatigue costs.

This is a write-up-first entry with an interactive site. All results below are held-out results from the project record. The model was not retrained, retuned, or rescored for this entry. Everything in this workspace is aggregate: no row-level test nights are present, so the site never shows a named site or a single night of USGS data.

## 2. Variables and units

| Symbol or term | Meaning | Unit |
| --- | --- | --- |
| O(t) | Dissolved oxygen at time t | mg/L |
| O_9pm | Dissolved oxygen at 9pm, the decision time | mg/L |
| O_sat | Saturation concentration for the water temperature and altitude | mg/L |
| k | Reaeration coefficient in the oxygen budget; a sensitivity dimension in the project record | 1/hour |
| R | Respiration (oxygen consumption) rate in the oxygen budget; a sensitivity dimension in the project record | mg/L per hour |
| Δ | Overnight window from 9pm to dawn | hours |
| DO_dawn | Predicted low dissolved oxygen for the coming night | mg/L |
| Low-oxygen threshold | The cutoff below which a night counts as low-oxygen. The numeric cutoff is not in this workspace and is not assumed here. | mg/L |
| MAE | Mean absolute error of predicted versus observed low, averaged over test nights | mg/L |
| Missed low-oxygen night | A night below the low-oxygen threshold that the rule did not alarm for | count of test nights |
| False alarm | A night the rule alarmed for that did not fall below the low-oxygen threshold | count of test nights |

All test counts use the same denominator: **6,387 test nights** in 2024 at 56 unseen USGS sites.

## 3. Oxygen-budget formulation

The physics rule forecasts the overnight low with a reaeration–respiration oxygen budget. In its standard constant-coefficient form, oxygen moves toward saturation at rate k while respiration consumes it at rate R:

```
dO/dt = k · (O_sat − O(t)) − R
```

Integrated over the overnight window Δ with constant k and R, and with O_sat held at its overnight value:

```
O(t)    = O_sat − (O_sat − O_9pm) · e^(−k·t) − (R / k) · (1 − e^(−k·t))
DO_dawn = min over t in (0, Δ] of O(t)
alarm   = DO_dawn < low-oxygen threshold
```

Two details matter for reading the result honestly:

- **Cooling and altitude enter through O_sat.** Colder water holds more oxygen; higher altitude lowers the saturation concentration. The project record varies cooling and altitude in its sensitivity analysis, which fits this formulation.
- **k, R and history are estimated inputs, not constants.** The project record varies k, R and history in sensitivity. The workspace does not contain the model code, so the formula above is the standard oxygen-budget form that matches the record’s k and R sensitivity dimensions, not a line-by-line transcription. **Not verified here:** the parameter names and constants should be checked against the project code, which is not in this workspace.

### Assumptions and where each can fail

| Assumption | What it means | Where it can fail |
| --- | --- | --- |
| Constant reaeration (k) | Gas exchange stays at one rate all night | Wind shifts, stratification forms or breaks, surface films |
| Constant respiration (R) | Community oxygen demand is steady overnight | Algal crashes, new feed or waste load, storm runoff, sediment release |
| Well-mixed water | The 9pm reading represents the water the rule is predicting | Stratified ponds or river pools: a surface reading misses deeper low oxygen |
| Saturation from temperature and altitude only | O_sat is set by cooling and altitude | Other solutes or salinity, or a poor temperature forecast |
| Reliable 9pm reading | O_9pm is accurate | Sensor drift, biofouling, calibration error |
| History represents tonight | The estimation window still applies | A regime change after rain, a stock change, or a new aeration schedule |

These assumptions are why a physics model can lose to a one-number rule. When they hold, the budget is informative. When they break, the error is systematic, not random.

## 4. The rules: three error rules plus S6

| Rule | What it predicts for the coming night low | Data needed | Complexity | Status in this workspace |
| --- | --- | --- | --- | --- |
| **Physics model** | DO_dawn from the oxygen budget above | Oxygen-budget inputs: k, R, site conditions, cooling, altitude | High | MAE and missed nights verified; false alarms not in workspace |
| **Last night’s minimum (persistence)** | Tonight’s dawn low repeats last night’s minimum | Last night’s minimum | Low | MAE and missed nights verified; false alarms not in workspace |
| **Two-point current practice** | Existing practice, using two oxygen readings | Two readings | Low | MAE verified (1.499 mg/L); missed nights and false alarms not in workspace. The exact reading times are not in the workspace. |
| **S6** | 9pm value minus the 7-night average drop | Tonight’s 9pm value plus 7 nights of history | Medium | Missed nights (227) and false alarms (390) verified; MAE not in workspace |
| **Comparison rule (project record)** | Not in workspace | Not in workspace | Not recorded | Only false alarms (262) verified; the fact record does not name or define this rule |

**S6** is the 9pm value minus the 7-night average drop. It borrows persistence’s best idea — use this site’s own recent overnight drop — but re-anchors it on tonight’s 9pm reading.

The **comparison rule** appears because the verified fact record reports false alarms for S6 (390) against 262 for “the comparison rule in the project record.” Its name, definition, and missed-night count are not in this workspace. The site labels it “Comparison rule (project record)” and never assigns it numbers it does not have. **Not verified here:** the rule’s name, definition, and missed-night count are not recorded in this workspace.

## 5. Held-out test design

- **112 USGS monitoring sites**, split **56/56** between development and test.
- **6,387 test nights in 2024**, all at the **56 unseen test sites**: the rules are scored on sites they never saw during development.
- Every rule is scored on the same test nights, which makes the comparison paired and fair.

What the workspace does not record: whether the evaluation plan was preregistered, the exact split procedure, the training window, the numeric low-oxygen cutoff, or the numeric alarm threshold each rule used at its operating point. This write-up therefore calls the design **held-out** and does not claim preregistration. The test is a historical backtest on USGS monitoring records, not a live forecast for any pond or any current night.

## 6. Results: error, and what error hides

### Forecast error (MAE in mg/L; lower is better)

| Rule | MAE (mg/L) | Physics model compared with this rule |
| --- | --- | --- |
| Two-point current practice | 1.499 | **64% lower error** for the physics model |
| Physics model | 0.539 | Reference |
| Last night’s minimum (persistence) | 0.508 | **6.1% worse** for the physics model; reported interval **−13.9% to +1.3%** |

Three readings of the same table:

1. **The physics model clearly beats current practice.** MAE falls from 1.499 to 0.539 mg/L, a 64% reduction. Current-practice error is 2.78× the physics model’s.
2. **The physics model does not beat last night’s minimum.** Persistence has the lowest recorded MAE, 0.508 mg/L; the physics model is 6.1% worse.
3. **The gap is uncertain in direction.** The reported interval for the physics-versus-persistence comparison runs from −13.9% to +1.3% and includes zero. The fact record does not state the interval’s confidence level or whether it is centered on the 6.1% estimate, so the site shows the estimate and the interval exactly as recorded and attaches no confidence label to it. **Not verified here:** the interval’s confidence level and centering are not recorded in this workspace.

### Decision counts (of 6,387 test nights; lower is better)

| Rule | Missed low-oxygen nights | False alarms |
| --- | --- | --- |
| Physics model | 352 | Not in workspace |
| Last night’s minimum (persistence) | 276 | Not in workspace |
| Two-point current practice | Not in workspace | Not in workspace |
| S6 | **227** | 390 |
| Comparison rule (project record) | Not in workspace | **262** |

MAE alone would end the story at “use last night’s minimum.” The counts say something else:

- **S6 missed the fewest recorded low-oxygen nights: 227.** That is 49 fewer than last night’s minimum (276) and 125 fewer than the physics model (352).
- **That safety came with alarm fatigue.** S6 raised 390 false alarms, 128 more than the 262 recorded for the comparison rule (about 49% more relative to 262).
- **Every rule has a hole in its record.** Physics and persistence have no false-alarm count in the workspace; two-point practice has neither decision count; the comparison rule has no missed-night count. Only S6 has both counts, and it has no MAE in the workspace. The decision table therefore stops at “which rule for which manager,” not “which rule wins.”

One number a judge will want is missing: **the missed-night count for the comparison rule.** Without it, the site cannot say whether the comparison rule is a safer low-alarm option or simply the other end of the trade-off.

## 7. Sensitivity appendix

The project record includes a sensitivity analysis over five dimensions: **k, R, history, cooling, and altitude**. The actual table is not in this workspace. No sensitivity values are invented or estimated here.

<div id="figure-3-slot"></div>

What the appendix must answer once the source table is added:

| Dimension | Question the sensitivity row should answer | Values tested | Effect on MAE / missed / false alarms |
| --- | --- | --- | --- |
| k | How much does the physics result depend on the reaeration coefficient? | Source table required | Source table required |
| R | How much does it depend on the respiration rate? | Source table required | Source table required |
| history | How much does it depend on the lookback window used to estimate inputs, and on S6’s 7-night window? | Source table required | Source table required |
| cooling | How much does the overnight temperature trajectory change saturation and the result? | Source table required | Source table required |
| altitude | How much does site altitude change saturation and the result? | Source table required | Source table required |

Until those rows are filled from the record, the honest statement is: the sensitivity analysis exists in the project record, and this entry does not quote or summarize its results.

## 8. Why persistence is hard to beat

Persistence is not a naive baseline here. It is a strong, site-specific estimator wearing a simple coat.

1. **Last night’s minimum already contains the site’s own physics.** It embeds that site’s reaeration, respiration, depth, wind exposure, and stratification in one number, estimated with zero tuning on the nights being scored.
2. **The physics model must estimate k and R from limited data.** Errors in those inputs propagate into the overnight budget. When the true overnight low is stable relative to those errors, the extra machinery does not buy lower average error.
3. **The average is blind to timing.** MAE weights a small miss and a large miss in proportion to their size, but it treats a miss on a safe night the same as a miss on the night oxygen crashes. A pond manager’s loss is not symmetric: a missed low-oxygen night and a false alarm cost different things.
4. **The decision metrics do not follow the MAE ranking.** The physics model has lower MAE than current practice but missed more low-oxygen nights (352) than last night’s minimum (276) or S6 (227). S6, persistence’s 7-night cousin, is the best recorded catcher of low-oxygen nights, at the price of the most recorded false alarms (390).

The practical insight is not “use S6” or “use persistence.” It is that **forecast accuracy, missed low nights, and alarm fatigue are three different objectives**, and a 9pm decision rule should be chosen by which mistake the manager can least afford.

## 9. Limitations and responsible use

**Data and validation limits**

- **Not ponds.** The 112 sites are USGS rivers, lakes, or monitoring sites, not aquaculture ponds. Nothing here is pond validation, and no pond outcomes, fish losses, or energy costs were measured.
- **One year, held out.** Results cover 6,387 test nights in 2024 at 56 unseen sites. They say nothing about other years, other sites, or 2025. No 2025 data was used.
- **Aggregate only.** This workspace holds summary results, not row-level records. No site name, single night, or per-site breakdown is shown.
- **Missing pieces.** The numeric low-oxygen cutoff, each rule’s operating threshold, the comparison rule’s identity, the confidence level of the reported interval, and the sensitivity table are not in the workspace. Each is marked “Not in workspace” wherever it would appear.
- **The reported interval includes zero.** The physics-versus-persistence gap is uncertain in direction on the recorded comparison, and persistence has the lower point estimate.
- **Threshold dependence.** Missed-night and false-alarm counts depend on the operating thresholds in the project record; a different threshold moves both counts.

**Responsible use**

- Use this as a **decision aid for asking better questions**, not as an automated aerator controller. Do not wire it to aeration equipment.
- Do not use it as the only reason to skip aeration, or as fish-health or veterinary advice.
- Check it against your own pond’s calibrated oxygen readings and local experience.
- Treat the interactive threshold lab as a **teaching demo built on synthetic nights**. It illustrates the shape of a threshold trade-off. It does not estimate any real rule’s curve.

## 10. AI-use disclosure, sources and credit

**AI-use disclosure.** Freebuff, an AI coding agent, helped draft the code, tests, figures, and copy for this entry under Aaron’s direction. Aaron is the final decision-maker and reviews the final packet. The underlying evaluation results, site split, and rule definitions come from the project record and the verified fact card; they were not generated by AI. No AI system is part of the runtime product. This disclosure should be checked against the event’s AI policy; any tools used earlier in the project are not recorded in this workspace.

**Data credit.** The evaluation uses dissolved-oxygen records from USGS monitoring sites (112 sites; 6,387 test nights in 2024). The exact USGS dataset title, DOI, access date, and license are not recorded in this workspace. USGS information is generally public domain in the United States, but the specific product’s terms should be confirmed rather than assumed. No PSI dataset was used.

**Open-source tools and assets.** Vite, TypeScript, Vitest, marked, Playwright, happy-dom, and ffmpeg for build, test, capture, and GIF tooling. Typefaces: Fraunces, Public Sans, and IBM Plex Mono, self-hosted through Fontsource under the SIL Open Font License 1.1. All charts are hand-built SVG from the verified numbers.

**What is not here.** No pond data, no customer data, no personal data, no live sensors, no weather API, no automated control, and no claims of deployment or user testing.
