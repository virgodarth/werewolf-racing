# Launch checklist: WI-20261218-01

**Work item:** WI-20261218-01 · **Run:** RUN-WI-20261218-01-20261218T1210
**Risk tier:** trunk · **Flag:** none

Merge-ready is not launched. Each row is closed by a person, with evidence: `done` (what was seen, where),
`n/a` (why) or `waived` (who accepts the risk). Rows are edited only through `run_ledger.py launch --set`.

| ID | Check | Status | Evidence | By |
|---|---|---|---|---|
| L1 | The merged commit runs in the target environment and the main test case passes there | open | | |
| L2 | A person has read the trunk files (package.json, pnpm-lock.yaml, src/arena/arena.ts, e2e/journey-budget.spec.ts) and owns the change | done | recorded at the G4 approval | Virgo |
| L3 | the deployed build's gzipped JS: ≤ 64,213 B (62.7 KB, v2 Q-103) added over 411,341 B at `8c2f911` (DRV-03) | open | | |
| L4 | on the event laptop, one 200-runner race on the 60 s clock with the leader followed: no visible hitch at lead changes; shapes as Virgo ruled (DRV-01, DRV-02) | open | | |
| L5 | on the event laptop, switch tabs mid-race and come back: the race continues on time (DRV-04) | open | | |
| L6 | Exposure step `production build on this Mac (`vite preview`)`: errors and alerts watched before the next step | open | | |
| L7 | Exposure step `the same-sitting gate`: errors and alerts watched before the next step | open | | |
| L8 | Exposure step `deploy`: errors and alerts watched before the next step | open | | |
| L9 | Exposure step `one rehearsal race at 200 runners on the event laptop`: errors and alerts watched before the next step | open | | |
| L10 | Exposure step `the first event`: errors and alerts watched before the next step | open | | |
| L11 | Open S3/S4 findings and the report's follow-ups are in the backlog or dropped with a reason | open | | |
