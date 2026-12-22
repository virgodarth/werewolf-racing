# Launch checklist: WI-20261221-02

**Work item:** WI-20261221-02 · **Run:** RUN-WI-20261221-02-20261222T0057
**Risk tier:** leaf · **Flag:** none

Merge-ready is not launched. Each row is closed by a person, with evidence: `done` (what was seen, where),
`n/a` (why) or `waived` (who accepts the risk). Rows are edited only through `run_ledger.py launch --set`.

| ID | Check | Status | Evidence | By |
|---|---|---|---|---|
| L1 | The merged commit runs in the target environment and the main test case passes there | done | 2026-12-22, this Mac, main at 052418f: QA spec 25 of 25 (TC-01 included), exit 0. Nothing is deployed: the game does not load the sheets | Virgo |
| L2 | pilot board by 2026-12-22, within 1 hour of session time (DRV-03) | done | Build started 00:57 UTC on 2026-12-22; pilot board file written 01:54 UTC, 57 minutes later | Virgo |
| L3 | every gate: `--ledger <g>` exit 0, all `reservedUsd` 0.0, ≤ 6 takes a role (DRV-02); minutes per role ≤ 8 on average in the report (DRV-03) | waived | Met: --ledger pilot, 1, 2, 3 and 4 exit 0, USD 0, at most 6 takes a role. Missed: 8 minutes a role on batch 1 (8.3) and batch 2 (9.7 without stops, 59.9 with); batch 3 is 7.7 without stops, 18.4 with. Virgo accepts the miss: Yes, close it | Virgo |
| L4 | every approval: `check_sheets.py art/concept-sheets --batch <g>` exit 0 (DRV-04, DRV-05) | done | --batch pilot, 1, 2 and 3 exit 0 at 052418f (4, 21, 26 and 25 sheets checked) | Virgo |
| L5 | close: `--totals` exit 0 with missing roles named (DRV-01, DRV-04); `--guard 2af880c` exit 0 (DRV-06) | done | --totals exit 0 with the 120 missing roles named; --guard 2af880c exit 0, both at 052418f | Virgo |
| L6 | Exposure step `pilot`: errors and alerts watched before the next step | n/a | No release, so no errors or alerts to watch. The 4 pilot sheets were shown to Virgo before batch 1 | Virgo |
| L7 | Exposure step `pilot gate`: errors and alerts watched before the next step | n/a | No release, so no errors or alerts to watch. Virgo at the gate: Approve all four | Virgo |
| L8 | Exposure step `batch 1`: errors and alerts watched before the next step | n/a | No release, so no errors or alerts to watch. The 21 batch 1 sheets were shown to Virgo before batch 2 | Virgo |
| L9 | Exposure step `gate 1`: errors and alerts watched before the next step | n/a | No release, so no errors or alerts to watch. Virgo at the gate: Approve, redo N171 | Virgo |
| L10 | Exposure step `…`: errors and alerts watched before the next step | n/a | No release, so no errors or alerts to watch. Batch 2 and its gate. Virgo: Approve all 26 | Virgo |
| L11 | Exposure step `batch 3`: errors and alerts watched before the next step | n/a | No release, so no errors or alerts to watch. The 25 batch 3 sheets were shown to Virgo | Virgo |
| L12 | Exposure step `gate 3`: errors and alerts watched before the next step | n/a | No release, so no errors or alerts to watch. Virgo at the gate: Approve, older V015 | Virgo |
| L13 | Exposure step `close`: errors and alerts watched before the next step | n/a | No release, so no errors or alerts to watch. Virgo ended the drawing: Yes, stop at 75 | Virgo |
| L14 | Open S3/S4 findings and the report's follow-ups are in the backlog or dropped with a reason | done | Backlog left by WI-20261221-02 in docs/discovery/werewolf-chase/handoff.md: 12 review findings kept, 5 other findings dropped with a reason | Virgo |
