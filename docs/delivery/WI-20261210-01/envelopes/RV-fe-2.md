## Stage return: WI-20261210-01/RV attempt 2

**Verdict:** FAIL
**Brief:** SB-WI-20261210-01-v1 · **Skill:** nextjs-reviewer-agent · **Date:** 2026-12-15T05:51:10Z

Re-review (G3 loop 1 of 2) of `git diff ea6b187 b369d63` (69 files) in `wi10-int-wt`, against my RV-fe-1 findings, the option D engine change (handoff row 40, `95b970d`) and the V-01 to V-03 code (rows 41; `2e2db74`, `9193922`, `b2df7e5`, `7ab0a87`, `7db5346`, `3ec5712`). Tier: trunk. `git diff --stat 3ec5712 b369d63 -- src e2e package.json pnpm-lock.yaml …` is empty, so FE-8's exit codes hold for this head.

All five RV-fe-1 S2 findings are closed in the code, and each has a test that would catch it. Every S3 and S4 finding is closed too. One fix brings a new S2: the span-ease fix (RV-FE-S2-02) now jumps the zoom in a single frame on any step change of the target, such as every find. It also brings two S3 regressions, a stray CSS rule on Final results and a leaderboard that flickers under option D's churn, plus two S4s. Option D keeps every fairness invariant I could test: winner and places are independent of role, name and lane; the engine draws no time or randomness of its own; stream use is unchanged; `Place.atMs` is null for timeout picks.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV-FE2-01 | S2-high | `src/arena/camera.ts:76-83` (fix `80679d9` for RV-FE-S2-02) | 🔴 The span now jumps in one frame when the target steps while a tween runs. The fix retargets `spanTween.to` in place, and the span is `from + (to - from) × ease(elapsed / 600)`. A tween is almost always running, because the target drifts every frame and a new tween starts as soon as one completes. So a step in the target is applied at the tween's current progress k in one frame. Probe `rv-fe-2/span.rv.test.ts` (60 Hz, drift then a step to 0.15) jumped 9%, 51%, 94% and 100% of the change in one frame at 100, 300, 500 and 580 ms into the tween; at 580 ms the span went from 0.063 to 0.150 in one frame, a 2.4x zoom. Steps happen on every find and on its return to the leader 3 s later: the new centre changes every candidate's need. They also happen at the FinalStretch minimum (3.5%) and when it is released at the winner. AC-FE-11 b asks for easing over 600 ms. The new test `camera.test.ts:36-49` feeds only a slow drift, so it cannot catch this. The old code eased steps but stalled on drift; the fix trades one failure for the other | Use smoothing that eases both drift and steps and is the same at 60 and 120 Hz: `const k = 1 - Math.exp(-dt / 200); span = this.view.span + (target.span - this.view.span) * k;` (about 95% in 600 ms), and drop `spanTween`. Keep the drift test, and add a step test: a step from 0.06 to 0.15 while a drift is running never moves the span by more than 10% of the gap in one frame at dt 16.7 and at dt 8.3, and is within 5% of the target by 650 ms | AC-FE-11 b |
| RV-FE2-02 | S3-medium | `src/styles/app.css:1221-1225`, `:1226-1234` (fix `a8a1811` for RV-FE-S5-01) | 🟡 A leftover CSS block styles every Final results row as a top-3 card. The unqualified `.results-row { background: plate-2; border-radius; padding: 6px 10px }` at 1221 now applies to ranks 4 onward. The later `.results-row` at 1235 sets `padding: 4px 0` and wins, so those rows get a filled plate with no side padding. In FE's own evidence `evidence/fe/results-success-vi.png`, the rank digits 4 to 12 sit on the plate's left edge and "Chưa về đích" on its right edge. The old absolute-layout `.results-rest` block (1226-1234: `top: 150px`, `bottom`, `grid-auto-rows`) was also left in and re-declares rules the new block owns | Delete the unqualified `.results-row` block at 1221-1225 (`.results-top .results-row` at 1197 already styles the cards) and the stale `.results-rest` block at 1226-1234; keep the flex-column rules from 1174. Add an e2e assertion: a rest row's computed `background-color` is transparent, or its padding-left is at least 8 px | AC-FE-22 c, R-010 |
| RV-FE2-03 | S3-medium | `src/arena/overlay.ts:441-451` (V-01, `2e2db74`) | 🟡 Under option D the fixed-row crossfade restarts so often that Top 10 rows are mostly mid-fade. Each changed slot restarts a 200 ms fade from opacity 0. Probe `rv-fe-2/churn.rv.test.ts` ran the real engine at 120 Hz frames from 2 s after GO to the winner, 3 seeds each. At 200 runners and 60 s: 49 to 55 slot fades per second, one slot up to 8.5 changes a second, and 67% to 70% of fades restart a slot faded under 200 ms earlier. At 200 runners and 300 s: 4 per slot a second, 45% to 50%. At 12 runners and 60 s: 2 a second, 23% to 30%. Rows 2 to 10 therefore blink almost constantly in a large field, which undercuts FR-17's readable list. AC-FE-12 c as amended by row 41 holds as written | RV-ux to judge which. (a) Commit the list order at most every 250 ms (within the old 300 ms rule), so a slot changes at most 4 times a second. (b) Skip the fade on a slot that faded within the last 200 ms and swap its text at once. Add a unit test of the chosen rule on a churning order | AC-FE-12 c (row 41), FR-17 |
| RV-FE2-04 | S4-low | `src/arena/tags.ts:82-93` (`08be407` for RV-FE-S3-01) | 🟢 An always-shown tag moved left of the list is not checked against the other always-shown tag. The stacking test (`:82`) runs before the move (`:89-93`). Directed probe `rv-fe-2/tags.rv.test.ts`: followed figure at x 1060, leader at x 1240 in the same row, tag width 100. The leader's tag moves to x 949 and overlaps the followed tag at x 944. Both are shown, which is a tag collision under AC-FE-10 d and AC-FE-26 c. This needs the followed runner near the list's left edge, which happens only mid-pan, because the camera holds it at 40%. A 5,000-layout property run found 0 cases | After the move, if `followedTag` exists and the moved box hits `shown[0]`, stack above it as `:82-86` does. Add the directed case as a unit test | AC-FE-10 d, AC-FE-26 c |
| RV-FE2-05 | S4-low | `src/arena/overlay.ts:316-325` (V-03, `2e2db74`) | 🟢 `placeBarLabels` reads `offsetWidth` of both labels whenever the leader's position changes by 0.001 or the pin moves. That is a forced layout after a `textContent` write on most RACING frames, alongside `boardRect()`. The fps re-measure (`ada21b5`) predates V-01 to V-03 (FE8-01), so the cost is unmeasured. Phones are NOT PROVEN (row 27) | Cache each label's width by its text (the leader's text changes once per 1%, the pin's only when the pinned runner changes) and position from the cache. Or carry it in FE8-01's re-measure | AC-FE-14, NFR-01 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| /private/tmp/claude-502/s/074288126863/scratchpad/rv-fe-2/optd.rv.test.ts | probe | Option D fairness probes H1 to H3 (throwaway, outside the worktree) |
| /private/tmp/claude-502/s/074288126863/scratchpad/rv-fe-2/span.rv.test.ts | probe | RV-FE2-01 reproduction |
| /private/tmp/claude-502/s/074288126863/scratchpad/rv-fe-2/churn.rv.test.ts | probe | RV-FE2-03 measurement |
| /private/tmp/claude-502/s/074288126863/scratchpad/rv-fe-2/tags.rv.test.ts | probe | RV-FE2-04 directed case and the 5,000-layout property run |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261210-01-20261210T1614/evidence/fe/results-success-vi.png | screenshot | FE's evidence showing RV-FE2-02 |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| audit (copied from envelope FE-8) | `python3 …/audit_project.py <worktree>` | 0 | No findings at `3ec5712`; no package or config change since |
| no source delta after the FE-8 envelope | `git -C wi10-int-wt diff --stat 3ec5712 b369d63 -- src e2e package.json pnpm-lock.yaml vite.config.ts vitest.stat.config.ts index.html arena.html playwright.config.ts` | 0 | empty: FE-8's runs (405 unit tests, test:stat 47 passed, e2e 112 of 112, at `3ec5712`) hold for `b369d63` |
| closure RV-FE-S2-01 | read `arena.ts:493,523-527,553-556`, `draw.ts:58-64` (`rankOrder`), `harness.ts:213-214`, `overlay.ts:225-228`; tests `draw.test.ts:9-22`, `animation.test.ts:120-126` | 0 | closed: motion gets `drawnByRank` (top 10, then by position, ties by lane); find, strips and harness use the same order; the find line no longer shows a rank; both tests fail on the old lane order |
| closure RV-FE-S2-02 | read `camera.ts:76-83`, `camera.test.ts:36-49` | 0 | closed for drift (test at 60 and 120 Hz); regression filed as RV-FE2-01 |
| closure RV-FE-S2-03 | read `camera.ts:24`, `arena.ts:724`, `camera.test.ts:69-82` | 0 | closed: `center = min(followedPos, 1)`; no-jump sweep from 0.85 to 1.05; x-share window runs to the line |
| closure RV-FE-S2-04 | read `scenery.ts:40-66` (`TrackScroll` at 47), `arena.ts:550`, `scenery.test.ts:63-78` | 0 | closed: scroll follows camera travel and holds through a span change; reset on a new race |
| closure RV-FE-S4-01 | read `screens/arena.ts:26-33,94`, `finishing.test.ts:18-27` | 0 | closed: keyed on `method === 'finish'`; the test runs a real engine race to T with nobody across and asserts `winner.method === 'timeout'` first |
| closure RV-FE-S5-01 | read `app.css:1174-1220`, `results.ts:31-57`, `e2e/app-results.spec.ts` (c) | 0 | closed: one flex column, role on its own line, e2e asserts top-3 bottom ≤ list top with 37-code-point names; the leftover rules are RV-FE2-02 |
| closure RV-FE-S1-01 | read `types.ts:67-72`, `places.ts:46`, `game.ts:149`, `results-text.ts:32`, `places.test.ts:89-101` | 0 | closed: `Place` is a finish/timeout union with `atMs: null` on timeout; `Winner.atMs` keeps T; facade test on a real race |
| closure RV-FE-S2-05, S3-01, S3-02 | read `residency.ts:169-175` + `residency.test.ts`; `tags.ts:87-93` + `tags.test.ts:32-50`; `board.test.ts:22-31` | 0 | closed: broken strips excused; no shown tag under the list (edge case RV-FE2-04); the one-list test can now fail (source and mode assertions) and the e2e count still holds |
| closure RV-FE-S4-02, S4-04, S5-04 | read `dom.ts:136-150` (`typing`, `focusLost`), `screens/arena.ts:110-130`, `verification.ts:17,55`, `cancelled.ts:20,63` | 0 | closed: Xem kết quả takes focus only when no text field holds it (Virgo's ruling); withdrawn controls hand focus on; the Verification panel and the Cancelled notice take focus; e2e `app-finish.spec.ts` covers a typed space |
| closure RV-FE-S5-02 | read `scenery.ts:101-109` (`finishLook`), `arena.ts:497-502,278-279` | 0 | closed: the all-random still draws no line and frames the pack; otherwise a signal line; `showStill` signature kept (AC-FE-16 b) |
| closure of the S4 rows (S1-02, S2-06, S2-07, S2-08, S3-03, S4-03, S4-05, S5-03, S5-05, S5-06) and RV-FE-01 | read `places.ts:13-16`, `arena.ts:655,667` (`options.measure`), `harness.ts:213`, `draw.test.ts:101`, `progress.ts:36`, `shell.ts:138-139`, `seam.test.ts`, `strings.test.ts:39`, `podium.ts:114-140`, `app.css:779-781`, `accent.test.ts:1-3` | 0 | closed in code. S5-06's Brief wording stays with the strategist; RV-FE-01 accepted by FE as covered by other suites |
| entropy and time scan of shipped engine code (R-003) | `! grep -nE '\b(Date\|performance\|Math\.random\|crypto\|setTimeout\|setInterval\|requestAnimationFrame)\b' src/engine/*.ts` without test files and `testing.ts` | 0 | no match |
| option D probes H1 to H3 | `./node_modules/.bin/vitest run --root scratchpad/rv-fe-2 --config scratchpad/rv-fe-2/vitest.config.mjs optd` (from the worktree; nothing written in it) | 0 | 3 passed; numbers in the break-it rows |
| worktree untouched | `git -C wi10-int-wt status --short \| wc -l` | 0 | 0 lines |
| break-it: option D makes the outcome depend on call cadence, because catch-up reads the pack mean at redraw steps | probe H1: 180 races (8/30 s, 50/60 s, 3/30 s, 60 seeds each) at 16 ms, 500 ms, 5 s and 16 ms with a 60 s stall (capped catch-ups); `toEqual` on winner, places, rankings, deciding positions and positions; samples checked FINISHED with P places | 0 | held: identical in all 720 runs. The mean is read per step inside `stepRace`, before any target changes, so call grouping cannot change it |
| break-it: option D lets a role or a name move the result | probe H2: 100 seeds, 20 runners, 60 s; registry reversed and names changed, same seed | 0 | held: the deal differed in 100 of 100 and the outcome was identical in all. `race.ts` reads only `positions`, `speeds`, `targets` and the movement stream; no role or name reaches it |
| break-it: option D's catch-up or late-stretch rule biases a lane, or a timeout place carries a time | probe H3: 16,000 8-runner races at 30 s, fixture of 8 roles, seeds 920,000,000 + i (separate from FE's ranges); chi-square per place over lanes, df 7, limit 18.475; `atMs` null asserted on every timeout place | 0 | held: place 1 9.381, place 2 4.032, place 3 4.453. All 48,000 places were finishes here; the null on timeout picks is proven by `places.test.ts:89-101` on a forced race. FE-8's `test:stat` on D (worst 12.070) agrees |
| break-it: option D changes the number of movement draws depending on who has crossed, shifting the streams (AC-FE-01 i) | read `race.ts:50-67`: one `nextFloat` per lane on step 1 and on every 30th step, all lanes, crossed or not; catch-up and floor are arithmetic; the late band switches by position only | 0 | held: draw count per step is n on redraw steps and 0 otherwise, whoever has crossed; only `+ - * /` and comparisons (FAQ Q-12) |
| break-it: the new `Place` union breaks a consumer that read `atMs` as a number | `grep -rn 'atMs' src/app src/arena` (non-test); read `results-text.ts:32`, `screens/arena.ts:97` | 0 | held: the one `Place.atMs` reader narrows on `method === 'timeout'` first; the winner card reads `Winner.atMs`, still a number; typecheck exit 0 in FE-8 |

### Acceptance criteria status
Rule as in attempt 1: not met when an open S2 finding, or an open S3 finding that contradicts the AC text as amended by handoff rows 29 to 41, applies.

| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | `race-on.test.ts` on D (FE-8 `pnpm test` exit 0 at `3ec5712`); probe H1; draw-count break-it row |
| AC-FE-02 | met | `places.test.ts` incl. the null-`atMs` facade case; probe H3 per-lane chi-square |
| AC-FE-03 | met | `pacing.test.ts`; FE-8 T-FE-05 reproduces `RATIOS` digit for digit on D; header names the D calibration |
| AC-FE-04 | met | `skip.test.ts` (FE-8 exit 0); skip code unchanged since slice 1's probe H3 |
| AC-FE-05 | met | `stop.test.ts`, `restart-replay.test.ts` on D (FE-8 exit 0) |
| AC-FE-06 | met | `leaderboard.test.ts` with null timeout times (FE-8 exit 0) |
| AC-FE-07 | met | engine suite on D, step median 0.264 ms; entropy scan above; package and lockfile unchanged |
| AC-FE-08 | met | FE-8 `pnpm test:stat` exit 0 on D (worst place chi-square 12.070); my probe H3 on a separate seed range |
| AC-FE-09 | met | RV-FE-S2-01 closed (`rankOrder`, motion in rank order, tests) |
| AC-FE-10 | met | tag order by true rank; no shown tag under the list; RV-FE2-04 is S4 |
| AC-FE-11 | not met | (b) RV-FE2-01: a step in the target is applied in one frame, not eased over 600 ms. (e) as amended by row 39 is met |
| AC-FE-12 | met | (a) V-03 `barLabelLefts` tests; (c) as amended by row 41: fixed rows and crossfade, `board.test.ts`, `arena-overlay.spec.ts`; (e) e2e count. RV-FE2-03 is a readability issue within the amended text |
| AC-FE-13 | met | RV-FE-S2-04 closed (`TrackScroll`, test) |
| AC-FE-14 | met | `perf.test.ts` with the D fields; Task 6.a re-measured on D at `ada21b5` (FE8-01: before V-01 to V-03) |
| AC-FE-15 | met | RV-FE-S2-05 closed; popInFrames 0 in the 12 headed D races (FE-8) |
| AC-FE-16 | met | `showStill` signature unchanged; AC-FE-16 guard in FE-8 |
| AC-FE-17 | met | `flow.test.ts`, `shell.test.ts` (FE-8 exit 0) |
| AC-FE-18 | met | `app-setup.spec.ts`; (d) unit, row 38 |
| AC-FE-19 | met | `app-start.spec.ts` with condition waits and the countdown focus group |
| AC-FE-20 | met | `app-race.spec.ts`, `clock-text.test.ts` |
| AC-FE-21 | met | RV-FE-S4-01 and RV-FE-S4-02 closed; `finishing.test.ts` on a real race; `app-finish.spec.ts` |
| AC-FE-22 | met | RV-FE-S5-01 and RV-FE-S5-02 closed; `app-results.spec.ts` (c) long names; RV-FE2-02 is styling, not a covered or clipped string |
| AC-FE-23 | met | `app-stop.spec.ts`, Cancelled notice focus |
| AC-FE-24 | met | `app-cycles.spec.ts` in FE-8's final run (FE8-04 stall seen once, rerun passed) |
| AC-FE-25 | met | (d) Final results no longer overlaps; V-02 band bounds in `race-layout.spec.ts`; typecheck and string tests |
| AC-FE-26 | met | `race-layout.spec.ts` in FE-8's final run; Task 6.a on D: 0 tag collisions, x share 95.7% to 100% to the line |
| AC-FE-27 | met | FE-8 T-FE-28 at `3ec5712`: install, typecheck, 405 unit, build, e2e 112 of 112, audit exit 0 |

### Assumptions
- Rows 39 to 41 are now in `handoff.md` at `b369d63`; they and the rulings on RV-FE-S1-01, RV-FE-S4-02 and RV-FE-S5-02 bind and are not findings.
- I did not re-run FE's suites. The probes ran from the worktree's `node_modules` against scratch test files under `scratchpad/rv-fe-2/`. They wrote nothing in the worktree (status 0 lines), started no server and ran no build.
- The probes cover option D's invariants at 8, 20, 50 and 3 runners. Lane uniformity was checked at 8 runners and 30 s only; the other presets and populations rest on FE-8's `test:stat` exit code.
- Option D's predictability numbers (leader at 80% wins 28%) are FE's, cited from the study. I did not reproduce them; they are a product property Virgo chose, not a fairness invariant.

### Open questions
- None

### Handoff notes for next lane
- FE, loop 2: fix RV-FE2-01, the span smoothing, with a step test. Fix RV-FE2-02 by deleting the two leftover CSS blocks. Fix RV-FE2-03 as RV-ux chooses. Fix RV-FE2-04 and RV-FE2-05 if cheap. None of these touches the engine.
- RV-ux: RV-FE2-03 (the Top 10 flickers in a 200-runner field under option D) is yours to rule on, (a) or (b).
- FE8-01 stands: the fps figures predate V-01 to V-03, and RV-FE2-05 adds per-frame layout reads, so one 60 s race on the merged head at the launch check is worth having.
- FE-8's open question stands for the orchestrator: the Task 6.a re-measure on option D replaces numbers Virgo accepted, so he should see it.
- Read these yourself: `src/engine/race.ts:45-67`, the option D speed model, where every fairness invariant lives; `src/arena/camera.ts:60-90`, the span ease (RV-FE2-01); `src/arena/arena.ts:490-560`, rank order, finish look and the motion feed.
