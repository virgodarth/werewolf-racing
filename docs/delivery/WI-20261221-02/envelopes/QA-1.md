## Stage return: WI-20261221-02/QA attempt 1

**Verdict:** FAIL
**Brief:** SB-WI-20261221-02-v2 · **Skill:** playwright-qa-agent · **Date:** 2026-12-22T12:00Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| QA-01 | S3-medium | docs/delivery/WI-20261221-02/batches/batch-2-report.md, batch-3-report.md | Minutes per role do not follow A-535: ledger gives 59.9 and 18.4 (9.7 and 7.7 without the quota and tool stops) against 4.8 and 7.3 in the tables; NFR-71 allows 8 and only batch 1 is ruled | State the A-535 figures in both reports, or record a ruling (owner: FE or orchestrator) | TC-Q24 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| 2af880c plus working tree | head | uncommitted |
| docs/delivery/WI-20261221-02/qa/test-cases.md | doc | version 2 and rulings; TC-Q28 added |
| docs/delivery/WI-20261221-02/qa/specs/sheet_cases.py | test | uncommitted; fixture fixed, TC-Q28 and two edge cases added |
| docs/delivery/WI-20261221-02/qa/run-report.md | doc | one row per case |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| spec | .venv-art/bin/python docs/delivery/WI-20261221-02/qa/specs/sheet_cases.py -v | 0 | 25 tests OK |
| self-test | .venv-art/bin/python tools/art/sheet_prompt.py --self-test | 0 | PASS |
| self-test | .venv-art/bin/python tools/art/check_sheets.py --self-test | 0 | PASS |
| self-test | .venv-art/bin/python tools/art/sheet_board.py --self-test | 0 | PASS |
| preflight | .venv-art/bin/python tools/art/check_sheets.py --preflight | 0 | 14.8 GiB free |
| totals | .venv-art/bin/python tools/art/check_sheets.py --totals | 0 | 75 approved, 120 missing, 26167868 bytes |
| all sheets | .venv-art/bin/python tools/art/check_sheets.py art/concept-sheets --all | 0 | 75 checked |
| guard | .venv-art/bin/python tools/art/check_sheets.py --guard 2af880c | 0 | 198 paths, all allowed |
| README | grep -q '^## Christmas concept sheets$' art/README.md && doc_audit.py art/README.md | 0 | 6 info only |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| TC-01 | met | spec 0; template read |
| TC-02 | met | spec 0 |
| TC-03 | met | spec 0 |
| TC-04 | met | spec 0; self-tests 0 |
| TC-05 | met | check_sheets self-test 0; code read |
| TC-06 | met | spec 0 |
| TC-07 | met | spec 0; 75 real sheets checked |
| TC-08 | met | sheet_board self-test 0; board PNG read |
| TC-09 | met | preflight, ledger pilot, grep 4, batch pilot: 0 |
| TC-10 | met | N171: ledger rows and prompt hash, script 0 |
| TC-11 | met | totals, all, guard: 0 |
| TC-12 | met | grep 0; doc_audit 0 |
| TC-Q01 | met | qa/run-report.md |
| TC-Q02 | met | qa/run-report.md |
| TC-Q03 | met | qa/run-report.md |
| TC-Q04 | met | qa/run-report.md |
| TC-Q05 | met | qa/run-report.md |
| TC-Q06 | met | qa/run-report.md |
| TC-Q07 | met | qa/run-report.md |
| TC-Q08 | met | qa/run-report.md |
| TC-Q09 | met | qa/run-report.md |
| TC-Q10 | met | qa/run-report.md |
| TC-Q11 | met | qa/run-report.md |
| TC-Q12 | met | qa/run-report.md |
| TC-Q13 | met | qa/run-report.md |
| TC-Q14 | met | qa/run-report.md |
| TC-Q15 | met | qa/run-report.md |
| TC-Q16 | met | qa/run-report.md |
| TC-Q17 | met | qa/run-report.md |
| TC-Q18 | met | qa/run-report.md |
| TC-Q19 | met | qa/run-report.md |
| TC-Q20 | met | qa/run-report.md |
| TC-Q21 | met | qa/run-report.md |
| TC-Q22 | met | qa/run-report.md |
| TC-Q23 | met | qa/run-report.md |
| TC-Q24 | not met | QA-01 |
| TC-Q25 | met | qa/run-report.md |
| TC-Q26 | met | qa/run-report.md |
| TC-Q27 | met | qa/run-report.md |
| TC-Q28 | met | qa/run-report.md |

### Assumptions
- Specs are one Python script, not Playwright files: there is no browser. run_suite.py, testcase_report.py and results JSON were not used, per the override.
- Delivery mode, no sub-agents: the report had no observer pass.
- TC-Q25 read this project's session transcripts for the six gate quotes and their times only.
- V015's picks file was changed after the gate to p1-t2 on Virgo's "older V015"; treated as within ruling G-02.
- TC-Q26 rests on Virgo's gate answers; QA did not judge the pictures.
- The fixture failure (4 of 22) was taken from the task; not re-run before the fix.

### Open questions
- None

### Handoff notes for next lane
- QA-01 needs only a report line or a ruling; a re-run is TC-Q24 alone. No code change.
