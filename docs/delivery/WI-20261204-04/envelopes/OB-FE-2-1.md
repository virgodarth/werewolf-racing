## Stage return: WI-20261204-04/OB attempt 1

**Verdict:** FAIL
**Brief:** SB-WI-20261204-04-v1 · **Skill:** observer · **Observes:** FE-2.md · **Date:** 2026-12-08T15:50:03Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| OB-01 | S2-high | batches/batch-1-report.md, "For Virgo's review" (and FE-2.md Open questions) | The gate asks Virgo to confirm the A-97 numbers (c), (f), (g), (k), but the report shows no measured values for them. Brief A-97: "The batch 1 report shows how its 25 roles measure". Only "Clause (k): no lookalike warning" appears | Add one small table of the batch's measured range per clause (c), (f), (g), (k) | AC-FE-07 |
| OB-02 | S3-medium | batches/batch-1-report.md, first screen (Status line) | First screen says the sheet is ready for the gate but not what Virgo decides (approve, retakes, A-97 numbers); that sits only in the last section | Add the decision to the Status line | AC-FE-07 |
| OB-03 | S3-medium | batches/batch-1-report.md, Roles table, "Re-renders" column | Value 1 for 20 roles, 2 for V002, defined as "renders of that role": a reader cannot tell if 1 means no re-render | Rename to "Renders" or show 0 for none | AC-FE-07 |
| OB-04 | S3-medium | batches/batch-1-report.md, Roles table, "Minutes" column and Time line | "about 0.4 (batch average)" repeats 21 times and restates the Time line | State once in the Time line; use "-" in rows | AC-FE-07 |
| OB-05 | S3-medium | envelopes/FE-2.md, Checks run, T-FE-11 and T-FE-12 Result | Result reads "no commit (CLAUDE.md)" and "no commit": not a result | Write the actual result, e.g. self-test passed | AC-FE-10 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| docs/delivery/WI-20261204-04/envelopes/FE-2.md | doc | observed |
| docs/delivery/WI-20261204-04/batches/batch-1-report.md | doc | observed; byte total 139,090 and the QA values spot-checked against staging provenance (V004, V002) agree |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| Byte sum | python3 sum of Roles table WebP column | 0 | 139,090, matches report |
| Plugin QA spot check | read provenance.json plugin_qa for V004, V002 | 0 | matches report |

### Acceptance criteria status
None

### Assumptions
- None

### Open questions
- None

### Handoff notes for next lane
- None
