# Launch checklist: WI-20261204-01

**Work item:** WI-20261204-01 · **Run:** RUN-WI-20261204-01-20261207T1049
**Risk tier:** trunk · **Flag:** none

Merge-ready is not launched. Each row is closed by a person, with evidence: `done` (what was seen, where),
`n/a` (why) or `waived` (who accepts the risk). Rows are edited only through `run_ledger.py launch --set`.

| ID | Check | Status | Evidence | By |
|---|---|---|---|---|
| L1 | The merged commit runs in the target environment and the main test case passes there | open | | |
| L2 | A person has read the trunk files (src/engine/game.ts, src/engine/winner.ts, src/engine/race.ts, src/engine/clock.ts, src/engine/rng.ts, src/engine/types.ts, src/engine/index.ts, package.json) and owns the change | done | recorded at the G4 approval | Virgo |
| L3 | 10,000 of 10,000 races that are not stopped have exactly one winner (DRV-01) | open | | |
| L4 | every df 7 chi-square (lane and role at 8 runners, 8-role shuffle positions, timeout pick, tie draw) ≤ 18.475, the 200-lane chi-square ≤ 248.33, and the 195-role shuffle table Pearson sum ≤ 38,474.50 (DRV-02, AC-FE-03, AC-FE-10, AC-FE-17, AC-FE-18) | open | | |
| L5 | renamed or permuted names change no race (AC-FE-17 a) | open | | |
| L6 | the real `createGame` meets A-36's timing bounds (AC-FE-19) | open | | |
| L7 | 300 steps × 200 runners median ≤ 16 ms (DRV-06) | open | | |
| L8 | Open S3/S4 findings and the report's follow-ups are in the backlog or dropped with a reason | open | | |
