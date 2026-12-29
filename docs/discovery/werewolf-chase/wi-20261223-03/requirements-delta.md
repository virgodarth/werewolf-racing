# Requirements version 15 delta for WI-20261223-03: the 180 s run speed at every clock, and a 10-minute Marathon

2026-12-23 · Requirements delta, accepted by Virgo at P2 on 2026-12-23 (answers to Q-170 to Q-173 quoted in §8 and at the end of `context-note.md`) · Stage reached: 5 · A delta on version 12 (WI-20261222-01, merged on `main` at 965105f). Versions 13 (WI-20261223-01, Christmas full suite, accepted, building on `feat/WI-20261223-01-arena`) and 14 (WI-20261223-02, New Year, accepted, not built) are in flight beside it; §3a lists where the three meet. Written against `main` at 8f6256a. ID ranges start above the highest found by a grep of all of `docs/` on 2026-12-23 (FR-232, NFR-113, BR-42, NG-78, G-20, RK-91, Q-165, A-672, the last in `design/wi-20261223-02/design-spec.md`), with a gap so a late row elsewhere cannot collide.

## 1. Summary

**The ask.** Virgo, 2026-12-23, verbatim: "the run speed should as the same when run 180s, you can increase the Marathon distance, allow 10 minutes count down". His four answers the same day (`wi-20261223-03/context-note.md`, "Virgo's answers"), which are decisions:
1. Every clock, 30 s to 600 s, runs at the 180 s on-screen speed; the distance follows the clock.
2. Marathon is a new 600 s preset, labelled Marathon, with the longest track.
3. 600 s is the maximum and gets a preset: 30, 60, 90, 120, 180, 300, 600. Presets only.
4. Pace-to-clock stays as it is (on by default, first finish near 90% of the clock); 600 s gets its own calibration.

**Goal.** **G-21: whatever clock the host picks, the runners cross the screen at the speed they have in a 180 s race, and a 10-minute Marathon is one tap away, with the result untouched.** Measure: for 8, 10 and 200 runners, every preset's mean camera scroll rate from the start gun to the leader at 85% of the course within ±10% of the 180 s rate for the same field size (NFR-120).

**What changes.**
- The course's length follows the clock: clock ÷ 180 of today's course, so a 600 s Marathon is about 3.3 courses and a 30 s race about 0.17 (FR-240).
- Build (Q-170, Virgo: "Arena only (Recommended)"): the arena alone does it. The camera's span limits are multiplied by k = 180 ÷ clock, and for clocks above 180 s the fit to the top 10 is multiplied by k too (FR-241). The engine's track stays 1.0, so every seed's winner and order for 30 to 300 s stay identical (FR-242).
- A seventh preset, 600 s, labelled "Marathon · 10:00" in both languages (FR-243, FR-244).
- A 600 s pacing row, calibrated with the existing tool; rows 30 to 300 s unchanged byte for byte (FR-245).
- Scenery layers, decor and props already scroll by screen pixels, so their density on screen stays as at 180 s (FR-246). Three things read course share and get a rule: the setting blend and header-label switch (FR-247) and the snow drift (FR-249).
- The speed is gated from the gun to the leader at 85% of the course, at every clock (Q-173, Virgo: "Gate the last 15% instead"). Today the final-stretch tightening starts on time remaining (≤ 0.1 × clock + 10 s, `src/app/flow.ts:63`), which is about 37% of a 30 s race, 18% to 19% at 60 s, 12% to 13% at 90 s and about 6% at 180 s. So the camera tightening now also waits for the leader at 85% of the course (FR-250); the "Nước rút" panel, the clock and the banner keep the time trigger. With that rule, an approximation (`s7.mjs`, not the harness) gives every preset and field size −0.4% to +3.0% of the 180 s rate up to 85%, 30 s included (+0.3% to +2.9%). At 180 s and above the rule changes nothing in the approximation, because the time trigger fires after 85%.

**Targets.** Speed within ±10% per field size from the gun to the leader at 85% of the course (NFR-120); 180 s pixel-identical to today (NFR-121); NFR-01 frame floor at 600 s and 30 s (NFR-122); at most +10,240 B gzipped JS, CSS reported (NFR-123); engine source changes only in the pacing table (NFR-124).

**The trade-off Virgo accepted (Q-172, "Keep the speed (Recommended)").** With FR-241 and FR-250 the speed holds up to 85% at every preset (A-681). The cost is at long clocks with small fields: at 300 s and 600 s with 8 to 10 runners, on average 74% to 90% of the top 10 are inside the view, against 100% at 180 s (`s4.mjs`). Keeping them all in view instead (Q-172 (b)) slows every field size at those clocks, 200 runners included, to about 95 px/s at 300 s and 52 to 53 px/s at 600 s, against about 149 to 158 at 180 s.

**Cost.** Small, about half a day of code (A-689). One stat run for the 600 s row (the 2026-12-11 run took 472 s for all six rows). NFR-120 is a headless Vitest of the engine and the real camera code, seconds per run. One `journey-budget.spec.ts` edit (Task 13.b). Browser runs: 3 × 600 s and 3 × 30 s for frame rate (about 32 min), 3 × 30 s and 3 × 60 s for tags and overlap (about 5 min), and the 180 s baselines (about 10 min).

**Virgo's P2 answers, 2026-12-23** (§8): Q-170 "Arena only (Recommended)"; Q-171 "Yes, re-record once (Recommended)"; Q-172 "Keep the speed (Recommended)"; Q-173 "Gate the last 15% instead", not the recommendation, which this version builds in (NFR-120, FR-250).

## 2. Terms

IDs not defined here are in `discovery-package.md` (FR-01, FR-66, NFR-01, NFR-19, BR-09, BR-15), `wi-20261211-01/requirements-delta.md` (NFR-45, NFR-46) and versions 12 to 14.

| Term | Meaning |
|---|---|
| Course | What the host sees as the race distance: start line to finish arch. Today one engine track of length 1.0 at every clock |
| k | The distance factor's inverse, 180 ÷ clock: 6 at 30 s, 3 at 60 s, 1 at 180 s, 0.3 at 600 s |
| Span | Track share across the race area (`camera.ts`): `MIN_SPAN` 0.05, `MIN_SPAN_FINAL` 0.035, `MAX_SPAN` 0.15, widened between them to fit the top 10 |
| Scroll rate | Camera travel in race-area pixels per second, `Δcenter ÷ span × AREA.w`, as `TrackScroll` accumulates it (`src/arena/scenery.ts`). The followed runner sits at 40% of the area, so this is the speed the room reads off the scenery |
| Final stretch | Today: from the moment `finalStretchDue` fires (remaining ≤ 0.1 × clock + 10 s, `src/app/flow.ts:63`) to the first finish; the "Nước rút" panel shows and the camera's minimum span drops to `MIN_SPAN_FINAL`. It starts on time remaining, not course share: about 37% of a 30 s race, 18% to 19% at 60 s, 12% to 13% at 90 s, about 6% at 180 s, about 2% at 600 s (`s6.mjs`). After this item the camera part waits also for the leader at 85% of the course (FR-250) |
| Reference rate R(N) | For field size N (8, 10, 200): the mean, over seeds 1, 2, 3, of the scroll rate from the start gun to the moment the leader reaches 85% of the course, in a 180 s race on this item's merge base (Task 13.a) |

## 3. As-is (8f6256a)

From `context-note.md` and the repository, read 2026-12-23.

| Fact | Where |
|---|---|
| Presets 30, 60, 90, 120, 180, 300 s, default 60; `set()` refuses any other value | `src/app/options.ts:8,30` |
| Preset label `'{t} s'` in EN and VI; no preset has a name; the clock is a radiogroup of presets | `src/app/strings.ts:66,145`; `src/app/screens/setup.ts:31-47` |
| Harness copies the six presets and caps `clock` at 300 | `src/arena/harness.ts:59-60,99` |
| Engine accepts clocks 22 to 900 s; the track is 1.0 at every clock; runner speeds are redrawn every 30 steps whatever the clock | `src/engine/game.ts`, `race.ts` |
| Pacing: `PRESET_SECONDS` 30 to 300, a ratio row each; above 300 s the 300 s row is used (AC-FE-03 c) | `src/engine/pacing.ts:10-50`; `pacing.test.ts:73-78` |
| Tests that assume six presets: `pacing.test.ts:31,33`, `one-winner.stat.test.ts:25` (`i % 6`), `options.test.ts:10`, `e2e/app-setup.spec.ts:244`, `e2e/qa-harness.spec.ts:29` | grep |
| Camera target: span = clamp(fit to top 10, min, max); eased over 600 ms | `src/arena/camera.ts:26-36,84` |
| Scenery layers, decor cells and props are placed by `TrackScroll` pixels; the five settings, the 4% blends (`BLEND`), the 0.5% label switch (`HYSTERESIS`), landmarks and 10% markers by track share; snow drifts by `view.center × DRIFT` | `scenery.ts:49-80`, `decor.ts:26,77,91`, `journey.ts:10-15` |
| JS budget: `e2e/journey-budget.spec.ts` reads the one `merge-base-js-*.json` in `docs/delivery/WI-20261222-01` (`BASE_DIR`, today `merge-base-js-ffc6dc5.json`), allowance 10,240 B; on `main` it has no CSS check. Version 13's arena worktree (`feat/WI-20261223-01-arena`, uncommitted, NFR-90) changes it to `BASE_DIR` `docs/delivery/WI-20261223-01`, allowance `{ js: 10_240, css: 4_096 }`, and requires exactly one `merge-base-js-*.json` and one `merge-base-css-*.json` there | `e2e/journey-budget.spec.ts:1-15,32`; worktree `.claude/worktrees/agent-a32dfa3368d3b683f/e2e/journey-budget.spec.ts:2-15,36` |
| Progress strip window is at least 2 px; strip `BAR_W` 770 px, so at 600 s the window is at least about 8 px | `arena.ts:685`; `overlay.ts` |
| Figure overlap (NFR-19) is reported, not gated, since rows 34 and 37; every lane in view is drawn, none skipped for overlap; tags are gated by NFR-45 and NFR-46 | `design/design-spec.md:526`; `src/arena/draw.ts` `pickDrawn`; `wi-20261211-01/requirements-delta.md:118-119` |
| First-finish window on setup: ceil(0.85 C) to floor(0.95 C); for 600 s, 510 to 570 s | `src/app/setup-parse.ts:47` |

## 3a. Where this item meets versions 13 and 14

| File or mechanism | Version 13 / 14 | This item |
|---|---|---|
| `src/app/screens/setup.ts` | v13 greeting line and décor; v14 greeting line, third theme option, FR-232 notice | One more preset button with a two-part label; rebase on whichever merged first |
| `src/app/strings.ts` | v13 wording overrides; v14 labels | One Marathon string per language |
| Pixel-hash baselines (`normal-scene-hashes.json`, `normal-screen-hashes.json`, v14 Christmas hashes) | Recorded with the 60 s clock (NFR-87, NFR-100, NFR-101) | At 60 s the span is 3× wider, so every arena hash at 60 s changes once, the READY `hold=1` captures included; the seventh preset button also changes every setup-screen hash (Normal setup empty and with 12 names, and the Christmas and New Year setup captures) at any clock. Q-171 |
| v13 sleigh (FR-189, FR-190, ADR-012) | Passes timed from `clockSeconds`: 8 s passes from 6 s, every 24 s | Rule applies unchanged: about 25 passes at 600 s (A-684) |
| v13 snow, v14 fireworks, v13 props | Snow drifts by course share; the rest are cells in scroll pixels | Snow drift scaled (FR-249); the rest unchanged |
| v13 track banners at course 25% and 75% | Track share | Stay at 25% and 75% of the course |
| `e2e/journey-budget.spec.ts` | v13 adds a gated CSS check (4,096 B) and needs one `merge-base-js-*.json` and one `merge-base-css-*.json` in its `BASE_DIR` | This item records `merge-base-js-<sha>.json` and `merge-base-css-<sha>.json` in `docs/delivery/WI-20261223-03` and points `BASE_DIR` there (Task 13.a, 13.b). Merged after v13, CSS is gated by v13's check at its 4,096 B allowance; merged before v13, only JS is gated and CSS is reported |
| `src/arena/harness.ts`, `arena.ts`, `scenery-draw.ts`, `decor.ts` | v13's arena worktree changes all four (harness 7 lines, arena 28, scenery-draw 66, decor 156) | This item changes them too: harness presets; arena's `viewTarget` call and k from the snapshot; scenery-draw's `planJourney` and `drawFlakes` calls; decor's snow drift. Rebase on v13 if it merges first |
| `e2e/app-setup.spec.ts` | v13's screens worktree (`feat/WI-20261223-01-screens`) edits it | Task 13.b edits its six-preset assertion (line 244); rebase on v13 if it merges first |
| `camera.ts`, `journey.ts`, `src/engine/pacing.ts` | Not touched by 13 or 14 | Touched only here |

## 4. Requirements register

| ID | Requirement | Type | Source | Goal |
|---|---|---|---|---|
| FR-240 | THE SYSTEM SHALL show the course of a race with clock C at C ÷ 180 of the length of today's 180 s course, so the runners' on-screen speed is the same at every preset | FR | Virgo answer 1; request "the run speed should as the same when run 180s" | G-21 |
| FR-241 | THE SYSTEM SHALL set the camera's target span for a race with clock C, with k = 180 ÷ C read from the snapshot's `clockSeconds` at READY and fixed for the race, to max(MIN × k, min(fit × min(1, k), MAX × k)), where MIN is `MIN_SPAN` or `MIN_SPAN_FINAL`, MAX is `MAX_SPAN` and fit is today's fit to the top 10. WHERE a top-10 runner then falls outside the race area, THE SYSTEM SHALL leave it out of view; it shows on the progress strip as today, and in the Verification still (which hides leaderboard and tags) on the strip only | FR | Q-170, Q-172 (a); A-686 | G-21 |
| FR-242 | THE SYSTEM SHALL NOT change the engine's track length, step, speed draw or winner selection for this item; WHEN a race with a given seed, runner list and clock of 30 to 300 s runs, THE SYSTEM SHALL give the same winner and finishing order as on the merge base | FR | Fairness rule; Q-170 | G-21 |
| FR-243 | THE SYSTEM SHALL offer the race clock as seven presets, 30, 60, 90, 120, 180, 300 and 600 s, default 60 s, and SHALL refuse any other value in the options module and in the harness `clock` parameter (range text "30, 60, 90, 120, 180, 300 or 600") | FR | Virgo answer 3; replaces FR-01's six presets | G-21 |
| FR-244 | THE SYSTEM SHALL label the 600 s preset "Marathon · 10:00" in both languages, with accessible name "Marathon, 10 minutes" / "Marathon, 10 phút"; the other presets keep `'{t} s'` | FR | Virgo answer 2; A-680 | G-21 |
| FR-245 | THE SYSTEM SHALL add 600 to `PRESET_SECONDS` and a 600 s ratio row to `RATIOS`, fitted by the existing calibration (`calibrate.stat.test.ts`, seeds 2,000,000,000 + i, 2,000 races per cell, tolerance 0.2 points) so the median first finish is 90% of 600 s at every anchor count; the rows for 30 to 300 s SHALL stay byte-identical. Clocks between 300 and 600 s then interpolate to the 600 s row, and clocks above 600 s use it (no preset reaches either) | FR | Virgo answer 4; `pacing.ts:5-8` | G-21 |
| FR-246 | THE SYSTEM SHALL keep scenery layers, decoration cells and props placed by scroll pixels travelled, and the five settings, the bridge, the 10% distance markers and the finish placed by track share, so each setting lasts 20% of the race at every clock with the 180 s prop density on screen | FR | `scenery.ts`, `journey.ts`; A-682 | G-21 |
| FR-247 | THE SYSTEM SHALL multiply the label switch distance (`HYSTERESIS`) by k, and the setting blend width (`BLEND`) by k up to at most 0.16 of the track, so the wipe crosses the screen in the time it takes at 180 s at every clock from 60 s to 600 s; at 30 s the cap leaves each setting at least 4% of the track unblended (blends are 20% apart, and 0.04 × 6 = 0.24 would overlap them), so the wipe there takes about 4.5 s instead of about 6.6 s | FR | `journey.ts:13-15`; A-682, A-683 | G-21 |
| FR-248 | WHILE SETUP with the 600 s preset chosen, THE SYSTEM SHALL show the first-finish window 510 to 570 s as FR-66 does for every preset | FR | FR-66 | G-21 |
| FR-249 | WHILE a theme with snow is picked, THE SYSTEM SHALL multiply the snow's drift per unit of course share (`DRIFT` in `decor.ts`) by C ÷ 180, so snow drifts across the screen as it does at 180 s | FR | `decor.ts:77,91` drifts by `view.center` | G-21 |
| FR-250 | THE SYSTEM SHALL decide the final-stretch tightening in one exported pure function in `camera.ts` (for example `stretchTightens(flowIsFinalStretch, leaderPos)`), which `arena.ts` calls at the `viewTarget` site and the NFR-120 Vitest imports; THE SYSTEM SHALL tighten the camera for the final stretch (`viewTarget` with `finalStretch` true, minimum span `MIN_SPAN_FINAL` × k, FR-57) only WHILE the flow is FinalStretch AND the leader has reached 85% of the course; until both hold, the camera SHALL use `MIN_SPAN` × k. The time trigger (`finalStretchDue`, AC-FE-17 b) and everything else that hangs off the FinalStretch flow SHALL stay unchanged: the "Nước rút" panel and its clock (`src/app/screens/arena.ts:67,134`), the hidden top-bar clock (`app.css:842`), the lead banner moved below the panel (`arena.css:636`, `arena.ts:725`) and the audio cue set, which treats FinalStretch as racing (`audio/cues.ts:23`) | FR | Q-173, Virgo: "Gate the last 15% instead"; `src/arena/arena.ts:432`; A-690 | G-21 |
| BR-45 | The clock, k and the span decide appearance only. Winner selection stays unbiased and independent of role, name, lane and theme; the engine draws no randomness or time of its own; the distance change reaches no engine input | BR | CLAUDE.md fairness rule; BR-09, BR-15, BR-40 | G-21 |
| NFR-120 | For each of the 7 presets and each field size N of 8, 10 and 200 runners, the mean over seeds 1, 2, 3 of the scroll rate from the start gun to the moment the leader reaches 85% of the course is within ±10% of R(N). The rest of the race, from 85% to the first finish, is not gated: its mean scroll rate is reported per cell at the gate beside the 180 s figure. Measured by a headless Vitest that steps the engine at 60 Hz and runs the real `viewTarget` (with `finalStretch` set by FR-250's rule from `finalStretchDue` and the leader's position), `CameraView` and `TrackScroll` with the race-area width; checked once in the browser harness at 30 s and 600 s with 200 runners | NFR | Virgo answer 1; Q-173, "Gate the last 15% instead"; A-681 | G-21 |
| NFR-121 | At 180 s k is 1, so the arena is pixel-identical to the merge base: 7 arena view hashes (S1 to S5, bridge, finish) captured at 180 s (reduced motion, fonts loaded, as NFR-87) match | NFR | FR-241, FR-247, FR-249 | G-21 |
| NFR-122 | NFR-01 passes on the reference desktop with 200 runners: median ≥ 55 fps and 1% low ≥ 45 fps over a full 600 s race and over a full 30 s race, 3 seeds each, under the default theme, measured on the merged commit | NFR | NFR-01; RK-95, RK-96 | G-21 |
| NFR-123 | Gzipped JS of `dist/assets/*.js` at most 10,240 B above this item's merge base; `e2e/journey-budget.spec.ts` enforces it against this item's `merge-base-js-<sha>.json` (Task 13.a, 13.b). Gzipped CSS of `dist/assets/*.css` against this item's `merge-base-css-<sha>.json`: WHERE version 13 has merged first, at most 4,096 B above it (version 13's gated check); otherwise measured the same way and reported | NFR | `journey-budget.spec.ts:15`; v13 NFR-90 worktree spec; v14 NFR-105 | G-21 |
| NFR-124 | Engine source files (`src/engine/`, tests excepted) change only in `pacing.ts`'s `PRESET_SECONDS` and its new `RATIOS` row. Engine tests change only where they name the presets: `pacing.test.ts:31` (seven presets), `pacing.test.ts:33` (`RATIOS` length 7), `pacing.test.ts:73-78` (AC-FE-03 c: above 600 s the 600 s ratio) and `one-winner.stat.test.ts:25` (`i % 7`). The seeded-race tests for 30 to 300 s give the same winners and order in 100% of cases. For the 600 s row, `calibrate.stat.test.ts` fits within its 0.2-point tolerance on the calibration seeds, and `pacing.stat.test.ts` passes with its own thresholds: median first finish 88% to 92% of the clock and at least 90% of races inside the window (85% to 95%, or 80% to 100% under 8 runners) | NFR | FR-242, FR-245 | G-21 |
| NFR-125 | NFR-45 and NFR-46 pass at 30 s and 60 s, 3 seeds, 200 runners, 1920 × 1080. NFR-19 figure overlap is measured in the same runs and reported at the gate beside the merge-base 60 s figure, not gated (rows 34, 37). A unit test gives, at span = k × s for a fixed s, the same screen snow drift per scroll pixel at every preset | NFR | NFR-45, NFR-46, NFR-19; FR-249 | G-21 |

**Changed:** FR-01 (six presets become seven, FR-243); the Normal setup-screen hashes (Q-171); the version 5 camera span of 5% to 15% (A-171) becomes FR-241's rule; AC-FE-03 c (clocks above 300 s used the 300 s ratio; now interpolate to and hold the 600 s row, FR-245); the snow drift (FR-249); the blend and label switch (FR-247). FR-57's camera tightening now also waits for the leader at 85% (FR-250). **Not changed:** the FinalStretch time trigger (AC-FE-17 b) and the panel, clock, banner and audio that hang off it. **Kept unchanged:** FR-66, NFR-01, NFR-19's reported status, NFR-45, NFR-46, every other engine requirement, and versions 13 and 14 apart from the hash baselines (Q-171).

## 5. Non-goals

| ID | Not in this item | Why |
|---|---|---|
| NG-80 | A free clock input or any clock other than the seven presets | Virgo answer 3: presets only |
| NG-81 | Clocks above 600 s, although the engine accepts up to 900 s | Virgo answer 3: 600 s is the maximum |
| NG-82 | Changing pace-to-clock behaviour, its default or its 90% target | Virgo answer 4 |
| NG-83 | New scenery, settings or Marathon décor along the longer course | Not asked; FR-246 keeps density |
| NG-84 | A Marathon theme, art or audio | Marathon is a preset, Virgo answer 2 |
| NG-85 | Any change to runner speeds, odds or the engine track length | BR-45, FR-242 |
| NG-86 | A rule that hides overlapping figures | Rows 34 and 37 removed it; overlap is reported (NFR-125) |

## 6. Stories (Epic-13)

New Epic-13 "Same speed at every clock": FR-240 to FR-250, BR-45, NFR-120 to NFR-125.

**Story 13.1: Same speed at every clock.** As the host, I want runners to move as they do at 180 s whatever clock I pick (FR-240 to FR-242, FR-246, FR-247, FR-249, FR-250, NFR-120 to NFR-122, NFR-125). **Trunk** (`camera.ts`, `journey.ts`, `decor.ts`, `arena.ts`, `scenery-draw.ts`; the last three overlap version 13's arena work, §3a).

**Story 13.2: Marathon preset.** As the host, I want a 10-minute Marathon on setup (FR-243, FR-244, FR-248, NFR-123). **Trunk** (`options.ts`, `strings.ts`, `setup.ts`, shared with versions 13 and 14).

**Story 13.3: Pace the Marathon.** As the host, I want the first runner home near 9 minutes in a Marathon (FR-245, NFR-124). **Trunk, engine** (`pacing.ts`): the only engine source touch; fairness tests gate it.

**Task 13.a: Baselines.** Before any change, on the merge base: R(8), R(10), R(200) per seed and their means, and the 180 s rates from 85% to the first finish, by the NFR-120 Vitest; the 7 arena hashes at 180 s; NFR-19 overlap at 60 s; `docs/delivery/WI-20261223-03/merge-base-js-<sha>.json` and `merge-base-css-<sha>.json` (NFR-120, NFR-121, NFR-123, NFR-125). **Leaf.**
**Task 13.b: Harness, tests and measurements.** Harness presets and range; update the five tests that assume six presets (§3); point `journey-budget.spec.ts` `BASE_DIR` at `docs/delivery/WI-20261223-03` (after version 13, its JS and CSS checks both read there); the NFR-120 Vitest; frame-rate, tag and overlap runs; 1920 × 1080 screenshots at 30 s and 600 s (start, a setting blend, the finish, a small field at 600 s) for Virgo at the gate (NFR-120, NFR-122, NFR-125, A-682). **Leaf.**

**Task 13.c: FR-250 wiring and capture.** An arena-level test that fails if `arena.ts` passes `finalStretch` to `viewTarget` other than through FR-250's exported function (the Gherkin scenario "The 30 s camera waits for 85% before tightening"); and a 30 s capture in the app shell for RK-102 at G0 (FR-250, NFR-120). **Leaf.**

**Strategist notes.** Trunk: 13.1 to 13.3 change shared modules; 13.3 is engine code and needs its stat run before merge. Leaf: 13.a, 13.b, 13.c. 13.3 is independent of 13.1 and can run in parallel. Design check: the seven-button preset row at mobile width (A-685).

```gherkin
Feature: The 180 s run speed at every clock

  Scenario Outline: Every preset moves at the 180 s speed
    Given <n> names and seeds 1, 2 and 3
    When a <clock> s race runs
    Then the mean scroll rate from the gun to the leader at 85% of the course is within 10% of R(<n>)
    And the scroll rate from 85% to the first finish is reported beside the 180 s figure

    Examples:
      | n   | clock |
      | 8   | 30    |
      | 10  | 600   |
      | 200 | 30    |
      | 200 | 600   |

  # Task 13.c: arena-level test through FR-250's exported function
  Scenario: The 30 s camera waits for 85% before tightening
    Given a 30 s race with 200 names
    When the FinalStretch panel shows with the leader at 63% of the course
    Then the camera's minimum span stays MIN_SPAN × 6 until the leader reaches 85%

  Scenario: Old results replay unchanged
    Given a seed, 200 names and the 120 s clock
    When the race runs on the merge base and on this item
    Then the winner and the finishing order are the same

  Scenario: The 180 s race is untouched
    When the 7 arena views are captured at 180 s
    Then their hashes match the merge base

  Scenario: Marathon on setup
    Given the setup screen in Vietnamese
    When the host picks "Marathon · 10:00"
    Then the clock is 600 s and the first-finish window reads 510 to 570 s
```

## 7. Assumptions

| ID | Assumption | Source |
|---|---|---|
| A-680 | "Marathon" reads the same in Vietnamese (the loanword is in common use); the label carries "10:00" in the `m:ss` form the clock already shows | `clock-text.ts`; Virgo answer 2 |
| A-681 | ±10% is the tolerance, gated from the gun to the leader at 85% of the course. An approximation (real engine, `CameraView`, `TrackScroll`, the time trigger and FR-250's 85% rule, following the leader, seeds 1 to 3; not the harness; shape-session script `scratchpad/sim/s7.mjs`, from `s6.mjs`) gave, against R(N) to 85% at 180 s: 8 runners +1.1% to +3.0%, 10 runners +0.4% to +0.8%, 200 runners −0.4% to +0.5%; at 30 s +0.3% to +2.9%. Without FR-250 (time trigger only, `s6.mjs`) 30 s was +10.5% to +13.8%. Reported, not gated: after FR-250 the tightened part is 14% to 15% of the course at 30 s and 60 s, 12% to 13% at 90 s, about 6% at 180 s, 2% at 600 s. In it, at 180 s, 200 runners scroll faster (about 220 px/s against about 158) and 8 and 10 runners slower (about 118 and 146 against 150 and 156; `s5.mjs`). The harness figures will differ and NFR-120 decides | Q-173; `s5.mjs`, `s6.mjs`, `s7.mjs` |
| A-682 | Keeping the five settings and the 10% markers at fixed track shares is the reading of "distance follows the clock": the same journey, longer or shorter. At 30 s the course is about 3 screens at the minimum span, so a setting lasts about 6 s and several markers show at once. Accepted as the look and shown at the gate | FR-246, FR-247 |
| A-683 | The blend cap of 0.16 keeps at least 4% of each setting unblended at 30 s; the wipe times (about 6.6 s at 180 s, about 4.5 s at 30 s) are blend width ÷ the leader's mean track speed at 200 runners (1 ÷ base crossing, `pacing.ts`) | FR-247 |
| A-690 | The leader's position for FR-250 is the first of the snapshot's top 10 (`top10[0]`), capped at the finish, as the progress strip reads it; at 180 s and above the time trigger already fires after the leader passes 85% in the approximation, so FR-250 changes only 30 s and 60 s there and NFR-121's 180 s hashes still match | `progress.ts`; `s7.mjs` |
| A-684 | Version 13's FR-189 applies unchanged at 600 s: 8 s passes from 6 s, every 24 s, none ending after the clock, so about 25 passes in a Marathon | v13 FR-189 |
| A-685 | Seven preset buttons fit the setup row; the design check confirms at 375 px width, else the row wraps to two lines | `setup.ts` |
| A-686 | A small field's spread in track share is not the same at every clock: speeds are redrawn every 30 steps whatever the clock, so a short race has fewer redraws and spreads wider, a long one tighter. Scaling the fit below 180 s would slow small fields at 30 s by 34% to 41% in the approximation; FR-241 therefore scales the fit only above 180 s | `scratchpad/sim/s4.mjs`, mode `whole` |
| A-687 | Calibration reruns only the 600 s row, or the other rows are checked identical before commit | FR-245 |
| A-688 | The JS allowance is the house figure of `journey-budget.spec.ts`; the Marathon label needs little or no CSS, so this item sets no CSS number of its own and takes version 13's 4,096 B check if that is merged first | NFR-123 |
| A-689 | Half a day of code: about 9 modules (options, strings, setup, camera, journey, decor, harness, arena, scenery-draw), each a few lines, plus rebase work where version 13 changed six of them | context-note file list |

## 8. Open questions for Virgo

| ID | Question | Recommended answer | Gate impact | Owner | Answer |
|---|---|---|---|---|---|
| Q-170 | How is the longer course built? (a) In the arena only: the camera span follows FR-241, the engine track stays 1.0, every seed's result for 30 to 300 s replays unchanged; (b) in the engine: track length scales with the clock, results for every clock change and the fairness tests are re-proved | **(a).** Same picture for the room, no engine risk, old seeds stay valid; only the 600 s pacing row touches the engine | FR-241, FR-242, NFR-124 | Virgo | answered 2026-12-23: "Arena only (Recommended)" |
| Q-171 | Two sets of pixel hashes change by design: every arena hash captured at 60 s (the 60 s view is 3× wider), and every setup-screen hash at any clock (the seventh preset button). (a) Re-record both sets once on this item's merge commit, with this item's own arena check at 180 s (NFR-121); (b) switch the arena hash checks to 180 s and re-record only the setup hashes; (c) keep the 60 s arena baselines and exempt them, re-recording only the setup hashes | **(a).** The setup hashes must be re-recorded under every option; one re-record of both keeps the other items' gates working with no rewrite of their specs; the merge order decides who re-records | NFR-121; v13 NFR-87, v14 NFR-100, NFR-101 | Virgo | answered 2026-12-23: "Yes, re-record once (Recommended)" |
| Q-172 | At 300 s and 600 s the runners of a small field spread out further than the screen shows at the 180 s speed. (a) FR-241: span = max(MIN × k, min(fit × min(1, k), MAX × k)); (b) span = max(MIN × k, min(fit, MAX × k)), the fit unscaled. In an approximation (`s4.mjs`, not the harness), at 300 s and 600 s: (a) scrolls 155 to 158 px/s for 8, 10 and 200 runners (180 s: 149 to 158), with 74% to 90% of the top 10 in view for 8 to 10 runners and 99% to 100% for 200; (b) keeps 100% in view but scrolls 93 to 95 px/s at 300 s and 52 to 53 px/s at 600 s for every field size, 200 runners included. Which? | **(a).** Your answer 1 asks for the 180 s speed at every clock; (b) would make every 300 s and 600 s race slower, and the gap in (a) shows only in small fields at 300 s and 600 s, where the strip still shows every runner | FR-241, NFR-120 | Virgo | answered 2026-12-23: "Keep the speed (Recommended)" |
| Q-173 | You decided "Measure before final zoom" on the understanding that the final stretch is the last 15% of the course. It starts on time remaining (≤ 0.1 × clock + 10 s), so it is about 37% of a 30 s race, 18% to 19% at 60 s, 12% to 13% at 90 s, about 6% at 180 s and 2% at 600 s. In it the camera tightens: with 200 runners it scrolls faster (about 220 px/s against about 158 in the gated part; at 30 s as at 180 s); 8 and 10 runners slow down in the 180 s stretch (118 and 146 against 150 and 156) and run +57% to +86% over it at 30 s. (a) Keep the decision: gate the gun to the time-based stretch, report the stretch; (b) gate by course share, the gun to the leader at 85% of the course, which fails at 30 s (+10.5% to +13.8%, `s6.mjs`) unless the 30 s camera tightening changes | **(a).** For 200 runners the faster scroll is the finish tightening the room already sees at 180 s, and its 30 s speed is within 5% of the 180 s stretch; only 30, 60 and 90 s have more than a tenth of the race in it | NFR-120, FR-250, A-681 | Virgo | answered 2026-12-23: "Gate the last 15% instead", option (b), not the recommendation; built in as FR-250 and NFR-120 |

## 9. Risks

| ID | Risk | Mitigation |
|---|---|---|
| RK-95 | At 30 s the span is 30% to 90% of the track, so far more of the 200 runners are on screen and frame rate drops | NFR-122 measures 30 s; if it misses, the Brief proposes a cap on k at 30 s and Virgo decides |
| RK-96 | A 600 s run is 10 minutes of drawing; slow leaks or a growing scroll value show only late | NFR-122 runs the full 600 s, 3 seeds |
| RK-97 | The calibration tool rewrites all rows and nudges 30 to 300 s results | FR-245 byte-identical rows; NFR-124 seeded tests |
| RK-98 | Merge order with versions 13 and 14 on `setup.ts`, `strings.ts` and the hash baselines | §3a; Q-171 |
| RK-99 | At 30 s the race looks slow to hosts used to today's fast short races | Virgo's answer 1 chose every clock; shown at the gate |
| RK-100 | At 30 s and 60 s the field packs 3× to 6× tighter on screen, so figures overlap more; nothing hides overlapping figures | Accepted risk: overlap is reported against the 60 s baseline and shown at the gate (NFR-125); tags stay gated by NFR-45 |
| RK-101 | The approximation's figures (A-681, Q-172) use the real `CameraView` and `TrackScroll` but follow the leader only, with no find or follow switch | NFR-120's Vitest drives the real camera code; the figures are re-stated from it at the gate |
| RK-102 | At 30 s and 60 s the "Nước rút" panel shows before the camera tightens (at 30 s from about 63% of the course), so the room sees the panel without the zoom for a few seconds | An assumption, not accepted: Q-173's answer did not cover it. Shown to Virgo at G0 in a 30 s capture taken in the app (the shell, which runs the FinalStretch flow), not the harness (Task 13.c) |

## 10. Traceability

| Goal | Impact | AG | UC | Context | Option | Epic/Story |
|---|---|---|---|---|---|---|
| G-21 | runners move at the 180 s speed at every clock | AG-03 | UC-03 | Race Spectacle | B | Epic-13 / Story 13.1: FR-240 to FR-242, FR-246, FR-247, FR-249, FR-250, NFR-120 to NFR-122, NFR-125 |
| G-21 | host picks a 10-minute Marathon | AG-01 | UC-01 | Race Setup | B | Story 13.2: FR-243, FR-244, FR-248, NFR-123 |
| G-21 | Marathon finishes near 9 minutes | AG-03 | UC-03 | Race | B | Story 13.3: FR-245, NFR-124 |
| G-21 | fair result | AG-03 | UC-03 | Race | B | all: BR-45, FR-242 |

## 11. Discovery items in this delta

Changed: D1 (frame and G-21, §1; non-goals, §5), D5 (§2), D6 (§4), D17 (§8) and D18 (Epic-13, §6). The P2 check needs a line for each other item:

- D2: not applicable - no new actor.
- D3: not applicable - sources are Virgo's answers of 2026-12-23 and the repository.
- D4: not applicable - AG-01 and AG-03 keep their goals.
- D7: not applicable - no subdomain change.
- D8: not applicable - G-21 is in §1.
- D9: not applicable - no new game event.
- D10: not applicable - Virgo chose the scope on 2026-12-23; the build fork is Q-170.
- D11, D12: not applicable - UC-01 gains a preset; flows unchanged.
- D13, D14: not applicable - no context change.
- D15: not applicable - no stored data.
- D16: not applicable - one option, with the build forks in Q-170 and Q-172.
- D19, D20: not applicable - no new process or decision table.
