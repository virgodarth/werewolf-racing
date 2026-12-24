## Stage return: WI-20261223-01/QA attempt 1

**Verdict:** PASS
**Brief:** SB-WI-20261223-01-v1 · **Skill:** playwright-qa-agent · **Date:** 2026-12-24T08:23Z

**Head:** 0104217 (feat/WI-20261223-01-int). The tests ran on 4c2f8f9. `git diff --name-only 4c2f8f9 0104217` lists only `README.md` and `docs/architecture/adr/ADR-012-…md`, so no code, test or config changed after the test runs. The README audit was re-run on 0104217.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| QA-F01 | S3 (closed) | `src/app/screens/dress.ts:88` at f07fc23 | A comment containing "never Math.random" made the AC-FE-16 grep fail | Fixed by 4c2f8f9: the grep exits 0 | AC-FE-16 / TC-09.5 |
| QA-F02 | S3 (closed) | `src/arena/decor.ts:104,154` at f07fc23 | Comments named "christmas" outside `themes.ts` (AC-FE-02 e, NFR-94) | Fixed by 4c2f8f9: the `git grep` is empty | AC-FE-02 / TC-11.1 |
| QA-F03 | S4 (open, orchestrator) | `src/styles/themes.test.ts` handoffPath | The AC-FE-22 test passes because it reads the main checkout's `handoff.md`, where Virgo's gate quotes are uncommitted. The int branch's own copy has 0 matches | The orchestrator commits the quotes with the merge (as stated) | AC-FE-22 / TC-11.3 |

No product defect is open. The one whole-suite failure (TC-01 step 4) was a test defect, now fixed (see Checks run).

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| 0104217 | head SHA | Envelope head. Tests ran on 4c2f8f9; the commits after it change docs only |
| `docs/delivery/WI-20261223-01/qa/test-cases.md` | test cases | TC-01 to TC-12, TC-Q01 to TC-Q23. TC-01.4 and TC-Q02 rows updated to the method actually run |
| `docs/delivery/WI-20261223-01/qa/specs/qa-christmas-arena.spec.ts`, `qa-christmas-screens.spec.ts`, `christmas-helpers.ts` | specs | Final versions; 43 tests. Not committed (see Assumptions) |
| `docs/delivery/WI-20261223-01/qa/results.json` | results | Passes `testcase_report.py --check` (exit 0, "valid") |
| `docs/delivery/WI-20261223-01/qa/tc-report/testcase-report.md`, `testcase-results.xml` | run report, JUnit | 34/35 pass; TC-11 is blocked at step 4, which the orchestrator owns |
| `docs/delivery/WI-20261223-01/qa/run/run-report.md`, `run-summary.json` | run report | Whole suite with `run_suite.py` on 4c2f8f9 |
| `docs/delivery/WI-20261223-01/qa/test-cases.md` (Part 1 Gaps G-01 to G-10) | doc | All closed by the run-ledger rulings, except G-05 to G-07 (Virgo's gate, process, reference Mac), which are covered as stated below |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| clean checkout | `git worktree add --detach <scratch>/qa-4c2f8f9 4c2f8f9` + `pnpm install --frozen-lockfile --offline` | 0 | Isolated from the shared worktree (another agent had uncommitted src edits there during Part 2, so those runs were discarded) |
| unit, per AC | `pnpm exec vitest run` for each AC-FE-02, 03, 04, 05, 06, 07, 08, 15, 22 command, plus `journey-contrast.test.ts` and `seam.test.ts` | 0 each | e.g. AC-FE-07 6 passed; seam 25 passed; contrast 15 passed |
| TC-Q04 boundaries | throwaway vitest of the `sleighAt` rows plus the reduced-motion still every 100 ms of 300 s (deleted after the run) | 0 | 1 passed |
| static | engine diff vs 8f6256a; time/random greps in `decor.ts` and `dress.ts`; `data:image`; added images; "christmas" outside `themes.ts`; package.json diff; "official" grep | 0 / no match | All hold on 4c2f8f9 |
| targeted e2e | my 16 fixed tests (TC-Q02, Q06, Q07, Q09, Q10, Q15, TC-03 ×2, TC-04.3, TC-10 ×7) | 0 | 16 passed |
| TC-04.5, TC-05.2 | `playwright test e2e/theme-landscape.spec.ts -g "reduced\|normal"` | 0 | 3 passed |
| TC-05.3 | `playwright test e2e/theme-screens.spec.ts -g "normal:"` | 0 | 1 passed (the first try with `-g "^normal"` matched no test: my grep error) |
| TC-06.3 | `playwright test e2e/journey-fairness.spec.ts` | 0 | 13 passed |
| TC-07.1 | `playwright test e2e/journey-budget.spec.ts e2e/audio-budget.spec.ts` | 0 | 6 passed |
| TC-08.3, TC-11.2 | `theme-suite -g "app-panels\|gate"`, `theme-screens -g gate` | 0, 0 | 2 + 4 passed; 31 PNGs in `art/work/suite-gate/` |
| TC-12.1 | `pnpm install --frozen-lockfile`, `pnpm typecheck`, `pnpm test`, build (webServer) | 0, 0, 0, 0 | 63 test files, 665 unit tests passed |
| whole suite | `run_suite.py . --base-url http://127.0.0.1:4173/ --rerun-failed 1 --skip-preflight -- --trace=off` | 1 | 315 passed, 1 failed (consistent on rerun), 1 skipped (app-perf needs PERF=1); 7463 s |
| fix: TC-01.4 | `playwright test e2e/qa-christmas-arena.spec.ts -g "TC-01"`, then `-g "TC-01 step 4" --repeat-each 5` | 0, 0 | 3 passed; 5/5 passed |
| docs-only head | `git diff --name-only 4c2f8f9 0104217` | 0 | Only README.md and ADR-012 (also checked at 6f9e6b5, b6825f0, 0a90592) |
| TC-12.2 | `doc_audit.py README.md` at 0104217 + greps for ADR-012 and sleigh | 0, 0 | 0 errors, 0 warnings, 53 info |
| record | `testcase_report.py results.json --check`, then `--out tc-report` | 0, 0 | valid; 34/35 pass |

**TC-01.4 triage (test defect, owner QA):** the whole suite showed seed 1 and seed 2 sleigh boxes 2.75 px apart, which is about 15 ms of flight at 183.5 px/s. The paused clock steps 100 ms at a time and each seed's countdown ends on a different frame, so the two races were sampled at slightly different elapsed times. The product's position rule is proven exactly by the unit test (1,000 calls give one output). The e2e test now checks each seed's box against the design spec's path at that race's own elapsed time, within one frame. Evidence: `run/run-report.md` §Failures (screenshots were in the scratch checkout, now removed).

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| TC-01 | met | Unit AC-FE-03 and 04 exit 0; e2e TC-01 steps 4 to 6 pass on 4c2f8f9 (step 4 after its test fix, 5/5); TC-Q04 exit 0 |
| TC-02 | met | Unit AC-FE-05 and 08 exit 0; e2e TC-02.6 pass; step 7 is Virgo's gate, recorded approved in suite-gate.md |
| TC-03 | met | Unit AC-FE-06 and 07 exit 0; e2e TC-03 steps 3 to 6 pass (finish chip at y 128 to 146) |
| TC-04 | met | contrast unit 15 passed; axe 0 violations in VI and EN; arena and screen stills equal; theme-landscape reduced exit 0 |
| TC-05 | met | AC-FE-01 files present (9 hashes); theme-landscape normal and theme-screens normal exit 0 |
| TC-06 | met | engine diff exit 0; seam 25 passed; journey-fairness 13 passed |
| TC-07 | met | budgets 6 passed; no images; no data:image |
| TC-08 | met | Step 1 per FE's `perf/frame-rate-suite.md` (re-measured at 4d7d334, not re-run by QA); step 2 e2e 3 seeds pass; app-panels pass |
| TC-09 | met | e2e words, arena bar and undress pass; shell unit exit 0; dress.ts grep exit 0 (QA-F01 closed) |
| TC-10 | met | e2e at 1920×1080 and 375×812, VI and EN: aria-hidden, pointer-events none, 0 control misses, no sideways scroll; podium on/off equal; part-off cases pass |
| TC-11 | met (step 4 blocked, owned by the orchestrator) | AC-FE-02 check exit 0 (QA-F02 closed); 31 gate PNGs; AC-FE-22 exit 0 (see QA-F03); step 4 confirmed by the orchestrator at G4 |
| TC-12 | met | install, typecheck, unit (665), build exit 0; whole suite 315/316 with the 1 failure a QA test defect, fixed and passing; doc_audit 0 errors |
| TC-Q01 to TC-Q23 | met | 22 e2e cases pass in the whole suite on 4c2f8f9; TC-Q04 throwaway vitest exit 0; TC-Q22 grep finds nothing |

### Assumptions
- Ran in my own detached clean checkouts (f07fc23, then 4c2f8f9), not the shared worktree, because another agent's uncommitted src edits were landing there mid-run.
- `run_suite.py` ran from the repo root (the Playwright config lives there, not in `e2e/`), with `--skip-preflight`: the server is started by the config's webServer, so a preflight URL check would fail before the run.
- Specs and reports are not committed. The orchestrator said not to commit to the int branch, and CLAUDE.md allows commits only when Virgo asks. They sit untracked under `docs/delivery/WI-20261223-01/qa/` in the main checkout, ready to commit with the merge.
- Rulings applied (run ledger): test IDs `greeting-chip`, `greeting-line`, `screen-decor`; trace boxes `{x,y,width,height}` with `which`; the harness reads `?parts=`; finish greeting at y 128 to 146; arena cases at 1920×1080 only; `START_COUNTDOWN` allowed in `runToElapsed`.
- The arena stillness case (TC-04.3) compares the race area only (stage y 48 to 656), as FE's spec does: the progress bar follows the leader in RACING, which is race state, not décor.
- Screen tests allow up to 150 s per race and wait 3 frames after each screen change. The machine ran at load 10 to 27 from other lanes, and a screen's first frame is laid out before the stage scale applies. These are timing waits, not sleeps.
- References opened beyond the prompt's list: none.
- The suite's own JUnit file was replaced by later runs; the JUnit for the executed cases is `tc-report/testcase-results.xml`, and the whole-suite results are in `run/run-summary.json`.

### Open questions
- None for QA. QA-F03 (commit the handoff.md quotes with the merge) and TC-11.4 (check suite-gate.md against Virgo's own messages at G4) are with the orchestrator, as agreed.

### Handoff notes for next lane
- At the merge, commit the QA specs (`qa/specs/*`, or move them into `e2e/` if the project wants them in the suite) together with the handoff.md quotes, or AC-FE-22 fails on a clean clone (QA-F03).
- On this machine, a whole e2e run took about 2 h under load. The app's race clock runs slower than wall time when frames drop, so screen specs need generous race timeouts.
- Both QA scratch worktrees are removed; `git worktree list` has no `qa-` entry.
