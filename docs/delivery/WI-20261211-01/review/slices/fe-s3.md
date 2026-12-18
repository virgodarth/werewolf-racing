## RV fe slice 3 (arena core): WI-20261211-01

**Reviewer:** RV fe slice reviewer (nextjs-reviewer-agent rubric, single agent, read only) / **Date:** 2026-12-18 / **Code:** feat/WI-20261211-01 @ af5e4e0, diff `main...HEAD` / **Slice:** `src/arena/arena.ts`, `harness.ts`, `journey.ts`, `ambient.ts`, `ambient.test.ts` / **Tier:** trunk (`arena.ts` is a §10 trunk path)

Slice read: fair and correct. The arena still calls only `advance` and `snapshot`. Selection, follow, `viewAt`, the label and confetti send nothing to the engine. The harness hooks are harmless where they ship. There are no S1 or S2 findings, only four low findings.

### Findings

| ID (RV-FE-S3-nn) | Severity | Location | Finding | Owning lane | Fix |
|---|---|---|---|---|---|
| RV-FE-S3-01 | S4-low | src/arena/journey.ts:26-27, :50, :60; src/arena/arena.ts:418 | The header label comes from `shownLabel` (arena.ts:418). `JourneyPlan.label`, with its `past` logic, is computed every frame but only the trace and tests read it. That leaves two label rules, and they disagree inside the 0.5% hysteresis band: the plan switches at the boundary, the header 0.5% past it. Nothing is wrong on screen today, but a later change could wire up the wrong one. | FE | Remove `label` and `past` from `JourneyPlan` and its tests, or note on the field that the header ignores it and use `shownLabel` instead. |
| RV-FE-S3-02 | S4-low | src/arena/ambient.ts:9, :12, :39-40 | The wolf's visibility uses the private `CYCLE_MS`. The exported `WOLF_CYCLE_MS`, which `ambient.test.ts:42` asserts, is not used in the logic. Changing `WOLF_CYCLE_MS` would change no behaviour, and the test would still pass. | FE | Compute the wolf's `t` with `WOLF_CYCLE_MS`, or set `const CYCLE_MS = WOLF_CYCLE_MS`. |
| RV-FE-S3-03 | S4-low | src/arena/arena.ts:600, :633, :657-660 | `measure()` takes the camera's `followed` lane. The tags and ring use `marked` (`tagFollowed`, arena.ts:550). For up to 250 ms after a selection (`FollowState.frame`'s strip wait), the harness checks the key tag and x share of the old runner instead of the newly marked one. So AC-FE-13 (b) and (d) do not measure the hand-off frames on the runner the room sees marked. The metric affected is harness-only. | FE | Pass `tagFollowed ?? followed` to `measure` for the key-tag check. Keep the camera's `followed` for the x share, which concerns the camera. Or note the choice in the Task 7.b report. |
| RV-FE-S3-04 | S4-low (pre-existing) | src/arena/arena.ts:194-753 | `createArena` is one closure of about 560 lines, and `frame()` alone is about 260. This change adds the label, confetti, role lines and follow marks to it. Each later change to the frame loop is harder to review. | FE | Next time the frame loop changes, extract per-frame planners (marks and follow, tags, chrome) as pure functions like `planProgress` and `planJourney`. No change is needed in this WI. |

### Break-it (trunk)

| Check | Command | Exit code | Result |
|---|---|---|---|
| break-it: the header label flickers when the eased camera jitters ±0.3% at a boundary, or goes stale after a one-frame jump (follow hand-off, `viewAt`) | `vitest run --config scratchpad/breakit-s3/vitest.config.mjs` (scratch `s3.test.ts`, B1 and B1b: a 20,001-step forward sweep with jitter, a backward sweep, and jumps 0 to 0.95 and back) | 0 | held: exactly 4 changes each way, every forward switch more than 0.5% past its boundary, a jump lands on the right setting in one frame, and the header matches the plan outside the band |
| break-it: ambient details at large, negative or fractional layer offsets show more than 2 anchors in view, or an anchor draws with another cell's variant | same command (B2: offsets -1e6 to 2.5e8, in 13.7 px steps) | 0 | held: at most 2 anchors in every 1,280 px window, and `ambientAt(anchorX).anchorX === anchorX` everywhere (jitter is 1/4 of `ANCHOR_PX`, so anchors stay in their own cell) |
| break-it: a selection, Follow leader, `viewAt`, the label or confetti sends an engine command or reads time or randomness (fairness) | `grep -n "Math.random\|Date.now\|crypto" src/arena/arena.ts src/arena/harness.ts; grep -n "game\." src/arena/loop.ts` | 0 | held: no hits in arena.ts or harness.ts. The only engine calls are `advance(performance.now())` and `snapshot()` in loop.ts:17-20. `onPick` and `onFollow` touch only `FollowState`. Confetti reads `snap.winner.method` only. The engine import is type-only, from `../engine` (index.ts) |
| break-it: the harness hooks can be reached in production | `sed -n 1,12p vite.config.ts; grep -rn "__arenaTest\|arenaViewAt\|arenaHoldFollow" src --include=*.ts` | 0 | held, harmless. `arena.html` is a build input, so the harness ships to Pages; that is pre-existing (A-114) and needed for DRV-02's frame-rate check on the deployed site. Only harness.ts sets `window.__arenaTest`. The hooks drive that page's own `createGame`, never the app's page or game. `arenaViewAt` and `arenaHoldFollow` are not exported from index.ts and need a handle. The `names=` param reaches only the overlay, and src/arena has no `innerHTML`, so it cannot inject. Nothing is sent over the network |
| break-it: the lead-change frame guard misses the frame that pays for the banner, or overlapping windows double-count frames | read arena.ts:568-591, harness.ts:261-274, perf.ts:186-196, board.ts:51-52, 69-81 | 0 | held. The arena's rAF is registered before the harness's (arena.ts:695, harness.ts:307), so the tick sees `leadBanners` in the same frame and opens the window before it records that interval. `LeadAnnouncer` returns non-null once per change, and `LEAD_GAP_MS` (3,000) is longer than `LEAD_WINDOW_MS` (500), so windows never overlap |
| break-it: after a race with fewer runners, the follow or `hold` points past `n` and breaks the marks or the camera | read arena.ts:358-374, 400-404; find.ts:18-57 | 0 | held. A new race (state SETUP or READY, or a seed change) resets follow, hold, camera and label. `followed` and `marked` both fall back to the leader when the lane is `>= n` |

### AC notes

- **AC-FE-03 (a), (d):** met in this slice.
  - harness.ts:113-130 wraps only the game the arena receives. The harness's own `snapshot()` calls (`race`, `participants`, `find=`) are not logged, so the log is the arena's alone.
  - `scenery=0` clears the layer and never calls `drawScenery` or `planJourney` (arena.ts:468-470).
  - `rolelines=0` is passed through (harness.ts:161).
- **AC-FE-03 (c), AC-FE-06 (a):** met. In ambient.ts, placement is a hash of the world cell, and the phase only animates. The unit test covers 1,280 px.
- **AC-FE-06 (b):**
  - Confetti needs `winner.method === 'finish'`, no still, and a flow outside Verification, Podium, Results and Cancelled (arena.ts:467).
  - It does not show after a random pick or a stop.
  - It is suppressed under reduced motion in `trace.confetti`. The drawing itself is in scenery-draw.ts, which is outside this slice.
- **AC-FE-07 (b):** met. `location` is null on the still and on the Verification, Podium, Results and Cancelled flows (arena.ts:584). The header uses `shownLabel`, with hysteresis in the direction of travel (see RV-FE-S3-01).
- **AC-FE-11 (a), (b), (d), (e):**
  - Met in this slice: the marks use `follow.lane` in the next frame, while the camera waits on `FollowState.frame` (strip ready, or after 250 ms).
  - The old forced Follow leader outside READY and RACING is gone, so the follow lasts through FINISHED.
  - A new race clears it.
  - Selection sends no engine command.
- **AC-FE-13:** see RV-FE-S3-03 for which runner the harness counts during the hand-off window.
- **AC-FE-20 (a):** met. The harness opens a `PerfRecorder` window on each new lead banner, and `leadWindows` is published in `__arenaPerf`. No code path was changed to pass it.
- **Steering and the spec:**
  - Steering: R-001, R-003, R-004 and R-016 hold in this slice. Names reach the DOM through `textContent` only, and the harness reads the URL but writes nothing to it, to storage or to a request.
  - No Extra behaviour was found in this slice.
  - Nothing is Missing for the ACs it serves.
  - The FE envelope's claims for this slice match the code read. The e2e suite was not re-run, as instructed.
