# Launch checklist: WI-20261204-02

**Work item:** WI-20261204-02 · **Run:** RUN-WI-20261204-02-20261209T0502
**Risk tier:** trunk · **Flag:** none

Merge-ready is not launched. Each row is closed by a person, with evidence: `done` (what was seen, where),
`n/a` (why) or `waived` (who accepts the risk). Rows are edited only through `run_ledger.py launch --set`.

| ID | Check | Status | Evidence | By |
|---|---|---|---|---|
| L1 | The merged commit runs in the target environment and the main test case passes there | open | | |
| L2 | A person has read the trunk files (package.json, package-lock.json, vite.config.ts, src/arena/index.ts, src/arena/arena.ts) and owns the change | done | recorded at the G4 approval | Virgo |
| L3 | median ≥ 55 fps and 1% low ≥ 45 fps on the reference desktop, 200 runners, 60 s race (DRV-01) | open | | |
| L4 | median ≥ 30 fps on the reference phone (DRV-02) | open | | |
| L5 | peak texture bytes ≤ 64 MB on the reference phone (DRV-03) | open | | |
| L6 | initial download ≤ 15 MB and art ≤ 15 MB (DRV-04) | open | | |
| L7 | `package-lock.json` read by Virgo before the first deployment (FU-02) | open | | |
| L8 | if gate decision 5 keeps the harness deployed: one role checked in the deployed harness, which closes WI-04 launch row L1, and the engine running there, which closes WI-01 L1. If it does not: this row is `n/a` here, and L1 of WI-01, WI-04 and this WI closes when WI-03's deployed app runs a race with one role checked | open | | |
| L9 | Exposure step `harness on this Mac`: errors and alerts watched before the next step | open | | |
| L10 | Exposure step `harness on the reference phone over the local network`: errors and alerts watched before the next step | open | | |
| L11 | Exposure step `Task 3.a gate`: errors and alerts watched before the next step | open | | |
| L12 | Exposure step `full arena in the harness`: errors and alerts watched before the next step | open | | |
| L13 | Exposure step `deployed harness on GitHub Pages, only if gate decision 5 keeps it in the deployed build`: errors and alerts watched before the next step | open | | |
| L14 | Exposure step `mounted by WI-03 in the deployed app`: errors and alerts watched before the next step | open | | |
| L15 | Open S3/S4 findings and the report's follow-ups are in the backlog or dropped with a reason | open | | |
