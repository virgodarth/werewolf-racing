## Stage return: WI-20261210-01/RV attempt 3

**Verdict:** PASS
**Brief:** SB-WI-20261210-01-v1 · **Skill:** nextjs-reviewer-agent · **Date:** 2026-12-15T07:03:43Z

Re-review, G3 loop 2 of 2, of `git diff b369d63 f781b3b -- src e2e` (10 files: `camera.ts`, `board.ts`, `overlay.ts`, `tags.ts`, `app.css`, their tests and `e2e/app-results.spec.ts`) in `wi10-int-wt`. Tier: trunk. `src/engine`, `package.json` and `pnpm-lock.yaml` are unchanged in this delta, so the fairness invariants verified in attempt 2 still hold. `git diff --stat 51d711a f781b3b -- src e2e package.json pnpm-lock.yaml` is empty, so FE-10's full run applies to this head (409 unit tests, test:stat, build, e2e 112 of 112, audit, all exit 0).

RV-FE2-01 to RV-FE2-05 are all closed, and each has a test that fails on the old code. My attempt-2 probes now show the fixed behaviour. One new S4 is open: reordering the tag checks for RV-FE2-04 lets a stacked leader tag reach under the ranked list during a pan.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV-FE3-01 | S4-low | `src/arena/tags.ts:82-95` (`52f6951`, the RV-FE2-04 fix) | 🟢 The leader's stack onto the followed runner's tag now runs after the under-the-list move, and the stacked box is not checked against the list again. When the followed tag sits just left of or below the list, the stacked leader tag can extend under it. Probe `rv-fe-2/tags2.rv.test.ts`: 30 of 5,000 random layouts with the followed runner anywhere on screen, all leader tags (example: followed tag at x 1125, y 300; leader stacked at y 280, inside the list's box, which ends at y 290). With the followed runner held at 40% ± 2.5% of the width, as the camera keeps it outside a 400 ms pan, the count is 0. It can therefore occur only mid-pan, the same class as RV-FE2-04 | After the stack at `:89-95`, test `covered(box)` again; if the stacked box is under the list, shift it left with the same `clamp(under.x0 - GAP - w, …)` rule. Add the probe's example layout as a unit case | AC-FE-10 d, AC-FE-26 c |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| /private/tmp/claude-502/s/074288126863/scratchpad/rv-fe-2/span.rv.test.ts | probe | RV-FE2-01 re-run on the new camera |
| /private/tmp/claude-502/s/074288126863/scratchpad/rv-fe-2/churn2.rv.test.ts | probe | RV-FE2-03 re-measure through `SlotFades` on the real engine (asserts 0 fades restarted within 200 ms) |
| /private/tmp/claude-502/s/074288126863/scratchpad/rv-fe-2/tags.rv.test.ts, tags2.rv.test.ts | probe | RV-FE2-04 directed case and property runs; RV-FE3-01 |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| audit (copied from envelope FE-10) | `python3 …/audit_project.py <worktree>` | 0 | No findings at `51d711a`; no package or config change since |
| no source delta after the FE-10 envelope | `git -C wi10-int-wt diff --stat 51d711a f781b3b -- src e2e package.json pnpm-lock.yaml` | 0 | empty |
| engine untouched in this loop | `git -C wi10-int-wt diff --stat b369d63 f781b3b -- src/engine package.json pnpm-lock.yaml` | 0 | empty: option D, the streams and `Place.atMs` null are as verified in RV-fe-2 (probes H1 to H3) |
| AC-FE-02 (Brief's check) | `pnpm exec vitest run src/engine/places.test.ts src/engine/winner.test.ts` | 0 | 2 files, 19 tests passed at `f781b3b` |
| unit tests of the changed arena files | `pnpm exec vitest run src/arena/camera.test.ts src/arena/board.test.ts src/arena/tags.test.ts src/arena/progress.test.ts` | 0 | 33 passed at `f781b3b` |
| closure RV-FE2-01 | read `camera.ts:14-17,77-80`; `camera.test.ts:51-72`; probe `span.rv.test.ts` | 0 | closed: an exponential approach with τ 200 ms replaces the tween. The probe's step at 100, 300, 500 and 580 ms now moves 8% of the gap in one frame (was 9% to 100%). The new test fails on the old camera (FE-10 red run: 51% at 300 ms against a 10% limit). The settle snap is ≤ 0.0005 track share |
| closure RV-FE2-02 | read `app.css:1190-1230` (only `.results-top .results-row` carries the plate; both leftover blocks gone); `e2e/app-results.spec.ts:117-120` | 0 | closed: rest rows have a transparent background and the top 3 keep their plate; the e2e was red on the old CSS (FE-10) |
| closure RV-FE2-03 | read `board.ts:30-49` (`SlotFades` at 36, `FADE_FROM` 0.5, `FADE_QUIET_MS` 500), `overlay.ts:435,452-466`; `board.test.ts:33-43`; probe `churn2.rv.test.ts` | 0 | closed: 0 fades restarted within 200 ms in 12 races. At 200 runners and 60 s, 4.0 to 4.4 fades a second (was 49 to 55 restarts); every fade starts at half opacity; `reset` on a list rebuild; reduced motion stays instant |
| closure RV-FE2-04 | read `tags.ts:82-94`; `tags.test.ts:52-59`; probe `tags.rv.test.ts` | 0 | closed: the directed case now stacks (leader at x 944, y 201 above the followed tag at y 221), 0 collisions in 5,000 layouts. The reorder's side effect is RV-FE3-01 |
| closure RV-FE2-05 | read `overlay.ts:319-339` (`labelWidth`, keyed by class, language and text; caches only widths > 0); `progress.test.ts:62-68` | 0 | closed: `placeBarLabels` reads layout once per new label text, not per frame. The test is a source guard, which is adequate for a no-layout-read rule |
| worktree untouched | `git -C wi10-int-wt status --short \| wc -l` | 0 | 0 lines; probes live in `scratchpad/rv-fe-2/` |
| break-it: the exponential span overshoots, oscillates or stalls on a drifting target, so candidates leave the 3% spare | read `camera.ts:77-80`; `camera.test.ts:36-49` (drift at 60 and 120 Hz) still passes | 0 | held: `span + (target - span)(1 - e^(-dt/τ))` is monotone toward the target with no overshoot, independent of the frame rate, and tracks a drift with a lag of about τ × drift rate (0.002 at the test's rate) |
| break-it: the half-opacity fade and the 500 ms quiet rule still flicker under option D's churn, or leave a slot permanently unfaded | probe `churn2.rv.test.ts` on the real engine, 200/60, 200/300, 50/60 and 12/60, 3 seeds each | 0 | held: 0 fades restarted within 200 ms anywhere. 7% to 50% of changes fade; the rest swap at full opacity, so a churning slot reads as plain text and fades again after 500 ms of quiet |
| break-it: deleting the leftover `.results-rest` block drops a rule the new flex layout relied on (scroll, two columns) | read `app.css:1210-1220`: the new `.results-rest` keeps `flex: 1`, `min-height: 0`, `overflow-y: auto`, two columns, column-major flow | 0 | held: the deleted block only re-declared these; e2e (c) at 200 runners still scrolls with the top 3 pinned (FE-10 run) |
| break-it: a bar-label width cached before the webfont loads keeps the fallback width and misplaces the labels for the race | read `overlay.ts:318-327` and the boot flow: the arena's race chrome first shows after Rules, Setup and the Reveal, long after `document.fonts.ready`; the leader's text changes every 1%, giving fresh keys | 0 | held for the app flow: no racing label is measured before the fonts load. A fresh page opened straight on `arena.html` could cache one fallback width for a pin name, but that is a harness-only path |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | engine unchanged since RV-fe-2; FE-10 `pnpm test` exit 0 at `51d711a` |
| AC-FE-02 | met | `pnpm exec vitest run src/engine/places.test.ts src/engine/winner.test.ts` exit 0 (19 tests) at `f781b3b` |
| AC-FE-03 | met | engine unchanged; FE-8 calibration reproduces `RATIOS`; FE-10 `pnpm test` exit 0 |
| AC-FE-04 | met | engine unchanged; `skip.test.ts` in FE-10's run |
| AC-FE-05 | met | engine unchanged; `stop.test.ts`, `restart-replay.test.ts` in FE-10's run |
| AC-FE-06 | met | engine unchanged; `leaderboard.test.ts` in FE-10's run |
| AC-FE-07 | met | engine and dependencies unchanged; entropy scan clean in RV-fe-2 |
| AC-FE-08 | met | FE-10 `pnpm test:stat` exit 0 on D at `51d711a`; RV-fe-2 probe H3 |
| AC-FE-09 | met | rank-ordered motion (RV-FE-S2-01, closed in attempt 2), unchanged here |
| AC-FE-10 | met | `tags.test.ts` incl. RV-FE2-04's case; RV-FE3-01 is S4, mid-pan only |
| AC-FE-11 | met | (b) RV-FE2-01 closed: steps and drift ease at 8% per 60 Hz frame, about 95% in 600 ms; (e) row 39 as built |
| AC-FE-12 | met | (c) as amended by row 41: fixed rows, crossfade from 0.5, quiet rule; `board.test.ts`, `arena-overlay.spec.ts` |
| AC-FE-13 | met | `TrackScroll`, `scenery.test.ts` (unchanged here) |
| AC-FE-14 | met | `perf.test.ts`; Task 6.a re-measured on D (FE8-01 notes V-01 to V-03 came after) |
| AC-FE-15 | met | `animation.test.ts`, `residency.test.ts` in FE-10's run |
| AC-FE-16 | met | arena seam unchanged; AC-FE-16 guard in FE-10 |
| AC-FE-17 | met | `flow.test.ts`, `shell.test.ts` in FE-10's run |
| AC-FE-18 | met | `app-setup.spec.ts` in FE-10's e2e run |
| AC-FE-19 | met | `app-start.spec.ts` in FE-10's e2e run |
| AC-FE-20 | met | `app-race.spec.ts`, `clock-text.test.ts` |
| AC-FE-21 | met | `finishing.test.ts` on a real race; `app-finish.spec.ts` |
| AC-FE-22 | met | `app-results.spec.ts` (c) with the RV-FE2-02 plate check |
| AC-FE-23 | met | `app-stop.spec.ts`, `shell.test.ts` |
| AC-FE-24 | met | `app-cycles.spec.ts` in FE-10's run |
| AC-FE-25 | met | typecheck, string tests, `app-language.spec.ts` in FE-10's run |
| AC-FE-26 | met | `race-layout.spec.ts` in FE-10's run; RV-FE3-01 is S4 |
| AC-FE-27 | met | FE-10 T-FE-28 at `51d711a`: install, typecheck, 409 unit, build, e2e 112 of 112, audit, all exit 0; no source delta to `f781b3b` |

### Assumptions
- The docs-only commit `678ae0c` (Task 6.a and 6.b reports, `task-6a-history.md`) is outside this lane's code review; the observer and DC lanes own it.
- I re-ran only the Brief's AC-FE-02 check and the four changed arena unit files, plus my throwaway probes. Every other exit code is FE-10's, taken at a commit with no source delta to `f781b3b`.

### Open questions
- None

### Handoff notes for next lane
- RV-FE3-01 (S4) can ride with any later FE touch of `tags.ts`, or go to the debt work item. It does not block.
- Still open from earlier envelopes and not FE code defects: FE8-01 (fps not re-measured after V-01 to V-03; one 60 s race at the launch check), FE8-04 (watch TC-13 for a frame stall in long cycle runs), and FE-8's question for Virgo on the Task 6.a option D numbers.
- Read these yourself: `src/engine/race.ts:45-67` (option D; unchanged in this loop but new since your last read), `src/arena/camera.ts:60-82` (the span approach), `src/arena/arena.ts:490-560` (rank order, finish look, motion feed).
