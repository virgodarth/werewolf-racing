## Stage return: WI-20261210-01/FE attempt 2

**Verdict:** NEEDS-DECISION
**Brief:** SB-WI-20261210-01-v1 · **Skill:** nextjs-principal-agent · **Date:** 2026-12-11T01:30:00Z

T-FE-08 to T-FE-14 are built, wired into the arena, and measured. The Task 6.a report is written, and every NFR-01 and A-200 bar it covers passes on the reference Mac. Both gates are still open: Virgo has answered neither the Task 6.b gate (FE-1) nor the Task 6.a gate. As instructed, I started no task from T-FE-15 on.

Branch `feat/WI-20261210-01-fe`, head `13550cf`, in worktree `/Users/devvirgo/Workspace/primetech/werewolf-racing/.claude/worktrees/agent-afe963da704c2abd2`. Commits are local only, not pushed.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
- Resolved (was FE1-01): `src/arena/animation.ts` (`FinishDirector`) | FE-1 reported that the version 4 app flow no longer finished. The finish beat now fires 1,500 ms after the first FINISHED frame, so the app's `celebrationStarted()` is accepted again. `e2e/app-cycles.spec.ts` TC-13 passed: 20 Race again cycles, heap ratio 1.002 | none | AC-FE-15 c |
| FE2-01 | S3-medium | `src/arena/residency.ts` (`wantedStrips`) | With the leader followed, 38 to 53 frames per race show a placeholder outside the post-crossing grace (find=5: 9 to 18). The launch row needs `popInFrames` = 0. The likely cause is rank churn in the paced pack: runners join the top 10 from outside the 30 run strips kept loaded and wait for a decode. I raised the loaded set from 20 to 30 ranks, which did not reach 0 | Load run strips by distance band around the followed runner, or for more ranks within the 48 cap, then re-measure. Owned by the next FE task, after the gate | launch check `popInFrames`, AC-FE-15 e |
| FE2-02 | S4-low | `src/arena/arena.ts`, `src/arena/residency.ts` | Run frame time still scales against version 4's 20 s base speed (`BASE_SPEED`), so legs hit the 120 ms clamp at long presets. The gait looks slower at 300 s than at 30 s | Derive the base speed from the clock (about 1 / (0.92 × clock)), if the designer wants the same cadence at every preset | AC-FE-15 a (look only) |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| `docs/delivery/WI-20261210-01/spike/task-6a-report.md` | doc | Task 6.a report: 12 races, every §4 field, the pass bar, the four decisions for Virgo. Goes to the OB lane |
| `docs/delivery/WI-20261210-01/spike/task-6a-mac.json` | data | Raw `__arenaPerf` and sizes, one record per race |
| `docs/delivery/WI-20261210-01/spike/measure-6a.mjs` | code | The measurement script: headed Chrome, 1920x1080 |
| `src/arena/arena.ts` | code | Version 5 race screen: track rows and the draw rule, the camera view, code-drawn scenery, progress bar, tags, the animation beats, `setFlow` and `showStill`, and harness-only `arenaHoldFollow` |
| `src/arena/overlay.ts`, `src/styles/arena.css`, `src/arena/strings.ts` | code | HTML tag layer, marker chips, progress-bar text, the one list (start line unranked, Top 10 from GO), and the band layout. 4 new string keys per language: `start_title`, `participants`, `leader_pct`, `camera_window` |
| `src/arena/scenery.ts`, `progress.ts`, `board.ts`, `animation.ts`, `residency.ts`, `camera.ts` | code | T-FE-11, T-FE-12, T-FE-13 and the version 5 camera; `strip.ts` and version 4's `planCamera` removed |
| `src/arena/harness.ts`, `src/arena/perf.ts` | code | `clock=` presets only, `find=<rank>`, and the Task 6.a fields in `__arenaPerf` |
| `src/arena/*.test.ts` (scenery, progress, board, animation, residency, camera, perf, loop) | code | Unit tests |
| `e2e/arena-finish.spec.ts`, `e2e/qa-harness.spec.ts`, `e2e/helpers.ts`, `e2e/arena-language.spec.ts`, `e2e/arena-find.spec.ts` | code | Finish beat at FINISHED; clock rows on the presets; name tags replace caption plates. In `arena-language` and `arena-find` only `clock=900` changed to `clock=300`, nothing else |
| `evidence/fe/race-screen-startline-countdown-vi.png`, `...-en.png` | screenshot | Start line in the countdown: idle runners in rows 0 to 9 with tags, the "Vạch xuất phát" / "Start line" list, no leader marker |
| `evidence/fe/race-screen-racing-vi.png`, `...-en.png` | screenshot | Racing: the followed leader at 1.0x on its ring at 40%, tags, Top 10, progress bar with ticks, diamond, percentage and window |
| `evidence/fe/race-screen-finishing-winner-crossed-vi.png`, `...-en.png` | screenshot | The frame after the winner crosses, the race running on: victory for the winner |
| `evidence/fe/race-screen-finished-vi.png`, `...-en.png` | screenshot | FINISHED: the camera stopped with the finish line at 40%; finishers past it, idle |
| `evidence/fe/task6a/task6a-{60s,300s}-{leader,find5}-racing.png` | screenshot | Mid-race frame of each Task 6.a measurement mode |
| none | screenshot | No loading, empty or error state of the race screen was changed or built in this attempt. The empty "find" result and the WebGL error path are version 4 code, unchanged. Setup, Reveal and the result screens are T-FE-15 and later |

Evidence paths are under `/var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261210-01-20261210T1614/`.

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| T-FE-01 to T-FE-07 | as in FE-1.md | 0 | 5be4ecb to 212abed (see FE-1) |
| T-FE-08 | pnpm exec vitest run src/arena/draw.test.ts | 0 | 2088b1f (logic); wired in 267c13a; rerun at head: 0 |
| T-FE-09 | pnpm exec vitest run src/arena/tags.test.ts | 0 | 9a31a25 (logic); HTML layer in 267c13a; rerun at head: 0 |
| T-FE-10 | pnpm exec vitest run src/arena/camera.test.ts src/arena/find.test.ts | 0 | b922c33 (logic); wired, and version 4 camera tests removed, in 267c13a; rerun at head: 0 |
| T-FE-11 | pnpm exec vitest run src/arena/scenery.test.ts && git diff --exit-code main -- public | 0 and 0 | fa202e6 (no red run recorded: test and module written together) |
| T-FE-12 | pnpm exec vitest run src/arena/progress.test.ts src/arena/board.test.ts | 0 | 34cbeb2 (no red run recorded). Row motion and the banner (c, d) are not built |
| T-FE-13 test (red) | pnpm exec vitest run src/arena/animation.test.ts src/arena/residency.test.ts | 1 | first run after the rewrite: a parse error in my test edit, then fixed |
| T-FE-13 | pnpm exec vitest run src/arena/animation.test.ts src/arena/residency.test.ts && pnpm exec playwright test e2e/arena-finish.spec.ts | 0 and 0 | 267c13a (e2e: 2 passed, 1.2 min) |
| T-FE-14 | pnpm exec vitest run src/arena && pnpm build && test -s docs/delivery/WI-20261210-01/spike/task-6a-report.md | 0, 0, 0 | 13550cf (104 arena tests) |
| T-FE-14 e2e | pnpm exec playwright test e2e/qa-harness.spec.ts | 0 | 9 passed (5.1 min), at 13550cf's code |
| Task 6.a measurement | node docs/delivery/WI-20261210-01/spike/measure-6a.mjs <evidence>/task6a 4180 60,300 | 0 | 12 races, headed Chrome 159, MacBook Pro Mac16,7 (M4 Pro) |
| AC-FE-16 grep | ! grep -rnE "\.(confirmSetup\|revealDone\|startRace\|stopRace\|skipToResults\|celebrationStarted\|restart\|newRace)\(" src/arena --include='*.ts' --exclude='*.test.ts' --exclude=harness.ts | 0 (grep found nothing) | at head |
| T-FE-15 to T-FE-28 | as in the Brief | not run | blocked by A-191: neither gate answer is quoted in handoff.md |
| typecheck | pnpm typecheck | 0 | at head |
| unit suite | pnpm test | 0 | 336 passed at head |
| build | pnpm build | 0 | at head |
| deps and public | git diff --exit-code main -- public package.json pnpm-lock.yaml | 0 | at head |
| audit | python3 ".../nextjs-principal-agent/scripts/audit_project.py" <worktree> | 0 | 0 findings |
| e2e (full) | pnpm e2e | killed by its 900 s timeout | 1 of 89 done (`app-cycles` TC-13 passed, 9.6 min) when stopped. The paced races make the app specs slow; their 30 s-preset rewrites are T-FE-26 and T-FE-28 (A-209). The full suite was not run to the end |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | FE-1: `race-on.test.ts`, `clock.test.ts`, `game.test.ts` exit 0; `pnpm test` 336 passed at head |
| AC-FE-02 | met | FE-1: `places.test.ts`, `winner.test.ts` exit 0 |
| AC-FE-03 | met | FE-1: `pacing.test.ts`, `boundary.test.ts` exit 0 |
| AC-FE-04 | met | FE-1: `skip.test.ts` exit 0 |
| AC-FE-05 | met | FE-1: `stop.test.ts`, `restart-replay.test.ts` exit 0 |
| AC-FE-06 | met | FE-1: `leaderboard.test.ts` exit 0 |
| AC-FE-07 | met | FE-1: `vitest run src/engine` and the dependency diff exit 0; dependency diff rerun at head: 0 |
| AC-FE-08 | met | FE-1: `pnpm test:stat` exit 0, `task-6b-report.md`. Virgo's Task 6.b gate is still open |
| AC-FE-09 | met | `draw.test.ts` exit 0. The arena draws through `candidates` and `pickDrawn` at `baselineY(lane mod 10)`; at most 10 drawn; 96 and 192 px cells measured at 1080p |
| AC-FE-10 | met | `tags.test.ts` exit 0. HTML tags via `textContent` with `lang="vi"`, 15 px at 1080p (measured); 0 tag-collision frames and 0 key-tag-missing frames over 12 races |
| AC-FE-11 | met | `camera.test.ts`, `find.test.ts` exit 0. In the Task 6.a runs: x share 97.04% to 100%, pans 391 to 393 ms. Find is allowed in READY and RACING. The start-line find e2e (`arena-find`) is T-FE-15 and was not run |
| AC-FE-12 | not met | (a), (b), (e): `progress.test.ts`, `board.test.ts` exit 0, and wired. (c) row motion within 300 ms and (d) the lead-change banner are not built: T-FE-15 |
| AC-FE-13 | met | `scenery.test.ts` exit 0; `git diff --exit-code main -- public` exit 0; scenery texture 0 MB in every Task 6.a run |
| AC-FE-14 | not met | (a), (b), (c) done: `perf.test.ts` and `vitest run src/arena` exit 0, `pnpm build` exit 0, report present. (d) needs Virgo's Task 6.a answer, quoted in handoff.md under "Task 6.a gate" (the check greps for it) |
| AC-FE-15 | met | `animation.test.ts`, `residency.test.ts` exit 0; `e2e/arena-finish.spec.ts` exit 0 (victory at the crossing, idle for later finishers, exactly one `onFinishShown` 1,500 to 1,550 ms after the first FINISHED frame, frame 0 under reduced motion). (e) is counted apart as specified; the pop-in level itself is FE2-01 |
| AC-FE-16 | met | `loop.test.ts` exit 0 (handle gains `setFlow` and `showStill`; `index.ts` runtime exports unchanged); the AC's grep finds nothing |
| AC-FE-17 | not met | blocked by A-191 (T-FE-16, T-FE-18) |
| AC-FE-18 | not met | blocked by A-191 |
| AC-FE-19 | not met | blocked by A-191 |
| AC-FE-20 | not met | blocked by A-191 |
| AC-FE-21 | not met | blocked by A-191 |
| AC-FE-22 | not met | blocked by A-191 |
| AC-FE-23 | not met | blocked by A-191 |
| AC-FE-24 | not met | blocked by A-191 |
| AC-FE-25 | not met | blocked by A-191 |
| AC-FE-26 | not met | blocked by A-191 (T-FE-27). Its (b) to (d) numbers are already in the Task 6.a report |
| AC-FE-27 | not met | blocked by A-191. `pnpm e2e` has not been run to the end |

### Assumptions
- **Base branch and commits:** as in FE-1. Branched from main `404ee06`; per-task commits are local only.
- **Scenery is drawn with Phaser graphics** into the arena's one WebGL canvas, not as a 2D canvas texture. That gives 0 texture bytes (AC-FE-13 c) and the "one canvas" of AC-FE-13 (a). Pixel blocks are 8/3 stage px, which is 4 px at 1080p.
- **Finishers run on past the stopped camera** (A-195, A-189) and stop at 1 + 0.3 × span, about 70% of the width. Without that stop the screen was empty at FINISHED, and the victory, idle and defeat beats could not be seen. The progress bar and the Verification still (A-212) cap at the finish.
- **Figure x is not eased.** The draw rule tests the same boxes it draws: x comes straight from the camera, and the camera eases, with a 400 ms pan and a 600 ms span ease. Version 4's per-figure x easing would let drawn pairs drift past the 20% and 50% bars.
- **Run strips kept loaded: 30 ranks instead of 20** (`TOP_N`), still within the 48-strip cap. See FE2-01.
- **The find on the start line** is allowed in READY (A-201). The harness starts the race as soon as art is loaded, so the start line is seen only through the countdown in the harness screenshots.
- **`ArenaFlow`** is defined in `arena.ts` as the D19 flow names. `flow.ts` (T-FE-16) is gated, so the shell does not call `setFlow` yet; FinalStretch's 3.5% span is unit-tested only.
- **Clock text and size** (76 px, "Thời gian còn lại", T-FE-21) are not built. The top bar was compacted to 48 stage px (72 px at 1080p) with the version 4 clock label, set at 40 stage px (60 px at 1080p).
- **Version 4 caption plates were removed** together with their test IDs (`caption-plate`, `caption-rank`, `caption-name`); name tags replace them (A-187).
- **The reference device** is this Mac, confirmed by `sysctl hw.model` = Mac16,7, Apple M4 Pro, in headed Chrome 159. The 120 Hz display caps the median at 120.5 fps.

### Open questions
- **Task 6.a gate (NEEDS-DECISION, Virgo).** The Brief's four items: (1) go on HTML tags and full scenery; recommendation go. (2) Keep the leader–followed figure at ≤ 1.1%; measured up to 1.02%, so no change. (3) Drawn figures averaged 7.88 to 8.90 at 300 s, against the design's 9.0 to 9.3: keep the geometry or ask the designer. (4) Pop-in FE2-01 for the record, to be fixed before launch. Each answer must be quoted in handoff.md under "Task 6.a gate".
- **Task 6.b gate (NEEDS-DECISION, Virgo):** still open from FE-1. Recommendation: accept.
- **iPhone:** NOT PROVEN (handoff.md row 27). NFR-02 stays open unless Virgo names a phone.
- **E2E duration.** With pacing, version 4 app specs that type longer clocks run in real time (TC-13 alone took 9.6 min). T-FE-26 and T-FE-28 move them to the 30 s preset with Skip (A-209). Until then `pnpm e2e` takes hours, so this attempt ran only the arena specs it changed.

### Handoff notes for next lane
**Test IDs and data hooks now in the arena:**

| Hook | Meaning |
|---|---|
| `arena-root`, `arena-stage`, `arena-overlay`, `controls-slot`, `arena-status` | The arena's containers and status, unchanged |
| `leaderboard-list` | The one list: a `<ul class="start">` before GO (no `leaderboard-rank`), an `<ol>` from GO |
| `leaderboard-row`, `leaderboard-rank`, `leaderboard-name` | List rows; `leaderboard-rank` appears from GO only |
| `name-tag` | Pooled, `hidden` when not shown. Classes `leader`, `followed` or `plain`; `data-lane`; `lang="vi"` |
| `progress-bar` | The band's text container, holding `leader-pct` and the camera window (`role="img"`, labelled "Vùng quan sát") |
| `strip-pin` | The found runner's pin label (the name is kept from version 4) |
| `find-input`, `find-result`, `find-live`, `follow-leader`, `cut-notice` | Find controls and notices, unchanged |
| `ranked-list` | QA's guess maps to `leaderboard-list` |
| `race-clock` | Not added: the clock is `role="timer"` with class `ar-clock-digits`; T-FE-21 owns it |
| `winner-card`, `finished-count`, `lead-banner`, `verification-panel`, `podium`, `final-results`, `standings`, `cancelled`, `final-stretch-clock` | Belong to T-FE-15 and later; not built |

**`window.__arenaPerf` keys, in order:** `device`, `medianFps`, `low1Fps`, `longFrames`, `uploadLongFrames`, `peakTextureBytes`, `artBytes`, `popInFrames`, `finishPlaceholderFrames`, `heapBytes`, `drawnMean`, `drawnMin`, `visibleTagsMean`, `tagCollisionFrames`, `keyTagMissingFrames`, `over20Share`, `over50OtherFrames`, `leaderFollowed50Share`, `followedXShare`, `longestPanMs`, `sceneryTextureBytes`, `racingFrames`. Shares are fractions from 0 to 1, counted over RACING frames. `leaderFollowed50Share` is over frames in which another runner is followed.

**Harness URL:** `arena.html?n=&seed=&clock=<30|60|90|120|180|300>[&find=<rank>][&lang=vi|en][&names=a|b][&device=][&cycles=][&freeze=1]`. A clock that is not a preset shows "Not started".

**`window.__arenaTest.trace()` fields:**

| Field | Meaning |
|---|---|
| `finishedAt` | Replaces `winnerAt` and `celebrateFrom` |
| `finishShownAt[]` | When the finish beat fired |
| `shown[]` | Per drawn lane: `{ lane, anim, frame, scale, x, row, bob, runMs }` |
| `followed` | The followed lane |
| `view` | `{ center, span }` |
| `at`, `ticks`, `draws`, `wantedWhileInactive`, `phaserLoopRunning`, `spritesCreated` | Unchanged |

**For T-FE-15 on (after both gates):**
- Row motion and the lead-change banner in `overlay.ts` (AC-FE-12 c, d).
- `flow.ts` driving `setFlow`.
- Verification through `showStill`.
- FE2-01 (pop-in) before the launch check.
