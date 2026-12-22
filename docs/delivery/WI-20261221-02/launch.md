# Launch checklist: WI-20261221-02

**Work item:** WI-20261221-02 · **Run:** RUN-WI-20261221-02-20261222T0057
**Risk tier:** leaf · **Flag:** none

Merge-ready is not launched. Each row is closed by a person, with evidence: `done` (what was seen, where),
`n/a` (why) or `waived` (who accepts the risk). Rows are edited only through `run_ledger.py launch --set`.

| ID | Check | Status | Evidence | By |
|---|---|---|---|---|
| L1 | The merged commit runs in the target environment and the main test case passes there | open | | |
| L2 | pilot board by 2026-12-22, within 1 hour of session time (DRV-03) | open | | |
| L3 | every gate: `--ledger <g>` exit 0, all `reservedUsd` 0.0, ≤ 6 takes a role (DRV-02); minutes per role ≤ 8 on average in the report (DRV-03) | open | | |
| L4 | every approval: `check_sheets.py art/concept-sheets --batch <g>` exit 0 (DRV-04, DRV-05) | open | | |
| L5 | close: `--totals` exit 0 with missing roles named (DRV-01, DRV-04); `--guard 2af880c` exit 0 (DRV-06) | open | | |
| L6 | Exposure step `pilot`: errors and alerts watched before the next step | open | | |
| L7 | Exposure step `pilot gate`: errors and alerts watched before the next step | open | | |
| L8 | Exposure step `batch 1`: errors and alerts watched before the next step | open | | |
| L9 | Exposure step `gate 1`: errors and alerts watched before the next step | open | | |
| L10 | Exposure step `…`: errors and alerts watched before the next step | open | | |
| L11 | Exposure step `batch 3`: errors and alerts watched before the next step | open | | |
| L12 | Exposure step `gate 3`: errors and alerts watched before the next step | open | | |
| L13 | Exposure step `close`: errors and alerts watched before the next step | open | | |
| L14 | Open S3/S4 findings and the report's follow-ups are in the backlog or dropped with a reason | open | | |
