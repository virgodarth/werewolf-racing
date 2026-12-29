## Stage return: WI-20261223-03/FE attempt 3

**Verdict:** NEEDS-DECISION
**Brief:** SB-WI-20261223-03-v1 · **Skill:** nextjs-principal-agent · **Date:** 2026-12-24T14:35:00Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| FE-3-01 | S2-high | e2e/journey-tags.spec.ts:259 (seeded, 60 s) | NFR-52 misses at the 60 s preset. The visible tag mean is 13.1 to 15.2, which is 60.9% to 67.5% of Task 6.a's 60 s means; the floor is 85%. The cause is the change itself: the 60 s view is 3× wider (k = 3), so 200 runners pack tighter and crowding hides more tags. In the same 4 runs, tag collision and missing key tags were 0, so NFR-45 and NFR-46 hold. Q-16 says a spec that asserts behaviour is not loosened, so I left it as it is | Decision needed: (a) move this check to clock=180, where k = 1 reproduces the camera Task 6.a measured, as was done for 7a; (b) re-baseline NFR-52 at 60 s from this build; or (c) accept the miss | AC-FE-14 |
| FE-3-02 | S2-high | AC-FE-11 reference-Mac runs | Not run. Through this session the load average on this Mac was 26 to 158 from other processes (IntelliJ, two node processes, Chrome), and the disk was 99% full. A frame-rate figure measured under that load would not answer NFR-122 | Run `PERF=1 PERF_CLOCK=600 …` and then `PERF_CLOCK=30 …` (AC-FE-11's command) on an idle reference Mac. The code part is committed (2ac0f1e4) | AC-FE-11 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| `feat/WI-20261223-03-fe` @ 2ac0f1e4 | branch | Rebased onto main 0bb89f6 with no conflicts; wave-1 SHAs are now 19110a80, 5ae3d329, 7a33a0ca, 5ebaeb56. Wave 2: fe80b5ec T-FE-05, acb2878c and 8f650e62 T-FE-06, 4eb22ce2 T-FE-07, 399a2891 T-FE-08, 8cd9b256 T-FE-10, 2ac0f1e4 T-FE-09 (code only). Not pushed |
| src/app/options.ts, src/app/strings.ts, src/app/screens/setup.ts | code | The 600 s preset; the button reads "Marathon · 10:00" and is named "Marathon, 10 minutes" or "Marathon, 10 phút" |
| src/arena/arena.ts, src/arena/scenery-draw.ts, src/arena/decor.ts, src/arena/harness.ts | code | k is read at the race change; both `viewTarget` calls and `shownLabel` get k; `stretchTightens` gates the zoom; the trace gains `k` and `leaderPos`; snow drift is divided by k; the harness accepts 600. Trunk files |
| e2e/same-speed.spec.ts | test | `tighten`, `tags`, `overlap`, `harness-rate` (SPEED=1) and `gate` |
| e2e/app-helpers.ts, app-setup.spec.ts, qa-harness.spec.ts, journey-budget.spec.ts, journey-scenery.spec.ts, app-perf.spec.ts | test | Seven presets and the Marathon name; TC-Q02 at 600 and 450; the budget base moved to $D; 7a moved to 180 s; PERF_CLOCK |
| decor.test.ts, scenery-draw.test.ts, journey.test.ts, options.test.ts, strings.test.ts | test | The snow-drift test; the arena `shownLabel` guard; the version 12 record cases now run at 180 s, and the sleigh cases compare at one clock |
| theme-landscape.spec.ts `normal`, theme-screens.spec.ts `normal` | test | Tagged `@q171`: these captures change by design and T-FE-11 re-records them |
| docs/delivery/WI-20261223-03/merge-base-js-0bb89f6.json, merge-base-css-0bb89f6.json | record | Re-taken at the new merge base in a clean copy (git archive 0bb89f6): JS 478498 B, CSS 8360 B. The 8f6256a records are removed |
| docs/delivery/WI-20261223-03/perf/speed.md | record | 21 cells at 0.997 to 1.031 of R(N); browser check 1.010 at 30 s and 1.001 at 600 s |
| docs/delivery/WI-20261223-03/perf/overlap.md | record | NFR-19 at 30 s and 60 s beside the merge base's 60 s figures. Reported only, not gated |
| docs/delivery/WI-20261223-03/look-gate.md | doc | Lists the 14 gate screenshots for Virgo |
| art/work/speed-gate/*.png (14, git-ignored) | screenshot | The look gate pack |
| evidence/fe/arena-30-start.png, arena-600-start.png | screenshot | Arena, empty state (READY): the field on the start line within MIN × k |
| evidence/fe/arena-30-blend-s2-s3.png, arena-600-blend-s2-s3.png, arena-30-finish.png, arena-600-finish.png | screenshot | Arena, success state: the blend is 16% wide at 30 s and 1.2% wide at 600 s; the finish keeps its place |
| evidence/fe/arena-600-10-runners-outside-view.png | screenshot | Progress strip, success state: at 600 s, top-10 runners outside the view still show on the strip (FR-241) |
| evidence/fe/setup-presets-vi-1920.png, -en-1920.png, -vi-375.png, -en-375.png | screenshot | Setup clock row, success state: seven presets, Marathon checked, window 510 to 570 s |
| evidence/fe/app-30-final-stretch-0s.png, -1s.png, -2s.png | screenshot | Arena at 30 s: the "Nước rút" panel shows while the camera stays wide until the leader reaches 85% (RK-102) |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| rebase re-checks | `pnpm exec vitest run src/arena/scenery-draw.test.ts src/app/replay-base.test.ts`; `pnpm exec playwright test e2e/theme-landscape.spec.ts -g 180` | 0 | After the rebase onto 0bb89f6, before wave-2 code: all 480 seeded races and all 7 hashes at 180 s still match |
| T-FE-05 test (red) | `pnpm exec vitest run src/app/options.test.ts src/app/strings.test.ts` before the code | 1 | 3 failed |
| T-FE-05 | T-FE-05's proving command | 0 | fe80b5ec; 14 unit tests, 6 app-setup presets |
| T-FE-06 test (red) | `pnpm exec vitest run src/arena/decor.test.ts src/arena/journey.test.ts` against the old decor.ts, arena.ts and scenery-draw.ts | 1 | 2 failed |
| T-FE-06 | `pnpm exec vitest run src/arena`; AC-FE-05's command; `playwright test e2e/theme-landscape.spec.ts e2e/journey-budget.spec.ts e2e/qa-harness.spec.ts e2e/journey-scenery.spec.ts -g "180\|budget\|TC-Q02\|7a"` | 0 | acb2878c and 8f650e62; 277 unit tests; tighten passed (span 0.30000 until 85%, tightening in the same frame); 8 e2e passed |
| T-FE-06 whole suite | `pnpm test` | 1 | 1 failed: `scenery-draw.test.ts` "every layer moves…" timed out at 5 s under load; it passes alone (13/13) |
| T-FE-06 whole suite | `pnpm exec playwright test --trace=off --grep-invert @q171` | - | Stopped at test 252 of 275 because of machine load: 231 passed, 20 failed. 7a ×2 and theme-landscape `normal` failed by design: the suite loaded the spec files before those fixes were committed. TC-15, TC-18 (port), theme-art ×2 and theme-screens greeting passed on rerun. lead-frames ×3 and theme-screens wording ×2 timed out under load; wording vi timed out again on rerun, with the race still running at 4 min. journey-tags seeded ×6 is FE-3-01 |
| T-FE-07 | AC-FE-07's command | 0 | 4eb22ce2 |
| T-FE-08 | AC-FE-10's command, then AC-FE-12's | 0 | 399a2891; 13 passed; harness-rate 1 passed |
| T-FE-09 | AC-FE-11's command | - | Not run (FE-3-02); code at 2ac0f1e4 |
| T-FE-10 | AC-FE-13's command | 0 | 8cd9b256; 4 passed, 14 png |
| T-FE-11 | none | - | Not started: it follows Virgo's look gate (the Brief's task order) |
| AC-FE-06 at head | AC-FE-06's command | 0 | 2ac0f1e4 |
| AC-FE-02 at head (stat runs excluded) | the engine diff checks and `pnpm exec vitest run src/engine src/app/replay-base.test.ts` | 0 | 3 code lines; the 3 named files; 173 tests. A first run under load had 4 timeouts; the rerun passed |
| typecheck | `pnpm typecheck` | 0 | at 2ac0f1e4's tree |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | Wave 1 at 19110a80; still valid after the rebase (replay and 180 s hashes pass). The base records were re-taken at 0bb89f6 |
| AC-FE-02 | met | Wave 1 at 5ae3d329 (stat runs exit 0); at 2ac0f1e4 the diff checks, the engine tests and the replay test exit 0 |
| AC-FE-03 | met | 7a33a0ca, exit 0 |
| AC-FE-04 | met | Journey half at 5ebaeb56; snow half at acb2878c: `vitest run src/arena/journey.test.ts src/arena/decor.test.ts` exit 0 |
| AC-FE-05 | met | The AC's command exited 0 at acb2878c's tree |
| AC-FE-06 | met | The AC's command exited 0 at 2ac0f1e4 |
| AC-FE-07 | met | The AC's command exited 0 at 4eb22ce2; worst cell 1.031 |
| AC-FE-08 | met | `playwright test e2e/theme-landscape.spec.ts -g 180` exit 0 at 8f650e62 |
| AC-FE-09 | met | journey-budget exit 0 at 8f650e62: JS +297 B of 10,240; CSS +0 B of 4,096 |
| AC-FE-10 | met | The AC's command exited 0 (13 passed): 12 tag runs with 0 collisions, 0 missing key tags, followedXShare 1, longest pan ≤ 384 ms, at most 22 tags; overlap.md written |
| AC-FE-11 | not met | Not run (FE-3-02) |
| AC-FE-12 | met | Exit 0: 159.2 px/s at 30 s and 157.7 px/s at 600 s, against R(200) 157.6 |
| AC-FE-13 | met | Exit 0 at 8cd9b256's tree: 14 png, look-gate.md. Virgo's approval is pending |
| AC-FE-14 | not met | T-FE-11 has not started (it waits on the look gate), and the whole suite is not green (FE-3-01, plus the load timeouts) |

### Assumptions
- I re-took the base records in T-FE-06, not in T-FE-09 as your message said, because T-FE-06 moves the budget spec to $D and runs AC-FE-09.
- T-FE-10 was committed before T-FE-09: the frame-rate runs could not be taken.
- I committed T-FE-06 after its scoped commands passed; the whole-suite step is reported above and is not green.
- Because of the load, e2e runs went to a detached worktree on ports 4193/4194 at the same tree as the branch (now removed), and to the lane worktree on ports 4183/4184. TC-18 needs `E2E_SUBPATH_ORIGIN` on alternate ports.
- The gate's start, blend and finish stills are taken at hold=1 with `viewAt`, so the blend and finish stills show no runners (stated in look-gate.md).
- There is no screenshot of the setup error state (no preset checked after a stop at a non-preset clock, A-210): only presets can be set, so that state can no longer be produced. There is also no Verification still screenshot; the k scaling of the still's call is in arena.ts:441.
- The full-suite run rewrote `docs/delivery/WI-20261223-01/perf/greeting-visibility.md` as a side effect; I restored it.

### Open questions
- FE-3-01: how should NFR-52 apply at 60 s now that the 60 s view is 3× wider? Option (a), moving the check to 180 s, follows the precedent the Brief set for 7a.
- FE-3-02: when can the reference Mac run idle for AC-FE-11 (about 35 min)?
- T-FE-11 waits for Virgo's look gate (`docs/delivery/WI-20261223-03/look-gate.md`).

### Handoff notes for next lane
- At 30 s and 60 s every runner is drawn in view (drawnMean 200), and over50OtherFrames covers every racing frame at 30 s. This is the RK-100 overlap the delta accepts; the figures are in perf/overlap.md.
- QA: the whole suite needs an idle machine. Under this session's load, the 60 s harness races ran at several times real time and the lead-frames and wording cases timed out.
