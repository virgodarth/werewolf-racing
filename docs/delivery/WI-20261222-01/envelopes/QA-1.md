## Stage return: WI-20261222-01/QA attempt 1

**Verdict:** PASS
**Brief:** SB-WI-20261222-01-v1 (v2 cap for AC-FE-24) · **Skill:** playwright-qa-agent · **Date:** 2026-12-23T04:45Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| QA-01 | S4-low | Brief AC-FE-21 proving command | It counts folders in `art/work/staging/christmas`. That folder is empty once the sets move to `public/`, so the command can't be re-run after the move. Checked instead through gate 1's quote ("Approve all 8 (Recommended)", found in handoff.md) and AC-FE-24's checker over `public/` | Word AC-FE-21 as a one-time pre-move check, or point it at `public/` | TC-10 |
| QA-02 | S4-low | FR-187 vs `landscape-gate.md` | FR-187 says the gate shows the 7 views under reduced motion as well; Virgo was shown 7, not 14. The record already says so (d3686ba). Process note, not a product defect | Orchestrator decides whether the 7 reduced-motion shots need showing | TC-04, AC-FE-26 |

No product defects. My own specs had 5 test defects, all fixed in the specs (not the app); listed in test-cases.md §5.

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| `65a84c7` | head SHA | The suite, lane units, art checks, perf and docs ran on 65a84c7. The first runs of the QA picker, tags and landscape specs started at 3142dbc. 3142dbc..65a84c7 changes only README.md, art/README.md, ADR-011, landscape-gate.md, perf/frame-rate-christmas.md and e2e/app-perf.spec.ts: nothing under src/ or public/ |
| docs/delivery/WI-20261222-01/qa/test-cases.md | doc | 11 Brief TCs and 20 TC-Q cases, coverage per AC, gaps, Part 2 changes (§5) |
| docs/delivery/WI-20261222-01/qa/specs/qa-theme-{helpers,picker,art,landscape,tags,fairness}.ts | test | 6 files, 34 tests. They ran from the int worktree's e2e/ and were then removed from it (coordinator: no edits in the int worktree). The repo copy is here |
| docs/delivery/WI-20261222-01/qa/run-report/run-report.md, run-summary.json, junit.xml | report | Whole suite: 266 passed, 0 failed, 0 flaky, 1 skipped (app-perf, run separately as TC-08) |
| docs/delivery/WI-20261222-01/qa/run-report/lane.txt, art.txt, staging.txt | log | FE lane unit proving commands; art and hands-off checks |
| docs/delivery/WI-20261222-01/qa/results.json, tc-report/testcase-report.md, tc-report/testcase-results.xml | report | Non-browser and lane cases: 11 of 11 pass |
| docs/delivery/WI-20261222-01/qa/frame-rate-christmas-qa.md | report | TC-08: seeds 1 to 3, median 120.5 fps, 1% low 106.4 fps |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| install | `pnpm install --frozen-lockfile` (int worktree) | 0 | deps installed |
| QA specs, first run | `playwright test e2e/qa-theme-picker,tags,landscape --workers=2 --trace=off` | 1 | 12 pass; TC-05 reduced fail = test defect (captured while strips loaded) |
| QA specs, after fix | `playwright test e2e/qa-theme-landscape.spec.ts --repeat-each 3` | 0 | 9 of 9 |
| QA art specs | `playwright test e2e/qa-theme-art.spec.ts` | 1 | 9 pass; TC-Q08, Q11, Q15 = test defects |
| QA art specs, after fix | `… -g "TC-Q08\|TC-Q11\|TC-Q15" --repeat-each 2` | 0 | 6 of 6; Q11 e ready 148 ms after the deal, d ready 3.3 s after the pick at 50 Mbps; 780 role strips at load |
| QA fairness | `playwright test e2e/qa-theme-fairness.spec.ts` | 1 | TC-07 seeds 1 to 3 pass; TC-Q20 = test defect (Skip stops on wall-clock time) |
| QA fairness, after fix | `… -g TC-Q20 --repeat-each 2` | 0 | 2 of 2 |
| lane units | AC-FE-01, 03, 04a, 05, 06, 07, 08, 09, 11b, 15, 26 commands; options.test.ts | 0 each | see lane.txt |
| art | AC-FE-20 self-tests; AC-FE-24 chain with `--handoff` main; `--expect outfits/hats` | 0 each | folder 7,053,724 B ≤ 7,100,000 B |
| art staging | AC-FE-22/23 commands over the FE/art worktree's staging dir and public/ | 0 each | staging empty, every set in public/ |
| hands off | AC-FE-25 chain | 0 | ledger 352 = 352 |
| frozen | `git diff --exit-code $(merge-base) -- package.json pnpm-lock.yaml src/engine` | 0 | unchanged |
| typecheck, test, build | `pnpm typecheck`, `pnpm test`, `pnpm build` | 0, 0, 0 | 622 unit tests |
| perf | `PERF=1 PERF_REPORT=… playwright test e2e/app-perf.spec.ts` (headed, GPU, M4 Pro, load ~8) | 0 | NFR-79 PASS |
| whole suite | `run_suite.py . --rerun-failed 1 --skip-preflight -- --workers=2 --trace=off` with HANDOFF set | 0 | 266 / 0 / 0 / 1 skipped, 2824 s, load 8 to 15 |
| gate pack | `ls art/work/landscape-gate/*.png \| wc -l` | 0 | 14 |
| docs | `doc_audit.py art/README.md`, `doc_audit.py README.md` + the AC greps | 0, 0 | info findings only |
| case report | `testcase_report.py results.json --out tc-report` | 0 | 11 of 11 |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| TC-01 | met | qa-theme-picker TC-01 pass; FE `app-setup -g theme` pass in suite; AC-FE-01 units + git grep exit 0 |
| TC-02 | met | qa-theme-art TC-02/TC-Q19 pass (V001 theme, V020 failed→normal, V002 unlisted→normal, one log line each, Normal pick: no art/themes request); FE theme-art.spec pass in suite; AC-FE-03 units exit 0 |
| TC-03 | met | FE `theme-landscape -g normal` pass in suite (7 hashes = merge base); AC-FE-04 a and AC-FE-09 exit 0 |
| TC-04 | met | AC-FE-05, 06, 15, 26 units exit 0; gate spec pass, 14 PNGs; qa TC-04 pass (data-scene-theme christmas then normal; captures differ); landscape gate approved (all 4 parts) |
| TC-05 | met | AC-FE-07 unit + grep exit 0; qa TC-05 both modes pass ×3; FE `-g reduced` pass in suite |
| TC-06 | met | qa TC-06 (data-rim; 1px solid rgb(201,195,238) on tag and find row) and TC-Q12 pass; contrast and ring units exit 0; FE `journey-tags -g rim` pass |
| TC-07 | met | qa TC-07 seeds 1 to 3: identical call and hash logs, Normal vs Christmas; FE journey-fairness (10 seeds) and budget specs pass; seam.test exit 0 |
| TC-08 | met | frame-rate-christmas-qa.md: 3 seeds, median 120.5, 1% low 106.4 |
| TC-09 | met | AC-FE-24 and AC-FE-25 chains exit 0; gates.md quotes match Virgo's answers in handoff.md |
| TC-10 | met | 4 self-tests and the checkers exit 0; AC-FE-21 checked through its gate record (QA-01) |
| TC-11 | met | frozen diff, install, typecheck, test, build exit 0; whole suite exit 0; both doc audits exit 0 |
| TC-Q01 to TC-Q04, Q16, Q18 | met | qa-theme-picker pass (Q03 also options.test.ts exit 0) |
| TC-Q05 to TC-Q11, Q14, Q15, Q19 | met | qa-theme-art pass (Q08, Q11, Q15 after test fixes, ×2) |
| TC-Q12 | met | qa-theme-tags pass |
| TC-Q13 | met | folded into TC-05 (snow moves without reduced motion) |
| TC-Q17 | met | themes.test.ts -t AC-FE-01 exit 0 |
| TC-Q20 | met | qa-theme-fairness TC-Q20 pass ×2 (finishers and places identical) |

### Assumptions
- QA specs stay in the main checkout under `docs/delivery/WI-20261222-01/qa/specs/`. They ran from the int worktree's `e2e/` and were removed afterwards, per the coordinator ("don't edit app code there"). Step 6's move into `e2e/` waits for the orchestrator.
- Not committed. The main checkout is on `main`, and R-021 allows commits only on a lane's own feat/* branch; the int branch belongs to the orchestrator. R-006 holds.
- `run_suite.py --skip-preflight`: the project's config starts its own `vite preview` on 127.0.0.1:4173 (`reuseExistingServer: false`), so a separate server would clash. The config's baseURL was used, not localhost:4173.
- The perf report was written to qa/ (frame-rate-christmas-qa.md), so FE's AC-FE-13 file in the worktree stays as it is.
- The art venv is the main checkout's `.venv-art`. The worktree has none.
- The machine was not quiet: load average 7 to 15 during the suite and the perf run. Both still passed.

### Open questions
- QA-02: should Virgo also see the 7 reduced-motion landscape shots that FR-187 names? (non-blocking)

### Handoff notes for next lane
- When the QA specs move into `e2e/`, they add about 6 minutes to the suite (TC-Q11 holds 30 s by design; TC-Q20 takes 76 s).
- L4 to L6 launch checks (live Pages index request, closing report, Virgo's race on the event machine) are not QA's to run.
