## Stage return: WI-20261223-03/FE attempt 5

**Verdict:** NEEDS-DECISION
**Brief:** SB-WI-20261223-03-v1 · **Skill:** nextjs-principal-agent · **Date:** 2026-12-25T01:24:55Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| FE-5-01 | S2-high | e2e/journey-tags.spec.ts:262 (seeded, 180 s) | The moved NFR-52 check (name tags shown, at least 85% of the earlier baseline) fails in 3 of its 6 runs at 180 s. Leader followed: 86.9%, 85.6%, 91.5% (pass). A found runner followed: 80.0%, 80.5%, 80.1% (fail). In all 6 runs no tags overlapped, no leader or followed tag was missing, the followed runner stayed in place and pans were at most 384 ms. The baseline was measured in 60 s races, so 180 s matches its camera limits but not its race length. Floor and baseline are unchanged. The coordinator is measuring the same check on main | Decision needed: (a) take a new baseline for the found-runner runs at 180 s; (b) accept about 80% for them; or (c) keep the floor and change the tag layout | AC-FE-14 |
| FE-5-02 | S2-high | AC-FE-11 frame-rate runs | Not run, by Virgo's ruling of 2026-12-24: run them when the Mac is idle. The coordinator schedules them. The code is at 2ac0f1e4 | Run AC-FE-11's command on the idle Mac | AC-FE-11 |
| FE-5-03 | S3-medium | src/arena/arena.ts:701 (drawBar) | In small Marathons the progress bar rarely shows the runners who are out of view: the leader's crown is drawn over their marks. In 30 simulated 10-runner races at 600 s, about 94% of out-of-view samples were under the crown (estimate from positions and crown width, by a throwaway script not kept). The requirement (FR-241) relies on the bar to show them. They stay in the Top 10 list. The old 10-runner still had this problem, so FE-3's note on it was wrong | None made: it changes how every race draws the bar. look-gate.md asks Virgo as question 2, beside the look question | AC-FE-13 |

### Artifacts
Screenshots named evidence/fe/… are under /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261223-03-20261223T1420/.

| Path or ref | Kind | Note |
|---|---|---|
| feat/WI-20261223-03-fe @ c6e11624 | branch | Attempt 5 is c6e11624: look-gate.md and overlap.md, words only. Attempt 4: ef579f32, ae3d4bb8, 54fbd1eb. Not pushed. No app code changed since 2ac0f1e4 |
| e2e/journey-tags.spec.ts | test | The seeded check runs at 180 s, with a comment citing the ruling. Assertions unchanged. Tag overlap and follow checks (NFR-45, NFR-46) stay gated at 30 s and 60 s in same-speed.spec.ts |
| e2e/same-speed.spec.ts, src/arena/speed.stat.test.ts | test | Report headers, definitions and shares; the finish still is taken with the finish in view; the 10-runner still uses seed 27 at a moment when the marks show |
| docs/delivery/WI-20261223-03/look-gate.md | doc | Both questions first, then what else is open before the merge |
| docs/delivery/WI-20261223-03/perf/speed.md, docs/delivery/WI-20261223-03/perf/overlap.md | record | Figures come from the attempt 4 runs. In overlap.md only the sentence naming the base commit was edited by hand |
| art/work/speed-gate/*.png (14, git-ignored) | screenshot | Retaken at ef579f32, 2026-12-24 23:07 to 23:14; I looked at all 14 |
| evidence/fe/arena-30-start.png, evidence/fe/arena-600-start.png | screenshot | Arena before the start |
| evidence/fe/arena-30-blend-s2-s3.png, evidence/fe/arena-600-blend-s2-s3.png | screenshot | The change from rice field to lake at 40% of the course |
| evidence/fe/arena-30-finish.png, evidence/fe/arena-600-finish.png | screenshot | The "ĐÍCH" sign and the checkered line, both in view |
| evidence/fe/arena-600-10-runners-outside-view.png | screenshot | 3 of 10 runners in view, 7 behind the left edge; light marks beside the crown |
| evidence/fe/setup-presets-vi-1920.png, -en-1920.png, -vi-375.png, -en-375.png | screenshot | Setup with seven clock buttons, Marathon selected |
| evidence/fe/app-30-final-stretch-0s.png, -1s.png, -2s.png | screenshot | The "Nước rút" panel with the camera still wide, leader at 65%, 69% and 74% |

### Checks run
No test was run in attempt 5. The first row is this attempt's check; the others are attempt 4 runs, each with its commit.

| Check | Command | Exit code | Result |
|---|---|---|---|
| attempt 5 changes documents only | `git diff --stat 54fbd1eb c6e11624` | 0 | 2 files: look-gate.md and overlap.md |
| NFR-52, found runner, 180 s | `pnpm exec playwright test e2e/journey-tags.spec.ts -g "seeded found"` | 1 | ef579f32. Mean tags shown against baseline: seed 1 19.68 of 24.6 (80.0%), seed 2 18.84 of 23.4 (80.5%), seed 3 19.31 of 24.1 (80.1%). All fail. An earlier try timed out in all 3 and gave no figure |
| NFR-52, leader, 180 s | `pnpm exec playwright test e2e/journey-tags.spec.ts -g "seeded leader"` | 0 | ef579f32. Seed 1 18.94 of 21.8 (86.9%), seed 2 18.49 of 21.6 (85.6%), seed 3 19.12 of 20.9 (91.5%). All pass |
| speed table | `pnpm exec vitest run --config vitest.stat.config.ts src/arena/speed.stat.test.ts` | 0 | ef579f32. 21 cells, 0.997 to 1.031; speed.md equals the output |
| speed in the browser | `SPEED=1 pnpm exec playwright test e2e/same-speed.spec.ts -g harness-rate` | 0 | ef579f32. 159.2 px/s at 30 s, 157.7 at 600 s; 27,601 frames at 600 s (27,597 in the attempt 3 run) |
| tags and overlap | `pnpm exec playwright test e2e/same-speed.spec.ts -g "tags\|overlap"` | 0 | ef579f32. 13 passed |
| overlap page | `pnpm exec playwright test e2e/same-speed.spec.ts -g overlap` | 0 | ae3d4bb8. The page's figures come from this run (2026-12-25). Frame counts 1756, 1761 and 3489 are the same as in the ef579f32 run; 1757, 1762 and 3490 were the attempt 3 run. Timing moves a race by one frame |
| look gate stills | `pnpm exec playwright test e2e/same-speed.spec.ts -g gate` | 0 | ef579f32. 4 passed, 14 stills |
| zoom wait | `pnpm exec playwright test e2e/same-speed.spec.ts -g tighten` | 0 | ef579f32 |
| unit tests | `pnpm exec vitest run --maxWorkers=2 src/arena/camera.test.ts src/arena/journey.test.ts src/arena/decor.test.ts src/app/options.test.ts src/app/strings.test.ts src/app/replay-base.test.ts src/engine` | 0 | ae3d4bb8. 245 passed |
| typecheck and build | `pnpm typecheck && pnpm build` | 0 | ae3d4bb8 |
| preview command in look-gate.md | `pnpm exec vite preview --host 127.0.0.1 --port 4183 --strictPort` | 0 | Both pages answered 200; I stopped the server |

All Playwright runs used 1 worker and a git-ignored copy of the config on ports 4183 and 4184.

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | 19110a80; build-size records re-taken at 0bb89f6. Not rerun in this attempt |
| AC-FE-02 | met | Statistic runs at wave 1 (5ae3d329 after the rebase), not repeated since; engine and replay tests exit 0 at ae3d4bb8 |
| AC-FE-03 | met | camera.test.ts exit 0 at ae3d4bb8 |
| AC-FE-04 | met | journey.test.ts and decor.test.ts exit 0 at ae3d4bb8 |
| AC-FE-05 | met | tighten exit 0 at ef579f32; journey.test.ts exit 0 at ae3d4bb8 |
| AC-FE-06 | met | Full command exit 0 at 2ac0f1e4; its unit half again at ae3d4bb8 |
| AC-FE-07 | met | Exit 0 at ef579f32; worst cell 1.031 |
| AC-FE-08 | met | Exit 0 at 8f650e62. Not rerun |
| AC-FE-09 | met | Exit 0 at 8f650e62: JS +297 B, CSS +0 B. Not rerun |
| AC-FE-10 | met | Exit 0 at ef579f32 (13 passed); overlap again at ae3d4bb8 |
| AC-FE-11 | not met | Not run: waits for an idle Mac by Virgo's ruling (FE-5-02) |
| AC-FE-12 | met | Exit 0 at ef579f32: 1.010 and 1.001 of the 180 s speed |
| AC-FE-13 | met | Exit 0 at ef579f32: 14 stills; look-gate.md at c6e11624. Virgo's answer is pending |
| AC-FE-14 | not met | T-FE-11 waits for the look gate; the whole suite has not been rerun; NFR-52 fails in 3 runs (FE-5-01) |

### Assumptions
- App code is the same from 2ac0f1e4 to c6e11624, so earlier results on it still stand; each row names its commit.

### Open questions
- FE-5-01: how should the found-runner half of NFR-52 be judged?
- FE-5-03: should out-of-view runners be visible on the progress bar in small Marathons? Asked as question 2 in look-gate.md.

Answers to the observer's findings, checked against the code first:
- OB-16: fixed. The 3.1% is limited to the first 85% of the course. The last 15% is said not to be matched, with 1.88 times (232.4 against 123.6 px/s, 60 s, 8 runners, the highest in speed.md). 1.010 and 1.001 are given as ratios.
- OB-17: fixed. The progress-bar question is question 2 at the top. It quotes the accepted Brief (solution-brief.md:23, "the rest show on the progress strip") and marks the 94% as an estimate from a script that was not kept.
- OB-18: fixed, with one correction. In src/arena/harness.ts only the test hook calls setFlow (line 204), so the panel and zoom never show on the test page. In the app they are not limited to 30 s and 60 s: src/app/flow.ts:63 fires the final stretch at every clock. What is special at 30 s and 60 s is the wait between panel and zoom, because the leader is still short of 85% when the panel appears (speed.md: 0.624 to 0.812 at those clocks, 0.869 or more from 90 s). The page says that.
- OB-19: explained on the page; not a defect. The leader is always drawn, in view or not (src/arena/draw.ts:109), and a tag is kept inside the race area (src/arena/tags.ts, place()). The test's viewAt moves the camera while the first runner stays on the start line, so the tag is held at the left edge. In a race the camera follows the leader by default. This change does not touch either file.
- OB-20: fixed. The page lists the frame-rate runs, a clean full test run and the name-tag decision.
- OB-21: fixed. overlap.md names 8f6256a and says the base was not taken again at 0bb89f6.

### Handoff notes for next lane
- The base-commit sentence in overlap.md was edited by hand, as no code change was allowed. The generator in e2e/same-speed.spec.ts still writes "the merge-base build", so the next run of the overlap test drops it. Add 8f6256a there with the next code change.
- Still to schedule: AC-FE-11's frame-rate runs, the whole e2e suite, and T-FE-11 after Virgo's look gate.
- At the last full run, lead-frames (3), theme-screens wording (2) and the English greeting (1) timed out under load and have no passing run yet.
