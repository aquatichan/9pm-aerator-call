# Optional video script and shot list — The 9pm Aerator Call

**Status: not recorded.** A video is optional for this entry. The GIF in `deliverables/gifs/` carries the main interaction if no video is made. Uploading or recording is Aaron's step. Total length: 75 seconds. Proof must appear before 0:30.

Record at 1440×900, browser at 100% zoom, no bookmarks bar, no cursor clutter other than the pointer used for actions. Use the built states described below (they match the screenshots in `deliverables/screenshots/`).

| Time | Screen / state | Action | Narration | On-screen text |
| --- | --- | --- | --- | --- |
| 0:00–0:12 | `/` fresh load (screenshot 01) | None; hold on the first screen | "It's 9pm at a pond. One decision: run the aerator overnight, or wait? The call depends on which overnight oxygen rule you trust." | `Run the aerator tonight?` |
| 0:12–0:20 | `/` | Click **Avoid missed low nights**; scroll so the proof band and the verdict card are both visible (screenshot 02) | "We tested three rules on 6,387 unseen test nights at 56 USGS sites. The physics model cuts error 64% versus two-point current practice: MAE 0.539 against 1.499 milligrams per liter." | `64% lower error than two-point current practice` · `6,387 unseen test nights · 56 held-out USGS sites` |
| 0:20–0:30 | Same view | Point at the amber honesty line, then at the verdict card | "But last night's minimum still wins on error — 0.508, so the physics model is 6.1% worse, with a reported interval of −13.9% to +1.3%. And when missed low nights matter most, S6 has the fewest recorded: 227." | `Last night's minimum still wins on error` · `6.1% worse · −13.9% to +1.3%` |
| 0:30–0:46 | `/frontier.html?priority=misses` (screenshots 03–04) | Slow scroll to Figure 2 | "Only S6 has both decision counts in the record: 227 missed low-oxygen nights and 390 false alarms. The other rules show the axes they were recorded on — no invented curves." | `Only complete recorded pair` · `Not in workspace` |
| 0:46–1:02 | Frontier threshold lab (screenshot 05; same move as the GIF) | Drag the slider from 50 to 90 and back towards 22; call out the four counts and the table row changing | "The lab is a synthetic teaching set, not USGS data. Raising the threshold trades missed demo nights for false alarms, and the counts, chart, grid and table move together." | `Illustrative lab · synthetic 100-night demo set · not USGS data` |
| 1:02–1:08 | `/decision.html?priority=misses` (screenshot 07), then click **Reduce false alarms** | Click between two priorities so the highlighted column changes S6 → comparison rule | "Change the priority and the leader changes. No rule wins on every recorded measure." | `Which rule for which manager` · `Partial fit` |
| 1:08–1:15 | `/rules.html` top (screenshot 10), then end card on the thumbnail | Slow scroll to the write-up; end on the thumbnail or Figure 3 | "These are USGS rivers and lakes, not ponds — a decision aid, not pond validation. At 9pm, pick the mistake you can least afford. Then open the frontier." | `The 9pm Aerator Call` |

## Shot list

1. Home first screen, neutral state — `deliverables/screenshots/01-tonight-desktop-first-screen.png`
2. Home with *Avoid missed low nights* selected — `deliverables/screenshots/02-tonight-desktop-priority-misses.png`
3. Frontier with `?priority=misses` — `deliverables/screenshots/03-frontier-desktop-priority-misses.png`
4. Figure 2 operating points — `deliverables/screenshots/04-frontier-desktop-figure-2.png`
5. Threshold lab at 22 — `deliverables/screenshots/05-frontier-desktop-lab.png` (motion reference: `deliverables/gifs/frontier-threshold-slider.gif`)
6. Decision table with S6 highlighted — `deliverables/screenshots/07-decision-desktop-priority-misses.png`
7. Write-up top — `deliverables/screenshots/10-writeup-desktop-top.png`
8. End card — `deliverables/thumbnail-9pm-aerator-call.png`

## Do not say or show

- Do not say the physics model beats persistence or last night's minimum.
- Do not call the 112 USGS sites ponds or say the result is pond-validated.
- Do not call the threshold lab live, real, or USGS data.
- Do not quote a confidence level for the interval, sensitivity values, or a numeric low-oxygen cutoff.
- Do not end on limitations or a bare logo; end on the 9pm decision and the next click.
