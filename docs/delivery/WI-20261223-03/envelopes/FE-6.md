## Stage return: WI-20261223-03/FE attempt 6

**Verdict:** BLOCKED(env)
**Brief:** SB-WI-20261223-03-v1 · **Skill:** nextjs-principal-agent · **Date:** 2026-12-25T02:26:54Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| FE-6-01 | S2-high | AC-FE-11 frame-rate runs | Not run, by Virgo's ruling of 2026-12-24: run them when the Mac is idle. The coordinator schedules them. The code is at 2ac0f1e4. Nothing for Virgo to decide | Run AC-FE-11's command on the idle Mac | AC-FE-11 |

### Artifacts
Screenshots named evidence/fe/… are under /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261223-03-20261223T1420/.

| Path or ref | Kind | Note |
|---|---|---|
| feat/WI-20261223-03-fe @ 99d08a9c | branch | Attempt 6 is 99d08a9c: two specs, look-gate.md and the evidence file. Not pushed. No app code changed since 2ac0f1e4 |
| e2e/journey-tags.spec.ts | test | The name-tag check compares with main's own 180 s figures (constant MAIN_180_MEAN, 0bb89f6a). Floor still 85%. Tag overlap and follow checks (NFR-45, NFR-46) stay gated at 30 s and 60 s in same-speed.spec.ts |
| docs/delivery/WI-20261223-03/evidence/nfr-52-main-180s.md | record | Main's raw figures, measured by the coordinator; copied unchanged from the main checkout |
| e2e/same-speed.spec.ts, src/arena/speed.stat.test.ts | test | Report headers, definitions and shares; the finish still is taken with the finish in view; the 10-runner still uses seed 27 at a moment when the marks show; the overlap report's generator writes the 8f6256a sentence, equal to the one in overlap.md |
| docs/delivery/WI-20261223-03/look-gate.md | doc | Status "look approved; not a merge approval", Virgo's three answers of 2026-12-25, and what is still open before the merge |
| docs/delivery/WI-20261223-03/perf/speed.md, docs/delivery/WI-20261223-03/perf/overlap.md | record | Figures come from the attempt 4 runs. Not changed in this attempt |
| art/work/speed-gate/*.png (14, git-ignored) | screenshot | Retaken at ef579f32, 2026-12-24 23:07 to 23:14; I looked at all 14 |
| evidence/fe/arena-30-start.png, evidence/fe/arena-600-start.png | screenshot | Arena before the start |
| evidence/fe/arena-30-blend-s2-s3.png, evidence/fe/arena-600-blend-s2-s3.png | screenshot | The change from rice field to lake at 40% of the course |
| evidence/fe/arena-30-finish.png, evidence/fe/arena-600-finish.png | screenshot | The "ĐÍCH" sign and the checkered line, both in view |
| evidence/fe/arena-600-10-runners-outside-view.png | screenshot | 3 of 10 runners in view, 7 behind the left edge; light marks beside the crown |
| evidence/fe/setup-presets-vi-1920.png, -en-1920.png, -vi-375.png, -en-375.png | screenshot | Setup with seven clock buttons, Marathon selected |
| evidence/fe/app-30-final-stretch-0s.png, -1s.png, -2s.png | screenshot | The "Nước rút" panel with the camera still wide, leader at 65%, 69% and 74% |

### Checks run
The first three rows are this attempt's checks. The others are attempt 4 runs, each with its commit.

| Check | Command | Exit code | Result |
|---|---|---|---|
| NFR-52 at 180 s, new baseline | `pnpm exec playwright test e2e/journey-tags.spec.ts -g seeded` | 0 | 99d08a9c. 6 passed in 17.4 min. Mean tags shown, and share of main's figure: leader 18.940 (100.0%), 18.491 (100.0%), 19.111 (100.0%); found 19.679 (100.0%), 18.837 (100.1%), 19.806 (102.5%). In all 6: no tag overlap, no missing leader or followed tag, longest pan 384 ms |
| typecheck | `pnpm typecheck` | 0 | 99d08a9c |
| no app code changed | `git diff --stat 2ac0f1e4 99d08a9c -- src` | 0 | Only src/arena/speed.stat.test.ts, from attempt 4 |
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
| AC-FE-11 | not met | Not run: waits for an idle Mac by Virgo's ruling (FE-6-01) |
| AC-FE-12 | met | Exit 0 at ef579f32: 1.010 and 1.001 of the 180 s speed |
| AC-FE-13 | met | Exit 0 at ef579f32: 14 stills; look-gate.md at 99d08a9c. Virgo approved the look on 2026-12-25 (ledger ruling) |
| AC-FE-14 | not met | T-FE-11 has not started: it follows review parts 1 to 4. The whole suite has not been rerun. NFR-52 now passes in all 6 runs |

### Assumptions
- App code is the same from 2ac0f1e4 to 99d08a9c, so earlier results on it still stand; each row names its commit.
- The third found-runner run gave 19.806, against 19.308 at ef579f32 and 19.316 on main. The test picks its runner 2 s after the start, so a small timing shift may have picked another one. I did not check that.
- The generator's new sentence was compared with overlap.md as text; the overlap test itself was not rerun.

### Open questions
- None

Answers to the observer's findings:
- OB-22: fixed. The name-tag decision is no longer listed as open; it is recorded as answer 3.
- OB-23: fixed. The open list now has the code review, T-FE-11, the QA run, the frame-rate runs, a clean full test run and the merge approval.

### Handoff notes for next lane
- Code review can start on 99d08a9c.
- By Virgo's ruling, out-of-view runners' marks stay under the crown on the progress bar in small Marathons. This differs from the accepted Brief; the ruling is in the ledger.
- The number of tags shown at 30 s to 90 s has no gate. At 60 s, 60 to 68% as many show as in the old baseline.
- Still to schedule: AC-FE-11's frame-rate runs, the whole e2e suite, and T-FE-11 after review parts 1 to 4.
- At the last full run, lead-frames (3), theme-screens wording (2) and the English greeting (1) timed out under load and have no passing run yet.
