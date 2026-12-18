## Stage return: WI-20261211-01/QA attempt 2

**Verdict:** FAIL
**Brief:** SB-WI-20261211-01-v5 · **Skill:** playwright-qa-agent · **Date:** 2026-12-18T04:10:00Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| QA-01 | S3-medium | README.md | No "## The race as a journey" section on this head (grep exit 1); official/unofficial counts equal (2/2). The DC branch `feat/WI-20261211-01-dc` is not in the QA base | DC lane to merge, then re-run the three AC-DC-01 checks (owner DC) | TC-16, AC-DC-01 |
| QA-02 | S3-medium | e2e/app-cycles.spec.ts:8, :57; e2e/arena-cycles.spec.ts:31 | Heap-growth bound (cycle 20 <= 1.1 x cycle 10) failed in the full run (113 MB vs 79 MB; 64 MB vs 49 MB), passed 3/3 on the rerun. Machine load average was about 10 (reviewers running). Environment-sensitive tests from WI-04, not this item's ACs; not a product defect on evidence, but `pnpm e2e` did not exit 0 on the first pass | Re-run on an idle machine; if it recurs, FE to look at heap growth | AC-FE-15 d |
| QA-03 | S3-medium | vitest | `restart-replay.test.ts` timed out (5 s) and `inv1.test.ts` bound (98 s vs 90 s) failed once under load; both passed alone, and the full `vitest run` passed 585/585 later | None; load-sensitive | AC-FE-15 d |
| QA-04 | S4-low | NFR-48 | Viewer tests NOT RUN (Virgo) in both reports; QA cannot run them | Virgo | TC-15 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| head SHA 27c59b0 (branch feat/WI-20261211-01-qa, cut from af5e4e0 plus one QA commit) | ref | no orchestrator SHA/base URL message arrived; used the branch tip and the config's own vite preview on 127.0.0.1:4173 |
| /Users/devvirgo/Workspace/primetech/werewolf-racing/.claude/worktrees/wi11-qa/e2e/qa-find-200.spec.ts | spec | TC-10, TC-Q14 at 200 runners; 8 passed; committed 27c59b0 |
| /private/tmp/claude-502/s/159076886364/scratchpad/run-report/run-report.md | report | full suite: 229 passed, 3 failed, 1 skipped (233); rerun-1: 3/3 passed; 5447 s |
| /private/tmp/claude-502/s/159076886364/scratchpad/tc-report/testcase-report.md, testcase-results.xml | report, JUnit | 58/62 passed |
| worktree test-results/ | traces, screenshots | retain-on-failure |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| install | `pnpm install --frozen-lockfile` | 0 | ok |
| typecheck | `pnpm typecheck` | 0 | ok |
| unit, first | `pnpm test` | 1 | 2 load-sensitive failures (QA-03) |
| unit, alone | `vitest run restart-replay inv1` | 0 | 5 passed |
| unit, full | `pnpm exec vitest run` | 0 | 62 files, 585 tests |
| T-QA-01 | `playwright test e2e/qa-find-200.spec.ts` | 0 | 8 passed; commit 27c59b0 |
| full suite | `run_suite.py . --skip-preflight --rerun-failed 1` | 1 | 229 passed, 3 failed (QA-02), 1 skipped; rerun 3/3 passed |
| 7.a/7.b report greps | grep NFR-40, NFR-48 halfway | 0 | PASS lines present |
| package/lock/public vs main | `git diff main -- ...` | 0 | empty |
| README | grep heading | 1 | missing (QA-01) |
| design spec | numstat deleted lines | 0 | 0 |
| doc_audit | `doc_audit.py README.md` | 0 | 0 errors, 40 info |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| TC-01 | met | vitest 585 passed (exit 0) and journey/e2e specs passed in the full suite (229 passed) |
| TC-02 | met | vitest 585 passed (exit 0) and journey/e2e specs passed in the full suite (229 passed) |
| TC-03 | met | vitest 585 passed (exit 0) and journey/e2e specs passed in the full suite (229 passed) |
| TC-04 | met | report greps exit 0: NFR-40 PASS, Lead frames PASS, NFR-48 halfway NOT RUN (Virgo, 2026-12-17); QA did not re-run measure-7a |
| TC-05 | met | vitest 585 passed (exit 0) and journey/e2e specs passed in the full suite (229 passed) |
| TC-06 | met | vitest 585 passed (exit 0) and journey/e2e specs passed in the full suite (229 passed) |
| TC-07 | met | vitest 585 passed (exit 0) and journey/e2e specs passed in the full suite (229 passed) |
| TC-08 | met | vitest 585 passed (exit 0) and journey/e2e specs passed in the full suite (229 passed) |
| TC-09 | met | vitest 585 passed (exit 0) and journey/e2e specs passed in the full suite (229 passed) |
| TC-10 | met | vitest 585 passed (exit 0) and journey/e2e specs passed in the full suite (229 passed) |
| TC-11 | met | vitest 585 passed (exit 0) and journey/e2e specs passed in the full suite (229 passed) |
| TC-12 | met | vitest 585 passed (exit 0) and journey/e2e specs passed in the full suite (229 passed) |
| TC-13 | met | vitest 585 passed (exit 0) and journey/e2e specs passed in the full suite (229 passed) |
| TC-14 | met | vitest 585 passed (exit 0) and journey/e2e specs passed in the full suite (229 passed) |
| TC-15 | not met | NFR-48 NOT RUN (Virgo); measure-7a.mjs --full not re-run by QA; first `pnpm e2e` not exit 0 (QA-02); package/lock/public diff empty, journey-budget.spec passed |
| TC-16 | not met | QA-01: README section missing on this head; design spec 0 deleted lines |
| TC-17 | met | vitest 585 passed (exit 0) and journey/e2e specs passed in the full suite (229 passed) |
| TC-18 | met | journey-tags.spec dense frame passed (0 overlaps, count reported); fps clause from the 7.b report, not re-measured |
| TC-19 | met | vitest 585 passed (exit 0) and journey/e2e specs passed in the full suite (229 passed) |
| TC-20 | met | vitest 585 passed (exit 0) and journey/e2e specs passed in the full suite (229 passed) |
| TC-21 | met | vitest 585 passed (exit 0) and journey/e2e specs passed in the full suite (229 passed) |
| TC-Q01 | met | mapped vitest/e2e spec passed on this head |
| TC-Q02 | met | mapped vitest/e2e spec passed on this head |
| TC-Q03 | met | mapped vitest/e2e spec passed on this head |
| TC-Q04 | met | mapped vitest/e2e spec passed on this head |
| TC-Q05 | met | mapped vitest/e2e spec passed on this head |
| TC-Q06 | met | mapped vitest/e2e spec passed on this head |
| TC-Q07 | met | mapped vitest/e2e spec passed on this head |
| TC-Q08 | met | mapped vitest/e2e spec passed on this head |
| TC-Q09 | met | mapped vitest/e2e spec passed on this head |
| TC-Q10 | met | mapped vitest/e2e spec passed on this head |
| TC-Q11 | met | mapped vitest/e2e spec passed on this head |
| TC-Q12 | met | mapped vitest/e2e spec passed on this head |
| TC-Q13 | met | mapped vitest/e2e spec passed on this head |
| TC-Q14 | met | mapped vitest/e2e spec passed on this head |
| TC-Q15 | met | mapped vitest/e2e spec passed on this head |
| TC-Q16 | met | mapped vitest/e2e spec passed on this head |
| TC-Q17 | met | mapped vitest/e2e spec passed on this head |
| TC-Q18 | met | mapped vitest/e2e spec passed on this head |
| TC-Q19 | met | mapped vitest/e2e spec passed on this head |
| TC-Q20 | met | mapped vitest/e2e spec passed on this head |
| TC-Q21 | met | mapped vitest/e2e spec passed on this head |
| TC-Q22 | met | mapped vitest/e2e spec passed on this head |
| TC-Q23 | met | mapped vitest/e2e spec passed on this head |
| TC-Q24 | met | mapped vitest/e2e spec passed on this head |
| TC-Q25 | met | mapped vitest/e2e spec passed on this head |
| TC-Q26 | met | mapped vitest/e2e spec passed on this head |
| TC-Q27 | met | mapped vitest/e2e spec passed on this head |
| TC-Q28 | met | mapped vitest/e2e spec passed on this head |
| TC-Q29 | met | mapped vitest/e2e spec passed on this head |
| TC-Q30 | met | mapped vitest/e2e spec passed on this head |
| TC-Q31 | met | mapped vitest/e2e spec passed on this head |
| TC-Q32 | met | mapped vitest/e2e spec passed on this head |
| TC-Q33 | met | mapped vitest/e2e spec passed on this head |
| TC-Q34 | met | mapped vitest/e2e spec passed on this head |
| TC-Q35 | met | mapped vitest/e2e spec passed on this head |
| TC-Q36 | n/a | manual: baseline in 7.b report (91-97% per FE); not re-measured by QA |
| TC-Q37 | met | mapped vitest/e2e spec passed on this head |
| TC-Q38 | met | mapped vitest/e2e spec passed on this head |
| TC-Q39 | met | mapped vitest/e2e spec passed on this head |
| TC-Q40 | n/a | manual: tab visibility not drivable headless; not executed |
| TC-Q41 | met | mapped vitest/e2e spec passed on this head |

### Assumptions
- No Part 2 message with a base URL or SHA arrived; I used the branch tip 27c59b0 and the config's own `vite preview` (port 4173, `reuseExistingServer: false`), so `run_suite.py` ran with `--skip-preflight`.
- The FE lane's own e2e specs (journey-*.spec.ts, arena-find.spec.ts) already cover the drafted specs, which used assumed test IDs (`find-option`, `header-location`...) that do not exist in the build. I did not move those drafts; only the 200-runner find cases were ported, with real IDs. TC and TC-Q rows marked met rest on the FE specs and vitest passing; I did not re-read each spec against each TC-Q step.
- CodeGraph is not installed, so no affected-first run; the whole suite ran once.
- Run on a loaded machine (load average about 10), not the reference Mac; headed 7.a/7.b measurements were taken from the committed reports, not repeated.
- Skipped test: 1 (PERF only, as FE-8 notes).

### Open questions
- None

### Handoff notes for next lane
- DC must land README "The race as a journey" before AC-DC-01 can pass (QA-01).
- Re-run `app-cycles.spec.ts` and `arena-cycles.spec.ts` on an idle machine to settle QA-02.
- Virgo's NFR-48 viewer tests remain NOT RUN.
