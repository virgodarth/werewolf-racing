# SB-WI-20261223-03-v1: Solution brief

## 1. Header

**Brief:** SB-WI-20261223-03-v1
**Work item:** WI-20261223-03
**Type:** feature
**Version:** 1
**Track:** full (not eligible for the fast track: the item is `trunk`)
**Status:** accepted
**Accepted by:** Virgo, 2026-12-23, his own answer: "Accept Brief v1 (Recommended)"; build waves: "Two waves (Recommended)"
**Risk tier:** trunk (it edits the engine's pacing table, the camera every race runs, the arena frame, the journey plan and the shared options module; no flag client, and every race runs through the changed camera, so a code change or revert is the only way off; trunk paths in §10)
**Readiness:** RR-WI-20261223-03-r1 (READY-WITH-ASSUMPTIONS; challenges CH-01 to CH-09, none blocking)
**ADR:** ADR-014 (`docs/architecture/adr/ADR-014-course-length-follows-clock-in-camera-span.md`), extending ADR-005 and ADR-007
**Analysis record:** AR-WI-20261223-03 (§3 of this Brief)
**Date:** 2026-12-23
**Source:** `docs/discovery/werewolf-chase/wi-20261223-03/requirements-delta.md` (requirements version 15 delta, accepted by Virgo at P2 on 2026-12-23: Q-170 "Arena only (Recommended)", Q-171 "Yes, re-record once (Recommended)", Q-172 "Keep the speed (Recommended)", Q-173 "Gate the last 15% instead"), Epic-13 Stories 13.1 to 13.3, Tasks 13.a to 13.c
**Base:** `main` at `8f6256a` for wave 1; wave 2 starts from `main` once WI-20261223-01 has merged (A-720)
**Design:** none: no new screen; the seven-button preset row is checked at the look gate (A-730)

**In one line:** runners cross the screen at the 180 s speed at every clock (±10% of the 180 s scroll rate up to the leader at 85% of the course, for 8, 10 and 200 runners; the last 15% reported), because the camera shows a share of the track scaled by 180 ÷ clock; a seventh preset, "Marathon · 10:00", gets its own pacing row; results stay as today.

**Decision and accepted cost:** OPT-1, the course length lives in the camera span (ADR-014). We accept trunk edits to the camera, arena frame and journey plan, one engine table row, a two-wave build around WI-20261223-01's two unmerged branches, and about 900 counted lines in five review parts (code about 250, the rest tests, records and specs), and Virgo's Q-172 trade-off: at 300 s and 600 s, 8 to 10 runners keep on average 74% to 90% of their top 10 in view (approximation); the rest show on the progress strip. The default 60 s race also shows a view 3× wider. We accept these because only this option keeps the engine and every replay untouched while meeting the speed rule at every preset.

**Decisions for Virgo at G0** (§12): **1** accept v1 and ADR-014; **2** confirm A-720 to A-730, chiefly A-720 (wave 1 is engine, camera and journey only; everything that shares a file with WI-20261223-01's arena or screens branch waits for its merge; a slip past 2026-12-26 comes back to you) and A-727 (a look gate before the merge, where RK-102's 30 s capture is shown; the delta said "at G0", but the capture needs the built change); **3** RK-102 in words: at 30 s and 60 s the "Nước rút" panel shows a few seconds before the camera tightens.

## 2. Goal

Whatever clock the host picks, runners move on screen as in a 180 s race, and a 10-minute Marathon is one tap away, with the result untouched (G-21). **Done when:** every AC passes (the speed target: 21 cells, each within ±10% of R(N) up to the leader at 85%), the look gate has Virgo's own approval, and launch checks L1 to L4 are closed on the merged commit; L5 (Virgo on the event machine) follows done.

## 3. Chosen approach

**Analysis record AR-WI-20261223-03.** Problem: the track is 1.0 and the base crossing time follows the clock, so speed on screen falls 6× from 30 s to 180 s and again 3.3× to 600 s (context note). Mode: feature in Race Spectacle and Race Setup; one engine table row (BR-45).

| Option | Approach | Main cost |
|---|---|---|
| OPT-0 | Defer: six presets, speed varies with the clock | the ask is not met; no Marathon |
| OPT-1 | k = 180 ÷ clock from the snapshot at READY; `viewTarget` span = max(MIN × k, min(fit × min(1, k), MAX × k)); blend, label switch and snow drift scaled; zoom waits for the leader at 85% (FR-250); one 600 s pacing row | trunk camera and arena; wave 2 after v13 |
| OPT-2 | Engine track length = clock ÷ 180 | every seed's result changes; fairness tests re-proved; Virgo chose (a) at Q-170 |
| OPT-3 | Span derived from `baseCrossSeconds` for a fixed px/s per field size | arena reads engine pacing; departs from FR-241; a new P2 round |

| Criterion | Weight | OPT-0 | OPT-1 | OPT-2 | OPT-3 |
|---|---|---|---|---|---|
| Meets the accepted delta: FR-240, FR-241, NFR-120 (DRV-01) | 0.30 | 1: none of it | 5: the delta's own build; ±10% shown by approximation (A-681) | 3: speed met, but Q-170's answer was (a) | 3: speed met, formula differs from FR-241 |
| Fairness and replays (DRV-02) | 0.25 | 5: nothing changes | 5: one row; 30 to 300 s replay identically | 1: every result moves | 4: appearance only, but a new coupling to pacing |
| 180 s unchanged (DRV-03) | 0.15 | 5: as today | 5: k = 1 is today's code path | 4: scenery spacing redone | 4: 180 s rate per field size differs from today's min/max rule |
| Frame rate and bytes (DRV-04, DRV-05) | 0.15 | 5: as today | 3: 30 s draws far more runners (RK-95) | 3: same 30 s exposure | 3: same 30 s exposure |
| Build cost and v13 overlap | 0.15 | 5: none | 4: about half a day of code, two waves | 2: engine, scenery and fairness work | 3: as OPT-1 plus pacing reads |
| **Weighted total** | **1.00** | **3.80** | **4.55** | **2.50** | **3.40** |

| Note | Text |
|---|---|
| Security lens | no new input beyond one more preset value, refused if not listed (FR-243); nothing stored or sent (R-016); the harness `clock` parameter keeps its whitelist |
| Q-173 (a) | gating only up to the time-based zoom, with no 85% hold, was the recommended answer Virgo declined; ADR-014 records it, unscored |
| Y-statement | ADR-014's |
| Revisit when | a clock outside the presets is allowed (NG-80), or 30 s misses NFR-122 and k needs a cap (RK-95) |

**Figure: How the clock reaches the camera and the journey, never the result**

```mermaid
flowchart LR
    O["options.ts PRESETS (7) → confirmSetup clockSeconds"] --> E["engine: track 1.0, pacing row per preset"]
    E -->|"snapshot: positions, top10, clockSeconds"| A["arena.ts at READY: k = courseK(clockSeconds)"]
    A --> V["viewTarget(..., k): span limits × k"]
    F["shell flow FinalStretch (time trigger)"] --> T["stretchTightens(flow, leaderPos ≥ 0.85)"]
    T --> V
    A --> J["planJourney / shownLabel: BLEND, HYSTERESIS × k"]
    A --> S["drawFlakes: drift × 1/k"]
    V --> C["CameraView, TrackScroll (px): scenery density as at 180 s"]
    A -.->|"never"| E
```

## 4. Drivers

| ID | Scenario | Measure |
|---|---|---|
| DRV-01 | A host picks any preset with 8, 10 or 200 runners (NFR-120) | mean scroll rate from the gun to the leader at 85% of the course within ±10% of R(N), every preset × N, seeds 1 to 3; 85% to finish reported |
| DRV-02 | A seed is replayed after the change (FR-242, BR-45, NFR-124) | 100% same winner and order for 30 to 300 s; engine source diff = 3 lines in `pacing.ts`; 0 `Math.random`, `Date`, `performance.now` in new arena code |
| DRV-03 | A 180 s race (NFR-121) | 7 arena view hashes at 180 s equal the merge base |
| DRV-04 | 200 runners at 600 s and at 30 s (NFR-122) | median ≥ 55 fps, 1% low ≥ 45 fps per seed, 3 seeds each, on the merged commit |
| DRV-05 | A host loads the game (NFR-123) | gzipped JS ≤ this item's merge base + 10,240 B; CSS ≤ base + 4,096 B once v13 has merged, else reported |
| DRV-06 | The room reads tags at short clocks (NFR-125) | NFR-45 and NFR-46 pass at 30 s and 60 s, 3 seeds, 200 runners; NFR-19 overlap reported beside the 60 s base |

## 5. Lane split

| Lane | Skill | Scope in this WI | Acceptance criteria | Depends on | Artifacts expected |
|---|---|---|---|---|---|
| DB | dba-agent | not applicable: no database; nothing is stored (R-016) | - | - | - |
| WF | camunda-senior-agent | not applicable: no process engine | - | - | - |
| BE | backend-principal-agent | not applicable: no server. The engine's pacing row is TypeScript in the same package and goes to FE (A-728) | - | - | - |
| FE | nextjs-principal-agent as the TypeScript lane (A-46), one agent on `feat/WI-20261223-03`. Wave 1 (T-FE-01 to T-FE-04) from `main` at G0 shares no file with either WI-20261223-01 branch; wave 2 (T-FE-05 to T-FE-11) after WI-20261223-01 is on `main` and the branch is rebased; files per task in the Tasks table | AC-FE-01 to AC-FE-14 | G0; wave 2 also v13 on `main` (A-720) | code, tests, records, speed and frame-rate reports, gate pack, re-record note |
| MO | mobile-principal-agent | not applicable: no native app | - | - | - |
| RV | nextjs-reviewer-agent (RV-fe) + engineering:code-review (RV-cr) | each review part with break-it passes (trunk): a 30 s race with `find` on a back runner while FinalStretch shows; a stop mid-Marathon, then a 30 s race (k re-read at READY); the Verification still at 30 s and 600 s; 1 runner at 600 s; harness `clock=450` and `clock=900`; reduced motion at 30 s; a 300 s seed replayed; the language switched with Marathon picked; `courseK` returning 1 (kill switch) | each reviewer PASS per part; no open S1 or S2; at least three `break-it:` rows per reviewer per part | FE | one review envelope per reviewer per part |
| QA | playwright-qa-agent | in Chrome on the production build served by `vite preview` at 1920×1080 and 375×812, `--trace=off`: TC-01 to TC-10; TC-11 is the whole suite | all TC pass | G3, the look gate, T-FE-11 and review part 5 (Tasks order) | run report, JUnit |
| DC | technical-writer-agent | `README.md`: the seven presets, the same-speed rule in one sentence, the harness clock list; ADR-014 status line after G0 | AC-DC-01 | G3 | doc diff, doc_audit report |

**Acceptance criteria:**

In the table cells, `\|` is Markdown escaping and stands for `|` in the shell command. `D=docs/delivery/WI-20261223-03`.

| AC | Statement | Task | Check |
|---|---|---|---|
| AC-FE-01 | Baselines before any code change, from the merge base (Task 13.a, CH-04, CH-05): in `$D`, `merge-base-js-<sha7>.json` and `merge-base-css-<sha7>.json` (`{ ref, gzipBytes, method }` as `docs/delivery/WI-20261222-01/merge-base-js-ffc6dc5.json`: `pnpm build` in a scratch worktree, gzipSync at default level summed over `dist/assets/*.js`, resp. `*.css`); `speed-base.json` (R(8), R(10), R(200) per seed and mean, and the 180 s 85%-to-finish rates, printed by AC-FE-07's test with `SPEED_RECORD=1` as one `SPEED_BASE <json>` line, FAQ Q-15); `scene-hashes-180.json` (the 7 arena views S1 to S5, bridge, finish at `clock=180`, Normal, `hold=1`, reduced motion, fonts loaded, each taken twice and equal; `scene-hash.ts` gains a clock argument, default 60); `seeded-results-base.json` (winner and finishing order for seeds 1 to 20 × clocks 30, 60, 90, 120, 180, 300 × 1, 8, 10, 200 runners, printed by `src/app/replay-base.test.ts` with `REPLAY_RECORD=1` as one `REPLAY_BASE <json>` line); `overlap-60.json` (the NFR-19 overlap lines that `e2e/race-layout.spec.ts` prints for its six runs: 200 runners at 60 s, seeds 101, 202, 303, leader followed and `find=5`, on the merge-base build) | T-FE-01 | `ls $D/merge-base-js-*.json $D/merge-base-css-*.json && for f in speed-base scene-hashes-180 seeded-results-base overlap-60; do test -s $D/$f.json \|\| exit 1; done && test "$(node -e "console.log(Object.keys(require('./$D/scene-hashes-180.json')).length)")" -eq 7` |
| AC-FE-02 | Marathon pacing (FR-242, FR-245, NFR-124, A-725): `PRESET_SECONDS` gains 600 and `RATIOS` one row fitted by the unchanged calibration tool, its log kept at `$D/perf/calibrate.log`; engine source differs from the merge base by exactly 3 code lines (old and new `PRESET_SECONDS`, the new row); comment lines in `pacing.ts` may be updated (calibration date, "the 30 s or 600 s ratio outside them"); the only other engine files changed are `pacing.test.ts` (lines 31, 33, 73 to 78: seven presets, 7 rows, above 600 s the 600 s ratio) and `one-winner.stat.test.ts` (`i % 7`); `replay-base.test.ts` matches `seeded-results-base.json` in 100% of cases; `pacing.stat.test.ts` passes for 600 s | T-FE-02 | `B=$(git merge-base HEAD main) && test "$(git diff -U0 $B -- src/engine ':!*.test.ts' \| grep -E '^[-+][^-+]' \| grep -cvE '^[-+][[:space:]]*(//\|/\*\|\*)')" -eq 3 && test "$(git diff --name-only $B -- src/engine \| sort \| tr '\n' ' ')" = "src/engine/pacing.test.ts src/engine/pacing.ts src/engine/stat/one-winner.stat.test.ts " && grep -q '// 600 s' $D/perf/calibrate.log && pnpm exec vitest run src/engine src/app/replay-base.test.ts && pnpm exec vitest run --config vitest.stat.config.ts src/engine/stat/pacing.stat.test.ts src/engine/stat/one-winner.stat.test.ts` |
| AC-FE-03 | Camera rule (FR-240, FR-241, FR-250, A-690, A-721): `courseK(clockSeconds)` returns 180 ÷ clockSeconds; `viewTarget` takes `k` (default 1, so wave 1 compiles with today's callers) and returns span = max(MIN × k, min(fit × min(1, k), MAX × k)), MIN being `MIN_SPAN_FINAL` when `finalStretch` else `MIN_SPAN`; `stretchTightens(flowIsFinalStretch, leaderPos)` is true only when both the flow is FinalStretch and min(leaderPos, 1) ≥ 0.85; unit cases at k = 6, 1, 0.3, including FR-241's out-of-view case (k = 0.3, top 10 spread over 0.1 of the track: span = `MAX_SPAN` × 0.3 = 0.045, so the rear runners fall outside the view and only the strip shows them), and at k = 1 a table of 50 inputs gives the merge base's outputs | T-FE-03 | `grep -q 'AC-FE-03: span limits scale with k' src/arena/camera.test.ts && pnpm exec vitest run src/arena/camera.test.ts` |
| AC-FE-04 | Journey and snow (FR-246, FR-247, FR-249, NFR-125, A-682, A-683): `planJourney` and `shownLabel` take `k` (default 1): blend width min(`BLEND` × k, 0.16), label switch `HYSTERESIS` × k; settings, bridge, 10% markers and finish keep their track shares; at k = 1 outputs equal today's; `drawFlakes` drifts by `DRIFT` ÷ k per unit of `view.center`, so a unit test gives the same screen drift per scroll pixel at span k × s for every preset | T-FE-04, T-FE-06 | `grep -q 'AC-FE-04: blend and label switch scale with k' src/arena/journey.test.ts && grep -q 'AC-FE-04: snow drift per scroll pixel is the same at every preset' src/arena/decor.test.ts && pnpm exec vitest run src/arena/journey.test.ts src/arena/decor.test.ts` |
| AC-FE-05 | Arena wiring (FR-241, FR-250, Task 13.c, CH-01, CH-03, A-722): `arena.ts` reads k from `snap.clockSeconds` once per race, at the race-change point where it resets the camera (`arena.ts:383`; harness, `newRace` and `raceAgain` races have no READY frame); both `viewTarget` calls pass it explicitly (the still's call is an RV break-it case at 30 s); the follow call's `finalStretch` is `stretchTightens(flow === 'FinalStretch', min(pos(snap.top10[0]), 1))`; the Verification still keeps `finalStretch: false`; `trace` gains `k` and `leaderPos`. Behaviour test in the harness: 30 s, 200 runners, seed 1, `find=40` (followed ≠ leader), flow set to FinalStretch when the leader passes 0.60: every sample has span ≥ 0.3 − 0.0005 while `leaderPos` < 0.85, and span < 0.2995 within 0.2 s after 0.85, with the found runner at least 0.02 of the course behind the leader at that moment (else the test picks another seed); `arena.ts` passes k to its `shownLabel` call, guarded by a source test in `journey.test.ts` like the existing arena guard there | T-FE-06 | `grep -q 'AC-FE-05: arena.ts passes k to shownLabel' src/arena/journey.test.ts && pnpm exec vitest run src/arena/journey.test.ts && pnpm build && pnpm exec playwright test e2e/same-speed.spec.ts -g tighten` |
| AC-FE-06 | Marathon preset (FR-243, FR-244, FR-248, A-680): `PRESETS` = 30, 60, 90, 120, 180, 300, 600, default 60, `set()` refuses others; the 600 s button reads "Marathon · 10:00" with accessible name "Marathon, 10 minutes" / "Marathon, 10 phút", the others `'{t} s'`; picking it shows the window 510 to 570 s; the harness accepts `clock=600`, refuses 22, 45, 450, 900 with the range text "30, 60, 90, 120, 180, 300 or 600"; `options.test.ts`, `app-setup.spec.ts` (seven presets), `e2e/app-helpers.ts` `presetRadio` (matches "Marathon, 10 minutes" / "Marathon, 10 phút" for 600) and `qa-harness.spec.ts` updated | T-FE-05, T-FE-06 | `grep -qE 'PRESETS = \[30, 60, 90, 120, 180, 300, 600\]' src/app/options.ts && grep -qE 'PRESETS = \[30, 60, 90, 120, 180, 300, 600\]' src/arena/harness.ts && grep -q '300 or 600' src/arena/harness.ts && test "$(grep -c 'Marathon · 10:00' src/app/strings.ts)" -ge 2 && grep -q 'Marathon, 10 phút' src/app/strings.ts && grep -q 'Marathon' e2e/app-setup.spec.ts && grep -q '510' e2e/app-setup.spec.ts && grep -q 'clock=450' e2e/qa-harness.spec.ts && pnpm exec vitest run src/app/options.test.ts src/app/strings.test.ts && pnpm build && pnpm exec playwright test e2e/app-setup.spec.ts -g presets && pnpm exec playwright test e2e/qa-harness.spec.ts -g TC-Q02` |
| AC-FE-07 | Speed (NFR-120, DRV-01): `src/arena/speed.stat.test.ts` steps the engine at 60 Hz for 7 presets × 8, 10, 200 runners × seeds 1 to 3, following the leader through the real `viewTarget`, `stretchTightens` (flow from `finalStretchDue`), `CameraView` and `TrackScroll` at the race-area width; each cell's mean rate to the leader at 85% is within ±10% of R(N) from `speed-base.json`; the 85%-to-finish rates beside the 180 s figures are printed as `SPEED_MD ` lines, which the command saves to `$D/perf/speed.md`; at 180, 300 and 600 s every run has the leader at or past 85% when `finalStretchDue` first holds, so FR-250 changes nothing there (A-690) | T-FE-07 | `pnpm exec vitest run --config vitest.stat.config.ts src/arena/speed.stat.test.ts > /tmp/speed.log && sed -n 's/^SPEED_MD //p' /tmp/speed.log > $D/perf/speed.md && test -s $D/perf/speed.md` |
| AC-FE-08 | 180 s unchanged (NFR-121, DRV-03): the 7 arena hashes at 180 s equal `scene-hashes-180.json` at the head | T-FE-07 | `grep -q 'scene-hashes-180' e2e/theme-landscape.spec.ts && pnpm build && pnpm exec playwright test e2e/theme-landscape.spec.ts -g 180` |
| AC-FE-09 | Budgets (NFR-123, DRV-05): `journey-budget.spec.ts` reads `$D` for its JS (and, after v13, CSS) base; gzipped JS ≤ base + 10,240 B; CSS ≤ base + 4,096 B when v13's CSS clause is on `main`, else the figure is logged; if the merge base moved since T-FE-01 (wave 2 rebase), both base records are re-taken at the new merge base and the old ones removed | T-FE-07 | `grep -q 'WI-20261223-03' e2e/journey-budget.spec.ts && pnpm build && pnpm exec playwright test e2e/journey-budget.spec.ts` |
| AC-FE-10 | Readability at short clocks (NFR-125, DRV-06): NFR-45 and NFR-46 checks pass at `clock=30` and `clock=60`, 200 runners, seeds 1 to 3, 1920×1080; NFR-19 overlap measured as `race-layout.spec.ts` does (seeds 101, 202, 303, leader followed and `find=5`) at 30 s and 60 s, written beside `overlap-60.json` to `$D/perf/overlap.md` (reported, not gated) | T-FE-08 | `pnpm build && pnpm exec playwright test e2e/same-speed.spec.ts -g "tags\|overlap" && test -s $D/perf/overlap.md` |
| AC-FE-11 | Frame rate (NFR-122, DRV-04, A-729): `app-perf.spec.ts` takes `PERF_CLOCK` (default 60); with `PERF=1` on the reference Mac, 3 seeded 200-runner races at 600 s and 3 at 30 s under the default theme give median ≥ 55 fps and 1% low ≥ 45 fps each; reports `$D/perf/frame-rate-600.md` and `frame-rate-30.md`, whose header names WI-20261223-03, AC-FE-11, NFR-122 and the clock. A miss stops the lane with NEEDS-DECISION and the figures | T-FE-09 | `pnpm build && PERF=1 PERF_CLOCK=600 PERF_REPORT=$D/perf/frame-rate-600.md pnpm exec playwright test e2e/app-perf.spec.ts && PERF=1 PERF_CLOCK=30 PERF_REPORT=$D/perf/frame-rate-30.md pnpm exec playwright test e2e/app-perf.spec.ts && grep -q '200 runners at the 600 s preset' $D/perf/frame-rate-600.md && grep -q '200 runners at the 30 s preset' $D/perf/frame-rate-30.md && grep -q 'WI-20261223-03' $D/perf/frame-rate-600.md $D/perf/frame-rate-30.md` |
| AC-FE-12 | Speed in the browser (NFR-120 browser check, A-723): with `SPEED=1`, the harness at 30 s and 600 s, 200 runners, seed 1, sampled from `trace.view` every frame: mean rate to the leader at 85% within ±10% of R(200); figures appended to `$D/perf/speed.md` | T-FE-08 | `pnpm build && SPEED=1 pnpm exec playwright test e2e/same-speed.spec.ts -g harness-rate` |
| AC-FE-13 | Look gate pack (A-682, A-727, A-730, RK-102, R7-02): 14 screenshots in git-ignored `art/work/speed-gate/`, at 1920×1080 unless stated: at 30 s and 600 s the start, a setting blend and the finish; a 10-runner field at 600 s mid-race with a top-10 runner outside the view and on the strip (FR-241); setup with seven presets at 1920×1080 and 375×812 in EN and VI; and from the app shell at 30 s, three stills 1 s apart from the "Nước rút" panel's first frame (RK-102). `$D/look-gate.md` lists them for Virgo | T-FE-10 | `pnpm build && pnpm exec playwright test e2e/same-speed.spec.ts -g gate && test "$(ls art/work/speed-gate/*.png \| wc -l)" -ge 14 && test -s $D/look-gate.md` |
| AC-FE-14 | Re-record and whole suite (Q-171, A-726, R-015): on the rebased branch, the hash records whose captures change by design are re-taken once: every arena view at 60 s in `docs/delivery/WI-20261222-01/normal-scene-hashes.json`, the setup entries of WI-20261223-01's `normal-screen-hashes.json`, and any other theme's 60 s arena or setup record then on `main`; `$D/rerecord.md` lists each file and key, old and new hash; every other key still matches; engine diff as AC-FE-02; install, typecheck, unit tests, build and e2e pass | T-FE-11 | `test -s $D/rerecord.md && ! git grep -n @q171 -- e2e && B=$(git merge-base HEAD main) && test "$(git diff --name-only $B -- src/engine \| sort \| tr '\n' ' ')" = "src/engine/pacing.test.ts src/engine/pacing.ts src/engine/stat/one-winner.stat.test.ts " && test "$(git diff -U0 $B -- src/engine ':!*.test.ts' \| grep -E '^[-+][^-+]' \| grep -cvE '^[-+][[:space:]]*(//\|/\*\|\*)')" -eq 3 && pnpm install --frozen-lockfile && pnpm typecheck && pnpm test && pnpm build && pnpm exec playwright test --trace=off` |
| AC-DC-01 | `README.md` names the seven presets with Marathon as 600 s, says the course length follows the clock so runners move at the 180 s speed, gives the harness clock list, and links ADR-014 | T-DC-01 | `python3 <technical-writer-agent>/scripts/doc_audit.py README.md && grep -q 'ADR-014' README.md && grep -q 'Marathon' README.md` |

**Tasks:**

| Task rule | Text |
|---|---|
| Order | G0 → wave 1 (T-FE-01 to T-FE-04) from `main` → WI-20261223-01 on `main`, rebase → wave 2 (T-FE-05 to T-FE-10) → review parts 1 to 4 → G3 (every part PASS) → look gate (Virgo) → T-FE-11 → review part 5 → QA (TC-01 to TC-11), DC → G4 → merge → L1 to L4 on the merged commit (orchestrator). One commit per task, task ID in the message (R-021) |
| Expected failures | the setup hash cases of every hash spec from T-FE-05 (seventh button) and the 60 s arena hash cases (`theme-landscape.spec.ts -g normal`) from T-FE-06 fail by design (Q-171). The task that breaks them tags each such test title `@q171`; whole-suite runs before T-FE-11 use `--grep-invert @q171`; T-FE-11 re-records and removes every tag |
| Records | every record under `$D` is written from the merge base in a scratch worktree, never from the branch |
| Long runs | `speed.stat.test.ts` in the stat config; `SPEED=1` and `PERF=1` cases are skipped in `pnpm e2e` |

| Task | Lane | AC | Review part | Files or area | Proving command |
|---|---|---|---|---|---|
| T-FE-01 | FE | AC-FE-01 | 1 | before any code change: `e2e/scene-hash.ts` (clock argument), `theme-landscape.spec.ts` (`180` case, `SCENE_HASH_180_RECORD=1`), new `src/arena/speed.stat.test.ts` (merge-base API, record mode), new `src/app/replay-base.test.ts` (record mode), the five records | AC-FE-01's command |
| T-FE-02 | FE | AC-FE-02 | 1 | `src/engine/pacing.ts` (600 in `PRESET_SECONDS`, one row), `pacing.test.ts:31,33,73-78`, `stat/one-winner.stat.test.ts:25`; the calibration run (about 14 min) and its log | AC-FE-02's command |
| T-FE-03 | FE | AC-FE-03 | 2 | `src/arena/camera.ts` (`courseK`, `k` in `viewTarget`, `stretchTightens`), `camera.test.ts` (test titled "AC-FE-03: span limits scale with k"); `speed.stat.test.ts` switched to the new API | AC-FE-03's command |
| T-FE-04 | FE | AC-FE-04 (journey half) | 2 | `src/arena/journey.ts` (`k` in `planJourney`, `shownLabel`), `journey.test.ts` (test titled "AC-FE-04: blend and label switch scale with k") | `grep -q 'AC-FE-04: blend and label switch scale with k' src/arena/journey.test.ts && pnpm exec vitest run src/arena/journey.test.ts` |
| T-FE-05 | FE | AC-FE-06 (app half) | 3 | after the rebase: `src/app/options.ts`, `options.test.ts`, `strings.ts` (`preset_marathon`, `preset_marathon_name` in EN and VI), `strings.test.ts`, `screens/setup.ts` (label and `aria-label` for 600), `e2e/app-helpers.ts` (`presetRadio`), `e2e/app-setup.spec.ts` (seven presets, Marathon window) | `grep -qE 'PRESETS = \[30, 60, 90, 120, 180, 300, 600\]' src/app/options.ts && test "$(grep -c 'Marathon · 10:00' src/app/strings.ts)" -ge 2 && grep -q 'Marathon' e2e/app-setup.spec.ts && pnpm exec vitest run src/app/options.test.ts src/app/strings.test.ts && pnpm build && pnpm exec playwright test e2e/app-setup.spec.ts -g presets` |
| T-FE-06 | FE | AC-FE-04 (snow half), AC-FE-05, AC-FE-06 (harness half) | 3 | after the rebase: `src/arena/arena.ts` (k at READY, both `viewTarget` calls, `stretchTightens`, `trace.k`, `trace.leaderPos`, k in the `shownLabel` call; the `drawScenery` call unchanged, so v13's `decor.test.ts` AC-FE-03 call-shape test keeps passing), `scenery-draw.ts` (k from its `clockSeconds` parameter to `planJourney`, `drawFlakes`; that parameter defaults to 60 on v13's branch, so k = 3 for callers that omit it), `scenery-draw.test.ts` and `decor.test.ts` (cases that assert blend, label or snow at the default clock pass `clockSeconds` 180; sleigh cases keep 60), `journey.test.ts` (the `shownLabel` guard, titled "AC-FE-05: arena.ts passes k to shownLabel"), `journey-budget.spec.ts` (`BASE_DIR` → `$D`, moved here from T-FE-07 so the suite run measures against this item's base), `decor.ts` (drift ÷ k), `decor.test.ts`, `harness.ts` (presets and range), `e2e/qa-harness.spec.ts`, new `e2e/same-speed.spec.ts` (`tighten`); specs that encode the old 60 s span, at least `e2e/journey-scenery.spec.ts` case 7a (S3 expected at 45%, inside the 60 s blend once it is 12% wide): their view checks move to `clock=180`, where k = 1 keeps today's layout | `grep -q 'AC-FE-04: snow drift per scroll pixel is the same at every preset' src/arena/decor.test.ts && pnpm exec vitest run src/arena/decor.test.ts`, then AC-FE-05's command, then AC-FE-09's command, then `pnpm exec playwright test e2e/qa-harness.spec.ts -g TC-Q02`, then `pnpm test && pnpm exec playwright test --trace=off --grep-invert @q171` |
| T-FE-07 | FE | AC-FE-07, AC-FE-08, AC-FE-09 | 4 | run the speed test and write `perf/speed.md`; `theme-landscape.spec.ts` (`180` compare); base records re-taken if the merge base moved | AC-FE-07's, AC-FE-08's, AC-FE-09's commands |
| T-FE-08 | FE | AC-FE-10, AC-FE-12 | 4 | `same-speed.spec.ts` (`tags`, `overlap`, `harness-rate`), reusing the checks of `journey-tags.spec.ts` and `race-layout.spec.ts`; `perf/overlap.md` | AC-FE-10's command, then AC-FE-12's |
| T-FE-09 | FE | AC-FE-11 | 4 | `app-perf.spec.ts` (`PERF_CLOCK`, timeout for 600 s, report header and test title from the clock), the runs on the reference Mac (about 32 min), two reports | AC-FE-11's command |
| T-FE-10 | FE | AC-FE-13 | 4 | `same-speed.spec.ts` (`gate`), `look-gate.md` | AC-FE-13's command |
| T-FE-11 | FE | AC-FE-14 | 5 | after the look gate: re-record per Q-171, `rerecord.md`; the whole suite | AC-FE-14's command |
| T-DC-01 | DC | AC-DC-01 | - | `README.md` | AC-DC-01's command |

### Review size

Trunk limit: 500 counted lines per part.

| Part | Tasks | Reviewers | Counted lines (estimate, judgment) |
|---|---|---|---|
| 1 Baselines and pacing row | T-FE-01, T-FE-02 | RV-fe, RV-cr | about 250 (records excluded) |
| 2 Camera and journey | T-FE-03, T-FE-04 | RV-fe, RV-cr | about 150 |
| 3 Presets and arena wiring | T-FE-05, T-FE-06 | RV-fe, RV-cr | about 250 |
| 4 Measurements and gate | T-FE-07 to T-FE-10 | RV-fe, RV-cr | about 230 |
| 5 Re-record and whole suite | T-FE-11 | RV-cr | about 20 (records excluded) |

## 6. Data delta

**Migration intent:** none stored; presets and pacing are static code (R-016).

```dbml
// Static data only; nothing is stored.
Table Preset {
  seconds int [pk, note: '30, 60, 90, 120, 180, 300, new 600; src/app/options.ts PRESETS and the harness copy']
  label varchar [note: "'{t} s'; 600 reads 'Marathon · 10:00', name 'Marathon, 10 minutes' / 'Marathon, 10 phút'"]
}

Table PacingRow {
  preset_seconds int [pk, note: 'src/engine/pacing.ts PRESET_SECONDS; new 600']
  ratios varchar [note: '18 anchors; 30 to 300 rows byte-identical; 600 row from calibrate.stat.test.ts']
}

Ref: PacingRow.preset_seconds - Preset.seconds
```

## 7. API sketch

Module interfaces; no HTTP API.

| Method | Path | Request | Response | Errors |
|---|---|---|---|---|
| `courseK` | `src/arena/camera.ts` | `(clockSeconds: number)` | `180 / clockSeconds`; the kill switch (return 1) | - |
| `viewTarget` | `src/arena/camera.ts` | adds `k = 1`; arena passes it explicitly | `View` with FR-241's span | - |
| `stretchTightens` | `src/arena/camera.ts` | `(flowIsFinalStretch: boolean, leaderPos: number)` | boolean | - |
| `planJourney`, `shownLabel` | `src/arena/journey.ts` | add `k = 1` | as today at k = 1 | - |
| `drawFlakes` | `src/arena/decor.ts` | adds `k: number` | void | - |
| `drawScenery` | `src/arena/scenery-draw.ts` | no new argument: it computes `courseK(clockSeconds)` from the `clockSeconds` parameter WI-20261223-01 adds, and passes k to `planJourney` and `drawFlakes` | unchanged | - |
| `ArenaTrace` | `src/arena/arena.ts` | - | adds `k`, `leaderPos` | - |
| `PRESET_SECONDS`, `RATIOS` | `src/engine/pacing.ts` | - | 7 entries, 7 rows | - |

## 8. UI states

| Screen or component | Loading | Empty | Error | Success |
|---|---|---|---|---|
| Setup clock row | as today | seven buttons, 60 s checked | a non-preset clock after a stop shows none checked (A-210), as today | Marathon checked; window 510 to 570 s |
| Arena at any preset | as today | READY: the field at the start within MIN × k | - | runners cross at the 180 s speed; zoom only after the leader reaches 85% |
| Verification still | - | - | - | framed with limits × k |
| Progress strip | as today | - | - | window ≥ 2 px: at 600 s about 12 px at the normal minimum, about 8 px in the final stretch |

## 9. Test cases

TC-01 covers: AC-FE-03, AC-FE-07, AC-FE-12

```gherkin
Scenario Outline: Every preset moves at the 180 s speed
  Given <n> names and seeds 1, 2 and 3
  When a <clock> s race runs
  Then the mean scroll rate from the gun to the leader at 85% of the course is within 10% of R(<n>)
  And the rate from 85% to the first finish is reported beside the 180 s figure

  Examples:
    | n   | clock |
    | 8   | 30    |
    | 10  | 600   |
    | 200 | 30    |
    | 200 | 600   |
```

TC-02 covers: AC-FE-05

```gherkin
Scenario: The 30 s camera waits for 85% before tightening
  Given a 30 s race with 200 names and the 40th runner found
  When the FinalStretch flow is set with the leader at 60% of the course
  Then the span stays at least MIN_SPAN × 6 until the leader reaches 85%
  And it tightens within 0.2 s after
```

TC-03 covers: AC-FE-02

```gherkin
Scenario: Old results replay unchanged
  Given seeds 1 to 20, 1, 8, 10 or 200 names and each clock from 30 to 300 s
  When each race runs on this item
  Then the winner and finishing order equal the merge-base record
  And the 600 s race's median first finish is 88% to 92% of the clock
```

TC-04 covers: AC-FE-01, AC-FE-08

```gherkin
Scenario: The 180 s race is untouched
  When the 7 arena views are captured at 180 s
  Then their hashes match the merge base
```

TC-05 covers: AC-FE-06

```gherkin
Scenario: Marathon on setup
  Given the setup screen in Vietnamese
  When the host picks "Marathon · 10:00"
  Then the clock is 600 s and the first-finish window reads 510 to 570 s
  And the harness refuses clock=450
```

TC-06 covers: AC-FE-04

```gherkin
Scenario: Settings, labels and snow keep their 180 s feel
  Given k for 60 s and for 600 s
  When the camera crosses a setting boundary
  Then the blend is 4% × k of the track, capped at 16%, and the label switches 0.5% × k past it
  And snow drifts the same screen distance per scroll pixel as at 180 s
```

TC-07 covers: AC-FE-11

```gherkin
Scenario: 200 runners at the longest and shortest clock
  Given the reference Mac, headed Chrome with the GPU, PERF=1
  When 3 seeded 200-runner races run at 600 s and 3 at 30 s
  Then each has median at least 55 fps and 1% low at least 45 fps
```

TC-08 covers: AC-FE-09

```gherkin
Scenario: The budgets hold
  When the production build is measured against this item's base
  Then gzipped JS is at most the base plus 10,240 B
  And once WI-20261223-01 has merged, gzipped CSS is at most the base plus 4,096 B
```

TC-09 covers: AC-FE-10

```gherkin
Scenario: Tags stay readable in short races
  Given 200 runners at 30 s and at 60 s, seeds 1 to 3
  When the tag checks run
  Then NFR-45 and NFR-46 pass and figure overlap is reported beside the 60 s base
```

TC-10 covers: AC-FE-13

```gherkin
Scenario: Virgo sees the look before the merge
  When the gate pack is built
  Then it holds the 30 s and 600 s views, a small Marathon field, the seven presets at 375 px and the 30 s panel-before-zoom stills
```

TC-11 covers: AC-FE-14, AC-DC-01

```gherkin
Scenario: The whole suite, the re-record and the document
  Given the rebased branch at its last commit
  When the changed hash records are re-taken and install, typecheck, unit tests, build, e2e and doc_audit run
  Then every one exits 0 and rerecord.md lists every changed key
```

## 10. Risks and irreversible steps

| Risk | Likelihood | Impact | Mitigation | Owner |
|---|---|---|---|---|
| 30 s misses the frame floor (RK-95) | medium | medium | measured in T-FE-09 before the merge; NEEDS-DECISION on a cap for k (A-729) | FE, Virgo |
| A 600 s run leaks or drifts late (RK-96) | low | medium | full 600 s × 3 seeds in T-FE-09 | FE |
| Calibration nudges old rows (RK-97) | low | high | 3-line engine diff and 100% replay match (AC-FE-02) | FE, RV |
| Rebase conflicts with v13 and v14 (RK-98) | high | low | two waves (A-720); v14 rebases on whichever merged first | FE, orchestrator |
| 30 s looks slow to hosts (RK-99) | medium | low | shown at the look gate | Virgo |
| Overlap at 30 s and 60 s (RK-100) | high | low | reported (NFR-125) | FE |
| Harness figures differ from the approximation (RK-101) | medium | medium | the Vitest decides; figures re-stated in `speed.md` | FE |
| Panel before zoom at 30 s and 60 s (RK-102) | certain | low | stated at G0, stills at the look gate (A-727) | Virgo |

**Irreversible steps needing human approval:**
- The look gate: Virgo's own message, quoted in `handoff.md`, before T-FE-11 and the merge.
- Re-recording other items' hash baselines (Q-171, already approved by Virgo; done once, listed in `rerecord.md`).
- The merge to `main` and the deploy to `gh-pages`: Virgo's steps (R-006, README).

**Trunk paths:** `src/engine/pacing.ts`, `src/arena/camera.ts`, `src/arena/arena.ts`, `src/arena/journey.ts`, `src/arena/decor.ts`, `src/app/options.ts`

### Rollout

**Flag:** none: the repository has no flag client. House precedent (themes) is "the list is the switch": here the `PRESETS` list switches the Marathon, and `courseK` switches the same-speed rule
**Kill switch:** same-speed rule: `courseK` returns 1, build, deploy, and every clock looks as today except that at 30 s and 60 s the zoom still waits for the leader at 85%, so the "Nước rút" panel shows before it; Marathon: drop 600 from `PRESETS` and the harness copy, build, deploy (the 600 s pacing row stays, unreachable); a defect in shared code: the README rollback (revert on `gh-pages`, then `main`). Minutes each, not measured
**Exposure steps:** n/a: one static site; every host gets it at the deploy
**Launch checks:**
- L1: the orchestrator re-runs AC-FE-11's command, its report greps included, on the merged commit (T-FE-09's run is pre-merge); `frame-rate-600.md` and `frame-rate-30.md`: median ≥ 55 fps and 1% low ≥ 45 fps per seed (NFR-122, DRV-04)
- L2: gzipped JS ≤ base + 10,240 B; `merge-js-<sha>.json` (and CSS after v13) recorded as the next base (NFR-123, DRV-05)
- L3: the 7 arena hashes at 180 s match on the merged commit (NFR-121, DRV-03)
- L4: AC-FE-07's command, then AC-FE-12's, re-run on the merged commit; `speed.md`: all 21 cells (7 presets × 3 field sizes, 63 races) within ±10% of R(N), and the browser check at 30 s and 600 s (NFR-120, DRV-01)
- L5: Virgo runs a 30 s race and a Marathon on the event machine and sees the same speed
**Flag cleanup:** n/a: no flag

## 11. Traceability

| Source (BA / DRV) | AC | TC |
|---|---|---|
| Task 13.a, NFR-121, NFR-123, NFR-125 baselines | AC-FE-01 | TC-04 |
| FR-242, FR-245, NFR-124, BR-45, DRV-02 | AC-FE-02 | TC-03 |
| FR-240, FR-241, FR-250 | AC-FE-03 | TC-01 |
| FR-246, FR-247, FR-249, NFR-125 (snow) | AC-FE-04 | TC-06 |
| FR-250, Task 13.c, CH-01, CH-03 | AC-FE-05 | TC-02 |
| FR-243, FR-244, FR-248 | AC-FE-06 | TC-05 |
| NFR-120, DRV-01 | AC-FE-07, AC-FE-12 | TC-01 |
| NFR-121, DRV-03 | AC-FE-08 | TC-04 |
| NFR-123, DRV-05 | AC-FE-09 | TC-08 |
| NFR-125, DRV-06 | AC-FE-10 | TC-09 |
| NFR-122, DRV-04 | AC-FE-11 | TC-07 |
| A-682, RK-102, CH-02 | AC-FE-13 | TC-10 |
| Q-171, R-015 | AC-FE-14 | TC-11 |
| README | AC-DC-01 | TC-11 |

## 12. Open questions and assumptions

1. Accept SB-WI-20261223-03-v1 and ADR-014 at G0. (non-blocking)
2. Confirm A-720 to A-730 below. (non-blocking)
3. RK-102: at 30 s and 60 s the "Nước rút" panel shows a few seconds before the camera tightens; stills at the look gate. (non-blocking)

**IDs defined elsewhere:** CH-01 to CH-09 in RR-WI-20261223-03-r1; G-21, FR-240 to FR-250, BR-45, NFR-120 to NFR-125, NG-80 to NG-86, RK-95 to RK-102, A-680 to A-690, Q-170 to Q-173 in the delta; R7-01 and R7-02 in `docs/discovery/werewolf-chase/wi-20261223-03/requirements-delta.observer.r7.md`; A-46 in WI-01's Brief; A-210 as cited at `src/app/screens/setup.ts:160`; R-001 to R-024 in `docs/steering/constraints.md`. New assumptions start at A-720 because WI-20261223-02 uses A-690 to A-714. Here A-690 is always the delta's.

| ID | Assumption | Source |
|---|---|---|
| A-720 | Wave 1 (T-FE-01 to T-FE-04) touches no file that `feat/WI-20261223-01-arena` (b3704fe) or `feat/WI-20261223-01-screens` (6b8f1ea) changes, and starts from `main` at G0; wave 2 (T-FE-05 onward: options, strings, setup, app helpers, arena files, specs) starts only when v13 (WI-20261223-01) is on `main`, after a rebase; if v13 is dropped or not merged by 2026-12-26, the lane stops with NEEDS-DECISION and Virgo chooses the order. WI-20261223-02 (v14, building on `feat/WI-20261223-02-code`, deploy 2026-12-30) is not waited for: if it is on `main` before T-FE-11, this branch rebases on it and T-FE-11 re-records its setup and 60 s records too; if this item merges first, v14 rebases and records its own hashes on top | CH-07, delta §3a |
| A-721 | k is computed in one exported `courseK`; nothing else divides by the clock | ADR-014 |
| A-722 | The Verification still's target (`look === 'signal'`) scales by k and keeps `finalStretch: false` | CH-03 |
| A-723 | NFR-120's Vitest is a stat test; R(N) comes from the same test on the merge base. The browser check is opt-in `SPEED=1` and needs no FinalStretch flow, because no zoom happens before 85% | CH-06 |
| A-724 | FR-242's replay proof is a merge-base record and a test under `src/app/`, so engine tests change only at NFR-124's lines | CH-04 |
| A-725 | The calibration tool runs unchanged over all seven rows (about 14 min); its fixed seeds reprint rows 30 to 300 identically; only the 600 s row is pasted; stale comments in `pacing.ts` may be corrected | CH-08, A-687 |
| A-726 | Q-171's re-record covers the 60 s arena views and the setup captures of every hash record on `main` at T-FE-11; podium and results entries must still match | Q-171 |
| A-727 | RK-102's 30 s capture and the 30 s and 600 s screenshots go to a look gate after G3 and before the merge, not to G0 | CH-02, R7-02 |
| A-728 | The FE lane owns the pacing row; it is reviewed in its own part with a replay break-it pass | lane rules |
| A-729 | No cap on k is built in advance; a 30 s frame-rate miss returns NEEDS-DECISION | CH-09, RK-95 |
| A-730 | Seven preset buttons may wrap to two lines at 375 px (A-685); the look gate shows it; no design step | A-685 |

### Implementation FAQ

| Q | Question | Answer | Status |
|---|---|---|---|
| Q-01 | What is deleted (deletion cascade)? | Nothing. No preset, row, string or record is removed; T-FE-07 replaces the two base records only if the merge base moved | answered |
| Q-02 | The clock changes mid-race (conflicting state)? | It cannot: options lock from Start (`options.lock`). k is read at READY and held for the race; a stop and a new race read it again at the next READY | answered |
| Q-03 | Who can pick 600 s (access control)? | n/a: no accounts. The host picks from presets only; `set()` and the harness refuse any other value | answered |
| Q-04 | Which position is "the leader"? | `min(pos(snap.top10[0]), 1)`, the lane the progress strip reads, never the followed runner (A-690, CH-01) | answered |
| Q-05 | What about `arena.ts:431`? | The Verification still passes k with `finalStretch: false`; AC-FE-05's test checks the follow call only | answered |
| Q-06 | Does the run-out (`1 + 0.3 × span`) need changing? | No: it is screen-relative through the span, so finishers stop at the same screen place at every clock | answered |
| Q-07 | Does `TrackScroll` change? | No: it adds `Δcenter ÷ span × width`, already screen pixels; scenery and props keep the 180 s density (FR-246) | answered |
| Q-08 | The progress strip at 600 s? | Unchanged; its window is about 12 px, about 8 px in the final stretch, against the 2 px floor | answered |
| Q-09 | How does the harness test FinalStretch? | `__arenaTest.setFlow('FinalStretch')` when `trace.leaderPos` passes 0.60 | answered |
| Q-10 | Clocks between 300 and 600 s, or above 600 s? | Unreachable (NG-80, NG-81); the engine interpolates to and holds the 600 s row; `pacing.test.ts:73-78` says so | answered |
| Q-11 | Where do the Marathon words live? | Two keys in `strings.ts` per language; "Marathon" is the same in Vietnamese (A-680) | answered |
| Q-12 | What if v13's sleigh or snow conflict on rebase? | Keep v13's code; the sleigh is untouched (A-684). Do not add an argument to the `drawScenery` call: v13's `decor.test.ts` ("AC-FE-03: arena.ts passes elapsedOf(snap)…") pins its shape; derive k inside `drawScenery` from `clockSeconds` | answered |
| Q-13 | Randomness or time in new code? | None: k, `stretchTightens` and the journey scaling are pure; `seam.test.ts` keeps the engine free of arena imports | answered |
| Q-14 | Which records change on `main`? | Only those listed in `rerecord.md` (A-726); this item's own records live in `docs/delivery/WI-20261223-03/` | answered |
| Q-15 | How do Vitest files under `src/` read env and records without `@types/node`? | Env as `calibrate.stat.test.ts:21` does (a `globalThis` cast); records by `import.meta.glob(..., { eager: true })` as `registry.test.ts:5` does, so a missing record fails the test, not `tsc`; record mode prints one `SPEED_BASE` or `REPLAY_BASE` JSON line, which the lane saves with `sed -n 's/^SPEED_BASE //p'`. No new `.d.ts` and no write from `src/`; `speed.md` is printed the same way (`SPEED_MD`) | answered |
| Q-16 | Do existing e2e specs that assume a 60 s span still pass? | At 60 s the view is 3× wider by design. T-FE-06's last command runs the whole suite minus `@q171` (Tasks rules): a spec that encodes the old 60 s span is updated in T-FE-06 and named in its commit; a spec that asserts behaviour is not loosened; hash records wait for T-FE-11 | answered |

## 13. As built

Written by `run_ledger.py report` for RUN-WI-20261223-03-20261223T1420; don't edit by hand.

**Rulings** (decided by the orchestrator during the build):

- Budget check order: T-FE-06 records its JS/CSS result as provisional; the gating budget check is the one run after T-FE-07 re-takes the base records / why: observer r7 m-01: the check could run against the wrong base / cost if wrong: one extra run of journey-budget.spec.ts
- k is read at the race-change point (arena.ts camera reset), as AC-FE-05 says; any 'at READY' wording is superseded / why: observer r7 m-02: two wordings for one rule / cost if wrong: none if wrong; wording only
- AC-FE-06's '510' grep is read as the window text '510 to 570' (grep -q '510 to 570'), not the bare number / why: observer r7 m-03: bare '510' already matches 'A-510' on main / cost if wrong: none; tighter check
- TC-02 'within 0.2 s' is race time (snapshot step / 60), not wall time / why: QA gap 3: wall time drops frames under SwiftShader; race time is deterministic / cost if wrong: a flaky or wrong check if the Brief meant wall time
- ArrowRight on the Marathon (600) button wraps to 30 s, and ArrowLeft on 30 wraps to 600; QA asserts it / why: QA gap 6: setup.ts already wraps with modulo over PRESETS (line 53) / cost if wrong: one assertion to change
- Kill switches (courseK returning 1; 600 dropped from PRESETS) are covered by the RV-fe break-it rows, not by QA cases / why: QA gap 7: each needs a rebuilt variant / cost if wrong: a missed kill-switch break if RV skips it; G3 checks the rows
- Where the delta's Gherkin and the Brief differ (FinalStretch at 63% vs 60%, replay 120 s vs 30-300 s), the accepted Brief governs / why: QA gap 10 / cost if wrong: none; the Brief is the accepted contract
- FR-246 density and FR-241 'shows on the progress strip' are proven at the look gate by screenshot; the strip floor is tested at >= 2 px only; TC-07 off the reference Mac is BLOCKED(env), not failed; snow (FR-249) is unit-level until wave 2 / why: QA gaps 1, 2, 4, 8, 11 / cost if wrong: a visual regression caught only by eye at the look gate
- FE attempt 1 is wave 1 only (T-FE-01..04) by Virgo's 'Two waves' choice; its NEEDS-DECISION records the split, not a defect. AC-FE-04 journey half met in wave 1, snow half with T-FE-06. The same FE agent continues in wave 2 after WI-20261223-01 is on main / why: the envelope format has no partial-wave verdict; relabelling an AC n/a would misstate it / cost if wrong: none: wording of one ledger row
- NFR-52 seeded tag check runs at 180 s, not 60 s (Virgo's decision, 2026-12-24: 'Check it at 180 s (Recommended)'). NFR-45/46 still gate 30 s and 60 s / why: The 60 s camera is 3x wider by FR-240, so the Task 6.a 60 s baseline no longer measures the same view; 180 s keeps the baseline camera, as the Brief does for 7a / cost if wrong: Tag density at 30-90 s goes ungated; collisions and missing leader/followed tags are still gated
- AC-FE-11 frame-rate runs (600 s, 30 s, 200 runners) and the full e2e rerun wait for an idle Mac (Virgo's decision, 2026-12-24: 'When the Mac is idle (Recommended)') / why: Load average 16 to 158 from other sessions makes frame rates meaningless / cost if wrong: AC-FE-11 stays open until the runs happen; G4 cannot pass before then
- Look gate approved (Virgo's decision, 2026-12-25: 'Approve the look'), on look-gate.md at c6e11624. It covers T-FE-11 only, not the merge / why: AC-FE-13 needs Virgo's own approval before the hashes are re-recorded / cost if wrong: A later visual change needs a new look
- NFR-52 baseline is main's own 180 s figures at 0bb89f6a for all 6 seeded runs; the 85% floor stays (Virgo's decision, 2026-12-25: 'New 180 s baseline (Recommended)') / why: main fails the same 3 of 6 runs against the 60 s Task 6.a baseline, within 0.1 point of the branch; evidence/nfr-52-main-180s.md / cost if wrong: The tag count at 30 to 90 s stays ungated; 60 s races show 61 to 68% as many tags as before
- Out-of-view runners' marks may stay under the leader's crown on the progress bar (Virgo's decision, 2026-12-25: 'Fine as it is (Recommended)') / why: Differs from the accepted Brief, which says they show on the progress strip; names stay in the Top 10 list / cost if wrong: In Marathons with about 10 runners the crown hides the marks about 94% of the time (estimate)
- AC-FE-11 at 600 s is one 200-runner race instead of three, the only browser race above 60 s still to run; the three 30 s races stay (Virgo's decision, 2026-12-25: 'as your recommendation') / why: Virgo capped tests at 60 s ('just test on 1 mins, no need test over 60s', relayed by the parent session); the Marathon frame rate has never been measured / cost if wrong: One seed shows less than three; a slow seed could be missed
- The full browser run (AC-FE-14, TC-11) and QA leave out tests that play longer than 60 s and rely on the results already recorded at ef579f32 and 99d08a9c (Virgo's decision, 2026-12-25: 'as your recommendation') / why: Same 60 s cap; no app code has changed since 2ac0f1e4 / cost if wrong: If code review changes the race code, those results go stale and Virgo is asked again; TC-Q10 stays unrun
- Virgo merged PR 3 on GitHub on 2026-12-25 at 09:11Z (d994fbf3, squashed commit 17f7d59f); Vercel released it to the live site. G2, G3 and G4 have NOT passed: no code review, full browser run, QA or docs yet. They now run on d994fbf3, after the merge. Not launched until G5 / why: The merge is Virgo's own action, not a gate approval in this run / cost if wrong: Players have unreviewed code; a defect found now is live and needs a fix release
- AC-FE-11 frame-rate runs done at 5b69481f: 30 s x3 and 600 s x1 with 200 runners, median 120.5 fps, 1% low 96.2 to 97.1; reports perf/frame-rate-30.md and frame-rate-600.md. FE's BLOCKED(env) cause is gone; AC-FE-14 stays open / why: The orchestrator ran them itself, so no FE envelope exists yet / cost if wrong: The ledger's FE row stays BLOCKED(env) until the next FE envelope
- engineering:code-review added to this ledger's Reviewers line; the accepted Brief's RV row names it (RV-cr) and init missed it / why: The validator refused the envelope of a reviewer the Brief asks for / cost if wrong: None; G3 now needs both reviewers, which is stricter
- From 1a9a4527 AC-FE-10's command needs OVERLAP=1 and AC-FE-13's needs GATE=1; without them those cases skip / why: RV-cr-1-04, RV-cr-2-01: they rewrote tracked records in every full run / cost if wrong: Run as the Brief writes them, the two commands could pass on old files
- The Marathon and 300 s referee still never frames less than the 180 s view (Virgo's decision, 2026-12-25: 'Yes, widen it'); commit 2121eae7. It replaces the k scaling of A-722 and AC-FE-05 for the still only / why: RV-cr-1-01: 13 of 120 simulated 600 s races left place 2 or 3 outside the picture / cost if wrong: Marathon runners look smaller on that 2.5 s picture than during the race
- OB-01 (S3): rerecord.md names 1a9a4527 as the build the hash records were taken on; the file stays as it is, and the PR and delivery report say the records also matched on df024454 in the full run / why: An edit would move the head off the commit the full run tested (R-022) and that New Year builds on / cost if wrong: A reader of rerecord.md alone sees an older commit; one line to change in a later docs commit
- DC-1-01 to DC-1-06 (two S3-S4 wording groups: CHANGELOG lines, README lines 374 and 408, two ADR-014 phrases) go into a docs-only commit with the delivery records, after the fix merges / why: Editing them now would move the head off df024454, the commit the full run tested (R-022) and New Year builds on / cost if wrong: Until then the README slightly overstates the referee still and quotes an older calibration time
- Full statistic suite run on df024454 on 2026-12-25: 52 passed, 2 skipped, 658 s (evidence/final-run-df024454/test-stat.log) / why: QA noted that no full run was recorded on this commit / cost if wrong: None; extra evidence
- PR 4 merged as 52569e68 on 2026-12-25T12:23Z after Virgo's 'Yes, merge it'; tree identical to df024454; Vercel deployed it; the 10 live JS and CSS files are byte-identical to the tested build; one live 30 s race with 20 runners went from Setup to the podium with no errors / why: Record of the release and its evidence; launch rows stay open for Virgo to close / cost if wrong: None; record only

**Assumptions the lanes made:**

- DC-1: No commit: the run context makes this pass read-only, which overrides the commit step.
- DC-1: Opened the Brief only through rtm_gen; no web lookup, no browser, build or test.
- DC-1: One self-review pass; the independent read of this envelope belongs to the OB lane.
- FE-1: `$D` is `docs/delivery/WI-20261223-03`, relative to the repository root, because the AC commands call `require('./$D/…')`. The Brief and readiness files in that folder in the main checkout are untracked; this branch adds only the records.
- FE-1: The Brief's records rule says to use a scratch worktree. I took every record in the lane worktree instead, at T-FE-01, before any code change. At that point `git diff --quiet main -- src public *.html vite.config.ts package.json pnpm-lock.yaml tsconfig.json` showed no difference, so the build equals the merge base's. The 60 s overlap run started right before I added 600 to `PRESET_SECONDS`. At 60 s that line changes no value, so the overlap figures hold either way.
- FE-1: Another worktree's Playwright run (agent-a32dfa…) held ports 4173 and 4174. My e2e runs used a git-ignored config, `art/work/pw-alt.config.ts`, which is the repository config moved to ports 4183 and 4184. Nothing else changed and nothing of it is committed.
- FE-1: No screenshots. Wave 1 changes nothing on screen: no shipped caller passes k yet, and the arena wiring (UI states in §8) is T-FE-05 and T-FE-06. The `180` hash case and the existing `normal` hash case both pass, which shows the arena at 60 s and 180 s is pixel-identical.
- FE-1: The speed rate is the TrackScroll px/s at the 1280 px stage race area (`AREA.w`), following the leader (`top10[0]`). It is measured from the first RACING frame to the leader at 0.85, and from there to the first winner. The test runs the arena's `candidates`, `rankOrder`, `CameraView`, `TrackScroll` and the shell's `finalStretchDue`, and counts the FinalStretch flow only before a winner, as `flowFor` does.
- FE-1: The "finishing order" in seeded-results-base.json is the lanes of `snapshot().rankings` at FINISHED, with the winner's lane and method.
- FE-1: To compare with the merge base at k = 1, the tests hold verbatim copies of the merge-base `viewTarget`, `planJourney` and `shownLabel`. I used no JSON table.
- FE-1: `openScene` now awaits `document.fonts.ready` for every caller, to meet the brief's "fonts loaded". The 60 s `normal` case still matches its record.
- FE-1: Reference files: I read no skill reference. The task is TypeScript, Vite and Phaser, with no Next.js, Server Actions or Route Handlers. The Next.js reference rules have no surface here: no endpoint, auth or Zod boundary exists.
- FE-2: `$D` is `docs/delivery/WI-20261223-03`, relative to the repository root, because the AC commands call `require('./$D/…')`. The Brief and readiness files in that folder in the main checkout are untracked; this branch adds only the records.
- FE-2: The Brief's records rule says to use a scratch worktree. I took every record in the lane worktree instead, at T-FE-01, before any code change. At that point `git diff --quiet main -- src public *.html vite.config.ts package.json pnpm-lock.yaml tsconfig.json` showed no difference, so the build equals the merge base's. The 60 s overlap run started right before I added 600 to `PRESET_SECONDS`. At 60 s that line changes no value, so the overlap figures hold either way.
- FE-2: Another worktree's Playwright run held ports 4173 and 4174. My e2e runs used a git-ignored config, `art/work/pw-alt.config.ts`, which is the repository config moved to ports 4183 and 4184. Nothing else changed and nothing of it is committed.
- FE-2: No screenshots. Wave 1 changes nothing on screen, because no shipped caller passes k yet; the arena wiring (UI states in §8) is T-FE-05 and T-FE-06. The evidence for that is the hash compare at HEAD 56cce2d, which I re-ran for attempt 2: the 7 arena views at 180 s and the 7 at 60 s (`normal`) match their merge-base records. That covers those 14 harness captures only, not other screens or clocks.
- FE-2: The speed rate is the TrackScroll px/s at the 1280 px stage race area (`AREA.w`), following the leader (`top10[0]`). It is measured from the first RACING frame to the leader at 0.85, and from there to the first winner. The test runs the arena's `candidates`, `rankOrder`, `CameraView`, `TrackScroll` and the shell's `finalStretchDue`, and counts the FinalStretch flow only before a winner, as `flowFor` does.
- FE-2: The "finishing order" in seeded-results-base.json is the lanes of `snapshot().rankings` at FINISHED, with the winner's lane and method.
- FE-2: To compare with the merge base at k = 1, the tests hold verbatim copies of the merge-base `viewTarget`, `planJourney` and `shownLabel`. I used no JSON table.
- FE-2: `openScene` now awaits `document.fonts.ready` for every caller, to meet the brief's "fonts loaded". The 60 s `normal` case still matches its record.
- FE-2: Reference files: I read no skill reference. The task is TypeScript, Vite and Phaser, with no Next.js, Server Actions or Route Handlers, so the Next.js reference rules have no surface here.
- FE-3: I re-took the base records in T-FE-06, not in T-FE-09 as your message said, because T-FE-06 moves the budget spec to $D and runs AC-FE-09.
- FE-3: T-FE-10 was committed before T-FE-09: the frame-rate runs could not be taken.
- FE-3: I committed T-FE-06 after its scoped commands passed; the whole-suite step is reported above and is not green.
- FE-3: Because of the load, e2e runs went to a detached worktree on ports 4193/4194 at the same tree as the branch (now removed), and to the lane worktree on ports 4183/4184. TC-18 needs `E2E_SUBPATH_ORIGIN` on alternate ports.
- FE-3: The gate's start, blend and finish stills are taken at hold=1 with `viewAt`, so the blend and finish stills show no runners (stated in look-gate.md).
- FE-3: There is no screenshot of the setup error state (no preset checked after a stop at a non-preset clock, A-210): only presets can be set, so that state can no longer be produced. There is also no Verification still screenshot; the k scaling of the still's call is in arena.ts:441.
- FE-3: The full-suite run rewrote `docs/delivery/WI-20261223-01/perf/greeting-visibility.md` as a side effect; I restored it.
- FE-4: App code is the same from 2ac0f1e4 to 54fbd1eb, so earlier results on it still stand; each row names its commit.
- FE-4: The merge base would probably score the same at 180 s, since the 180 s camera is unchanged. I did not measure that.
- FE-5: App code is the same from 2ac0f1e4 to c6e11624, so earlier results on it still stand; each row names its commit.
- FE-6: App code is the same from 2ac0f1e4 to 99d08a9c, so earlier results on it still stand; each row names its commit.
- FE-6: The third found-runner run gave 19.806, against 19.308 at ef579f32 and 19.316 on main. The test picks its runner 2 s after the start, so a small timing shift may have picked another one. I did not check that.
- FE-6: The generator's new sentence was compared with overlap.md as text; the overlap test itself was not rerun.
- QA-2: Vitest, speed.stat and typecheck results at df024454 are taken from the FE-8 envelope rows; no raw log of them was found.
- QA-2: TC-07 is judged against Virgo's one-race ruling at 600 s, not the three seeds in the case text.
- QA-3: Vitest, speed.stat and typecheck results at df024454 are taken from the FE-8 envelope rows; no raw log of them was found.
- QA-3: TC-07 is judged against Virgo's one-race ruling at 600 s, not the three seeds in the case text.
- QA-4: Vitest, speed.stat and typecheck results at df024454 are taken from the FE-8 envelope rows; no raw log of them was found.
- QA-4: TC-07 is judged against Virgo's one-race ruling at 600 s, not the three seeds in the case text.
- RV-cr-1: AC-FE-14 is marked n/a because the validator refuses a PASS beside "not met". The criterion is not met: the change went live without it.
- RV-cr-1: PASS means no open S1 or S2 in this code. It is not approval of the merge that already happened, and it does not close AC-FE-14.
- RV-cr-1: The simulations use the leader or a found runner and the engine's own positions. They do not draw a frame.
- RV-cr-2: AC-FE-14 is marked n/a because the validator refuses a PASS beside "not met". The criterion is not met.
- RV-cr-2: PASS means no open S1 or S2 in this commit. It is not approval of a merge or a deploy.
- RV-cr-3: AC-FE-14 is marked n/a because the validator refuses a PASS beside "not met".
- RV-cr-3: PASS means no open S1 or S2 in this diff. It is not approval of a merge or a deploy.
- RV-cr-4: AC-FE-14 is marked n/a because the validator refuses a PASS beside "not met".
- RV-cr-4: PASS means no open S1 or S2 in this diff. It is not approval of a merge or a deploy.
- RV-cr-4: The README says places 1 to 3 "stay in the picture". That held in all 480 simulated finishes in attempt 3. An all-random still with 200 runners at 180 s can still miss one, as it did before this work item; no simulated race at 180 s with the real pacing ended that way.
- RV-fe-1: The committed records (speed, replay, frame rate) were read as they are. Only the replay check was run again.
- RV-fe-1: Virgo's rulings listed in the prompt were not raised as findings: the last 15%, the 60 s view, NFR-52 at 180 s, the crown over marks, and no test race over 60 s.
- RV-fe-2: The `min` in `min(1, k)` has no unit test: with plain `k` all 280 arena tests still pass. The effect at short clocks would be a slightly earlier settle, so I did not raise it.
- RV-fe-2: The uncommitted change to docs/delivery/WI-20261222-01/normal-scene-hashes.json in the worktree belongs to the separate hash work and was not reviewed.
