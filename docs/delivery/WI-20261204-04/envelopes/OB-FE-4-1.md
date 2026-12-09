## Stage return: WI-20261204-04/OB attempt 1

**Verdict:** FAIL
**Brief:** SB-WI-20261204-04-v1 · **Skill:** observer · **Observes:** FE-4.md · **Date:** 2026-12-08T16:45:21Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| OB-01 | S2-high | envelopes/FE-4.md, Acceptance criteria status, AC-FE-06 and AC-FE-07 rows | Rows say "waits for gate 2" and "gate 2 is Virgo's". Gates pilot, 1 and 2 are already in batches.json (2026-12-08T16:15Z), and the open question and batch-3-report.md say batch 3 waits for its gate (gate 3). Reader would wait on the wrong gate. | Change both rows to gate 3 | AC-FE-06, AC-FE-07 |
| OB-02 | S3-medium | batches/batch-3-report.md, Time line and Roles table | AC-FE-07 asks for minutes per role; the report gives none ("not split per role"). It states the gap, but the table has no minutes column. | Add a minutes column or mark it as a stated deviation | AC-FE-07 |
| OB-03 | S3-medium | batches/batch-3-report.md, Note on (k) | "sits only 1 bits below" is ungrammatical. | "1 bit" | AC-FE-07 |
| OB-04 | S3-medium | batches/batch-3-report.md, first-screen Status line | Decision (3) names (c), (f), (g), (k) but gives no hint of which measured values to judge; reader must scroll to the table. | Point to the section by name ("see Checker numbers measured") | AC-FE-07 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| docs/delivery/WI-20261204-04/envelopes/FE-4.md | doc | observed |
| docs/delivery/WI-20261204-04/batches/batch-3-report.md | doc | observed; its byte total (131,136), 5.2 KB mean, 25 rows and ranges for (e), (f), (g), (k) were recomputed and agree |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| Byte total and mean | python3 sum over the Roles table | 0 | 131,136 and 5,245 match the report |
| Gate state | read art/batches/batches.json | 0 | gates: pilot, 1, 2 |

### Acceptance criteria status
None

### Assumptions
- The Brief source of truth is v2 (the documents cite SB-...-v2); the Brief field above is kept as given.

### Open questions
- None

### Handoff notes for next lane
- Fix OB-01 (and optionally OB-02 to OB-04), then re-observe.
