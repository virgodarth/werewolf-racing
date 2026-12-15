# Task 6.b report: fairness and pacing on the final engine (option D)

WI-20261210-01, AC-FE-08. Current engine: option D at commit `95b970d` (FE lane attempt 8, 2026-12-11), branch `feat/WI-20261210-01-fe`. The first run, on the version 5 engine before D (FE lane attempt 1, 2026-12-10, commit `43ba0f0`), follows it under "Version 5 engine, before option D".

**Result:** every check of NFR-04, NFR-05, NFR-13 and NFR-24 passes on the option D engine at the first run, as do WI-01's stat suites. No check needed the A-166 rerun.

**Gate:** row 29 of `handoff.md` quotes Virgo's Task 6.b answer for the version 5 run. Row 40 records that he chose option D after seeing the suspense study. The option D re-run passed every fairness statistic, so it needs no new gate decision. Virgo sees the replaced numbers at G4.

## Re-run on option D

FE lane attempt 8, 2026-12-11. On 2026-12-11 Virgo asked that "the winner should not predictable until it finish", and he chose option D from the measured study `suspense-report.md` (handoff.md row 40). Option D adds mild catch-up, wider speed draws and a wider final stretch. All three are symmetric: the rules read only a runner's own position and the pack's mean position. Each lane takes the same number of draws as before, and no role, name or lane is read. The pacing table was recalibrated for D. Every number in this section is from this attempt's runs on the D engine; the sections below it are the version 5 engine before D.

**Result:** every fairness and pacing check passes on D at the first run, so no rerun (A-166) was needed. The worst chi-square of a place per lane or per role is 12.070, against a limit of 18.475.

### How it ran

| Item | Value |
|---|---|
| Engine | the shipped engine with `option-D-full.patch` applied (`race.ts` speed rules, the recalibrated `RATIOS` in `pacing.ts`, two `race.test.ts` range updates) |
| Calibration check (T-FE-05) | `CALIBRATE=1 pnpm exec vitest run --config vitest.stat.config.ts src/engine/stat/calibrate.stat.test.ts`, exit 0, 476 s. The printed table is identical, digit for digit, to `RATIOS` in `pacing.ts` (`diff` exit 0). `pacing.test.ts` then passed (10 tests) |
| Stat suites | `pnpm test:stat`, exit 0: 47 passed, 1 skipped (the calibration), 374 s |
| Engine suite | `pnpm exec vitest run src/engine`, exit 0, 168 tests |
| Step budget (AC-FE-07 d) | median 0.264 ms for 300 steps of 200 runners over 20 runs (max 0.959 ms), limit 16 ms |

### NFR-04: one winner and P places

10,000 seeded races over 1 to 200 runners and the six presets each emitted one `winner` and P places (35.0 s).

### NFR-05: 8-runner fairness for places 1 to 3

100,000 races at the 30 s preset with pacing, 8-role fixture.

| Check | Chi-square | Limit | Seeds |
|---|---|---|---|
| NFR-05 place 1 lane | 6.064 | 18.475 | 50000000+100000 |
| NFR-05 place 1 role | 4.964 | 18.475 | 50000000+100000 |
| NFR-05 place 2 lane | 3.776 | 18.475 | 50000000+100000 |
| NFR-05 place 2 role | 10.977 | 18.475 | 50000000+100000 |
| NFR-05 place 3 lane | 2.871 | 18.475 | 50000000+100000 |
| NFR-05 place 3 role | 5.231 | 18.475 | 50000000+100000 |

### NFR-13: pacing at every preset

The first finish as a share of the clock. The window is 80% to 100% for 1 to 7 runners and 85% to 95% from 8 runners; the median band is 88% to 92%; at least 90% of races must fall inside the window.

| Clock | Runners | Base s | Inside window | Median | p5 | p95 |
|---|---|---|---|---|---|---|
| 30 s | 1 | 27.0000 | 99.79% | 90.07% | 84.92% | 95.64% |
| 30 s | 7 | 27.6675 | 100.00% | 90.04% | 87.72% | 92.38% |
| 30 s | 8 | 27.7034 | 99.97% | 90.07% | 87.89% | 92.25% |
| 30 s | 200 | 28.2682 | 100.00% | 89.99% | 88.97% | 90.80% |
| 60 s | 1 | 54.0331 | 100.00% | 90.04% | 86.48% | 93.89% |
| 60 s | 7 | 54.9387 | 100.00% | 90.00% | 88.36% | 91.65% |
| 60 s | 8 | 55.0069 | 100.00% | 90.02% | 88.41% | 91.60% |
| 60 s | 200 | 55.8479 | 100.00% | 90.01% | 89.20% | 90.62% |
| 90 s | 1 | 81.0941 | 100.00% | 90.13% | 87.11% | 93.25% |
| 90 s | 7 | 82.1530 | 100.00% | 90.00% | 88.58% | 91.34% |
| 90 s | 8 | 82.2511 | 100.00% | 90.04% | 88.75% | 91.34% |
| 90 s | 37 | 82.8135 | 100.00% | 90.04% | 89.15% | 90.79% |
| 90 s | 200 | 83.3193 | 100.00% | 90.05% | 89.36% | 90.56% |
| 120 s | 1 | 108.0842 | 100.00% | 90.08% | 87.44% | 92.82% |
| 120 s | 7 | 109.3444 | 100.00% | 90.01% | 88.81% | 91.17% |
| 120 s | 8 | 109.4135 | 100.00% | 90.02% | 88.87% | 91.14% |
| 120 s | 200 | 110.6700 | 100.00% | 90.02% | 89.43% | 90.46% |
| 180 s | 1 | 162.1222 | 100.00% | 90.09% | 87.98% | 92.26% |
| 180 s | 7 | 163.6591 | 100.00% | 90.01% | 89.02% | 90.99% |
| 180 s | 8 | 163.7341 | 100.00% | 90.02% | 89.05% | 90.92% |
| 180 s | 200 | 165.2940 | 100.00% | 90.02% | 89.53% | 90.39% |
| 300 s | 1 | 270.0000 | 100.00% | 90.00% | 88.35% | 91.69% |
| 300 s | 7 | 272.1489 | 100.00% | 90.02% | 89.23% | 90.77% |
| 300 s | 8 | 272.2302 | 100.00% | 90.01% | 89.26% | 90.72% |
| 300 s | 200 | 274.2492 | 100.00% | 90.01% | 89.62% | 90.30% |

The lowest share inside the window is 99.79%, for 1 runner at 30 s (wider speed draws spread a lone runner more); the bar is 90%.

### NFR-24: places filled at T

| Population | Kept | Acceptance | Time |
|---|---|---|---|
| no crossing | 100000 of 100000 | 100.00% | 19.3 s |
| one crossing | 100000 of 394991 | 25.32% | 70.3 s |

| Check | Chi-square | Limit | Seeds |
|---|---|---|---|
| NFR-24 none place 1 lanes | 6.624 | 18.475 | 130000000+100000 |
| NFR-24 none place 1 roles | 8.245 | 18.475 | 130000000+100000 |
| NFR-24 none place 2 lanes | 4.317 | 18.475 | 130000000+100000 |
| NFR-24 none place 2 roles | 10.695 | 18.475 | 130000000+100000 |
| NFR-24 none place 3 lanes | 5.983 | 18.475 | 130000000+100000 |
| NFR-24 none place 3 roles | 4.410 | 18.475 | 130000000+100000 |
| NFR-24 one place 2 lanes | 5.168 | 18.475 | 132000000+100000 |
| NFR-24 one place 2 roles | 12.070 | 18.475 | 132000000+100000 |
| NFR-24 one place 3 lanes | 3.853 | 18.475 | 132000000+100000 |
| NFR-24 one place 3 roles | 2.408 | 18.475 | 132000000+100000 |

### WI-01 suites on the D engine

| Check | Statistic | Limit | Seeds |
|---|---|---|---|
| AC-FE-03 a position 0 | 0.623 | 18.475 | 10000000+100000 |
| AC-FE-03 a position 1 | 17.335 | 18.475 | 10000000+100000 |
| AC-FE-03 a position 2 | 4.084 | 18.475 | 10000000+100000 |
| AC-FE-03 a position 3 | 8.460 | 18.475 | 10000000+100000 |
| AC-FE-03 a position 4 | 4.741 | 18.475 | 10000000+100000 |
| AC-FE-03 a position 5 | 16.060 | 18.475 | 10000000+100000 |
| AC-FE-03 a position 6 | 13.950 | 18.475 | 10000000+100000 |
| AC-FE-03 a position 7 | 10.262 | 18.475 | 10000000+100000 |
| AC-FE-03 b 195x195 table | 37977.736 | 38474.5 | 30000000+100000 |
| AC-FE-17 b 200 lanes | 223.600 | 248.33 | 70000000+10000 |
| AC-FE-18 a timeout pick | 7.824 | 18.475 | 72000000+100000 |
| AC-FE-18 b tie draw | 8.804 | 18.475 | 74000000+100000 |

### Predictability (cited from the study)

These figures are from `suspense-report.md` (the measured study Virgo chose from), not re-run in this attempt. "Leader at x% wins" is the share of races the runner leading at x% of the race goes on to win.

| Measure | Before D | Option D |
|---|---|---|
| Leader at 50 / 80 / 95% wins, 8 runners | 45 / 65 / 83% | 17 / 28 / 55% |
| Leader at 50 / 80 / 95% wins, 200 runners | 18.9 / 42 / 69% | 1.1 / 6.7 / 30% |
| Lead changes per race, 8 / 200 runners | 11.8 / 22.4 | 16.6 / 30.5 |
| Races with a lead change in the last 20%, 8 / 200 runners | 52 / 74% | 91 / 99% |
| Winning margin, median, 8 runners | 0.33 s | 0.32 s |
| Gap from 1st to 10th at 90%, 200 runners | 1.29% of track | 1.07% |

## Version 5 engine, before option D

FE lane attempt 1, 2026-12-10, engine at commit `43ba0f0`. Superseded by "Re-run on option D" above; kept for the record. Its result: every check passed on its primary seed range, with no A-166 rerun.

### How it ran

| Item | Value |
|---|---|
| Command | `pnpm test:stat`, exit 0: 6 files passed, 1 skipped (the calibration suite, which runs only with `CALIBRATE=1`); 47 tests passed |
| Wall time | 307.6 s on the lane's Mac (Apple silicon, Node 26.14), files in parallel workers |
| Machine | not the reference MacBook Pro M4 Pro by name; times are indicative |
| Seeds | fixed in each file before its first run, all below 2,000,000,000 (FAQ Q-12) |
| Limit | chi-square ≤ 18.475 (df 7, p 0.01) unless stated |

### NFR-04: one winner and P places (AC-FE-08 a)

10,000 races over 1 to 200 runners (`1 + (i × 37) mod 200`), the six presets in turn, three call cadences (16 ms, 500 ms, a stall of 8 s at race time 5 s). One race in four ran on a fixed base of 4 × clock, so it had to end at T with timeout picks. Seeds 60,000,000 + i.

Every race emitted exactly one `winner` and one `places` event, reached FINISHED with min(3, runners) distinct places, place 1 equal to the winner, and ignored any `advance` afterwards. All 2,500 slowed races ended in a timeout pick. Run time: 38.5 s.

### NFR-05: 8-runner fairness for places 1 to 3 (AC-FE-08 b)

100,000 races, 8 runners, the 30 s preset with pacing, the 8-role fixture (each runner a distinct role), advance every 5 s, run to FINISHED. Seeds 50,000,000 + i. Run time: 23.5 s.

| Place | Lane chi-square | Role chi-square |
|---|---|---|
| 1 | 5.119 | 5.705 |
| 2 | 9.205 | 5.728 |
| 3 | 12.158 | 7.151 |

### NFR-13: pacing at every preset (AC-FE-08 c)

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

### NFR-24: places filled at T (AC-FE-08 d)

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

### WI-01 suites on the changed engine (AC-FE-08 e)

| Check | Statistic | Limit | Seeds |
|---|---|---|---|
| AC-FE-03 a shuffle of 8, positions 0 to 7 | 0.623, 17.335, 4.084, 8.460, 4.741, 16.060, 13.950, 10.262 | 18.475 | 10,000,000 + i |
| AC-FE-03 b 195-role table | 37,977.736 | 38,474.50 | 30,000,000 + i |
| AC-FE-17 b wins per lane, 200 runners, 60 s clock (paced) | 207.320 | 248.33 | 70,000,000 + i |
| AC-FE-18 a timeout pick, slowed 8 runners at 22 s | 7.824 | 18.475 | 72,000,000 + i |
| AC-FE-18 b 8-way exact tie draw | 8.804 | 18.475 | 74,000,000 + i |

WI-01's AC-FE-09 (one winner) and AC-FE-10 (8-runner wins at 60 s) were rewritten in place as NFR-04 and NFR-05 above (the Brief's §11 supersedes them), so they report there.

### Pacing table

`src/engine/pacing.ts`, `RATIOS[preset][anchor]` = base / clock. Calibrated by `CALIBRATE=1 pnpm exec vitest run --config vitest.stat.config.ts src/engine/stat/calibrate.stat.test.ts` (exit 0, 401 s): 2,000 races per cell on seeds 2,000,000,000 + i, each cell iterated as base × (0.9 / median share) until the median first finish was within 0.05 points of 90% (the accept limit is 0.2 points).

| Preset | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 10 | 12 | 15 | 20 | 30 | 50 | 75 | 100 | 150 | 200 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 30 s | 0.900000 | 0.909800 | 0.915392 | 0.918419 | 0.920901 | 0.922167 | 0.924035 | 0.924700 | 0.927446 | 0.929009 | 0.930402 | 0.932208 | 0.935672 | 0.939128 | 0.941535 | 0.943626 | 0.946261 | 0.947607 |
| 60 s | 0.900000 | 0.907356 | 0.910448 | 0.913036 | 0.914643 | 0.915821 | 0.916410 | 0.917763 | 0.918918 | 0.920358 | 0.921332 | 0.923444 | 0.925717 | 0.927587 | 0.930418 | 0.930987 | 0.932634 | 0.933850 |
| 90 s | 0.900641 | 0.905881 | 0.908444 | 0.910496 | 0.911733 | 0.912837 | 0.913611 | 0.914740 | 0.915290 | 0.916748 | 0.917561 | 0.918950 | 0.921180 | 0.923023 | 0.924701 | 0.925628 | 0.927174 | 0.928093 |
| 120 s | 0.900000 | 0.905047 | 0.907410 | 0.909222 | 0.910070 | 0.911112 | 0.911829 | 0.912402 | 0.913309 | 0.914241 | 0.915438 | 0.916409 | 0.918117 | 0.919799 | 0.921319 | 0.922090 | 0.923501 | 0.924267 |
| 180 s | 0.900000 | 0.904064 | 0.906324 | 0.907450 | 0.908319 | 0.908937 | 0.909597 | 0.910376 | 0.910991 | 0.911713 | 0.912491 | 0.913437 | 0.914734 | 0.916121 | 0.917290 | 0.918062 | 0.919132 | 0.919850 |
| 300 s | 0.900000 | 0.903210 | 0.904606 | 0.905752 | 0.906582 | 0.907029 | 0.907734 | 0.907980 | 0.908561 | 0.909034 | 0.909610 | 0.910312 | 0.911309 | 0.912527 | 0.913433 | 0.914014 | 0.914685 | 0.915339 |

### Run times

| Suite | Time |
|---|---|
| Calibration (T-FE-05) | 401 s |
| NFR-13, all 25 cells | 307.5 s summed over cells (in its own worker); the 300 s preset at 200 runners alone 99.0 s |
| NFR-04 | 38.5 s |
| NFR-05 | 23.5 s |
| NFR-24 | 25.4 s and 53.3 s |
| Whole `pnpm test:stat` | 307.6 s (parallel files) |

### What Virgo was told at the version 5 gate (before option D)

This advice describes the engine before D. D widened the speed draws and added catch-up; see "Re-run on option D" for the current spread.

- **The pack is tight.** With base speeds drawn per 30 steps from 0.75 to 1.25 × base, runners average out: at 200 runners the first finish lands between 89.6% and 90.3% of a 300 s clock in 90% of races. That makes pacing very accurate, but it also means the drawn pack on the race screen will be close together. Task 6.a measures what that does to overlap (A-200) and tags (NFR-20).
- **The gap between places is not measured here.** This report gives first-finish times only; how close places 2 and 3 come behind the winner is for Task 6.a to observe on the race screen.
- **The machine** that ran these numbers is the lane's Mac, not named as the reference; the statistics do not depend on it, the times do.
