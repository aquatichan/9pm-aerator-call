# Verified fact card — locked December 26, 2026

This file is the contract for every number, label, and claim in The 9pm Aerator Call.
If code, copy, a chart, a screenshot, a GIF, the thumbnail, the README, or the Devpost packet
disagrees with this file, the fact card wins and the other item is fixed.

## 1. Central sentence

> The 9pm Aerator Call compares three overnight oxygen decision rules on 6,387 unseen test nights:
> a physics model cuts error 64% versus two-point current practice but honestly loses 6.1% to last
> night's minimum, so the entry is a decision table showing when each rule wins and what alarm
> fatigue costs.

Named user: an aquaculture pond manager deciding at 9pm whether to run an aerator overnight.
Decision: which rule to trust tonight, given missed low-oxygen nights, false alarms, labor/energy
cost, and tolerance for alarm fatigue.

## 2. Verified facts (the only source numbers)

| Fact | Value |
| --- | --- |
| Evaluation units | **112 USGS sites**, **56/56 split** (development / test) |
| Test set | **6,387 test nights** in **2024**, at **56 unseen sites** |
| Physics model MAE | **0.539 mg/L** |
| Last night's minimum (persistence) MAE | **0.508 mg/L** |
| Physics vs persistence | **6.1% worse** for the physics model; reported CI **−13.9 to +1.3** |
| Two-point current practice MAE | **1.499 mg/L** |
| Physics vs two-point current practice | **64% lower error** for the physics model |
| Missed low-oxygen nights | physics **352**; last-night rule **276**; S6 **227** |
| S6 definition | 9pm value minus the 7-night average drop |
| False alarms | S6 **390**; comparison rule in the project record **262** |
| Sensitivity dimensions | **k, R, history, cooling, altitude** (values not in workspace) |

"Ours first" ordering is used for versus statistics where lower is better:
physics model first, comparison second.

## 3. Transparent arithmetic restatements (allowed, computed in `src/lib/derive.ts`)

- Physics vs persistence: (0.539 − 0.508) / 0.508 = **+6.1%** worse.
- Physics vs current practice: 1 − 0.539 / 1.499 = **64.0%** lower error (reported as 64%).
- Current practice MAE is **2.78×** the physics model MAE (1.499 / 0.539).
- Missed low-oxygen nights, physics vs last-night rule: 352 − 276 = **76 more** for physics.
- Missed low-oxygen nights, last-night rule vs S6: 276 − 227 = **49 more** for the last-night rule.
- Missed low-oxygen nights, physics vs S6: 352 − 227 = **125 more** for physics.
- False alarms, S6 vs comparison rule: 390 − 262 = **128 more** for S6 (+49% relative to 262).
- Share of all 6,387 test nights: 352 = 5.5%, 276 = 4.3%, 227 = 3.6%, 390 = 6.1%, 262 = 4.1%.
  These are shares of **all test nights**, not rates among low-oxygen nights (that denominator
  is not in the workspace).

No other derived percentages are used unless they are computed from the facts above and labeled
with their baseline in the same sentence or visual label.

## 4. Open items and conflicts (workspace contains no source files)

The workspace was empty at the start of this build: no row-level data, results JSON, sensitivity
table, threshold definitions, model code, dataset citation, or prior site. The following cannot
be verified and are treated as **missing**, never invented:

1. **Name and definition of the "comparison rule"** with 262 false alarms. The fact card gives
   only "the comparison rule in the project record." The site labels it **"Comparison rule
   (project record)"** and states that its exact name and definition are unverified.
2. **Missing decision counts:** false alarms for physics, last night's minimum, and two-point
   current practice; missed low-oxygen nights for the comparison rule and two-point current
   practice; MAE for S6 and the comparison rule; any CI for physics vs current practice.
3. **Numeric low-oxygen cutoff** and **alarm thresholds / predicted values** per rule at the
   project-record operating point. Not in workspace. Never assigned a number.
4. **Sensitivity table values** over k, R, history, cooling, and altitude. Figure 3 and the
   write-up present the appendix structure with "source table required"; no values are plotted.
5. **Held-out design details:** whether the plan was preregistered, the split method, the exact
   definition of the two-point rule, the training window, and the model's exact constants.
   The site says "held-out" and does not claim preregistration.
6. **Dataset citation, DOI, access date, license**, and the USGS product name. Flagged for Aaron.
7. **2025 data:** never used and never claimed. No PSI dataset is touched anywhere in this entry.

## 5. Illustrative material (must be labeled at the point of use)

Illustrative items exist only where an interface needs an example. Each carries a visible
"Illustrative" / "not USGS data" label that stays visible after interaction:

- **Hero night curve** (home): a synthetic oxygen curve from 9pm to 6am on an illustrative axis
  with a line placed at 3.0 mg/L as an example. It is not a USGS record and is not the project's
  low-oxygen definition.
- **Threshold lab** (frontier page): a synthetic set of 100 demo nights (20 low-oxygen, 80 safe)
  with illustrative risk scores. It teaches how a threshold trades missed nights for false alarms.
  None of its counts are USGS results. Priority weights (3:1, 1:1, 1:3) are a teaching device.
- **Illness/energy/fish-loss scenarios:** none are used anywhere. No invented pond outcomes,
  fish losses, dollar costs, site names, or manager interviews.

## 6. Forbidden claims

- Never claim the physics model beats persistence or last night's minimum. It does not: 0.539 vs
  0.508 mg/L MAE, 6.1% worse, reported CI −13.9 to +1.3 (includes zero).
- Never imply pond, aquaculture, or field validation. Sites are USGS rivers/lakes/monitoring
  sites, not aquaculture ponds.
- Never call the decision-threshold lab data "real," "live," or "USGS." Never call the site a
  prediction for today. Never call the rules "AI" — no machine-learning model is running here.
- Never present a universal winner. MAE points to persistence; missed nights point to S6; recorded
  false alarms point to the comparison rule. No rule has all three recorded.
- Never round the CI in a way that changes meaning. Write "−13.9% to +1.3%," not "about −14% to 0."
- Never show MAE alone as the decision. Missed low nights and false alarms appear with it.
- Never invent sensitivity values, thresholds, cutoff values, site names, or costs.

## 7. Evidence labels (use at the point of use)

- **Real held-out USGS data** — aggregate results from 6,387 test nights at 56 unseen sites (2024).
- **Project-record figure** — a number from the verified fact card whose source row/table is not
  in this workspace.
- **Illustrative** — synthetic teaching material, never a result.
- **Not in workspace** — a value the fact card does not supply; shown as missing, not estimated.

## 8. Allowed thumbnail text (nothing else)

1. "The 9pm Aerator Call"
2. "Run the aerator tonight?"
3. "64%"
4. "lower error than current practice"
5. "Last night's minimum still wins — we show when"

## 9. Rubric map

| Criterion | Points | Where the entry answers it |
| --- | --- | --- |
| Reasoning | 30 | Decision framing, oxygen-budget formulation, assumption/failure table, why persistence is hard to beat (write-up) |
| Validation + sensitivity | 25 | 112 sites, 56/56 split, 6,387 nights at unseen sites, MAE + CI + decision counts (evidence), sensitivity appendix structure (figure 3) |
| Formulation | 20 | Variables, units, equations, rule definitions, missing-threshold flags (write-up) |
| Insight | 15 | Honest loss to persistence; MAE vs asymmetric decision loss; alarm-fatigue trade-off; S6 trade-off (decision table, frontier) |
| Communication | 10 | Five-second home, interactive frontier, decision table, figures, screenshots, GIF, packet |
