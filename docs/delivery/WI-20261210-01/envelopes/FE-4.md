## Stage return: WI-20261210-01/FE attempt 4

**Verdict:** NEEDS-DECISION
**Brief:** SB-WI-20261210-01-v1 · **Skill:** nextjs-principal-agent · **Date:** 2026-12-11T12:00:00Z

Virgo's rows 34, 35 and 36 are built test-first, each committed together with its handoff.md row. FE3-01 (the headed Chrome stall) did not recur once each race got its own browser; the cause was not isolated. The Task 6.a re-measure on the row 33 to 36 geometry ran headed: 12 races, NFR-01 met in every one. The report section is "Re-measure after rows 33 to 36" in `spike/task-6a-report.md`.

Two decisions go to Virgo:
- the re-measure numbers (his go on rows 34 to 36);
- 1 to 2 pop-in frames per race (FE4-02).

Also done:
- T-FE-15 at unit level (lead banner, live region, row motion);
- T-FE-16 (flow.ts, options.ts).

Not done:
- T-FE-15's e2e specs and T-FE-17 to T-FE-28;
- AC-FE-27's full run.

Branch `feat/WI-20261210-01-fe`, worktree `.claude/worktrees/agent-afe963da704c2abd2`. Commits are local only, never pushed:

| Commit | Content |
|---|---|
| `3b50bf5` | row 34 |
| `2b5b75d` | row 35 and T-FE-15 units |
| `a32e836` | T-FE-16 |
| `a61a600` | row 36 |
| `ef02ad7` | re-measure |
| `ebac8e3` | report fix |
| `f3276e5` (head) | arena-finish row 34 expectation; pop-in location in the report |

The tree is clean.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| FE4-01 | S2-high | `src/app/**`, `e2e/**` | Not built: T-FE-17 to T-FE-28 (strings v3, shell, Rules, Setup presets, start line, race chrome, Finishing, Verification, Podium, Final results, Cancelled, cycles, layout spec, language). Also not built: T-FE-15's e2e (`arena-overlay.spec.ts`, `arena-find.spec.ts`) and AC-FE-27's full run. The work item cannot reach G2 | Next FE attempt from `f3276e5`; plan under Handoff notes | AC-FE-12 c/d e2e, AC-FE-17 to AC-FE-27 |
| FE4-02 | S3-medium | `src/arena/residency.ts`, `arena.ts` | `popInFrames` is 1 to 2 per race in every re-measured race. The launch check wants 0. It was 1,306 before the cell-size strips. Measured in one headless 30 s race: every one fell before GO, 0.79 to 0.95 s after load, while about 390 idle and run strips decode on the start line | Virgo decides: hold READY until the drawn runners' strips are resident, or count the first frames apart as `finishPlaceholderFrames` does | AC-FE-15 e, launch check |
| FE4-03 | S3-medium | `e2e/arena-overlay.spec.ts`, `e2e/arena-find.spec.ts`, `e2e/arena-language.spec.ts`, `e2e/arena-race-reset.spec.ts` | These specs still use version 4 hooks (`caption-plate`, `caption-name`) and v4 flow assumptions. `arena-race-reset` RV-FE-02 failed on `caption-name` (expected 10, got 0); the others were not run | Rewrite in T-FE-15 (overlay, find) and T-FE-28 (language) | AC-FE-11, AC-FE-12, AC-FE-25 |
| FE4-04 | S4-low | `src/arena/arena.ts` (phaserHost) | Cell strips are decoded to 512x64 and drawn at 2x. There was no pixel diff against full-size strips at 0.5x; the screenshots were checked by eye only | RV-ux reviews `row36-task6a-*.png`; a diff test can follow | row 34 (5), AC-FE-15 b |
| FE4-05 | S4-low | `src/arena/arena.ts` | Version 4's `BASE_SPEED` still sets the run cadence (FE2-02, carried over) | As in FE-2 | AC-FE-15 a (look only) |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| `src/arena/draw.ts`, `draw.test.ts` | code | Rows 34 and 35: `ROWS` 5, baselines 380 + 125 r at 1080p, `laneOffset`, `footY`, `inView`, `pickDrawn` painting by foot y with no skip and no cap, and `mostCovered` and `coverSpread` for the report |
| `src/arena/residency.ts`, `residency.test.ts` | code | Byte cap: `CAP` 456 cell strips, `CELL_STRIP_BYTES`, `fullKeyOf`, `bytesOf`; wanted order: the found runner's full strip, then each drawn lane's animation by priority |
| `src/arena/tags.ts`, `tags.test.ts`, `overlay.ts`, `src/styles/arena.css` | code | Row 36: `TAG_CAP` 50, a small tag (12 px at 1080p) before hiding, a pool of 50 elements made once. T-FE-15: lead banner, `lead-live`, Top 10 rows sliding in 250 ms |
| `src/arena/board.ts`, `board.test.ts`, `strings.ts` | code | T-FE-15: `rowMoves`, `LeadAnnouncer`, `lead_change` in VI and EN |
| `src/arena/arena.ts`, `perf.ts`, `perf.test.ts`, `scenery.ts`, `scenery.test.ts` | code | Wiring: a pool of 200 sprites, cell-size textures, mid and foreground scenery layers, new `__arenaPerf` keys |
| `src/app/flow.ts`, `flow.test.ts`, `options.ts`, `options.test.ts` | code | T-FE-16 |
| `e2e/arena-cycles.spec.ts`, `e2e/qa-harness.spec.ts` | code | Pool of 200 sprites (QA-07); TC-Q14 cap of 50 tags. Not run |
| `docs/discovery/werewolf-chase/handoff.md` | doc | Rows 34, 35 and 36 appended, each in its building commit |
| `docs/delivery/WI-20261210-01/spike/task-6a-report.md` | doc | New section "Re-measure after rows 33 to 36" |
| `docs/delivery/WI-20261210-01/spike/task-6a-mac-rows34-36.json` | data | Raw rows of the 12 headed races |
| `docs/delivery/WI-20261210-01/spike/measure-6a.mjs` | code | FE3-01: one browser per race, a per-race timeout, a tick log, a headless switch |
| `evidence/fe/row36-task6a-60s-leader-racing.png`, `row36-task6a-60s-find5-racing.png`, `row36-task6a-300s-leader-racing.png`, `row36-task6a-300s-find5-racing.png` | screenshot | Racing (success state), headed, rows 33 to 36 |
| `evidence/fe/race-racing-row36-headless.png` | screenshot | Racing with up to 50 tags, the lead banner and row motion |
| `evidence/fe/race-startline-row34-headless.png` | screenshot | The first racing frames: everyone drawn, 5 rows (row 34 build, before the stagger) |

Not screenshotted: loading, empty and error states of the race screen (unchanged from FE-2), and both languages (only VI was shot). App screens are not built.

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| row 34 draw (red) | pnpm exec vitest run src/arena/draw.test.ts | 1 | 5 failed before the change |
| row 34 perf keys (red) | pnpm exec vitest run src/arena/perf.test.ts | 1 | 2 failed |
| row 34 scenery (red) | pnpm exec vitest run src/arena/scenery.test.ts | 1 | 2 failed |
| row 34 residency (red) | pnpm exec vitest run src/arena/residency.test.ts | 1 | 2, then 9 failed |
| row 34 | pnpm exec vitest run src/arena | 0 | 108 passed, `3b50bf5` |
| row 35 draw (red) | pnpm exec vitest run src/arena/draw.test.ts | 1 | 2 failed |
| row 35 spread (red) | pnpm exec vitest run src/arena/draw.test.ts src/arena/perf.test.ts | 1 | 4 failed |
| T-FE-16 (red) | pnpm exec vitest run src/app/flow.test.ts src/app/options.test.ts (modules moved aside) | 1 | modules missing |
| T-FE-16 | same, modules restored | 0 | 10 passed, `a32e836` |
| row 35 and T-FE-15 units | pnpm exec vitest run src/arena | 0 | 117 passed, `2b5b75d` |
| row 36 tags (red) | pnpm exec vitest run src/arena/tags.test.ts | 1 | 2 failed |
| row 36 | pnpm exec vitest run src/arena | 0 | 119 passed, `a61a600` |
| typecheck | pnpm typecheck | 0 | `a61a600` |
| build | pnpm build | 0 | `a61a600` |
| full unit suite | pnpm test | 0 | 43 files, 361 tests, `a61a600` |
| dependency and public diff | git diff --exit-code main -- package.json pnpm-lock.yaml public | 0 | `ebac8e3` |
| audit | python3 …/audit_project.py <worktree> | 0 | floors.json is 30 days old (re-verify) |
| Task 6.a re-measure | caffeinate -dimsu node …/measure-6a.mjs <out> 4180 60,300 0 (headed) | 0 | 12 of 12 races, `ef02ad7` |
| T-FE-01 to T-FE-14 | as FE-1 to FE-3 | 0 | engine untouched; `pnpm test` green at `a61a600` |
| arena e2e after rows 34 to 36 | pnpm exec playwright test e2e/arena-finish.spec.ts e2e/arena-cycles.spec.ts e2e/arena-race-reset.spec.ts e2e/qa-harness.spec.ts -g "arena\|TC-Q14\|finish\|cycle\|reset\|AC-FE" | 1 | 9 passed, 2 failed: arena-finish (expected 10 idle on the start line, a row-34 change, fixed) and arena-race-reset RV-FE-02 (stale `caption-name`, FE4-03). arena-cycles' pool of 200 and TC-Q14's cap of 50 passed |
| arena-finish after the fix | pnpm exec playwright test e2e/arena-finish.spec.ts | 0 | 2 passed, `f3276e5` |
| pop-in location | node popin.mjs (headless, 30 s, logs each popInFrames change) | 0 | 3 changes, all in "Chuẩn bị" with 0 RACING frames, 0.79 to 0.95 s after load; no 4xx response |
| AC-FE-16 grep | ! grep -rnE "\.(confirmSetup\|…\|newRace)\(" src/arena (non-test, non-harness) | 0 | nothing found |
| T-FE-15 | pnpm exec vitest run src/arena && pnpm exec playwright test e2e/arena-overlay.spec.ts e2e/arena-find.spec.ts | not run | units pass; e2e specs stale (FE4-03) |
| T-FE-16 | pnpm exec vitest run src/app/flow.test.ts src/app/options.test.ts | 0 | `a32e836` |
| T-FE-17 to T-FE-28 | as in the Brief | not run | FE4-01 |
| `pnpm test:stat`, `pnpm e2e` | - | not run | the engine is unchanged since FE-1's green `test:stat` |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 to AC-FE-07 | met | Engine unchanged since FE-1; `pnpm test` exit 0 at `a61a600` (361 tests) |
| AC-FE-08 | not rerun | FE-1's `pnpm test:stat` exit 0; the engine is unchanged since (`git diff` on src/engine is empty from FE-1's head), but no command ran in this attempt |
| AC-FE-09 | met (as amended by rows 33, 34, 35) | `draw.test.ts` exit 0. **Amended:** (a) row = lane mod 5, baselines 380 + 125 r, each lane at its own depth (`laneOffset`, ±38.5 px); (b) only a found runner is drawn at 1.0x; (c) every runner whose box meets the race area is drawn (no 20%/15% skip, no cap of 10), painted by on-screen y across rows; (d) the same on the start line; the camera candidates are still lanes 0 to 9 |
| AC-FE-10 | met (as amended by row 36) | `tags.test.ts` exit 0. Up to 50 tags by rank after the followed runner and the leader; small 12 px before hiding; re-measure: 0 collision frames, 0 key-tag-missing frames, visible tags 17.8 to 25.4 mean and 27 to 42 max |
| AC-FE-11 | met | `camera.test.ts`, `find.test.ts` exit 0 in `vitest run src/arena`; re-measure x share 97.0% to 100%, pans 383 to 393 ms. The start-line find e2e is still not run (FE4-03) |
| AC-FE-12 | not met | (a), (b), (e) as FE-2. (c) row motion and (d) banner and live region: built, and `board.test.ts` and `strings.test.ts` exit 0. Their e2e is not run (FE4-03) |
| AC-FE-13 | met (as amended by row 34) | `scenery.test.ts` exit 0 (mid layer at 0.3, foreground at 1.0, still under reduced motion); public diff exit 0; 0 scenery texture bytes in every run |
| AC-FE-14 | not met | (a) to (c) done and the re-measure is reported. (d) needs Virgo's go on the rows 33 to 36 re-measure, quoted in handoff.md |
| AC-FE-15 | not met | (b) amended by row 34: a byte cap of 456 cell strips; peak 53.4 to 54.4 MB. (a), (c), (d): `arena-finish.spec.ts` exit 0 at `f3276e5`. (e) `popInFrames` is 1 to 2 per race, not 0 (FE4-02) |
| AC-FE-16 | met | `loop.test.ts` exit 0 (in `vitest run src/arena`); the AC's grep exit 0 with nothing found |
| AC-FE-17 | met | `flow.test.ts` exit 0 (D19 mapping, FinalStretch at race time 17, 44, 71, 98, 152, 260 s, 2.5 s and 2 s beats, type-only imports). It is not wired into the shell yet (T-FE-18) |
| AC-FE-18 | not met | (e) and (f) options logic: `options.test.ts` exit 0. Setup screen not built |
| AC-FE-19 to AC-FE-25 | not met | not started (FE4-01) |
| AC-FE-26 | not met | **Amended by row 34:** (b) overlap is reported, not gated. The re-measure has the numbers; `race-layout.spec.ts` is not written |
| AC-FE-27 | not met | not run |

**Amended ACs in this attempt:**

| Row | ACs | Change |
|---|---|---|
| 33 (built in FE-3) | AC-FE-09 b | the leader-followed runner stays 0.5x |
| 34 | AC-FE-09 a, c, d | 5 rows; everyone in view drawn |
| 34 | AC-FE-13 | more landscape |
| 34 | AC-FE-15 b | raised byte cap |
| 34 | AC-FE-26 b, A-200 | reported, not gated |
| 35 | AC-FE-09 a | lane-derived depth; paint by on-screen y |
| 35 | Task 6.a report | overlap spread reported |
| 36 | AC-FE-10 | up to 50 tags, ≥ 12 px, 0 collisions; the ranked list stays Top 10 |

### Assumptions
- **Cell strips at half size (row 34 (5)).** 200 runners in view need about 195 run strips. At full size that is about 98 MB, which does not fit the 64 MB cap.
  - A 0.5x figure covers 64 px of the 1280x720 Phaser canvas, so its strip is decoded once to 512x64 with nearest sampling and drawn at 2x. The art files are unchanged.
  - A found runner at 1.0x gets its full strip (`<role>/<anim>@1`); until that arrives it shows the cell strip at 2x.
  - The placeholders stay full size.
  - Cap: 456 cell strips = 57 MiB, plus the 4 placeholders: at most 62.7 MB.
- **AC-FE-09 (d) is read as amended by row 34.** Everyone in view is drawn on the start line too; otherwise 190 runners would appear at GO. `candidates()` still drives the camera span (AC-FE-11 b unchanged).
- **Row 35:**
  - `laneOffset(lane)` = ((floor(lane / 5) × 3) mod 8 − 3.5) × 11 px at 1080p. It depends on the lane only: no randomness, no role, no name, and it is visual only (R-001, R-003).
  - Figures are painted by foot y, ties by lane. The leader and the followed runner are not forced in front.
  - Lane lines now sit between rows.
- **"Most covered":** in each RACING frame, the drawn figure whose box is most covered by the figures painted after it (summed share of its own area). The report keys are:
  - `mostCoveredMaxShare`: the largest share any one runner held;
  - `mostCoveredMeanShare`: 1 / the number of runners ever most covered;
  - `mostCoveredRunners`: that count.
- **Row 36:**
  - The small tag is 8 stage px (12 px at 1080p), with height 14.67 px.
  - The leader's and the followed runner's tags never shrink and never hide.
  - The walk goes through every drawn runner by rank and stops at 50.
- **Task order.** T-FE-15's units share row 35's commit (`2b5b75d`). T-FE-16 was committed before T-FE-15's proving command passed, because T-FE-15's e2e specs are stale (FE4-03).
- **`keyArtWaitFrames` is removed.** Nothing hides for art any more: preloading replaced the hide.
- **FE3-01:** one browser per race, a per-race timeout and `caffeinate -dimsu`. All 12 headed races completed, and `visibilityState` stayed "visible". The root cause was not isolated: the long-lived browser or display power.
- **Superseded runs.** The row-34-only and row-35-only headed runs were stopped when the next amendment arrived. They are not reported (raw data in the scratchpad only).
- **The display runs at 120 Hz,** so median fps reads 120.5. NFR-01 (≥ 55 and 1% low ≥ 45) holds with margin.
- **References used:** `security.md` sections 4 to 7 read; the app has no server, Server Actions or Route Handlers, so authentication, authorization and Zod at endpoints are n/a. CodeGraph unavailable: used grep.

### Open questions
- **Rows 34 to 36 re-measure (Task 6.a).** Accept the numbers, Virgo's go? Recommendation: go.
  - NFR-01 is met with margin.
  - Overlap: other-pair over-20% share is 93% to 99%, and the leader–followed > 50% share is 5% to 83% with `find=5`. That is expected with everyone drawn, and reported per row 34 (6).
  - Spread: no runner is the most covered in more than 27% of frames.
- **Cell strips (row 34 (5)).** Row 34 asked for a raised residency cap. Within 64 MB that alone could not hold the strips for 200 runners in view, so 0.5x figures now use strips stored at the canvas size they are drawn (512x64). Is that acceptable as built? Recommendation: yes (FE4-04: checked by eye, no pixel diff).
- **Pop-in at the start (FE4-02).** Hold READY until the drawn strips are resident, or count the first frames apart? Recommendation: hold READY. The start line waits a fraction of a second, and the launch check stays at 0.

### Handoff notes for next lane
**Resolved in this attempt:**
- FE3-01: re-measured headed, 12 of 12.
- FE3-02 in part: rows 34 to 36 built, T-FE-16 built, T-FE-15 units built.

**Plan for the next FE attempt, from `f3276e5`:**
1. FE4-02, once Virgo picks. Then T-FE-15's e2e: rewrite `arena-overlay.spec.ts`, `arena-find.spec.ts` and `arena-race-reset.spec.ts` to v5 hooks (no `caption-*`). Cover the banner (`lead-banner`, `lead-live`), the `leaderboard-row` animation (`getAnimations()` non-empty after a rank change, empty under reduced motion), and a start-line find. The harness has no READY hold; add a `hold=1` test parameter if needed.
2. T-FE-17 to T-FE-28 in Brief order. `flow.ts` and `options.ts` are ready for the shell (T-FE-18).
3. AC-FE-27's full run last: `pnpm install --frozen-lockfile && pnpm typecheck && pnpm test && pnpm build && pnpm e2e`, plus `pnpm test:stat`.

**For QA: hooks added or changed:**

| Hook | Meaning |
|---|---|
| `lead-banner` | the lead-change banner, `hidden` when not shown; text "{name} vươn lên dẫn đầu" / "{name} takes the lead" |
| `lead-live` | polite live region with the same text |
| `leaderboard-row` | gains `data-lane` |
| `name-tag` | pool of 50; classes `leader`, `followed`, `plain`, and `small` (12 px at 1080p) |
| `data-state` | none added |

`__arenaPerf` keys, in order:
- `device`, `medianFps`, `low1Fps`, `longFrames`, `uploadLongFrames`, `peakTextureBytes`, `artBytes`, `popInFrames`, `finishPlaceholderFrames`, `heapBytes`
- `drawnMean`, `drawnMin`, `visibleTagsMean`, `tagCollisionFrames`, `keyTagMissingFrames`, `over20Share`, `over50OtherFrames`, `leaderFollowed50Share`, `followedXShare`, `longestPanMs`, `sceneryTextureBytes`, `racingFrames`
- `drawnMax`, `stripCap`, `mostCoveredMaxShare`, `mostCoveredMeanShare`, `mostCoveredRunners`, `visibleTagsMax`

`keyArtWaitFrames` was removed. The harness trace's `spritesCreated` is now 200.
