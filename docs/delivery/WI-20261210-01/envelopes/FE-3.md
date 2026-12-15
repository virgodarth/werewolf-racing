## Stage return: WI-20261210-01/FE attempt 3

**Verdict:** BLOCKED(env)
**Brief:** SB-WI-20261210-01-v1 · **Skill:** nextjs-principal-agent · **Date:** 2026-12-11T05:00:00Z

This attempt delivered two of the asked changes:

- **FE2-01 (pop-in) is fixed.** Headless runs show 0 pop-in frames. The headed re-measure stalled and is not complete.
- **Virgo's first amendment ("Leader same size") is built**, test first, and committed with handoff.md row 33.

Not started:

- Virgo's second amendment (row 34: everyone in view, 5 rows, more landscape, a raised residency cap).
- T-FE-15 to T-FE-28.
- AC-FE-27's full run.

I stopped because this lane's context is nearly used up. A fresh FE agent should take the rest from head `afe6e20`, with this envelope as its brief. Starting T-FE-15 to T-FE-28 here would leave half-built screens on a trunk branch.

Branch `feat/WI-20261210-01-fe`, head `afe6e20`, in worktree `/Users/devvirgo/Workspace/primetech/werewolf-racing/.claude/worktrees/agent-afe963da704c2abd2`. Commits are local only. The working tree is clean.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| FE3-01 | S2-high | `docs/delivery/WI-20261210-01/spike/measure-6a.mjs` (headed Chrome) | The headed re-measure stalls. In two tries, the 3rd and the 4th race never published `__arenaPerf` within 30 minutes. The same query (`n=200&seed=3&clock=60`) completes in headless Chrome with no page error. FE-2's identical headed run finished all 12 races. Adding the anti-occlusion flags (`--disable-backgrounding-occluded-windows` and two others) did not help. Cause not found. Suspects: the headed window losing frames while hidden, or a hang specific to the headed GPU path after several 200-runner races in one browser | Open a new browser per race in `measure-6a.mjs`, and log `trace().ticks` every 10 s to tell a stopped rAF from a stuck race. Then re-run on row 34's geometry | AC-FE-14, the gate re-measure Virgo asked for |
| FE3-02 | S2-high | `src/arena/*`, `src/app/*`, `e2e/*` | Not started: row 34's geometry change, T-FE-15 to T-FE-28, and AC-FE-17 to AC-FE-27. The work item cannot reach G2 until they are built | A fresh FE attempt from `afe6e20`, with the plan under Handoff notes | AC-FE-09, 12, 13, 17 to 27 |
| FE3-03 | S4-low | `src/arena/arena.ts` | Version 4's `BASE_SPEED` still sets the run cadence (FE2-02, carried over) | As in FE-2 | AC-FE-15 a (look only) |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| `src/arena/arena.ts`, `src/arena/perf.ts`, `src/arena/perf.test.ts` (51ffd3d) | code | FE2-01 fix (detail under Assumptions); new `__arenaPerf` key `keyArtWaitFrames` |
| `src/arena/draw.ts`, `draw.test.ts`, `arena.ts`, `e2e/arena-finish.spec.ts` (afe6e20) | code | AC-FE-09 (b) amended: `pickDrawn` takes `zoomed` (the found lane); the leader-followed runner stays 0.5x; the ring scales with the figure |
| `docs/discovery/werewolf-chase/handoff.md` (afe6e20) | doc | Row 33 appended under "Task 6.a gate", in the same commit as the code |
| `docs/delivery/WI-20261210-01/spike/measure-6a.mjs` (afe6e20) | code | Flags that keep rAF running in an occluded window (did not cure FE3-01) |
| `/private/tmp/claude-502/s/074288126863/scratchpad/remeasure.log`, `remeasure2.log` | log | The stalled re-measures: the 2 or 3 races completed before each stall, all with `popInFrames` 0 |
| none | screenshot | No new state was built in this attempt |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| FE2-01 smoke | node smoke.mjs 'n=200&seed=1&clock=30&lang=vi' (headless Chrome, 1920x1080, before the leader-size change) | 0 | popInFrames 0, finishPlaceholderFrames 0, keyArtWaitFrames 1 |
| FE2-01 headed partial | measure-6a.mjs, 1st try at 51ffd3d | killed (stalled at race 4) | 3 races at 60 s with the leader followed: popInFrames 0, 0, 0; keyArtWaitFrames 2 in the one record read |
| AC-FE-09 b test (red) | pnpm exec vitest run src/arena/draw.test.ts | 1 | the new case failed before the change |
| AC-FE-09 b | pnpm exec vitest run src/arena | 0 | 105 passed, afe6e20 |
| typecheck | pnpm typecheck | 0 | afe6e20 |
| build | pnpm build | 0 | afe6e20 |
| headed re-measure, leader-size rule | measure-6a.mjs, 2nd try at afe6e20 | killed (stalled at race 3) | 2 races recorded; see FE3-01 |
| headless check of the stalled query | node smoke.mjs 'n=200&seed=3&clock=60&lang=vi' (headless) | 0 | completes: popInFrames 0, no page error |
| T-FE-15 to T-FE-28, AC-FE-27 full run | as in the Brief | not run | FE3-02 |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 to AC-FE-08 | met | FE-1 evidence. Engine untouched since; `pnpm test` was last run green at 13550cf, not rerun at afe6e20 |
| AC-FE-09 | not met | **Amended twice.** Row 33 (b), "Leader same size": built, `draw.test.ts` exit 0. Row 34 (a) rows by lane mod 5 and (c) no hide rule: not built (FE3-02) |
| AC-FE-10 | met | FE-2 evidence; unchanged. Row 34 keeps the tag rules |
| AC-FE-11 | met | FE-2 evidence; camera unchanged |
| AC-FE-12 | not met | (c) row motion and (d) lead-change banner: T-FE-15, not started |
| AC-FE-13 | not met | **Amended by row 34:** more landscape, within 16 MB and NFR-01. Not built |
| AC-FE-14 | not met | Re-measure stalled (FE3-01). Row 34 needs a new re-measure for Virgo's go |
| AC-FE-15 | met | FE-2 evidence plus the pop-in fix. (b) cap 48 kept for now; row 34 asks for a higher cap, not built |
| AC-FE-16 | met | FE-2 evidence; unchanged |
| AC-FE-17 to AC-FE-25 | not met | not started (FE3-02) |
| AC-FE-26 | not met | **Amended by row 34:** (b) overlap is reported, not gated. Not started |
| AC-FE-27 | not met | not run |

### Assumptions
- **The FE2-01 fix:**
  - A role's resident strip stands in until the wanted animation's strip decodes.
  - A candidate with no resident strip waits off the draw list.
  - The leader or the followed runner with nothing resident (a frame or two after GO) hides its figure but keeps its ring and tag.
  - So `popInFrames` is 0 by construction. The wait is counted in `keyArtWaitFrames`, so it stays visible, and `popInFrames` is not redefined.
  - Row 34 asks that no runner vanish, so the next attempt should revisit this hide in favour of the raised residency cap.
- **Row 34 is not yet in handoff.md.** I did not append it, because it records an amendment that this attempt did not build. The orchestrator asked for it "after row 33" with the change; the next attempt should add it in the commit that builds it.
- **FE-2.md.** My last hand-back for FE-2 said the file was re-emitted, but my edit had failed: I had not read the file first. Someone else had already corrected it: FE1-01 sits in its notes, and no finding uses "resolved".

### Open questions
- **Re-measure environment (FE3-01):** can the orchestrator or Virgo run `measure-6a.mjs` with the Mac's display awake and the Chrome window in front? Or should the next lane switch to one browser per race and diagnose first? Recommendation: the latter, then re-measure on row 34's geometry.
- **No figure hidden at GO.** With row 34 ("no runner vanishes"), should the leader at GO still hide for one or two frames while its strip decodes, or show the placeholder (counted as pop-in)? Recommendation: preload more strips with the raised cap, so neither happens, and keep `keyArtWaitFrames` in the report.

### Handoff notes for next lane
**Resolved since FE-2:** FE2-01 (pop-in) is fixed (51ffd3d): headless runs show 0, and the partial headed runs show 0.

**Plan for the next FE attempt, from `afe6e20`:**
1. Row 34 geometry, tests first:
   - `draw.ts`: `ROWS` = 5, baselines spread over 154 to 646 stage px; `pickDrawn` draws every candidate in the camera window, with no 20%/15% skip and back rows first.
   - Candidates are every runner whose box is in view, not the top 10.
   - `draw.test.ts` cases (a), (c) and (d), and `e2e/qa-harness.spec.ts` TC-Q14 (≤ 10 tags still holds; ≤ 10 drawn does not).
2. Scenery (`arena.ts` `drawScenery`): more landscape above and below the rows, still Phaser graphics with 0 texture bytes.
3. Residency: raise `CAP` within 64 MB peak. One strip is 512 KB, so 100 strips is about 50 MB plus about 1 MB of placeholders. Want run strips for every lane in view plus 30 ranks. Then drop the leader hide at GO if the preload covers it.
4. Re-measure with `measure-6a.mjs` after fixing FE3-01. Report drawn mean and max, overlap shares, fps, textures and `popInFrames` per run. Append row 34 to handoff.md in that commit, and add a re-measure section to `task-6a-report.md`.
5. T-FE-15 to T-FE-28 as in the Brief. The arena already has `setFlow` and `showStill`, and `__arenaTest.trace()` has `finishedAt`.
6. AC-FE-27:
   - Run the full `pnpm e2e` only after T-FE-26 and T-FE-28 move the app specs to the 30 s preset. In FE-2, TC-13 alone took 9.6 min at the old clocks.
   - Run `pnpm test:stat` again (the engine is unchanged since FE-1).

**For QA: test IDs, data hooks and `__arenaPerf` keys (unchanged from FE-2 except one key):**

| Hook | Meaning |
|---|---|
| `arena-root`, `arena-stage`, `arena-overlay`, `controls-slot`, `arena-status` | Arena containers and status |
| `leaderboard-list`, `leaderboard-row`, `leaderboard-rank`, `leaderboard-name` | The one list: `<ul>` before GO, `<ol>` from GO; ranks from GO only |
| `name-tag` | `hidden` when not shown; classes `leader`, `followed` or `plain`; `data-lane` |
| `progress-bar`, `leader-pct` | The bar's text |
| `strip-pin` | The found runner's pin label |
| `find-input`, `find-result`, `find-live`, `follow-leader`, `cut-notice` | Find controls and notices |
| `data-state` | None added yet |

`__arenaPerf` keys, in order: `device`, `medianFps`, `low1Fps`, `longFrames`, `uploadLongFrames`, `peakTextureBytes`, `artBytes`, `popInFrames`, `finishPlaceholderFrames`, `heapBytes`, `drawnMean`, `drawnMin`, `visibleTagsMean`, `tagCollisionFrames`, `keyTagMissingFrames`, `over20Share`, `over50OtherFrames`, `leaderFollowed50Share`, `followedXShare`, `longestPanMs`, `sceneryTextureBytes`, `racingFrames`, `keyArtWaitFrames` (new). Row 34 asks for a drawn maximum, which needs a `drawnMax` key; it is not added yet.
