## Stage return: WI-20261221-02/OB attempt 1

**Verdict:** FAIL
**Brief:** SB-WI-20261221-02-v2 · **Skill:** observer · **Observes:** FE-14.md · **Date:** 2026-12-22T11:43:21Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| OB-01 | S2-high | docs/delivery/WI-20261221-02/batches/closing-report.md, "Not proven", line 13: "We recognised no copy." | The source's qualifier is dropped. batch-1-report.md "What was checked" says "apart from the two general likenesses named above" (The Thing N175, a common hooded-face design; Nosferatu I135, the classic film vampire). Both sheets are approved, and the reader is led to think no likeness was noted | Restore the exception and name the two roles | AC-FE-06 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| docs/delivery/WI-20261221-02/batches/closing-report.md | doc | observed; one S2 |
| docs/delivery/WI-20261221-02/batches/batch-4-wording.md | doc | observed; no finding |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| ids, names, factions, counts | .venv-art/bin/python -I script: closing-report.md against gates.json and role-roster-195.json | 0 | 75 approved and 120 missing match; no name, faction or group-count mismatch; 26167868 bytes; 75 provenance files |
| calls, pictures, failures, cost | .venv-art/bin/python -I script over .forge/ledger.jsonl | 0 | per gate 10/10/0, 34/34/0, 53/52/1, 54/49/5, 6/3/3; total 157/148/9; $0 |
| batch 4 wording rows | same scripts against batches.json and the ledger | 0 | 25 rows equal batch 4; names match; 3 drawn, 3 failed, 19 not started |
| quotes | grep handoff.md and gates.json | 0 | all quotes match |
| arrow counts and flaws | grep and read of the pilot and batch reports | 0 | counts match; OB-01 is the one mismatch found |
| RATE_LIMIT code | grep envelopes/FE-13.md | 0 | source is the FE-13 envelope; no job.json for the three failed takes |

### Acceptance criteria status
None

### Assumptions
- The prompt wording cells in batch-4-wording.md are prompt text (config), so their prose and visual details were not judged or checked against sprites or concepts.

### Open questions
- None

### Handoff notes for next lane
- No image was opened; flaws visible only on the sheets were not rechecked.
