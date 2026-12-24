## Stage return: WI-20261223-01/QA attempt 2

**Verdict:** PASS
**Brief:** SB-WI-20261223-01-v1 · **Skill:** playwright-qa-agent · **Date:** 2026-12-24T08:23Z

**Head:** 04c323e (feat/WI-20261223-01-int). The tests ran on 4c2f8f9. `git diff --name-only 4c2f8f9 04c323e` lists only `README.md` and `docs/architecture/adr/ADR-012-…md`, so no code, test or config changed after the test runs. The README audit was re-run on 04c323e.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| QA-F01 | S3-medium | `src/app/screens/dress.ts:88` at f07fc23 (closed at 4c2f8f9) | A comment containing "never Math.random" made the AC-FE-16 grep fail | Fixed by 4c2f8f9: the grep exits 0 | AC-FE-16 / TC-09.5 |
| QA-F02 | S3-medium | `src/arena/decor.ts:104,154` at f07fc23 (closed at 4c2f8f9) | Comments named "christmas" outside `themes.ts` (AC-FE-02 e, NFR-94) | Fixed by 4c2f8f9: the `git grep` is empty | AC-FE-02 / TC-11.1 |
| QA-F03 | S4-low | `src/styles/themes.test.ts` handoffPath (open, owner: orchestrator) | The AC-FE-22 test passes because it reads the main checkout's `handoff.md`, where Virgo's gate quotes are uncommitted. The int branch's own copy has 0 matches | The orchestrator commits the quotes with the merge (as stated) | AC-FE-22 / TC-11.3 |

No product defect is open. The one whole-suite failure (TC-01 step 4) was a test defect, now fixed (see Checks run).

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| 04c323e | head SHA | Envelope head. Tests ran on 4c2f8f9; the commits after it change docs only |
| `docs/delivery/WI-20261223-01/qa/test-cases.md` | test cases | TC-01 to TC-12, TC-Q01 to TC-Q23. TC-01.4 and TC-Q02 rows updated to the method actually run |
| `docs/delivery/WI-20261223-01/qa/specs/qa-christmas-arena.spec.ts`, `qa-christmas-screens.spec.ts`, `christmas-helpers.ts` | specs | Final versions; 43 tests. Not committed (see Assumptions) |
| `docs/delivery/WI-20261223-01/qa/results.json` | results | Passes `testcase_report.py --check` (exit 0, "valid") |
| `docs/delivery/WI-20261223-01/qa/tc-report/testcase-report.md`, `testcase-results.xml` | run report, JUnit | 35/35 pass |
| `docs/delivery/WI-20261223-01/qa/run/run-report.md`, `run-summary.json` | run report | Whole suite with `run_suite.py` on 4c2f8f9 |
| `docs/delivery/WI-20261223-01/qa/test-cases.md` (Part 1 Gaps G-01 to G-10) | doc | All closed by the run-ledger rulings, except G-05 to G-07 (Virgo's gate, process, reference Mac), which are covered as stated below |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| clean checkout | `git worktree add --detach <scratch>/qa-4c2f8f9 4c2f8f9` | 0 | Isolated from the shared worktree (another agent had uncommitted src edits there during Part 2, so those runs were discarded) |
| install | `pnpm install --frozen-lockfile --offline` | 0 | Lockfile unchanged |
| AC-FE-02 unit | `pnpm exec vitest run src/styles/themes.test.ts -t AC-FE-02` | 0 | 5 passed |
| AC-FE-03 unit | `pnpm exec vitest run src/arena/decor.test.ts -t AC-FE-03` | 0 | 3 passed |
| AC-FE-04 unit | `pnpm exec vitest run src/arena/decor.test.ts src/arena/scenery-draw.test.ts -t AC-FE-04` | 0 | 4 passed |
| AC-FE-05 unit | `pnpm exec vitest run src/arena/decor.test.ts -t AC-FE-05` | 0 | 7 passed |
| AC-FE-06 unit | `pnpm exec vitest run src/arena/scenery-draw.test.ts -t AC-FE-06` | 0 | 2 passed |
| AC-FE-07 unit | `pnpm exec vitest run src/arena/overlay-greeting.test.ts -t AC-FE-07` | 0 | 6 passed |
| AC-FE-08 unit | `pnpm exec vitest run src/arena/decor.test.ts -t AC-FE-08` | 0 | 4 passed |
| AC-FE-09 unit | `pnpm exec vitest run src/arena/journey-contrast.test.ts` | 0 | 15 passed |
| AC-FE-12 b unit | `pnpm exec vitest run src/app/seam.test.ts` | 0 | 25 passed |
| AC-FE-15 unit | `pnpm exec vitest run src/app/shell.test.ts -t AC-FE-15` | 0 | 3 passed |
| AC-FE-22 unit | `pnpm exec vitest run src/styles/themes.test.ts -t AC-FE-22` | 0 | 3 passed (reads the main checkout's handoff.md, QA-F03) |
| TC-Q04 boundaries | `pnpm exec vitest run src/arena/qa-tmp-q04.test.ts` (throwaway, deleted after the run) | 0 | 1 passed: sleighAt boundary rows and the reduced-motion still every 100 ms of 300 s |
| typecheck | `pnpm typecheck` | 0 | clean |
| unit suite | `pnpm test` | 0 | 63 files, 665 tests passed |
| engine frozen | `git diff --exit-code 8f6256a -- src/engine` | 0 | No change |
| decor.ts time/random | `! grep -nE "Math\.random\|new Date\|Date\.now\|performance\.now" src/arena/decor.ts` | 0 | None |
| dress.ts time/random (QA-F01) | `! grep -nE "Math\.random\|performance\.now\|new Date\|Date\.now" src/app/screens/dress.ts` | 0 | None: QA-F01 closed |
| no christmas outside themes.ts (QA-F02) | `test -z "$(git grep -il christmas -- src ':!*.test.ts' ':!src/styles/themes.ts')"` | 0 | Empty: QA-F02 closed |
| no data:image | `! git grep -n "data:image/" -- src` | 0 | None |
| no image added | `git diff --name-only --diff-filter=A 8f6256a -- public src \| grep -iE '\.(png\|jpe?g\|gif\|webp\|avif\|bmp)$'` | 1 | No match (expected) |
| package.json delta | `test -z "$(git diff 8f6256a -- package.json \| grep '^[+-] ' \| grep -v axe-core)"` | 0 | Only @axe-core/playwright |
| no official text (TC-Q22) | `git diff 8f6256a -- src \| grep -iE '^\+.*(official\|chính thức\|rudolph)'` | 1 | No match (expected) |
| targeted e2e | `pnpm exec playwright test e2e/qa-christmas-arena.spec.ts e2e/qa-christmas-screens.spec.ts -g "TC-Q02\|TC-Q07\|TC-04 step 3\|TC-03\|TC-Q06\|TC-Q09\|TC-Q10\|TC-Q15\|TC-10"` | 0 | 16 passed |
| TC-04.5, TC-05.2 | `pnpm exec playwright test e2e/theme-landscape.spec.ts -g "reduced\|normal"` | 0 | 3 passed |
| TC-05.3 (first try) | `pnpm exec playwright test e2e/theme-screens.spec.ts -g "^normal"` | 1 | "No tests found": my grep error |
| TC-05.3 | `pnpm exec playwright test e2e/theme-screens.spec.ts -g "normal:"` | 0 | 1 passed |
| TC-06.3 | `pnpm exec playwright test e2e/journey-fairness.spec.ts` | 0 | 13 passed |
| TC-07.1 | `pnpm exec playwright test e2e/journey-budget.spec.ts e2e/audio-budget.spec.ts` | 0 | 6 passed |
| TC-08.3 | `pnpm exec playwright test e2e/theme-suite.spec.ts -g "app-panels\|gate"` | 0 | 2 passed (app-panels and the arena gate pack) |
| TC-11.2 screen gate | `pnpm exec playwright test e2e/theme-screens.spec.ts -g "gate"` | 0 | 4 passed |
| TC-11.2 PNG count | `test "$(ls art/work/suite-gate/*.png \| wc -l)" -ge 30` | 0 | 31 PNGs |
| whole suite | `run_suite.py . --base-url http://127.0.0.1:4173/ --rerun-failed 1 --skip-preflight -- --trace=off` | 1 | 315 passed, 1 failed (consistent on rerun: TC-01.4, test defect), 1 skipped (app-perf needs PERF=1); 7463 s |
| TC-01 after fix | `pnpm exec playwright test e2e/qa-christmas-arena.spec.ts -g "TC-01"` | 0 | 3 passed |
| TC-01.4 repeat | `pnpm exec playwright test e2e/qa-christmas-arena.spec.ts -g "TC-01 step 4" --repeat-each 5` | 0 | 5/5 passed |
| docs-only head | `git diff --name-only 4c2f8f9 04c323e` | 0 | Only README.md and ADR-012 (also checked at 6f9e6b5, b6825f0, 0a90592, 04c323e) |
| TC-12.2 audit | `doc_audit.py README.md` (README at 04c323e) | 0 | 0 errors, 0 warnings, 53 info |
| TC-12.2 grep ADR-012 | `grep -q 'ADR-012' README.md` (README at 04c323e) | 0 | Present |
| TC-12.2 grep sleigh | `grep -q 'sleigh' README.md` (README at 04c323e) | 0 | Present |
| record check | `testcase_report.py results.json --check` | 0 | valid |
| record report | `testcase_report.py results.json --out tc-report` | 0 | 35/35 pass |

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
| TC-11 | met | AC-FE-02 check exit 0 (QA-F02 closed); 31 gate PNGs; AC-FE-22 exit 0 (see QA-F03); step 4: orchestrator run-ledger ruling that suite-gate.md matches Virgo's own gate answers word for word, all 8 switches approved |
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
- None for QA. QA-F03 (commit the handoff.md quotes with the merge) is with the orchestrator, as agreed.

### Handoff notes for next lane
- At the merge, commit the QA specs (`qa/specs/*`, or move them into `e2e/` if the project wants them in the suite) together with the handoff.md quotes, or AC-FE-22 fails on a clean clone (QA-F03).
- On this machine, a whole e2e run took about 2 h under load. The app's race clock runs slower than wall time when frames drop, so screen specs need generous race timeouts.
- Both QA scratch worktrees are removed; `git worktree list` has no `qa-` entry.
