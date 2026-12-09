## Stage return: WI-20261204-04/OB attempt 2

**Verdict:** FAIL
**Brief:** SB-WI-20261204-04-v1 · **Skill:** observer · **Observes:** FE-2.md · **Date:** 2026-12-08T15:51:34Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| OB-06 | S2-high | batches/batch-1-report.md, "Note on (k)" vs Roles table column "(k) nearest, bits" | Note says unrelated characters land "11 to 14 bits" from their nearest example; the table holds 15, 16, 17 and 18 bits for 10 roles (e.g. V001 17, N173 18, N176 18) | Correct the range to 11 to 18, re-check the margin wording | AC-FE-07 |
| OB-07 | S3-medium | docs/delivery/WI-20261204-04/envelopes/FE-2.md (repo copy), Checks run T-FE-11 and T-FE-12 Result | The repo copy still reads "no commit (CLAUDE.md)" and "no commit". The inbox copy of FE-2.md has the fixed results, so the two copies differ | Sync the repo copy with the inbox copy |  AC-FE-10 |

Closed from round 1: OB-01 (measured table present; per-column ranges checked against the Roles table: (e) 51.0 to 72.6, (f) 4.0%, (g) 0.72 to 0.89, (k) min 11 all agree), OB-02, OB-03, OB-04, OB-05 (in the inbox copy). Byte total 139,090 still matches.

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261204-04-20261208T0723/FE-2.md | doc | observed (inbox copy, updated) |
| docs/delivery/WI-20261204-04/batches/batch-1-report.md | doc | observed |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| Table vs summary ranges | read and compare the report's summary table with the Roles rows | 0 | (e), (f), (g) agree; (k) note disagrees (OB-06) |
| Envelope copies | diff inbox FE-2.md and repo FE-2.md | 1 | only the T-FE-11 and T-FE-12 Result cells differ |

### Acceptance criteria status
None

### Assumptions
- None

### Open questions
- None

### Handoff notes for next lane
- None
