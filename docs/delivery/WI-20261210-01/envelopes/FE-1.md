## Stage return: WI-20261210-01/FE attempt 1

**Verdict:** NEEDS-DECISION
**Brief:** SB-WI-20261210-01-v1 · **Skill:** nextjs-principal-agent · **Date:** 2026-12-10T23:59:00Z

The engine part (T-FE-01 to T-FE-07) is built, and the Task 6.b numbers all pass on their first seed range. It now waits on Virgo's Task 6.b gate. The pure arena logic for T-FE-08 to T-FE-10 is built and unit-tested but not yet wired into the arena. T-FE-11 to T-FE-14 (the Task 6.a spike) have not started, and T-FE-15 onward stays blocked by A-191.

Branch `feat/WI-20261210-01-fe`, head `96b507c`, in worktree `/Users/devvirgo/Workspace/primetech/werewolf-racing/.claude/worktrees/agent-afe963da704c2abd2`. Commits are local only, not pushed.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| FE1-01 | S3-medium | `src/arena/arena.ts`, `src/app/shell.ts` (version 4 code on this branch) | Since T-FE-02 the engine keeps racing after the winner, but the arena's finish beat and the shell are still the version 4 code: they key on `snap.winner` and call `celebrationStarted()` while the state is still RACING. The app on this branch therefore no longer moves from the race to the Winner screen as it did. `pnpm test`, `pnpm build` and `pnpm typecheck` pass. `pnpm e2e` was not run and the finish and winner specs are expected to fail. | T-FE-13 (finish beat keyed on FINISHED) and T-FE-18 (shell) fix it. Do not merge before both land; the Brief already ships the work item as one merge (A-192) | AC-FE-15, AC-FE-17, AC-FE-27 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| `src/engine/places.ts`, `places.test.ts`, `winner.test.ts` | code | D20-3: one step's crossings in place order with tie draws at the crossing, and the fill at T (T-FE-01) |
| `src/engine/game.ts`, `types.ts`, `leaderboard.ts`, `race-on.test.ts`, `game.test.ts`, `leaderboard.test.ts` | code | Run-on, the `places` event, `finishedCount`, `decidingPositions`, `places`, ranking rows with `place` and `dnf`, `remainingMs` (T-FE-02) |
| `src/engine/skip.test.ts`, `stop.test.ts`, `restart-replay.test.ts` | code | `skipToResults`; `stopRace` refused once a winner is recorded; countdown restart replay over 200 seeds (T-FE-03) |
| `src/engine/pacing.ts`, `pacing.test.ts`, `testing.ts` | code | Pacing interpolation and the calibrated table; `createTestGame` defaults to pacing, and a fixed base replaces it (T-FE-04, T-FE-05) |
| `src/engine/stat/calibrate.stat.test.ts`, `src/engine/test-support/first-finish.ts` | code | Calibration suite, runs only with `CALIBRATE=1` (T-FE-05) |
| `src/engine/boundary.test.ts`, `replay.test.ts`, `names.test.ts`, `perf.test.ts` | code | File lists gain `pacing.ts` and `places.ts`; replay also compares crossing times and places (T-FE-06) |
| `src/engine/stat/one-winner.stat.test.ts`, `fair8.stat.test.ts`, `pacing.stat.test.ts`, `fill.stat.test.ts` | code | NFR-04, NFR-05 (places 1 to 3), NFR-13, NFR-24 (T-FE-07) |
| `docs/delivery/WI-20261210-01/spike/task-6b-report.md` | doc | Task 6.b report: every statistic, the one-crossing acceptance rate (34.32%), the pacing table with its command and seeds, and the run times. Goes to the OB lane |
| `src/engine/qa/gap.test.ts` | code | QA's WI-01 file: TC-Q14, TC-Q20 and TC-Q26 moved to version 5 semantics (run to FINISHED; `remainingMs` at the end step) |
| `src/arena/draw.ts`, `draw.test.ts` | code | Rows, scale and the A-169 draw rule. Pure module, not yet called by `arena.ts` (T-FE-08) |
| `src/arena/tags.ts`, `tags.test.ts` | code | Tag text cut, placement, and the hide and stack rules. The HTML layer is not built (T-FE-09, logic only) |
| `src/arena/camera.ts` (`viewTarget`, `screenX`, `CameraView`), `camera.test.ts` | code | The version 5 camera view. The version 4 `planCamera` stays until it is wired (T-FE-10, logic only) |
| `/private/tmp/claude-502/s/074288126863/scratchpad/stat-final.log`, `calib-final.log` | log | Raw `pnpm test:stat` and calibration output (scratch, outside the repo) |
| `/private/tmp/claude-502/s/074288126863/scratchpad/audit-wt.log`, `audit-main.log` | log | `audit_project.py` output: 0 findings |
| none | screenshot | No screen or component of §8 changed in this attempt, so there are no state screenshots. Nothing in the UI was rendered |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| T-FE-01 test (red) | pnpm exec vitest run src/engine/places.test.ts | 1 | before `places.ts` existed |
| T-FE-01 | pnpm exec vitest run src/engine/places.test.ts src/engine/winner.test.ts | 0 | 5be4ecb |
| T-FE-02 test (red) | pnpm exec vitest run src/engine/race-on.test.ts | 1 | 7 of 8 failed before the run-on change |
| T-FE-02 | pnpm exec vitest run src/engine/race-on.test.ts src/engine/game.test.ts src/engine/clock.test.ts src/engine/leaderboard.test.ts | 0 | 872ff65. The full suite at this commit had `stop.test.ts` AC-FE-16 a and b red until T-FE-03 |
| T-FE-03 test (red) | pnpm exec vitest run src/engine/skip.test.ts src/engine/stop.test.ts src/engine/restart-replay.test.ts | 1 | 7 failed before `skipToResults` |
| T-FE-03 | pnpm exec vitest run src/engine/skip.test.ts src/engine/stop.test.ts src/engine/restart-replay.test.ts | 0 | e9b65d6 |
| T-FE-04 test (red) | pnpm exec vitest run src/engine/pacing.test.ts | 1 | before `pacing.ts` existed |
| T-FE-04 | pnpm exec vitest run src/engine/pacing.test.ts src/engine/game.test.ts | 0 | a3f32da (provisional table) |
| T-FE-05 | CALIBRATE=1 pnpm exec vitest run --config vitest.stat.config.ts src/engine/stat/calibrate.stat.test.ts && pnpm exec vitest run src/engine/pacing.test.ts | 0 and 0 | 43ba0f0 (calibration took 401 s) |
| T-FE-06 | pnpm exec vitest run src/engine && git diff --exit-code main -- package.json pnpm-lock.yaml | 0 and 0 | 84cd41e (167 tests). Rerun at head: 0 |
| T-FE-07 | pnpm test:stat && test -s docs/delivery/WI-20261210-01/spike/task-6b-report.md | 0 and 0 | 212abed (47 passed, 1 skipped, 307.6 s, no rerun) |
| T-FE-08 test (red) | pnpm exec vitest run src/arena/draw.test.ts | 1 | first run, after `draw.ts`: 2 failures in the test itself (followed-scale setup, a comment matched by the scan) |
| T-FE-08 | pnpm exec vitest run src/arena/draw.test.ts | 0 | 2088b1f |
| T-FE-09 | pnpm exec vitest run src/arena/tags.test.ts | 0 | 9a31a25 (logic only; no red run recorded, because test and module were written together) |
| T-FE-10 | pnpm exec vitest run src/arena/camera.test.ts src/arena/find.test.ts | 0 | b922c33 (logic only; no red run recorded) |
| T-FE-11 | pnpm exec vitest run src/arena/scenery.test.ts && git diff --exit-code main -- public | not run | not started |
| T-FE-12 | pnpm exec vitest run src/arena/progress.test.ts src/arena/board.test.ts | not run | not started |
| T-FE-13 | pnpm exec vitest run src/arena/animation.test.ts src/arena/residency.test.ts && pnpm exec playwright test e2e/arena-finish.spec.ts | not run | not started |
| T-FE-14 | pnpm exec vitest run src/arena && pnpm build && test -s docs/delivery/WI-20261210-01/spike/task-6a-report.md | not run | not started |
| T-FE-15 to T-FE-28 | as in the Brief | not run | blocked by A-191 until both gate messages are quoted in handoff.md |
| typecheck | pnpm typecheck | 0 | at head (96b507c) |
| unit suite | pnpm test | 0 | 336 passed at head |
| build | pnpm build (tsc --noEmit && vite build; stands in for `next build`) | 0 | at head |
| install | pnpm install --frozen-lockfile --offline | 0 | before T-FE-01 |
| deps and public | git diff --exit-code main -- public package.json pnpm-lock.yaml | 0 | at head |
| audit | python3 ".../nextjs-principal-agent/scripts/audit_project.py" <worktree> | 0 | 0 findings |
| audit (named path) | python3 ".../nextjs-principal-agent/scripts/audit_project.py" /Users/devvirgo/Workspace/primetech/werewolf-racing | 0 | 0 findings; that checkout is main, without these commits |
| e2e | pnpm e2e | not run | see FE1-01 |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | `race-on.test.ts` (a to i), `clock.test.ts`, `game.test.ts`: exit 0 |
| AC-FE-02 | met | `places.test.ts` (a to f), `winner.test.ts` parity with `decideWinner`: exit 0. (g) is proved by NFR-24's per-lane chi-square in the 6.b report |
| AC-FE-03 | met | `pacing.test.ts` (a to f): exit 0 with the calibrated table; `boundary.test.ts`: exit 0 |
| AC-FE-04 | met | `skip.test.ts` (a to d): exit 0 |
| AC-FE-05 | met | `stop.test.ts` (a, b, and WI-01 c to f unchanged), `restart-replay.test.ts` (200 seeds, plus 200 names at 60 s): exit 0 |
| AC-FE-06 | met | `leaderboard.test.ts` (a to c): exit 0 |
| AC-FE-07 | met | `pnpm exec vitest run src/engine` (167 tests, incl. 1,000-seed replay and the 16 ms budget) exit 0; diff of `package.json` and `pnpm-lock.yaml` exit 0 |
| AC-FE-08 | met | `pnpm test:stat` exit 0; report in place. (f): no check needed a rerun |
| AC-FE-09 | not met | `draw.test.ts` passes (exit 0), but `arena.ts` still draws with version 4's `planCamera` and rows, so the arena does not behave as the AC states yet |
| AC-FE-10 | not met | `tags.test.ts` passes for (b), (c), (d) and the kinds in (e). (a) the HTML layer and (e) its styling are not built |
| AC-FE-11 | not met | The `camera.test.ts` view cases pass for (a) to (e). The arena does not use the view yet, and (f) find on the start line is not wired |
| AC-FE-12 | not met | not started (T-FE-12, T-FE-15) |
| AC-FE-13 | not met | not started (T-FE-11) |
| AC-FE-14 | not met | not started (T-FE-14). (d) needs Virgo's Task 6.a answer |
| AC-FE-15 | not met | not started (T-FE-13) |
| AC-FE-16 | not met | not started (T-FE-14) |
| AC-FE-17 | not met | blocked by A-191 (T-FE-16, T-FE-18) |
| AC-FE-18 | not met | blocked by A-191 |
| AC-FE-19 | not met | blocked by A-191. The engine part of the restart replay is proved by AC-FE-05 (d) |
| AC-FE-20 | not met | blocked by A-191 |
| AC-FE-21 | not met | blocked by A-191 |
| AC-FE-22 | not met | blocked by A-191 |
| AC-FE-23 | not met | blocked by A-191 |
| AC-FE-24 | not met | blocked by A-191 |
| AC-FE-25 | not met | blocked by A-191 |
| AC-FE-26 | not met | blocked by A-191 |
| AC-FE-27 | not met | blocked by A-191. `pnpm install --frozen-lockfile`, `pnpm typecheck`, `pnpm test`, `pnpm build` and `audit_project.py` exit 0 today; `pnpm e2e` was not run |

### Assumptions
- **Branch base.** `feat/WI-20261210-01` does not exist in the repository. `feat/WI-20261210-01-fe` was cut from `main` at `404ee06`, the G0 commit of this work item.
- **Stack.** This is a Vite 8 and Phaser 4 app, and the API sketch is module functions ("Modules, not HTTP"). There is no Server Action, Route Handler, HTTP client or backend, so the typed-client-and-mock instruction and the authenticate, authorize and Zod rules do not apply. `pnpm build` (typecheck plus `vite build`) stands in for `next build`. I opened none of the skill's Next.js reference files, because no Next.js code is involved.
- **Commits.** R-006 says to commit only when Virgo asks, and the run prompt says to commit per task. I followed the prompt and committed locally on the lane branch, as the earlier `-fe` branches did. Nothing was pushed or merged.
- **Design spec path.** The prompt names `docs/delivery/WI-20261210-01/design/design-spec.md`, which does not exist. I read `docs/discovery/werewolf-chase/design/design-spec.md` version 3, which FAQ Q-19 names, for the camera, rows and tags.
- **Tie draws happen in the crossing's step, not at the end** (`orderCrossings`). This makes the `winner` event and place 1 the same draw, and lets `skipToResults` draw nothing (BR-10, AC-FE-04 d). `decideWinner` still records the winner, and the first tie draw of `orderCrossings` matches it, which a test checks. As a result `fillPlaces` takes `(order, runners, expiryMs, timeout)` instead of the sketch's `(crossings, runners, T, tieBreak, timeout)`. It is internal and its behaviour is unchanged.
- **`Place` shape:** `{ place, lane, method, atMs, pool? }`. `atMs` is the crossing time, or T for a timeout pick; `pool` is set only on timeout picks.
- **`remainingMs` at FINISHED** is clock × 1000 minus the end of the step in which the race entered FINISHED (that step is T for a timeout). AC-FE-01 (f) leaves "end time" undefined. The same rule covers a skip, which ends at the last simulated step.
- **`decidingPositions`** are recorded in the step that records the winner, which is the step at T for a timeout pick (FR-69).
- **`rankings`** appear at FINISHED and after, never in RACING; `top10` covers RACING (A-196). Every row carries `dnf`; only places carry `place` and `method`.
- **The NFR-13 window for the 37-runner cell** is 85% to 95%, the window for 8 or more runners. DRV-02 names only 1, 7, 8 and 200.
- **No separate `places` stat suite.** NFR-05 places 2 and 3 are counted in `fair8.stat.test.ts` on the same races as place 1. NFR-04's P-places check is in `one-winner.stat.test.ts`.
- **NFR-04 slowed races** use a fixed base of 4 × clock at the presets, replacing version 4's 60 s base at 22 to 47 s clocks, which are not presets.
- **The NFR-24 r8** comes from the calibrated table: r8 = 0.9 / RATIOS[30 s][8], so no extra seeds were drawn for it.
- **Seed ranges** added this attempt, fixed before the first run: NFR-13 110,000,000 and 120,000,000 (rerun); NFR-24 130,000,000, 131,000,000, 132,000,000 and 142,000,000. NFR-05 and NFR-04 kept WI-01's 50,000,000, 51,000,000 and 60,000,000.
- **T-FE-08 timing.** `draw.ts` was written while calibration ran, before T-FE-05 had committed. It was committed after T-FE-05, as A-191 requires.
- **QA's file.** I edited `src/engine/qa/gap.test.ts` (WI-01 QA) for version 5 semantics, three cases, within the lane's `src/engine/**` scope.

### Open questions
- **Task 6.b gate (NEEDS-DECISION, Virgo):** accept the Task 6.b numbers in `docs/delivery/WI-20261210-01/spike/task-6b-report.md`? Every NFR-04, NFR-05, NFR-13 and NFR-24 check passed first time. Recommendation: accept. His answer must be quoted in handoff.md under a "Task 6.b gate" heading before T-FE-15.
- **Remaining spike work.** The arena half is not done: T-FE-09's HTML tag layer, the wiring of T-FE-08 and T-FE-10 into `arena.ts`, and T-FE-11 to T-FE-14 (scenery, progress bar and board, animation keyed on FINISHED, harness presets and `find=`, `__arenaPerf`, the Task 6.a report). This needs a second FE attempt. After it, the Task 6.a gate (AC-FE-14 d) goes to Virgo.
- **iPhone (Brief question 3):** no iPhone was named, so NFR-02 will be recorded NOT PROVEN in Task 6.a unless Virgo names one before T-FE-14.
- **A tight pack.** Pacing makes the field very even: at 200 runners the first finish varies only about ±0.5% of the clock. This is good for NFR-13, but the drawn pack will be close together, which bears on A-200's overlap figure. Task 6.a will measure it, and if the overlap exceeds 1.1% it returns to Virgo under A-200's departure rule.

### Handoff notes for next lane
- **QA hooks.** No `data-testid`, `data-state` or `__arenaPerf` key was added or changed in this attempt. QA's guessed hooks (race-clock, winner-card, finished-count, lead-banner, progress-bar, ranked-list, name-tag, verification-panel, podium, final-results, standings, cancelled, final-stretch-clock) will be reused where they fit and listed by the attempt that builds T-FE-14 and T-FE-15 on.
- **Engine contract now on the branch:** `Game.skipToResults(nowMs)`; the event `{ type: 'places', places: Place[] }`, emitted once just before `state` FINISHED; the snapshot fields `finishedCount`, `decidingPositions?` and `places?`; `Ranking` rows with `place?`, `method?` and `dnf`; `Place` is a type export of `index.ts` (96b507c). Runtime exports are unchanged.
- **Test harness.** `runToFinish()` in `src/engine/test-support/harness.ts` drives a race to FINISHED and stops on the event rather than polling snapshots, which keeps 200-runner runs fast. `traceRace()` now records crossing times and places.
- **For the next FE attempt:** wire `draw.ts`, `tags.ts` and the camera view into `arena.ts` in place of `planCamera` and `BASELINES`. Retire `strip.ts` for `progress.ts`, and move the finish beat to the first FINISHED frame. Until then the version 4 app flow does not finish (FE1-01).
