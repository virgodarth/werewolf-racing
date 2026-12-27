## Stage return: WI-20261223-03/FE attempt 2

**Verdict:** NEEDS-DECISION
**Brief:** SB-WI-20261223-03-v1 · **Skill:** nextjs-principal-agent · **Date:** 2026-12-23T15:10:00Z

### Findings
None

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| `feat/WI-20261223-03-fe` @ 56cce2d | branch | Wave 1 only: 4 commits on 8f6256a (a4e8d6f T-FE-01, 8a668d5 T-FE-02, ebb06c4 T-FE-03, 56cce2d T-FE-04). Not pushed. Attempt 2 changes only this envelope; there are no new commits |
| src/arena/camera.ts | code | `courseK`, `stretchTightens`, `viewTarget(input, k = 1)`. Trunk file |
| src/arena/journey.ts | code | `blendWidth(k)`, `planJourney(view, reduced, k = 1)`, `shownLabel(prev, center, direction, k = 1)`. Trunk file |
| src/engine/pacing.ts | code | 600 s added to `PRESET_SECONDS`, plus one `RATIOS` row: exactly 3 code lines differ from the merge base; the rest is comments. Trunk file |
| src/arena/camera.test.ts, src/arena/journey.test.ts | test | AC-FE-03 and AC-FE-04 tests; each compares against a verbatim copy of the merge-base function at k = 1 |
| src/engine/pacing.test.ts, src/engine/stat/one-winner.stat.test.ts | test | Seven presets, 7 rows, the 600 s ratio above 600 s; `i % 7` |
| src/app/replay-base.test.ts | test | 480 seeded races compared with the merge-base record; `REPLAY_RECORD=1` prints a `REPLAY_BASE` line. Runs in `pnpm test` in about 1.3 s |
| src/arena/speed.stat.test.ts | test | NFR-120 speed test. Committed in merge-base form at T-FE-01, switched to `courseK`, `stretchTightens` and k at T-FE-03 |
| e2e/scene-hash.ts, e2e/theme-landscape.spec.ts | test | `clock` argument (default 60), and `document.fonts.ready` awaited in `openScene`; new `180` case (`SCENE_HASH_180_RECORD=1`) |
| docs/delivery/WI-20261223-03/merge-base-js-8f6256a.json | record | gzipBytes 473936 |
| docs/delivery/WI-20261223-03/merge-base-css-8f6256a.json | record | gzipBytes 8268 |
| docs/delivery/WI-20261223-03/speed-base.json | record | R(8) 153.1, R(10) 156.4, R(200) 157.6 px/s; 180 s 85%-to-finish rates 123.6, 149.8, 186.0 |
| docs/delivery/WI-20261223-03/scene-hashes-180.json | record | 7 views at clock=180; each set taken twice and equal |
| docs/delivery/WI-20261223-03/seeded-results-base.json | record | 480 cases: winner, method and finishing order |
| docs/delivery/WI-20261223-03/overlap-60.json | record | The 6 AC-FE-26 lines of race-layout.spec.ts at 60 s, raw and parsed |
| docs/delivery/WI-20261223-03/perf/calibrate.log | record | Calibration run over 7 presets, 874 s, exit 0; rows 30 to 300 s reprinted byte-identical |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| T-FE-01 | AC-FE-01's command; before it the record runs `REPLAY_RECORD=1 pnpm exec vitest run src/app/replay-base.test.ts --silent=false`, `SPEED_RECORD=1 pnpm exec vitest run --config vitest.stat.config.ts src/arena/speed.stat.test.ts`, `SCENE_HASH_180_RECORD=1 pnpm exec playwright test e2e/theme-landscape.spec.ts -g 180`, `pnpm exec playwright test e2e/race-layout.spec.ts -g "seed (101\|202\|303)"`, `pnpm build` plus gzipSync | 0 | a4e8d6f. Every record run exited 0; race-layout 6 passed |
| T-FE-02 test (red) | `pnpm exec vitest run src/engine/pacing.test.ts` against the merge-base pacing.ts | 1 | 1 failed, 9 passed |
| T-FE-02 | AC-FE-02's command | 0 | 8a668d5. 20 files and 173 tests; pacing.stat and one-winner.stat 30 tests; 600 s median first finish 90.00% to 90.01%; NFR-04 10,000 races in 58.7 s |
| T-FE-03 test (red) | `pnpm exec vitest run src/arena/camera.test.ts` against the merge-base camera.ts | 1 | 2 failed |
| T-FE-03 | AC-FE-03's command | 0 | ebb06c4. 11 tests |
| T-FE-04 test (red) | `pnpm exec vitest run src/arena/journey.test.ts` against the merge-base journey.ts | 1 | 1 failed, 9 passed |
| T-FE-04 | `grep -q 'AC-FE-04: blend and label switch scale with k' src/arena/journey.test.ts && pnpm exec vitest run src/arena/journey.test.ts` | 0 | 56cce2d. 10 tests |
| T-FE-05 to T-FE-11 | none | - | Not started (wave 2); see the Brief's Tasks table |
| hash compare at head | `pnpm exec playwright test e2e/theme-landscape.spec.ts -g "180\|normal"` (clean tree, HEAD 56cce2d, the e2e server builds from it) | 0 | 2 passed: the 180 s and the 60 s `normal` views match their records |
| typecheck | `pnpm typecheck` | 0 | clean at 56cce2d's tree |
| unit suite | `pnpm test` | 0 | 63 files, 628 tests |
| build | `pnpm build` | 0 | at 56cce2d |
| speed preview (not an AC run) | `pnpm exec vitest run --config vitest.stat.config.ts src/arena/speed.stat.test.ts` | 0 | All 21 cells within ±3.1% of R(N) through the camera functions; 180 s at ratio 1.000. Not saved to perf/speed.md, because T-FE-07 owns that after the arena wiring |
| audit | `python3 …/nextjs-principal-agent/scripts/audit_project.py <lane worktree>` | 0 | 0 blocking, 0 should-fix (a Vite and Phaser project; the Next.js rules have little to check) |
| A-720 overlap | `git diff --name-only` of this branch against `feat/WI-20261223-01-arena`, `-screens` and `-int` | 0 | No shared file |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | The AC's command exited 0 at a4e8d6f: two base records, four JSON records, 7 keys in scene-hashes-180.json |
| AC-FE-02 | met | The AC's command exited 0 at 8a668d5's tree: engine diff exactly 3 code lines in the 3 named files; `// 600 s` in calibrate.log; replay 480/480 equal; pacing.stat passes at 600 s |
| AC-FE-03 | met | The AC's command exited 0 at ebb06c4 (11 tests, including k = 6, 1 and 0.3, FR-241's out-of-view case at span 0.045 and the 50-input merge-base table) |
| AC-FE-04 | not met | Journey half met: the T-FE-04 command exited 0 at 56cce2d. The snow half (`drawFlakes` ÷ k, decor.test.ts) is T-FE-06 in wave 2; the orchestrator's ledger ruling records the split |
| AC-FE-05 | not met | wave 2, waits on WI-20261223-01 merge (A-720) |
| AC-FE-06 | not met | wave 2, waits on WI-20261223-01 merge (A-720) |
| AC-FE-07 | not met | wave 2, waits on WI-20261223-01 merge (A-720) |
| AC-FE-08 | not met | wave 2, waits on WI-20261223-01 merge (A-720) |
| AC-FE-09 | not met | wave 2, waits on WI-20261223-01 merge (A-720) |
| AC-FE-10 | not met | wave 2, waits on WI-20261223-01 merge (A-720) |
| AC-FE-11 | not met | wave 2, waits on WI-20261223-01 merge (A-720) |
| AC-FE-12 | not met | wave 2, waits on WI-20261223-01 merge (A-720) |
| AC-FE-13 | not met | wave 2, waits on WI-20261223-01 merge (A-720) |
| AC-FE-14 | not met | wave 2, waits on WI-20261223-01 merge (A-720) |

### Assumptions
- `$D` is `docs/delivery/WI-20261223-03`, relative to the repository root, because the AC commands call `require('./$D/…')`. The Brief and readiness files in that folder in the main checkout are untracked; this branch adds only the records.
- The Brief's records rule says to use a scratch worktree. I took every record in the lane worktree instead, at T-FE-01, before any code change. At that point `git diff --quiet main -- src public *.html vite.config.ts package.json pnpm-lock.yaml tsconfig.json` showed no difference, so the build equals the merge base's. The 60 s overlap run started right before I added 600 to `PRESET_SECONDS`. At 60 s that line changes no value, so the overlap figures hold either way.
- Another worktree's Playwright run held ports 4173 and 4174. My e2e runs used a git-ignored config, `art/work/pw-alt.config.ts`, which is the repository config moved to ports 4183 and 4184. Nothing else changed and nothing of it is committed.
- No screenshots. Wave 1 changes nothing on screen, because no shipped caller passes k yet; the arena wiring (UI states in §8) is T-FE-05 and T-FE-06. The evidence for that is the hash compare at HEAD 56cce2d, which I re-ran for attempt 2: the 7 arena views at 180 s and the 7 at 60 s (`normal`) match their merge-base records. That covers those 14 harness captures only, not other screens or clocks.
- The speed rate is the TrackScroll px/s at the 1280 px stage race area (`AREA.w`), following the leader (`top10[0]`). It is measured from the first RACING frame to the leader at 0.85, and from there to the first winner. The test runs the arena's `candidates`, `rankOrder`, `CameraView`, `TrackScroll` and the shell's `finalStretchDue`, and counts the FinalStretch flow only before a winner, as `flowFor` does.
- The "finishing order" in seeded-results-base.json is the lanes of `snapshot().rankings` at FINISHED, with the winner's lane and method.
- To compare with the merge base at k = 1, the tests hold verbatim copies of the merge-base `viewTarget`, `planJourney` and `shownLabel`. I used no JSON table.
- `openScene` now awaits `document.fonts.ready` for every caller, to meet the brief's "fonts loaded". The 60 s `normal` case still matches its record.
- Reference files: I read no skill reference. The task is TypeScript, Vite and Phaser, with no Next.js, Server Actions or Route Handlers, so the Next.js reference rules have no surface here.

### Open questions
- NEEDS-DECISION, a recording question only; no code is at stake. As ruled, AC-FE-04's snow half and AC-FE-05 to AC-FE-14 stay `not met`, and the ledger check then refuses PASS (`ERROR PASS with unmet AC … (CR-022)`). I did not relabel anything. Wave 1 is complete: AC-FE-01 to AC-FE-03 are met, and AC-FE-04's journey half is met. Orchestrator: record this attempt under your split ruling.
- AC-FE-04 (snow half) and AC-FE-05 to AC-FE-14: wave 2, waits on WI-20261223-01 merge (A-720).

### Handoff notes for next lane
- Wave 2 rebases this branch on `main` once WI-20261223-01 is merged. If the merge base moves, T-FE-07 re-takes both `merge-base-*-8f6256a.json` records at the new base and removes the old ones (AC-FE-09). The other records stay.
- Wave 2 has to wire the arena: pass `k = courseK(snap.clockSeconds)` at the race-change point to both `viewTarget` calls and to `shownLabel`; pass `finalStretch: stretchTightens(flow === 'FinalStretch', min(pos(top10[0]), 1))` on the follow call and `false` on the still; inside `drawScenery`, k goes to `planJourney` and `drawFlakes`.
- The speed preview says the camera rule already meets NFR-120 in the model: the worst cell is 30 s, 8 runners, at 1.030 × R(8). At 30 s and 60 s the leader is at about 0.62 and 0.80 when the time-based FinalStretch fires, so FR-250's 85% wait matters there. At 180, 300 and 600 s it is at 0.93 or later.
- Review part 1 (T-FE-01, T-FE-02; 8f6256a..8a668d5, records under docs/ excluded), lines added/removed:

  | File | Lines |
  |---|---|
  | src/engine/pacing.ts (trunk; 3 code lines, the rest comments) | +4 −3 |
  | src/engine/pacing.test.ts | +5 −5 |
  | src/engine/stat/one-winner.stat.test.ts | +1 −1 |
  | src/app/replay-base.test.ts | +47 |
  | src/arena/speed.stat.test.ts | +127 |
  | e2e/scene-hash.ts | +6 −4 |
  | e2e/theme-landscape.spec.ts | +13 |

- Review part 2 (T-FE-03, T-FE-04; 8a668d5..56cce2d), lines added/removed:

  | File | Lines |
  |---|---|
  | src/arena/camera.ts (trunk) | +23 −5 |
  | src/arena/journey.ts (trunk) | +16 −7 |
  | src/arena/camera.test.ts | +74 −1 |
  | src/arena/journey.test.ts | +82 −1 |
  | src/arena/speed.stat.test.ts | +9 −7 |
