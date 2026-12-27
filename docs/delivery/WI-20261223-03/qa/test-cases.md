# WI-20261223-03 test cases: the 180 s speed at every clock, and the Marathon

QA lane, Part 1 (test design), 2026-12-23. Brief SB-WI-20261223-03-v1; requirements v15 delta, Epic-13 (Stories 13.1 to 13.3, Tasks 13.a to 13.c).

- **Target:** the production build served by `vite preview` at `http://127.0.0.1:4173/`, Chrome (`channel: 'chrome'`), `--trace=off`, at 1920×1080 unless the case says 375×812.
- **Harness:** `arena.html?n=&seed=&clock=&lang=` with `hold=1` (wait for `__arenaTest.start()`), `find=`, and `__arenaTest.trace()` (`view.span`, `followed`, and this item's `k`, `leaderPos`), `setFlow`, `race`, `raceAgain`, `newRace`.
- **App shell:** test IDs `preset-window`, `final-stretch`, `harness-status`; roles `radiogroup` "Đồng hồ cuộc đua", `radio` per preset.
- **Constants:** `MIN_SPAN` 0.05, `MIN_SPAN_FINAL` 0.035, `MAX_SPAN` 0.15 (`src/arena/camera.ts`); k = 180 ÷ clock: 6, 3, 2, 1.5, 1, 0.6, 0.3.
- **Automation key:** `FE cmd` = run the AC's own command from the Brief (the FE lane owns that test); `QA spec` = drafted in `specs/`; `manual` = executed by hand in Part 2, with the reason.

## Brief test cases

### TC-01: Every preset moves at the 180 s speed

| Field | Value |
|---|---|
| Proves | AC-FE-03, AC-FE-07, AC-FE-12; Story 13.1 (FR-240, FR-241, NFR-120) |
| Preconditions | `speed-base.json` from Task 13.a holds R(8), R(10), R(200) |
| Data | n × clock: 8 × 30, 10 × 600, 200 × 30, 200 × 600 (Vitest: all 7 presets × 8, 10, 200, seeds 1 to 3); browser: 200 runners, seed 1, at 30 s and 600 s |
| Steps | 1. Run AC-FE-03's command. 2. Run AC-FE-07's command (writes `perf/speed.md`). 3. Run AC-FE-12's command (`SPEED=1`, `-g harness-rate`). |
| Expected | Each of the 21 cells has a mean scroll rate, gun to leader at 85%, within ±10% of R(N). `speed.md` prints the 85%-to-first-finish rate per cell beside the 180 s figure. At 180, 300 and 600 s the leader is at or past 85% when `finalStretchDue` first holds. Browser mean rate at 30 s and 600 s within ±10% of R(200), appended to `speed.md`. All exit 0 |
| Automation | FE cmd (AC-FE-03, AC-FE-07, AC-FE-12) |

### TC-02: The 30 s camera waits for 85% before tightening

| Field | Value |
|---|---|
| Proves | AC-FE-05; Story 13.1, Task 13.c (FR-250) |
| Data | Harness `n=200&seed=1&clock=30&find=40&hold=1` |
| Steps | 1. Start. 2. Each frame, sample `trace()`. 3. When `leaderPos` passes 0.60, `setFlow('FinalStretch')`. |
| Expected | Every sample with `leaderPos` < 0.85 has span ≥ 0.3 − 0.0005 (MIN_SPAN × 6). Within 0.2 s after the first sample at ≥ 0.85, span < 0.2995. The found runner is at least 0.02 of the course behind the leader at that moment (else the FE test picks another seed) |
| Automation | FE cmd (AC-FE-05, `-g tighten`); the 60 s variant is TC-Q11 |

### TC-03: Old results replay unchanged

| Field | Value |
|---|---|
| Proves | AC-FE-02; Story 13.3 (FR-242, FR-245, NFR-124) |
| Data | Seeds 1 to 20 × clocks 30, 60, 90, 120, 180, 300 × 1, 8, 10, 200 runners; `seeded-results-base.json` |
| Steps | Run AC-FE-02's command. |
| Expected | Engine source diff is exactly 3 code lines; only `pacing.ts`, `pacing.test.ts`, `one-winner.stat.test.ts` changed under `src/engine`; `calibrate.log` holds the `// 600 s` row; replay equals the record in 100% of cases; `pacing.stat.test.ts` passes at 600 s (median first finish 88% to 92% of the clock). Exit 0 |
| Automation | FE cmd (AC-FE-02) |

### TC-04: The 180 s race is untouched

| Field | Value |
|---|---|
| Proves | AC-FE-01, AC-FE-08; Task 13.a, Story 13.1 (NFR-121) |
| Preconditions | Task 13.a records in `docs/delivery/WI-20261223-03/` |
| Steps | 1. Run AC-FE-01's command. 2. Run AC-FE-08's command. |
| Expected | All base records exist and are non-empty; `scene-hashes-180.json` has 7 keys; the 7 arena hashes at 180 s (S1 to S5, bridge, finish) equal it at the head. Exit 0 |
| Automation | FE cmd (AC-FE-01, AC-FE-08) |

### TC-05: Marathon on setup

| Field | Value |
|---|---|
| Proves | AC-FE-06; Story 13.2 (FR-243, FR-244, FR-248) |
| Data | App in Vietnamese (the default); harness `clock=450` |
| Steps | 1. Open the app, continue past Rules. 2. Pick the radio named "Marathon, 10 phút". 3. Open `arena.html?n=1&seed=1&clock=450`. |
| Expected | The Marathon radio is checked; `preset-window` reads "Người về đích đầu tiên dự kiến sau 510 đến 570 giây"; the harness refuses 450 ("Not started" with the range text "30, 60, 90, 120, 180, 300 or 600") |
| Automation | FE cmd (AC-FE-06) and QA spec `qa-wi03-app.spec.ts` (`TC-05`) |

### TC-06: Settings, labels and snow keep their 180 s feel

| Field | Value |
|---|---|
| Proves | AC-FE-04; Story 13.1 (FR-246, FR-247, FR-249, NFR-125) |
| Data | k for 60 s (3) and 600 s (0.3); also 30 s (6) for the 0.16 cap |
| Steps | Run AC-FE-04's command. |
| Expected | Blend = min(0.04 × k, 0.16) of the track (0.12 at 60 s, 0.012 at 600 s, 0.16 at 30 s); label switch 0.005 × k past the boundary; outputs at k = 1 equal today's; snow screen drift per scroll pixel equal at every preset. Exit 0 |
| Automation | FE cmd (AC-FE-04); visual feel at the look gate (TC-10) |

### TC-07: 200 runners at the longest and shortest clock

| Field | Value |
|---|---|
| Proves | AC-FE-11; Story 13.1 (NFR-122) |
| Preconditions | The reference Mac, headed Chrome with the GPU, `PERF=1` |
| Steps | Run AC-FE-11's command. |
| Expected | For each of 3 seeds at 600 s and at 30 s: median ≥ 55 fps and 1% low ≥ 45 fps; `frame-rate-600.md` and `frame-rate-30.md` name WI-20261223-03, AC-FE-11, NFR-122 and the clock. Exit 0 |
| Automation | FE cmd (AC-FE-11). BLOCKED(env) if the QA run is not on the reference Mac (A-729: a miss is NEEDS-DECISION, not a QA retry) |

### TC-08: The budgets hold

| Field | Value |
|---|---|
| Proves | AC-FE-09; Story 13.2, Task 13.b (NFR-123) |
| Steps | Run AC-FE-09's command. |
| Expected | Gzipped JS ≤ base + 10,240 B; CSS ≤ base + 4,096 B when v13's CSS clause is on `main`, else logged. Exit 0 |
| Automation | FE cmd (AC-FE-09) |

### TC-09: Tags stay readable in short races

| Field | Value |
|---|---|
| Proves | AC-FE-10; Story 13.1 (NFR-125) |
| Data | 200 runners, 30 s and 60 s, seeds 1 to 3, 1920×1080; overlap seeds 101, 202, 303, leader followed and `find=5` |
| Steps | Run AC-FE-10's command. |
| Expected | NFR-45 and NFR-46 pass; `perf/overlap.md` is written beside `overlap-60.json` (reported, not gated). Exit 0 |
| Automation | FE cmd (AC-FE-10) |

### TC-10: Virgo sees the look before the merge

| Field | Value |
|---|---|
| Proves | AC-FE-13 |
| Steps | 1. Run AC-FE-13's command. 2. Open each PNG and `look-gate.md`. |
| Expected | ≥ 14 PNGs in `art/work/speed-gate/`: 30 s and 600 s start, setting blend and finish; 10-runner Marathon mid-race with a top-10 runner off view and on the strip; setup seven presets at 1920×1080 and 375×812 in EN and VI; three 30 s app-shell stills 1 s apart from the first "Nước rút" frame. `look-gate.md` lists each. The approval itself is Virgo's (R-007), never QA's |
| Automation | FE cmd for the pack; manual: QA checks each still shows what its name says (a picture, not an assertion) |

### TC-11: The whole suite, the re-record and the document

| Field | Value |
|---|---|
| Proves | AC-FE-14, AC-DC-01 |
| Preconditions | The rebased branch at its last commit |
| Steps | 1. Run AC-FE-14's command. 2. Run AC-DC-01's command. 3. `run_suite.py e2e --base-url http://127.0.0.1:4173/ --rerun-failed 1`. |
| Expected | `rerecord.md` lists every changed file and key with old and new hash; no `@q171` tag left; engine diff as TC-03; install, typecheck, unit tests, build and the whole e2e suite exit 0; `README.md` passes `doc_audit.py`, names Marathon and links ADR-014 |
| Automation | FE/DC cmd plus the QA suite run |

## Cases the stories need and the Brief lacks

### TC-Q01: Setup shows seven presets, 60 s checked (Setup clock row, Empty)

| Field | Value |
|---|---|
| Proves | AC-FE-06; Story 13.2 (FR-243) |
| Steps | Open the app at 1920×1080. Read the radiogroup "Đồng hồ cuộc đua". |
| Expected | Exactly 7 radios, in order 30 s, 60 s, 90 s, 120 s, 180 s, 300 s, Marathon; 60 s has `aria-checked=true` and the tick; the others false |
| Automation | QA spec `qa-wi03-app.spec.ts` |

### TC-Q02: Marathon label and accessible names in both languages

| Field | Value |
|---|---|
| Proves | AC-FE-06; Story 13.2 (FR-244) |
| Steps | 1. In VI, read the 600 s radio's text and accessible name. 2. Switch to EN from the start line (A-382), back to Setup, read again. |
| Expected | Visible "Marathon · 10:00" in both languages; accessible name "Marathon, 10 phút" (VI), "Marathon, 10 minutes" (EN); the six others read `{t} s` (for example "30 s") in both |
| Automation | QA spec |

### TC-Q03: First-finish window at the shortest and longest preset, in English

| Field | Value |
|---|---|
| Proves | AC-FE-06; Story 13.2 (FR-248, FR-66) |
| Steps | In EN pick Marathon, then 30 s. |
| Expected | "First finish expected at 510 to 570 s"; then "First finish expected at 26 to 28 s" (ceil 25.5, floor 28.5); `aria-live=polite` |
| Automation | QA spec |

### TC-Q04: Keyboard reaches the Marathon

| Field | Value |
|---|---|
| Proves | AC-FE-06 (FR-243; WCAG 2.1.1) |
| Steps | Click 300 s, press ArrowRight; then ArrowLeft. |
| Expected | ArrowRight checks and focuses Marathon, the window reads 510 to 570; ArrowLeft returns to 300 s |
| Automation | QA spec. Wrap from Marathon to 30 s on ArrowRight is not specified (Gap 6) and not asserted |

### TC-Q05: Marathon is kept after a stop, and locked during the race

| Field | Value |
|---|---|
| Proves | AC-FE-06; Story 13.2 (FR-243; FAQ Q-02 options lock) |
| Data | 2 names, Marathon, `?seed=4` |
| Steps | 1. Pick Marathon, deal, to the line, start. 2. Check no clock radio is visible while racing. 3. Stop race, confirm "Dừng, không có người thắng". 4. Wait for Cancelled, press New race (Cuộc đua mới). |
| Expected | No preset radio during the race; on Setup again Marathon is checked and the window reads 510 to 570 |
| Automation | QA spec |

### TC-Q06: Harness clock boundaries

| Field | Value |
|---|---|
| Proves | AC-FE-06; Story 13.2 (FR-243, NG-80, NG-81) |
| Data | `clock=` 22, 45, 450, 599, 601, 900, 0, -600, abc (refuse); 30, 600 (accept) |
| Expected | Each refused value leaves `harness-status` at "Not started" with "30, 60, 90, 120, 180, 300 or 600"; 30 and 600 start a race |
| Automation | QA spec `qa-wi03-harness.spec.ts` |

### TC-Q07: k per preset and the READY frame (Arena, Empty)

| Field | Value |
|---|---|
| Proves | AC-FE-03, AC-FE-05; Story 13.1 (FR-240, FR-241, A-721) |
| Data | Each of the 7 presets, `n=200&seed=1&hold=1` |
| Steps | Open, wait for READY, read `trace()` before start. |
| Expected | `k` = 180 ÷ clock (± 1e-9); `view.span` between `MIN_SPAN` × k and `MAX_SPAN` × k (± 0.0005) |
| Automation | QA spec |

### TC-Q08: k is held for the race and read again for the next

| Field | Value |
|---|---|
| Proves | AC-FE-05 (FAQ Q-02; harness, `newRace` and `raceAgain` have no READY frame) |
| Data | `n=20&seed=2&clock=30` |
| Steps | 1. Sample `trace().k` every frame for 3 s of racing. 2. After the winner, `raceAgain()`; sample again. 3. `newRace(names)`; sample again. |
| Expected | Every sample has k = 6 |
| Automation | QA spec |

### TC-Q09: The referee still keeps places 1 to 3 in view

| Field | Value |
|---|---|
| Proves | AC-FE-05 as changed by Virgo on 2026-12-25 ("Yes, widen it", review finding RV-cr-1-01); UI state "Verification still" |
| Data | 30 s (k 6) and 600 s (k 0.3), `n=200&seed=1`; places 1 to 3 at 1, 0.98 and 0.95 of the course, everyone else at 0.9 |
| Steps | Start, run until 5% of the course, `setFlow('Verification')`, `showStill(...)`, wait for the view to settle |
| Expected | With m = max(k, 1): span in [0.05 × m, 0.15 × m] ± 0.0005, and place 3 inside the left edge |
| Automation | QA spec |

### TC-Q10: Small Marathon field: a top-10 runner leaves the view

| Field | Value |
|---|---|
| Proves | AC-FE-03 (FR-241, Q-172) |
| Data | `n=10&seed=1&clock=600`, leader followed |
| Steps | Run until `leaderPos` ≥ 0.5 (about 5 min). Read span and the 10 positions. |
| Expected | Span ≤ `MAX_SPAN` × 0.3 = 0.045 + 0.0005 at every sample; the speed is kept, not the whole top 10. The strip showing the off-view runner is a look-gate picture (TC-10) |
| Automation | QA spec, tagged `@slow` |

### TC-Q11: The 60 s camera waits for 85% before tightening

| Field | Value |
|---|---|
| Proves | AC-FE-05; Task 13.c (FR-250 at the second short clock, Q-173) |
| Data | `n=200&seed=1&clock=60&hold=1` |
| Steps | As TC-02, at k = 3. |
| Expected | Span ≥ 0.15 − 0.0005 while `leaderPos` < 0.85; < 0.1495 within 0.2 s after |
| Automation | QA spec |

### TC-Q12: "Nước rút" panel timing is unchanged at 30 s (app shell)

| Field | Value |
|---|---|
| Proves | AC-FE-05 (FR-250 "time trigger unchanged"; RK-102) |
| Data | 200 names, 30 s, `?seed=1` |
| Steps | Start the race, wait for `final-stretch`. |
| Expected | `final-stretch` becomes visible while `data-state` is RACING, before any finisher, with "Nước rút"; the top-bar clock is hidden. Camera zoom timing in the shell is a look-gate picture (TC-10) |
| Automation | QA spec |

### TC-Q13: Picking the Marathon writes nothing (R-016)

| Field | Value |
|---|---|
| Proves | AC-FE-06; constraint R-016 |
| Steps | Pick Marathon, deal 2 names. Read `location.href`, `localStorage.length`, `sessionStorage.length`; log requests. |
| Expected | URL unchanged, both storages empty, no request carries a name or a clock in its query |
| Automation | QA spec |

### TC-Q14: Seven presets fit at 375×812 and 1920×1080 in both languages

| Field | Value |
|---|---|
| Proves | AC-FE-06, AC-FE-13 (A-730, A-685, R-010) |
| Steps | At each size, in VI and EN, measure each `.preset` button. |
| Expected | No button clips its text (`scrollWidth ≤ clientWidth`), no two buttons overlap, every button lies inside the viewport width; two rows at 375 px are allowed |
| Automation | QA spec |

### TC-Q15: Progress strip window at 600 s (Progress strip, Success)

| Field | Value |
|---|---|
| Proves | UI state "Progress strip"; FAQ Q-08 |
| Expected | The window is ≥ 2 px; about 12 px at the normal minimum, about 8 px in the final stretch |
| Automation | manual: the strip is drawn on the canvas with no test ID; measured on a 1920×1080 still at 600 s (zoom), checked against the ≥ 2 px floor only (Gap 4) |

### TC-Q16: A non-preset clock after a stop shows no preset checked (Setup clock row, Error)

| Field | Value |
|---|---|
| Proves | UI state "Error"; A-210 |
| Expected | None of the seven radios checked; Deal the roles still needs a pick |
| Automation | manual: no UI path makes a non-preset clock since every value comes from `PRESETS` (Gap 5); proven at unit level by `checkPreset(450) === null` in the FE lane's `options.test.ts` |

## Coverage per AC

| AC | Cases | Count |
|---|---|---|
| AC-FE-01 | TC-04 | 1 |
| AC-FE-02 | TC-03 | 1 |
| AC-FE-03 | TC-01, TC-Q07, TC-Q10 | 3 |
| AC-FE-04 | TC-06 | 1 |
| AC-FE-05 | TC-02, TC-Q07, TC-Q08, TC-Q09, TC-Q11, TC-Q12 | 6 |
| AC-FE-06 | TC-05, TC-Q01 to TC-Q06, TC-Q13, TC-Q14 | 9 |
| AC-FE-07 | TC-01 | 1 |
| AC-FE-08 | TC-04 | 1 |
| AC-FE-09 | TC-08 | 1 |
| AC-FE-10 | TC-09 | 1 |
| AC-FE-11 | TC-07 | 1 |
| AC-FE-12 | TC-01 | 1 |
| AC-FE-13 | TC-10, TC-Q14 | 2 |
| AC-FE-14 | TC-11 | 1 |
| AC-DC-01 | TC-11 | 1 |
| UI states only | TC-Q15, TC-Q16 | 2 |

Stories: 13.1 (TC-01, 02, 04, 06, 07, 09, Q07 to Q12), 13.2 (TC-05, 08, Q01 to Q06, Q13, Q14), 13.3 (TC-03), 13.a (TC-04), 13.b (TC-01, 07 to 09), 13.c (TC-02, Q11).

## Gaps

1. **FR-246 prop density** has no test: no TC or AC measures that scenery, cells and props keep the 180 s density on screen at 30 s and 600 s. It rests on `TrackScroll` being unchanged (FAQ Q-07) and on the look gate's eyes.
2. **FR-241 "it shows on the progress strip"**: the strip is canvas, with no test ID or trace field per runner, so the off-view runner on the strip is only a picture (TC-10, TC-Q10).
3. **TC-02 "within 0.2 s"**: wall time or race time is not stated. Headless Chrome with SwiftShader can drop frames; the case reads it as `performance.now()` after the first sample at ≥ 0.85.
4. **Progress strip "about 12 px / about 8 px"** (UI states, Q-08) has no tolerance; only the ≥ 2 px floor can be an expected result (TC-Q15).
5. **UI state "Error"** (non-preset clock after a stop, A-210) cannot be reached in the app: every clock comes from the presets. Unit level only (TC-Q16).
6. **Keyboard wrap**: whether ArrowRight on Marathon wraps to 30 s is not specified; not asserted.
7. **Kill switches** (`courseK` returns 1; drop 600 from `PRESETS`) have no test case: each needs a rebuilt variant. Suggest the RV lane's break-it pass covers them.
8. **TC-07** needs the reference Mac with headed Chrome and the GPU; if QA runs elsewhere the case is BLOCKED(env), not failed.
9. **TC-11** names `<technical-writer-agent>/scripts/doc_audit.py` without a path; the orchestrator must supply it.
10. **The delta's Gherkin** sets the flow at 63% and replays only 120 s; the Brief says 60% and 30 to 300 s. The cases follow the Brief (the later, accepted document).
11. **Snow (FR-249)** exists only under v13's Christmas theme; TC-06 is unit-level, and a browser check is possible only after wave 2.
