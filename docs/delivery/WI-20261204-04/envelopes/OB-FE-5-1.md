## Stage return: WI-20261204-04/OB attempt 1

**Verdict:** FAIL
**Brief:** SB-WI-20261204-04-v1 · **Skill:** observer · **Observes:** FE-5.md · **Date:** 2026-12-09T00:00:00Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| OB-01 | S2-high | docs/delivery/WI-20261204-04/batches/batch-4-report.md, "Roles" intro: "Re-renders and checker warnings: W095: 2 render(s)" | R4 contradiction: this line lists only W095, but "For Virgo's review" and envelope FE-5.md (Artifacts) say I150 took four renders and W095 two. The table has no re-render column, so a reader checking AC-FE-07's per-role re-renders gets a wrong count from the one place that should hold it. | List I150 (4 renders) with W095 (2), or add a re-render column | AC-FE-07 |
| OB-02 | S3-medium | docs/delivery/WI-20261204-04/envelopes/FE-5.md, Checks run, AC-FE-07 report row: "python one-liner: every batch 4 id appears..." | Command column names no runnable command; the Brief gives one | Paste the exact command | AC-FE-07 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| docs/delivery/WI-20261204-04/batches/batch-4-report.md | doc | observed; table numbers (25 roles, 131,788 bytes, 5.3 KB average, ranges for (e), (f), (g), (k)) recomputed and agree |
| docs/delivery/WI-20261204-04/envelopes/FE-5.md | doc | observed |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| Report table arithmetic | python3 parse of the Roles table (sum, max, min per column) | 0 | matches the summary rows |
| Rubric F1-F5, R1-R6, S1-S4 | read in full against the Brief | - | one S2, one S3 |

### Acceptance criteria status
None

### Assumptions
- None

### Open questions
- None

### Handoff notes for next lane
- None
