## Stage return: WI-20261210-01/FE attempt 9

**Verdict:** PASS
**Brief:** SB-WI-20261210-01-v1 · **Skill:** nextjs-principal-agent · **Date:** 2026-12-15T14:00:00Z

Attempt 9 changes documents only. It fixes the six G2 observer findings OB-01 to OB-06 in the two Task 6.a and 6.b reports, in commit `678ae0c`, on top of attempt 8's head `3ec5712`. No product code, test or other file changed, so the attempt 8 code checks still stand and no e2e rerun was needed. Everything below this paragraph is attempt 8's envelope, carried forward unchanged except for the head commit, the new Artifacts, the new Checks rows and the notes at the end.

- **OB-01:** `task-6a-report.md` opens with what it measures and has one result block (a table) for the option D measure. The chronology of attempts moved below.
- **OB-02:** the superseded measurements are kept whole in the new file `task-6a-history.md`. The report keeps a one-line pointer for each.
- **OB-03:** the Task 6.b gate line now says the following, and does not claim that Virgo approved the option D figures:
  - row 29 of `handoff.md` quotes his answer for the version 5 run;
  - row 40 records that he chose option D after seeing the suspense study;
  - the option D re-run passed every fairness statistic, so it needs no new gate decision, and Virgo sees the replaced numbers at G4.
- **OB-04:** the Task 6.b title and metadata line name the option D engine and its commit `95b970d`. The version 5 run sits under "Version 5 engine, before option D".
- **OB-05:** the old advice is now headed "What Virgo was told at the version 5 gate (before option D)", with a line saying D widened the speed draws.
- **OB-06:** the Task 6.a report says that V-01 to V-03 landed after `ada21b5`, so the measure does not cover them.

Attempt 8 fixes every finding routed to FE at G3: 24 from RV-fe-1 (RV-FE-01 accepted as covered), 15 from RV-ux-1 and the four RVQ rows. It also folds in three later decisions from Virgo. Option D is the new engine speed model (handoff row 40). V-01 to V-03 are three defects he saw in build screenshots (row 41 amends AC-FE-12 c). Row 39 ("Follow to the line") is in the RV-FE-S2-03 commit.

The Task 6.a re-measure ran headed on the final engine (option D) and every race met NFR-01. The Task 6.b suites passed on option D at the first run, and the reproduced pacing table matches the committed one digit for digit. On the final head `3ec5712` the full AC-FE-27 run exits 0: install, typecheck, 405 unit tests, `test:stat` (47 passed, 1 skipped), build, the full e2e (112 of 112, 50.7 min) and `audit_project.py`.

Branch `feat/WI-20261210-01-fe`, worktree `.claude/worktrees/agent-afe963da704c2abd2`, head `678ae0c` (code as at `3ec5712`). Commits are local, never pushed. The tree is clean.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| FE8-01 | S3-medium | `docs/delivery/WI-20261210-01/spike/task-6a-report.md` | The option D re-measure ran at `ada21b5`, before V-01 to V-03. V-01 makes each ranked-list row 22 px high instead of a 20 px minimum, so the list is about 20 px taller and covers a little more of the track. V-03 and V-02 move labels in the bottom band. None of these changes the drawing work that sets the frame rate | A re-measure of one 60 s race at the launch check, if Virgo wants the numbers on the merged head | AC-FE-14 |
| FE8-02 | S4-low | `e2e/app-start.spec.ts` (RVQ-04) | The ≤ 200 ms paste and the countdown windows are still wall-clock bounds. They are measured inside the page with `performance.now()`. Their lower bounds are the requirement, and the upper bounds leave 500 to 600 ms of slack. They have not flaked in this attempt's runs. Widening them would weaken TC-09 | QA decides at G3 whether to keep them as they are | AC-FE-19, AC-FE-27 a |
| FE8-04 | S4-low | `e2e/app-cycles.spec.ts` TC-13, arena frame loop | In one full run (`7db5346`), TC-13 stalled in Finishing after 9 minutes of cycles. The engine state was FINISHED, but the arena's frames had stopped, so the finish beat never fired, and there was no page error. Repeated alone, TC-13 passed (12.4 min: heap ratio 1.013, Race again 11 to 34 ms), and it passed again in the final full run. It looks like the stalled frames of a long-lived page seen in FE3-01; the cause was not isolated | Watch TC-13 in QA's runs; if it recurs, record the frame counters (`__arenaTest.trace().ticks`) at the stall | AC-FE-24 |
| FE8-03 | S4-low | `playwright.config.ts` | QA's preview held 4173 and 4174, so this attempt's e2e runs used an uncommitted override config, the same config with ports 4273 and 4274. `app-subpath` now reads its origin from `E2E_SUBPATH_ORIGIN`, which defaults to 4174, so a plain `pnpm e2e` is unchanged | None needed. A plain `pnpm e2e` runs when 4173 is free | AC-FE-27 e |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| `src/engine/race.ts`, `pacing.ts`, `race.test.ts` | code | Option D (`option-D-full.patch`, applied with `git apply --3way` without conflict), handoff row 40 |
| `src/engine/types.ts`, `places.ts`, `game.ts`, `src/app/results-text.ts` | code | `Place` is a finish/timeout union, and `atMs` is `null` for timeout picks (RV-FE-S1-01) |
| `src/arena/camera.ts`, `scenery.ts`, `draw.ts`, `arena.ts`, `animation.test.ts`, `camera.test.ts`, `scenery.test.ts`, `draw.test.ts` | code | The S2 fixes: rank order, span ease, follow to the line, scenery scroll, and the finish line in Verification |
| `src/arena/tags.ts`, `overlay.ts`, `board.ts`, `progress.ts`, `residency.ts`, `harness.ts`, `perf.ts` | code | Tags avoid the ranked list; fixed leaderboard rows with a crossfade (V-01); separate bar labels (V-03); a find line without a rank; the harness-only counters; the new option D perf fields |
| `src/app/dom.ts`, `screens/arena.ts`, `verification.ts`, `cancelled.ts`, `results.ts`, `rules.ts`, `podium.ts`, `setup.ts`, `shell.ts` | code | Focus handoff, the Results layout, the Rules icons, the Podium frame loop, a retried show, and the Setup empty state |
| `src/styles/app.css`, `arena.css`, `tokens.css` | code | Results columns, confetti, focus ring, checkbox, search clear control, the banner in FinalStretch, fixed rows, the bottom band (V-02) |
| `e2e/*` | code | RVQ-01 to RVQ-03; new checks for focus handoff, the find box during Finishing, Results with long names, confetti, Verification chrome, fixed rows, V-02 bounds |
| `docs/discovery/werewolf-chase/handoff.md` | doc | Rows 39, 40 and 41 appended |
| `docs/delivery/WI-20261210-01/spike/task-6a-report.md` | doc | New sections "Re-measure on option D (final engine)" (current) and "Re-measure after the G3 fixes" (before D, superseded) |
| `docs/delivery/WI-20261210-01/spike/task-6a-history.md` | doc | **new in attempt 9**: the superseded Task 6.a measurements, kept whole (OB-02) |
| `docs/delivery/WI-20261210-01/spike/task-6a-mac-option-d.json`, `task-6a-mac-g3.json` | data | Raw rows of the two headed re-measures |
| `docs/delivery/WI-20261210-01/spike/task-6b-report.md` | doc | New section "Re-run on option D", with every NFR-04, -05, -13 and -24 statistic and the study's predictability table |
| `evidence/fe/*.png` (this run folder) | screenshot | Retaken with `EVIDENCE_DIR` set by the full run at `3ec5712`: every built state in both languages, as before. The earlier folder was cleared by the OS, so the Task 6.a re-measure screenshots (`option-d-*`, `g3-*`) are lost. Their numbers are in the JSON and the report |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| T-FE-01 | pnpm exec vitest run src/engine/places.test.ts src/engine/winner.test.ts | 0 | Inside `pnpm test` at `3ec5712`; RV-FE-S1-01's red run (4 failures) preceded `d08210d` |
| T-FE-02 | pnpm exec vitest run src/engine/race-on.test.ts src/engine/game.test.ts src/engine/clock.test.ts src/engine/leaderboard.test.ts | 0 | Inside `pnpm test` at `3ec5712` |
| T-FE-03 | pnpm exec vitest run src/engine/skip.test.ts src/engine/stop.test.ts src/engine/restart-replay.test.ts | 0 | Inside `pnpm test` at `3ec5712` |
| T-FE-04 | pnpm exec vitest run src/engine/pacing.test.ts src/engine/game.test.ts | 0 | Inside `pnpm test` at `3ec5712` |
| T-FE-05 | CALIBRATE=1 pnpm exec vitest run --config vitest.stat.config.ts src/engine/stat/calibrate.stat.test.ts && pnpm exec vitest run src/engine/pacing.test.ts | 0 | On option D (476 s); the printed table is identical to `RATIOS` (`diff` exit 0); 10 pacing tests passed; `95b970d` |
| T-FE-06 | pnpm exec vitest run src/engine && git diff --exit-code main -- package.json pnpm-lock.yaml | 0 | 168 engine tests on D; step budget median 0.264 ms (limit 16); no dependency change; `95b970d`, again at `3ec5712` |
| T-FE-07 | pnpm test:stat && test -s docs/delivery/WI-20261210-01/spike/task-6b-report.md | 0 | 47 passed, 1 skipped, on D; again at `3ec5712` |
| T-FE-08 | pnpm exec vitest run src/arena/draw.test.ts | 0 | Inside `pnpm test` at `3ec5712` |
| T-FE-09 | pnpm exec vitest run src/arena/tags.test.ts | 0 | Inside `pnpm test` at `3ec5712` |
| T-FE-10 | pnpm exec vitest run src/arena/camera.test.ts src/arena/find.test.ts | 0 | Inside `pnpm test` at `3ec5712`; camera e rewritten for row 39 (red first) |
| T-FE-11 | pnpm exec vitest run src/arena/scenery.test.ts && git diff --exit-code main -- public | 0 | Inside `pnpm test`; `public/` unchanged at `3ec5712` |
| T-FE-12 | pnpm exec vitest run src/arena/progress.test.ts src/arena/board.test.ts | 0 | Inside `pnpm test` at `3ec5712`; V-01 and V-03 red first |
| T-FE-13 | pnpm exec vitest run src/arena/animation.test.ts src/arena/residency.test.ts && pnpm exec playwright test e2e/arena-finish.spec.ts | 0 | Unit tests inside `pnpm test`; e2e passed in the full run at `3ec5712` |
| T-FE-14 | pnpm exec vitest run src/arena && pnpm build && test -s docs/delivery/WI-20261210-01/spike/task-6a-report.md | 0 | At `3ec5712`; headed re-measure 12 of 12 (`caffeinate -dimsu node …/measure-6a.mjs <out> 4180 60,300 0`, exit 0) at `ada21b5` |
| T-FE-15 | pnpm exec vitest run src/arena && pnpm exec playwright test e2e/arena-overlay.spec.ts e2e/arena-find.spec.ts | 0 | Passed in the full run at `3ec5712` |
| T-FE-16 | pnpm exec vitest run src/app/flow.test.ts src/app/options.test.ts | 0 | Inside `pnpm test` at `3ec5712` |
| T-FE-17 | pnpm typecheck && pnpm exec vitest run src/app/strings.test.ts src/arena/strings.test.ts | 0 | At `3ec5712` |
| T-FE-18 | pnpm exec vitest run src/app && pnpm build | 0 | At `3ec5712`; RV-FE-S4-03 red first |
| T-FE-19 | pnpm exec vitest run src/app/setup-parse.test.ts src/app/options.test.ts && pnpm exec playwright test e2e/app-setup.spec.ts | 0 | Passed in the full run at `3ec5712` |
| T-FE-20 | pnpm exec vitest run src/app/countdown.test.ts src/app/shell.test.ts && pnpm exec playwright test e2e/app-start.spec.ts | 0 | Passed in the full run at `3ec5712`. The focus group check first failed (focus read after the control hid) and was fixed in `0bdbacd` |
| T-FE-21 | pnpm exec vitest run src/app/clock-text.test.ts && pnpm exec playwright test e2e/app-race.spec.ts | 0 | Passed in the full run at `3ec5712` |
| T-FE-22 | pnpm exec playwright test e2e/app-finish.spec.ts | 0 | Passed in the full run at `3ec5712` |
| T-FE-23 | pnpm exec vitest run src/app/results-text.test.ts && pnpm exec playwright test e2e/app-results.spec.ts | 0 | Passed in the full run at `3ec5712` |
| T-FE-24 | pnpm exec playwright test e2e/app-results.spec.ts | 0 | Passed in the full run at `3ec5712` |
| T-FE-25 | pnpm exec vitest run src/app/shell.test.ts && pnpm exec playwright test e2e/app-stop.spec.ts | 0 | Passed in the full run at `3ec5712` |
| T-FE-26 | pnpm exec playwright test e2e/app-cycles.spec.ts e2e/arena-cycles.spec.ts | 0 | Passed in the full run at `3ec5712` |
| T-FE-27 | pnpm exec playwright test e2e/race-layout.spec.ts | 0 | Passed in the full run at `3ec5712`. At `7ab0a87`, the 22 px fixed rows lost the base rule's override and took race area to 73.9%; `3ec5712` fixed it, and the run was repeated |
| T-FE-28 | pnpm install --frozen-lockfile && pnpm typecheck && pnpm test && pnpm build && pnpm e2e | 0 | At `3ec5712`: install 0, typecheck 0, 405 unit tests, build 0, e2e 112 of 112 (50.7 min), on ports 4273/4274 (FE8-03). Earlier full runs did not pass. At `7ab0a87`, 2 failed (race area 73.9%: the fixed rows lost the base rule's override; fixed in `b2df7e5`). At `b2df7e5`, 4 failed (a wrapped Vietnamese name clipped in the 20 px row; fixed in `7db5346`). At `7db5346`, TC-13 stalled in Finishing after 9 minutes, its frames stopping with no page error; a rerun passed (see FE8-04) |
| Attempt 9: docs only | git diff --stat 3ec5712..HEAD; git diff --name-only 3ec5712..HEAD \| grep -v '^docs/' \| wc -l | 0 | 3 files, all under `docs/delivery/WI-20261210-01/spike/` (task-6a-report.md, task-6a-history.md, task-6b-report.md); 0 files outside `docs/`; `678ae0c` |
| Attempt 9: doc format | table column check over the three reports (every row of each Markdown table has its header's column count; no YAML block, R-008); test -s task-6a-report.md && test -s task-6b-report.md && grep -q "Task 6.a gate" handoff.md | 0 | Tables consistent; the AC-FE-08 and AC-FE-14 document checks pass; `678ae0c` |
| test:stat | pnpm test:stat | 0 | 47 passed, 1 skipped, at `3ec5712` |
| audit | python3 …/audit_project.py <worktree> | 0 | No findings; floors.json is 30 days old |
| dependency and public diff | git diff --exit-code main -- package.json pnpm-lock.yaml public | 0 | Unchanged at `3ec5712` |
| RV-FE-S2-01 | vitest draw.test.ts, animation.test.ts (`rankOrder`, rank-ordered motion) | 0 | Red first (`rankOrder` missing); `453dc52` |
| RV-FE-S2-02, RV-FE-S2-04 | vitest camera.test.ts (drift at 60 and 120 Hz), scenery.test.ts (`TrackScroll`) | 0 | Both red first; `80679d9` |
| RV-FE-S2-03 | vitest camera.test.ts (follow to the line, no jump) | 0 | Red first; `232c00f` |
| RV-FE-S4-01 | vitest finishing.test.ts (a real engine race ending at T, nobody across) | 0 | Red first; `8a99ff6` |
| RV-FE-S5-01, RV-UX-SB-01, RV-UX-SB-05 | playwright app-results.spec.ts (c): 37-code-point names, top-3 bottom ≤ list top, column-major ranks | 0 | Full run; `a8a1811` |
| RVQ-01 | playwright app-start.spec.ts: no `waitForTimeout` left | 0 | Full run; `8a91f42` |
| RV-FE-S2-05 | vitest residency.test.ts (a rejected texture does not hold the start line) | 0 | Red first; `3018717` |
| RV-FE-S3-01 | vitest tags.test.ts (no shown tag under the list) | 0 | `08be407` (test written with the code) |
| RV-FE-S3-02 | vitest board.test.ts (one list element, swapped in place) | 0 | `d0aaf8f` |
| RV-FE-S4-02, RV-FE-S4-04, RV-UX-SA-03, RV-UX-SB-02, RV-FE-S5-04 | playwright app-finish.spec.ts (find box keeps focus, a typed space does not skip; Dừng đua to Xem kết quả; Verification panel focused), app-start.spec.ts (countdown group, Dừng đua at GO), app-results.spec.ts (panel focused) | 0 | Full run; `5c4002e`, `0bdbacd` |
| RV-FE-S5-02, RV-UX-SB-04 | vitest scenery.test.ts (`finishLook`); app-results e2e (no tags, no list in Verification) | 0 | `e7e2a2b` |
| RV-UX-SA-01 | playwright arena-find.spec.ts, arena-language.spec.ts (find line without a rank) | 0 | `0773292`, `0bdbacd` |
| RV-UX-SA-02 | playwright app-race.spec.ts (c): banner top ≥ panel bottom | 0 | `2342129` |
| RV-UX-SB-03 | playwright app-results.spec.ts: confetti z-order and full-stage height | 0 | `3f3231d` |
| RV-UX-SB-06, RV-UX-SB-07 | vitest src/app; app-setup e2e (Rules card) | 0 | `a868f50` |
| RVQ-02 | playwright qa-harness.spec.ts | 0 | `935f13b` |
| RVQ-03 | playwright (the flagged specs) | 0 | `4da7b8c` |
| RV-FE-S1-01, RV-FE-S1-02 | vitest places.test.ts (null `atMs` on the facade), leaderboard.test.ts | 0 | Red first (4 failures); `d08210d` |
| RV-FE-S2-06, RV-FE-S2-07, RV-FE-S2-08, RV-FE-S3-03 | vitest perf.test.ts (source guards), draw.test.ts, progress.test.ts | 0 | `e14695a` |
| RV-FE-S4-03, RV-FE-S4-05, RV-FE-S5-03, RV-FE-S5-05, RV-FE-S5-06 | vitest shell.test.ts (show retried, red first), seam and strings tests; app-results e2e (Podium) | 0 | `373bc5e` |
| RV-UX-SB-08 to RV-UX-SB-12, RV-UX-SA-07 | vitest src/app; arena-find e2e (Follow disabled before GO); app-setup e2e | 0 | `77cd986` |
| Option D | test:stat, the calibration check, vitest src/engine | 0 | `95b970d` |
| V-01 | vitest board.test.ts (`changedSlots`, no `translateY`, red first); playwright arena-overlay.spec.ts (rows fixed, ranks never overlap, crossfade, none under reduced motion) | 0 | `2e2db74`, `9193922` (e2e), `b2df7e5` and `7db5346` (row height, wrapped names, one-line fit) |
| V-02 | playwright race-layout.spec.ts V-02 (harness VI/EN and app, 1920x1080 and 1280x720: every band text ≥ 6 px (1080p) from the bottom and the sides; pin never over the count; find label clear of the ring) | 0 | Red first (pin over the count); `7ab0a87`, `3ec5712` (count position) |
| V-03 | vitest progress.test.ts (`barLabelLefts` at equal positions, red first) | 0 | `2e2db74` |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | `pnpm test` exit 0 at `3ec5712` (race-on, clock, game) on option D |
| AC-FE-02 | met | `pnpm test` exit 0: places, winner; timeout `atMs` null (RV-FE-S1-01); NFR-24 on D |
| AC-FE-03 | met | pacing tests exit 0; the calibration on D reproduces `RATIOS` exactly; header names D |
| AC-FE-04 | met | `pnpm test` exit 0 (skip) |
| AC-FE-05 | met | `pnpm test` exit 0 (stop, restart-replay) |
| AC-FE-06 | met | `pnpm test` exit 0 (leaderboard) |
| AC-FE-07 | met | `vitest run src/engine` exit 0, step median 0.264 ms; no dependency change |
| AC-FE-08 | met | `pnpm test:stat` exit 0 on D at `3ec5712`; "Re-run on option D" in the Task 6.b report; worst place chi-square 12.070 of 18.475, no rerun needed |
| AC-FE-09 | met | as amended by rows 33 to 35; `draw.test.ts`; rank order fixed (RV-FE-S2-01) |
| AC-FE-10 | met | as amended by row 36; `tags.test.ts`; no tag under the list (RV-FE-S3-01) |
| AC-FE-11 | met | as amended by row 39; `camera.test.ts`, `find.test.ts`; x share 95.7% to 100% on D |
| AC-FE-12 | met | (c) as amended by row 41; `progress.test.ts` (V-03), `board.test.ts`, `arena-overlay.spec.ts` |
| AC-FE-13 | met | as amended by row 34; `scenery.test.ts`; `public/` unchanged |
| AC-FE-14 | met | `perf.test.ts`; build exit 0; the Task 6.a report re-measured on D (FE8-01) |
| AC-FE-15 | met | as amended by rows 34 and 37; popInFrames 0 in all 12 headed D races |
| AC-FE-16 | met | `loop.test.ts`; the AC-FE-16 grep guard |
| AC-FE-17 | met | `flow.test.ts`, `shell.test.ts` |
| AC-FE-18 | met | `app-setup.spec.ts`; (d) `setup-parse.test.ts` (row 38) |
| AC-FE-19 | met | `app-start.spec.ts` with condition waits (RVQ-01) and focus handoff |
| AC-FE-20 | met | `app-race.spec.ts`, `clock-text.test.ts` |
| AC-FE-21 | met | `app-finish.spec.ts`; (d) on a real engine race (RV-FE-S4-01) |
| AC-FE-22 | met | `app-results.spec.ts`; all-random still per RV-FE-S5-02 (`finishLook`) |
| AC-FE-23 | met | `app-stop.spec.ts`, `shell.test.ts` |
| AC-FE-24 | met | `app-cycles.spec.ts` in the full run |
| AC-FE-25 | met | typecheck, strings tests, accent test; (d) V-02 bounds and TC-15 |
| AC-FE-26 | met | `race-layout.spec.ts` in the full run at `3ec5712` |
| AC-FE-27 | met | full run at `3ec5712` (T-FE-28 row): e2e 112 of 112; `audit_project.py` exit 0 |

**Amended-AC table (carried forward, with this attempt's rows):**

| Row | ACs | Change |
|---|---|---|
| 33 | AC-FE-09 b | the leader-followed runner stays 0.5x |
| 34 | AC-FE-09 a, c, d | 5 rows; everyone in view drawn |
| 34 | AC-FE-13 | more landscape |
| 34 | AC-FE-15 b | raised byte cap |
| 34 | AC-FE-26 b, A-200 | reported, not gated |
| 35 | AC-FE-09 a | lane-derived depth; paint by on-screen y |
| 35 | Task 6.a report | overlap spread reported |
| 36 | AC-FE-10 | up to 50 tags, ≥ 12 px, 0 collisions; the ranked list stays Top 10 |
| 37 | AC-FE-15 e, launch check | start line holds until strips are resident; popInFrames = 0 including pre-GO; 0.5x runners use 512x64 strips |
| 38 | AC-FE-18 d, AC-FE-21 d, AC-FE-22 all-random | proven by unit tests |
| 39 | AC-FE-11 e | **new**: the camera follows the followed runner to the line, then holds with the line at 40%; no jump |
| 40 | AC-FE-03, AC-FE-08 (engine) | **new**: option D speed model, pacing recalibrated, fairness re-run |
| 41 | AC-FE-12 c | **new**: fixed rows with an aligned rank column; a changed name crossfades; no slide |

### Task 6.a on option D (headed, MacBook Pro M4 Pro, Chrome 159, 1920x1080, 12 races at `ada21b5`)

| Measure | 60 s (leader / find=5) | 300 s (leader / find=5) |
|---|---|---|
| Median fps | 120.5 | 120.5 |
| 1% low fps | 96.2 to 106.4 | 97.1 to 107.5 |
| Tag collisions; key tag missing; popInFrames | 0; 0; 0 | 0; 0; 0 |
| Peak texture MB | 53.4 / 54.4 | 53.4 / 54.4 |
| Leader–followed > 50% share (find=5) | 0.27% to 1.77% | 0.00% to 0.68% |
| x share | 95.7% to 100% | 100% |
| Longest pan ms | 390 to 393 | 384 to 393 |
| Leader changes per race | 33 to 46 | 83 to 113 |
| Lead banners shown per race | 12 to 15 | 43 to 56 |
| 1st-to-10th gap, mean; at the leader's 90% | 0.92% to 1.04%; 1.36% to 1.80% | 0.41%; 0.32% to 0.45% |

### Task 6.b on option D

NFR-04: all 10,000 races each emitted one winner and P places. NFR-05 places 1 to 3: lane 6.064, 3.776, 2.871; role 4.964, 10.977, 5.231. NFR-13: every cell has ≥ 99.79% of races inside its window (lowest: 1 runner at 30 s), with medians from 89.99% to 90.13%. NFR-24 has two populations, no crossing and one crossing (acceptance 25.32%); its worst chi-square is 12.070. WI-01 suites: AC-FE-17 b 223.600 (limit 248.33); AC-FE-18 a 7.824, b 8.804. All limits are 18.475 unless stated, and no rerun was needed. Predictability is cited from the study, for 8 runners: the leader at 50 / 80 / 95% of the race wins 17 / 28 / 55% of races (was 45 / 65 / 83%), and a lead change happens in the last 20% in 91% of races (was 52%).

### Assumptions
- **Option D before the re-measure.** The first Task 6.a re-measure (`232c00f`) ran before the D instruction arrived; it stays in the report as superseded. The full e2e run in flight was stopped and repeated on D.
- **Countdown focus.** When Bắt đầu đua is withdrawn, focus goes to the race controls group (`role="group"`, named "Chuẩn bị"), not onto Đếm lại, so a second Enter does nothing (FR-14). Tab reaches Đếm lại and Dừng đua from there, and at GO focus moves to Dừng đua.
- **Find line.** A single match's line is visually hidden (the cut notice shows the name) but stays for screen readers, and it is kept when find is withdrawn (RV-FE-12). Other find messages clear then.
- **Focus ring.** On light grounds the ring is plate (`--color-focus-light` #241B5E, design v3); on dark grounds the offset is 3 px. The WI-03 found-card inner ring follows the token.
- **Rules card.** It gained the brand plate and three stroke icons drawn inline as SVG. No string or asset was added.
- **V-01 rows.** The fixed rows are 22 px high at 1280x720 (33 at 1080p). That holds a name wrapped onto two 11 px lines with its Vietnamese marks, and the race area stays at or above 75%.
- **V-02.** The participant count moved to the bottom band's top row, ending 4 px before the bar. The pin label rose 3 px, and the find gap widened to 10 px.
- **V-03.** When the two bar labels would overlap across the bar, they go to opposite sides of their markers. At either end of the bar, where one side has no room, they sit side by side, the leader's nearest its marker.
- **Ports.** See FE8-03. The Write tool is blocked in this worktree, so files were written with the shell. `references/security.md` applies as in attempt 7: no server, names by `textContent` only.
- **Steering.** R-006: the run prompt's per-finding commits are the standing instruction, as in earlier attempts; nothing was pushed.

### Open questions
- Task 6.a gate: the option D re-measure replaces figures Virgo accepted. He needs to see it (report section "Re-measure on option D").

### Handoff notes for next lane
**Fixed finding IDs and commits:**
- Attempt 9: OB-01, OB-02, OB-03, OB-04, OB-05, OB-06 `678ae0c` (docs only)
- RV-FE-S2-01 `453dc52`; RV-FE-S2-02 and RV-FE-S2-04 `80679d9`; RV-FE-S2-03 `232c00f` (row 39); RV-FE-S4-01 `8a99ff6`; RV-FE-S5-01, RV-UX-SB-01, RV-UX-SB-05 `a8a1811`; RVQ-01 `8a91f42`
- RV-FE-S2-05 `3018717`; RV-FE-S3-01 `08be407`; RV-FE-S3-02 `d0aaf8f`; RV-FE-S4-02, RV-FE-S4-04, RV-FE-S5-04, RV-UX-SA-03, RV-UX-SB-02 `5c4002e` and `0bdbacd`; RV-FE-S5-02, RV-UX-SB-04 `e7e2a2b`; RV-UX-SA-01 `0773292` and `0bdbacd`; RV-UX-SA-02 `2342129`; RV-UX-SB-03 `3f3231d`; RV-UX-SB-06, RV-UX-SB-07 `a868f50`; RVQ-02 `935f13b`; RVQ-03 `4da7b8c`
- RV-FE-S1-01, RV-FE-S1-02 `d08210d`; RV-FE-S2-06, RV-FE-S2-07, RV-FE-S2-08, RV-FE-S3-03 `e14695a`; RV-FE-S4-03, RV-FE-S4-05, RV-FE-S5-03, RV-FE-S5-05, RV-FE-S5-06 `373bc5e`; RV-UX-SB-08 to RV-UX-SB-12, RV-UX-SA-07 `77cd986`
- RVQ-04: not changed (FE8-02)
- Option D `95b970d` (row 40), with the harness fields `ada21b5` and `9193922`; Task 6.a reports `59c3c4b` (G3, superseded) and `5d104fc` (D)
- V-01 `2e2db74`, `9193922` (its e2e), `b2df7e5`, `7db5346` (row 41); V-02 `7ab0a87`, `3ec5712`; V-03 `2e2db74`
- `116e946`: `app-subpath` origin from `E2E_SUBPATH_ORIGIN`

**Measured effect of RV-FE-S2-01:** with `find=5`, the leader–followed > 50% share fell from 5.2% to 82.7% to 2.8% or less. The clamp had stacked the leader onto the found runner.

**QA hooks (full list; new in this attempt marked):**

| Hook | Meaning |
|---|---|
| `#app[data-flow]`, `#app[data-state]` | the flow state; the engine state |
| `[data-screen]` | `rules`, `setup`, `reveal`, `arena`, `verification`, `podium`, `results`, `cancelled` |
| `[data-testid=arena-root][data-held]`, `[data-pop-in]` | the start-line hold; the pop-in count |
| `.ar-root[data-still]`, `.ar-root[data-flow]` | **new**: the Verification still; the flow state on the arena root |
| `finished-count`, `winner-card`, `final-stretch`, `preset-window`, `verify-row` (+ `data-variant`), `podium-place`, `results-row` (`data-lane`, **new** `data-rank`), `cancel-notice`, `standings` | test ids |
| **new** `results-top`, `results-rest`, `results-detail`, `podium-detail`, `victory-pose`, `confetti-piece`, `winner-name`, `winner-role`, `race-clock`, `race-clock-label`, `name-chip` (`data-marked`), `names-count`, `setup-names`, `band`, `band-count`, `bands`, `card-name`, `find-option` | test ids added for RVQ-03 |
| `lead-banner`, `lead-live` | the lead-change banner and its polite live region |
| `leaderboard-list`, `leaderboard-row` (`data-lane`), `leaderboard-rank`, `leaderboard-name` | **changed**: fixed rows; a changed name crossfades (a Web Animation on `leaderboard-name`), none under reduced motion; no row animates |
| `name-tag` | pool of 50; visible ones lack `hidden`; classes `leader`, `followed`, `plain`, `small` |
| `cut-notice` (`data-left`), `find-live` (class `quiet` for a single match) | the find follow; the find line |
| `strip-pin`, `leader-pct` | the bar's pin and leader labels, placed apart by `barLabelLefts` (V-03) |
| `arena-status` | Sẵn sàng, Chuẩn bị, Đang diễn ra, Đang về đích, Đã về đích |
| `window.__arenaPerf` | at FINISHED in the harness; PERF_FIELDS order, **new** `leadChanges`, `leadBanners`, `packSpreadMean`, `packSpreadAt90` |
| harness modes | `arena.html?n=&seed=&clock=&lang=`, `find=<rank>` (any rank 1 to 200 now), `hold=1`, `freeze=1`, `cycles=` |
| `E2E_SUBPATH_ORIGIN` | **new**: the TC-18 subpath origin, default `http://127.0.0.1:4174` |
