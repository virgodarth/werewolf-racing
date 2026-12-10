# Task 6.b report: fairness and pacing on the version 5 engine

WI-20261210-01, FE lane attempt 1, 2026-12-10. Engine at commit `43ba0f0` (T-FE-05) with the stat suites of T-FE-07, branch `feat/WI-20261210-01-fe`.

**Result:** every check of NFR-04, NFR-05, NFR-13 and NFR-24 passed on its primary seed range. No check needed the A-166 rerun. WI-01's stat suites also still pass on the changed engine.

**Gate:** Virgo decides the Task 6.b gate. Until his message is quoted in `handoff.md`, no task from T-FE-15 on starts (A-191).

## How it ran

| Item | Value |
|---|---|
| Command | `pnpm test:stat`, exit 0: 6 files passed, 1 skipped (the calibration suite, which runs only with `CALIBRATE=1`); 47 tests passed |
| Wall time | 307.6 s on the lane's Mac (Apple silicon, Node 26.14), files in parallel workers |
| Machine | not the reference MacBook Pro M4 Pro by name; times are indicative |
| Seeds | fixed in each file before its first run, all below 2,000,000,000 (FAQ Q-12) |
| Limit | chi-square ≤ 18.475 (df 7, p 0.01) unless stated |

## NFR-04: one winner and P places (AC-FE-08 a)

10,000 races over 1 to 200 runners (`1 + (i × 37) mod 200`), the six presets in turn, three call cadences (16 ms, 500 ms, a stall of 8 s at race time 5 s). One race in four ran on a fixed base of 4 × clock, so it had to end at T with timeout picks. Seeds 60,000,000 + i.

Every race emitted exactly one `winner` and one `places` event, reached FINISHED with min(3, runners) distinct places, place 1 equal to the winner, and ignored any `advance` afterwards. All 2,500 slowed races ended in a timeout pick. Run time: 38.5 s.

## NFR-05: 8-runner fairness for places 1 to 3 (AC-FE-08 b)

100,000 races, 8 runners, the 30 s preset with pacing, the 8-role fixture (each runner a distinct role), advance every 5 s, run to FINISHED. Seeds 50,000,000 + i. Run time: 23.5 s.

| Place | Lane chi-square | Role chi-square |
|---|---|---|
| 1 | 5.119 | 5.705 |
| 2 | 9.205 | 5.728 |
| 3 | 12.158 | 7.151 |

## NFR-13: pacing at every preset (AC-FE-08 c)

10,000 races per cell, driven to the first crossing with `baseCrossSeconds(clock, N)`, the function `createGame` uses (A-199). Seeds 110,000,000 + 10,000 × cell index. Window: 85% to 95% of the clock for 8, 37 and 200 runners; 80% to 100% for 1 and 7 runners. Median band: 88% to 92%. "Inside" is the share of races whose first finish lies in the window (pass ≥ 90%).

| Preset | Runners | Base (s) | Inside | Median | 5th pct | 95th pct | Time |
|---|---|---|---|---|---|---|---|
| 30 s | 1 | 27.0000 | 100.00% | 90.01% | 87.07% | 93.06% | 0.3 s |
| 30 s | 7 | 27.7211 | 100.00% | 90.06% | 88.13% | 91.68% | 0.6 s |
| 30 s | 8 | 27.7410 | 100.00% | 90.01% | 88.09% | 91.61% | 0.7 s |
| 30 s | 200 | 28.4282 | 100.00% | 89.97% | 88.69% | 90.88% | 13.9 s |
| 60 s | 1 | 54.0000 | 100.00% | 90.01% | 88.00% | 92.07% | 0.6 s |
| 60 s | 7 | 54.9846 | 100.00% | 89.99% | 88.60% | 91.16% | 1.4 s |
| 60 s | 8 | 55.0658 | 100.00% | 90.03% | 88.66% | 91.14% | 1.6 s |
| 60 s | 200 | 56.0310 | 100.00% | 89.99% | 89.06% | 90.64% | 21.7 s |
| 90 s | 1 | 81.0577 | 100.00% | 90.07% | 88.38% | 91.76% | 0.8 s |
| 90 s | 7 | 82.2250 | 100.00% | 90.00% | 88.82% | 90.95% | 1.7 s |
| 90 s | 8 | 82.3266 | 100.00% | 90.04% | 88.94% | 90.97% | 1.9 s |
| 90 s | 37 | 82.9643 | 100.00% | 90.04% | 89.13% | 90.73% | 5.9 s |
| 90 s | 200 | 83.5284 | 100.00% | 90.03% | 89.27% | 90.57% | 30.1 s |
| 120 s | 1 | 108.0000 | 100.00% | 90.00% | 88.53% | 91.50% | 1.1 s |
| 120 s | 7 | 109.4195 | 100.00% | 90.01% | 89.02% | 90.83% | 2.2 s |
| 120 s | 8 | 109.4882 | 100.00% | 90.01% | 89.06% | 90.81% | 2.5 s |
| 120 s | 200 | 110.9120 | 100.00% | 90.03% | 89.37% | 90.49% | 39.8 s |
| 180 s | 1 | 162.0000 | 100.00% | 90.01% | 88.84% | 91.18% | 1.6 s |
| 180 s | 7 | 163.7275 | 100.00% | 90.00% | 89.18% | 90.68% | 3.2 s |
| 180 s | 8 | 163.8677 | 100.00% | 90.04% | 89.24% | 90.68% | 3.6 s |
| 180 s | 200 | 165.5730 | 100.00% | 90.03% | 89.47% | 90.40% | 59.4 s |
| 300 s | 1 | 270.0000 | 100.00% | 90.00% | 89.09% | 90.93% | 2.6 s |
| 300 s | 7 | 272.3202 | 100.00% | 90.03% | 89.40% | 90.55% | 5.3 s |
| 300 s | 8 | 272.3940 | 100.00% | 90.02% | 89.40% | 90.52% | 6.0 s |
| 300 s | 200 | 274.6017 | 100.00% | 90.02% | 89.58% | 90.31% | 99.0 s |

The spread is narrow: even one runner lands between 87% and 93% at the 30 s preset in 90% of races. The windows have room to spare; the 37-runner cell, which is not an anchor, behaves like its neighbours, so the interpolation holds there.

## NFR-24: places filled at T (AC-FE-08 d)

Both populations: 8 runners, the 30 s preset, the 8-role fixture, driven through the facade (A-199).

| Population | Base | Seeds | Kept / run | Acceptance | Time |
|---|---|---|---|---|---|
| No crossing | 60 s (fixed) | 130,000,000 + i | 100,000 / 100,000 | 100.00% | 25.4 s |
| One crossing | 30 / r8 = 30.8233 s (fixed), r8 = 0.9 / 0.924700 | 132,000,000 + i | 100,000 / 291,394 | 34.32% | 53.3 s |

| Population | Place | Lane chi-square | Role chi-square |
|---|---|---|---|
| No crossing | 1 | 6.624 | 8.245 |
| No crossing | 2 | 4.317 | 10.695 |
| No crossing | 3 | 5.983 | 4.410 |
| One crossing | 2 | 10.779 | 12.833 |
| One crossing | 3 | 3.329 | 6.144 |

## WI-01 suites on the changed engine (AC-FE-08 e)

| Check | Statistic | Limit | Seeds |
|---|---|---|---|
| AC-FE-03 a shuffle of 8, positions 0 to 7 | 0.623, 17.335, 4.084, 8.460, 4.741, 16.060, 13.950, 10.262 | 18.475 | 10,000,000 + i |
| AC-FE-03 b 195-role table | 37,977.736 | 38,474.50 | 30,000,000 + i |
| AC-FE-17 b wins per lane, 200 runners, 60 s clock (paced) | 207.320 | 248.33 | 70,000,000 + i |
| AC-FE-18 a timeout pick, slowed 8 runners at 22 s | 7.824 | 18.475 | 72,000,000 + i |
| AC-FE-18 b 8-way exact tie draw | 8.804 | 18.475 | 74,000,000 + i |

WI-01's AC-FE-09 (one winner) and AC-FE-10 (8-runner wins at 60 s) were rewritten in place as NFR-04 and NFR-05 above (the Brief's §11 supersedes them), so they report there.

## Pacing table

`src/engine/pacing.ts`, `RATIOS[preset][anchor]` = base / clock. Calibrated by `CALIBRATE=1 pnpm exec vitest run --config vitest.stat.config.ts src/engine/stat/calibrate.stat.test.ts` (exit 0, 401 s): 2,000 races per cell on seeds 2,000,000,000 + i, each cell iterated as base × (0.9 / median share) until the median first finish was within 0.05 points of 90% (the accept limit is 0.2 points).

| Preset | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 10 | 12 | 15 | 20 | 30 | 50 | 75 | 100 | 150 | 200 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 30 s | 0.900000 | 0.909800 | 0.915392 | 0.918419 | 0.920901 | 0.922167 | 0.924035 | 0.924700 | 0.927446 | 0.929009 | 0.930402 | 0.932208 | 0.935672 | 0.939128 | 0.941535 | 0.943626 | 0.946261 | 0.947607 |
| 60 s | 0.900000 | 0.907356 | 0.910448 | 0.913036 | 0.914643 | 0.915821 | 0.916410 | 0.917763 | 0.918918 | 0.920358 | 0.921332 | 0.923444 | 0.925717 | 0.927587 | 0.930418 | 0.930987 | 0.932634 | 0.933850 |
| 90 s | 0.900641 | 0.905881 | 0.908444 | 0.910496 | 0.911733 | 0.912837 | 0.913611 | 0.914740 | 0.915290 | 0.916748 | 0.917561 | 0.918950 | 0.921180 | 0.923023 | 0.924701 | 0.925628 | 0.927174 | 0.928093 |
| 120 s | 0.900000 | 0.905047 | 0.907410 | 0.909222 | 0.910070 | 0.911112 | 0.911829 | 0.912402 | 0.913309 | 0.914241 | 0.915438 | 0.916409 | 0.918117 | 0.919799 | 0.921319 | 0.922090 | 0.923501 | 0.924267 |
| 180 s | 0.900000 | 0.904064 | 0.906324 | 0.907450 | 0.908319 | 0.908937 | 0.909597 | 0.910376 | 0.910991 | 0.911713 | 0.912491 | 0.913437 | 0.914734 | 0.916121 | 0.917290 | 0.918062 | 0.919132 | 0.919850 |
| 300 s | 0.900000 | 0.903210 | 0.904606 | 0.905752 | 0.906582 | 0.907029 | 0.907734 | 0.907980 | 0.908561 | 0.909034 | 0.909610 | 0.910312 | 0.911309 | 0.912527 | 0.913433 | 0.914014 | 0.914685 | 0.915339 |

## Run times

| Suite | Time |
|---|---|
| Calibration (T-FE-05) | 401 s |
| NFR-13, all 25 cells | 307.5 s summed over cells (in its own worker); the 300 s preset at 200 runners alone 99.0 s |
| NFR-04 | 38.5 s |
| NFR-05 | 23.5 s |
| NFR-24 | 25.4 s and 53.3 s |
| Whole `pnpm test:stat` | 307.6 s (parallel files) |

## What Virgo should know before the gate

- **The pack is tight.** With base speeds drawn per 30 steps from 0.75 to 1.25 × base, runners average out: at 200 runners the first finish lands between 89.6% and 90.3% of a 300 s clock in 90% of races. That makes pacing very accurate, but it also means the drawn pack on the race screen will be close together. Task 6.a measures what that does to overlap (A-200) and tags (NFR-20).
- **The gap between places is not measured here.** This report gives first-finish times only; how close places 2 and 3 come behind the winner is for Task 6.a to observe on the race screen.
- **The machine** that ran these numbers is the lane's Mac, not named as the reference; the statistics do not depend on it, the times do.
