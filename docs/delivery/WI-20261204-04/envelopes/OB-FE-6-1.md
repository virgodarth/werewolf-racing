## Stage return: WI-20261204-04/OB attempt 1

**Verdict:** FAIL
**Brief:** SB-WI-20261204-04-v1 · **Skill:** observer · **Observes:** FE-6.md · **Date:** 2026-12-09T00:50:00Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| OB-01 | S2-high | docs/delivery/WI-20261204-04/batches/batch-5-report.md, "For Virgo's review", bullets 1 and 2 | The same bullet ("Concepts: the 25 new concepts are in `art/concepts/visual-concepts.json`.") appears twice (R3) | Delete one copy | AC-FE-07 |
| OB-02 | S2-high | docs/delivery/WI-20261204-04/batches/batch-5-report.md, "For Virgo's review", last two bullets ("Lookalikes") | Two near-identical Lookalikes bullets; the second drops "the same character in a new pose" wording and repeats the first (R3) | Keep one, delete the other | AC-FE-07 |
| OB-03 | S3-medium | docs/delivery/WI-20261204-04/envelopes/FE-6.md, Open questions; batch-5-report.md header | "A-97", "A-102" and "provisional checker numbers (A-97)" are used without a pointer to where they are defined (R2) | Add "(Brief section 4)" or one-line definition once | AC-FE-07 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| docs/delivery/WI-20261204-04/batches/batch-5-report.md | doc | observed; first screen states the gate decisions, the checker result and the bytes; table figures cross-checked (byte sum 132,066 over 25 rows matches; ranges in the A-97 table match the role rows) |
| docs/delivery/WI-20261204-04/envelopes/FE-6.md | doc | observed; consistent with the report (re-render counts, 25 of 25, ids present) |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| Byte sum of role rows | grep and awk over batch-5-report.md role table | 0 | 25 rows, 132066, matches the header |
| Brief version | head of solution-brief.md | 0 | v2 (envelope and report say v2; the stage template's v1 is not the live Brief) |

### Acceptance criteria status
None

### Assumptions
- None

### Open questions
- None

### Handoff notes for next lane
- FE: remove the duplicated bullets (OB-01, OB-02) in the report, then re-observe.
