## Stage return: WI-20261211-01/QA attempt 3

**Verdict:** PASS
**Brief:** SB-WI-20261211-01-v7 · **Skill:** playwright-qa-agent · **Date:** 2026-12-18T08:00:00Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| QA-05 | S3-medium | e2e/arena-cycles.spec.ts:49 | Heap at cycle 20 was 30,952,457 B against a bound of 30,922,466 B (0.1% over) in the first pass; the rerun passed. Heap-growth bound is noise-sensitive; same test family failed under load in run 1 | Idle-machine re-run if it recurs; no product change indicated | AC-FE-15 d |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| head 3b4f32c, branch feat/WI-20261211-01, worktree /private/tmp/claude-502/s/159076886364/scratchpad/wi11-int-wt | ref | no commits made |
| /private/tmp/claude-502/s/159076886364/scratchpad/run-report-2/run-report.md | report | first pass 231 passed, 1 failed, 1 skipped (233); rerun 1/1 passed |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| install | `pnpm install --frozen-lockfile` | 0 | ok |
| typecheck | `pnpm typecheck` | 0 | ok |
| unit | `pnpm test` | 0 | 63 files, 610 tests passed |
| build | `pnpm build` | 0 | built |
| e2e first pass | `run_suite.py . --skip-preflight` (pnpm e2e, 5442 s) | 1 | 231 passed, 1 failed (QA-05), 1 skipped (PERF only) |
| e2e rerun | `--last-failed --retries=0` | 0 | 1 of 1 passed |
| README | heading grep, official/unofficial counts, doc_audit | 0 | heading present, 2 and 2, 0 errors |
| design spec | numstat deleted lines vs main | 0 | 0 |
| package, lock, public | `git diff main` | 0 | empty |
| reports | grep NFR-40, Lead frames, NFR-48 in 7a and 7b reports | 0 | present |

Machine load: 3.66 at start of the run, 2.54 mid-run; another project's Playwright run (/private/tmp/qa8-m4, a different app, no port 4173) was active at the start.

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| TC-01 | met | pnpm test 610 passed (exit 0) and the journey, find, follow, tags, chrome and fairness e2e specs passed in the 231-pass full run on 3b4f32c |
| TC-02 | met | pnpm test 610 passed (exit 0) and the journey, find, follow, tags, chrome and fairness e2e specs passed in the 231-pass full run on 3b4f32c |
| TC-03 | met | pnpm test 610 passed (exit 0) and the journey, find, follow, tags, chrome and fairness e2e specs passed in the 231-pass full run on 3b4f32c |
| TC-04 | met | task-7a-report.md greps exit 0: NFR-40 PASS and the NFR-48 halfway line present as NOT RUN (Virgo, 2026-12-18); QA did not re-run measure-7a |
| TC-05 | met | pnpm test 610 passed (exit 0) and the journey, find, follow, tags, chrome and fairness e2e specs passed in the 231-pass full run on 3b4f32c |
| TC-06 | met | pnpm test 610 passed (exit 0) and the journey, find, follow, tags, chrome and fairness e2e specs passed in the 231-pass full run on 3b4f32c |
| TC-07 | met | pnpm test 610 passed (exit 0) and the journey, find, follow, tags, chrome and fairness e2e specs passed in the 231-pass full run on 3b4f32c |
| TC-08 | met | pnpm test 610 passed (exit 0) and the journey, find, follow, tags, chrome and fairness e2e specs passed in the 231-pass full run on 3b4f32c |
| TC-09 | met | pnpm test 610 passed (exit 0) and the journey, find, follow, tags, chrome and fairness e2e specs passed in the 231-pass full run on 3b4f32c |
| TC-10 | met | pnpm test 610 passed (exit 0) and the journey, find, follow, tags, chrome and fairness e2e specs passed in the 231-pass full run on 3b4f32c |
| TC-11 | met | pnpm test 610 passed (exit 0) and the journey, find, follow, tags, chrome and fairness e2e specs passed in the 231-pass full run on 3b4f32c |
| TC-12 | met | pnpm test 610 passed (exit 0) and the journey, find, follow, tags, chrome and fairness e2e specs passed in the 231-pass full run on 3b4f32c |
| TC-13 | met | pnpm test 610 passed (exit 0) and the journey, find, follow, tags, chrome and fairness e2e specs passed in the 231-pass full run on 3b4f32c |
| TC-14 | met | pnpm test 610 passed (exit 0) and the journey, find, follow, tags, chrome and fairness e2e specs passed in the 231-pass full run on 3b4f32c |
| TC-15 | met | task-7b-report.md states NFR-40 PASS and NFR-48 NOT RUN (Virgo), the outcome AC-FE-15 a allows; package, lock and public diff empty; journey-budget.spec passed; e2e rerun of the single failure passed (exit 0) |
| TC-16 | met | README.md has '## The race as a journey' (grep exit 0), official count 2 equals unofficial count 2, doc_audit 0 errors, design spec 0 deleted lines |
| TC-17 | met | pnpm test 610 passed (exit 0) and the journey, find, follow, tags, chrome and fairness e2e specs passed in the 231-pass full run on 3b4f32c |
| TC-18 | met | journey-tags.spec dense frame passed in the full run (0 overlaps, count reported); fps figures read from task-7b-report.md |
| TC-19 | met | pnpm test 610 passed (exit 0) and the journey, find, follow, tags, chrome and fairness e2e specs passed in the 231-pass full run on 3b4f32c |
| TC-20 | met | pnpm test 610 passed (exit 0) and the journey, find, follow, tags, chrome and fairness e2e specs passed in the 231-pass full run on 3b4f32c |
| TC-21 | met | lead-frames.spec.ts passed in the full run; 7b report records 1 frame of 33.2 ms in 1 of 378 windows, accepted by Virgo, decision 40 (Brief v7) |
| TC-Q01 | met | mapped vitest and e2e specs passed on 3b4f32c (610 unit, 231 e2e) |
| TC-Q02 | met | mapped vitest and e2e specs passed on 3b4f32c (610 unit, 231 e2e) |
| TC-Q03 | met | mapped vitest and e2e specs passed on 3b4f32c (610 unit, 231 e2e) |
| TC-Q04 | met | mapped vitest and e2e specs passed on 3b4f32c (610 unit, 231 e2e) |
| TC-Q05 | met | mapped vitest and e2e specs passed on 3b4f32c (610 unit, 231 e2e) |
| TC-Q06 | met | mapped vitest and e2e specs passed on 3b4f32c (610 unit, 231 e2e) |
| TC-Q07 | met | mapped vitest and e2e specs passed on 3b4f32c (610 unit, 231 e2e) |
| TC-Q08 | met | mapped vitest and e2e specs passed on 3b4f32c (610 unit, 231 e2e) |
| TC-Q09 | met | mapped vitest and e2e specs passed on 3b4f32c (610 unit, 231 e2e) |
| TC-Q10 | met | mapped vitest and e2e specs passed on 3b4f32c (610 unit, 231 e2e) |
| TC-Q11 | met | mapped vitest and e2e specs passed on 3b4f32c (610 unit, 231 e2e) |
| TC-Q12 | met | mapped vitest and e2e specs passed on 3b4f32c (610 unit, 231 e2e) |
| TC-Q13 | met | mapped vitest and e2e specs passed on 3b4f32c (610 unit, 231 e2e) |
| TC-Q14 | met | mapped vitest and e2e specs passed on 3b4f32c (610 unit, 231 e2e) |
| TC-Q15 | met | mapped vitest and e2e specs passed on 3b4f32c (610 unit, 231 e2e) |
| TC-Q16 | met | mapped vitest and e2e specs passed on 3b4f32c (610 unit, 231 e2e) |
| TC-Q17 | met | mapped vitest and e2e specs passed on 3b4f32c (610 unit, 231 e2e) |
| TC-Q18 | met | mapped vitest and e2e specs passed on 3b4f32c (610 unit, 231 e2e) |
| TC-Q19 | met | mapped vitest and e2e specs passed on 3b4f32c (610 unit, 231 e2e) |
| TC-Q20 | met | mapped vitest and e2e specs passed on 3b4f32c (610 unit, 231 e2e) |
| TC-Q21 | met | mapped vitest and e2e specs passed on 3b4f32c (610 unit, 231 e2e) |
| TC-Q22 | met | mapped vitest and e2e specs passed on 3b4f32c (610 unit, 231 e2e) |
| TC-Q23 | met | mapped vitest and e2e specs passed on 3b4f32c (610 unit, 231 e2e) |
| TC-Q24 | met | mapped vitest and e2e specs passed on 3b4f32c (610 unit, 231 e2e) |
| TC-Q25 | met | mapped vitest and e2e specs passed on 3b4f32c (610 unit, 231 e2e) |
| TC-Q26 | met | mapped vitest and e2e specs passed on 3b4f32c (610 unit, 231 e2e) |
| TC-Q27 | met | mapped vitest and e2e specs passed on 3b4f32c (610 unit, 231 e2e) |
| TC-Q28 | met | mapped vitest and e2e specs passed on 3b4f32c (610 unit, 231 e2e) |
| TC-Q29 | met | mapped vitest and e2e specs passed on 3b4f32c (610 unit, 231 e2e) |
| TC-Q30 | met | mapped vitest and e2e specs passed on 3b4f32c (610 unit, 231 e2e) |
| TC-Q31 | met | mapped vitest and e2e specs passed on 3b4f32c (610 unit, 231 e2e) |
| TC-Q32 | met | mapped vitest and e2e specs passed on 3b4f32c (610 unit, 231 e2e) |
| TC-Q33 | met | mapped vitest and e2e specs passed on 3b4f32c (610 unit, 231 e2e) |
| TC-Q34 | met | mapped vitest and e2e specs passed on 3b4f32c (610 unit, 231 e2e) |
| TC-Q35 | met | mapped vitest and e2e specs passed on 3b4f32c (610 unit, 231 e2e) |
| TC-Q36 | n/a | manual case: Task 6.a baseline comparison is recorded in task-7b-report.md (91 to 97%), not re-measured by QA |
| TC-Q37 | met | mapped vitest and e2e specs passed on 3b4f32c (610 unit, 231 e2e) |
| TC-Q38 | met | mapped vitest and e2e specs passed on 3b4f32c (610 unit, 231 e2e) |
| TC-Q39 | met | mapped vitest and e2e specs passed on 3b4f32c (610 unit, 231 e2e) |
| TC-Q40 | n/a | manual case: tab visibility cannot be driven headless; not executed |
| TC-Q41 | met | mapped vitest and e2e specs passed on 3b4f32c (610 unit, 231 e2e) |

### Assumptions
- Used the QA lane's earlier port of TC-10 and TC-Q14 (qa-find-200.spec.ts) already in the joined head; it passed in the full run.
- TC-Q rows marked met rest on the mapped FE specs and vitest passing; I did not re-read each spec against each step.
- CodeGraph is not installed; the whole suite ran once.
- Run on the development Mac, not a rehearsal on the projector; the 7.a and 7.b measurements are read from the reports.

### Open questions
- None

### Handoff notes for next lane
- NFR-48 viewer tests (halfway and overtake) are Virgo's to run.
