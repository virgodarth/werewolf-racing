**Observer report: solution-brief.md — PASS**

Gate 2, two rounds (independent observer subagent, 2026-12-23). Round 1: 2 Critical, 7 Major, 2 Minor. Round 2: 2 Critical, 8 Major, 3 Minor. Every Critical and Major row of both rounds was fixed by the author after the round; the round 2 fixes were not re-observed (one round, a second only after Critical or Major; no third). `check_artifacts.py`: 0 errors. Budget: 1,128 prose words of 1,200.

| ID | Round | Severity | Finding | Resolution |
|---|---|---|---|---|
| r1 C-01 | 1 | Critical | Décor switches off until approval, so parts cannot be tested or shown | A-613: all 8 switches on in the branches; T-FE-16 turns unapproved ones off; A-614 `?parts=-key` for off-cases |
| r1 C-02 | 1 | Critical | `trace.greetings` not reachable on the app page | A-612: NFR-96 sampled in the harness; offered to Virgo at G0 (decision 3) |
| r1 M-01 | 1 | Major | Three specs and `context.ts` unowned | added to FE/screens |
| r1 M-02 | 1 | Major | No integration merge; `dress.ts` grep on a missing file | T-FE-16 merges into `feat/WI-20261223-01-int` and re-runs AC-FE-11 to 13; `dress.ts` check moved to AC-FE-16 |
| r1 M-03 | 1 | Major | P3 dependency of T-FE-05, T-FE-07 unclear | arena tasks use the spec only if passed, else A-605 and AC-FE-06's fallback place |
| r1 M-04 | 1 | Major | Gate timing against décor and the frame-rate run | T-FE-10 before the gate; décor gate by 18:00 (Q-151); re-show after a change |
| r1 M-05 | 1 | Major | "Every AC passes" against parts shipped off | §2: ACs and TCs of an off part waived and named |
| r1 M-06 | 1 | Major | Line estimates disagree | one figure, about 1,800 lines and 2 days, with the reason |
| r1 M-07 | 1 | Major | First screen omits date and likely outcome | added |
| r2 C-01 | 2 | Critical | Off parts' on-tests fail the full suite | unit tests force the part on; e2e on-cases `test.skip` when the shipped switch is off |
| r2 C-02 | 2 | Critical | A-607 and A-612 disagree; harness lacks app-only panels | A-607 now the hide rule only; AC-FE-14 c covers final stretch and winner card by unit cases and one app-page case |
| r2 M-01 | 2 | Major | Over budget | prose moved into tables; 1,128 words |
| r2 M-02 | 2 | Major | OPT-1 row still 1,300 to 1,600 | 1,800 and 2 days |
| r2 M-03 | 2 | Major | Visibility counts overwritten by the perf report | separate `perf/greeting-visibility.md` |
| r2 M-04 | 2 | Major | `app-perf.spec.ts` in both lanes | excluded from FE/screens |
| r2 M-05 | 2 | Major | No décor re-shoot or full gate-pack command | T-FE-15 re-shoots; T-FE-16 runs AC-FE-21 |
| r2 M-06 | 2 | Major | Polished words after the gate break AC-FE-02 | polish lands in T-FE-07 before the gate with its test; no word change after the gate |
| r2 M-07 | 2 | Major | AC-FE-07, AC-FE-15 tests unnamed (vitest exits 0 on no match) | `overlay-greeting.test.ts`, `shell.test.ts` named in tasks and checks |
| r2 M-08 | 2 | Major | Off case missing for props, setup and results décor | added to AC-FE-08, 17, 19 |

Minor rows: r1 m-01, m-02 and r2 m-02, m-03 fixed; r2 m-01 (FR-196 traced through AC-FE-04 only) left: the other parts' layering is covered by AC-FE-05, 06 and 08 drawing on the scenery graphics.
