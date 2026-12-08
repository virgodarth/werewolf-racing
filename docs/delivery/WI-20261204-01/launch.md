# Launch checklist: WI-20261204-01

**Work item:** WI-20261204-01 · **Run:** RUN-WI-20261204-01-20261207T1049
**Risk tier:** trunk · **Flag:** none

Merge-ready is not launched. Each row is closed by a person, with evidence: `done` (what was seen, where),
`n/a` (why) or `waived` (who accepts the risk). Rows are edited only through `run_ledger.py launch --set`.

| ID | Check | Status | Evidence | By |
|---|---|---|---|---|
| L1 | The merged commit runs in the target environment and the main test case passes there | open | | |
| L2 | A person has read the trunk files (src/engine/game.ts, src/engine/winner.ts, src/engine/race.ts, src/engine/clock.ts, src/engine/rng.ts, src/engine/types.ts, src/engine/index.ts, package.json) and owns the change | done | recorded at the G4 approval | Virgo |
| L3 | 10,000 of 10,000 races that are not stopped have exactly one winner (DRV-01) | done | AC-FE-09: 10,000/10,000 races exactly one winner on Node 22, 24 and 26 (evidence/launch-*.log, main 64e5a9b engine code, Node 22.23.5/24.23.0/26.14.0, 2026-12-08) | Virgo |
| L4 | every df 7 chi-square (lane and role at 8 runners, 8-role shuffle positions, timeout pick, tie draw) ≤ 18.475, the 200-lane chi-square ≤ 248.33, and the 195-role shuffle table Pearson sum ≤ 38,474.50 (DRV-02, AC-FE-03, AC-FE-10, AC-FE-17, AC-FE-18) | done | 8-item positions max 17.34; 195x195 37,977.7 (≤38,474.5); 8-runner lane 2.69, role 4.45; 200-lane 226.4 (≤248.33); timeout 7.82; tie 8.80 (≤18.475) (evidence/launch-*.log, main 64e5a9b engine code, Node 22.23.5/24.23.0/26.14.0, 2026-12-08) | Virgo |
| L5 | renamed or permuted names change no race (AC-FE-17 a) | done | AC-FE-17 a: seeds 0-999 renamed/permuted names leave deal, steps and winner lane unchanged (evidence/launch-*.log, main 64e5a9b engine code, Node 22.23.5/24.23.0/26.14.0, 2026-12-08) | Virgo |
| L6 | the real `createGame` meets A-36's timing bounds (AC-FE-19) | done | AC-FE-19: first crossing 1 runner 18.66-21.72 s, 200 runners 18.36-19.10 s, identical on all three Node versions (evidence/launch-*.log, main 64e5a9b engine code, Node 22.23.5/24.23.0/26.14.0, 2026-12-08) | Virgo |
| L7 | 300 steps × 200 runners median ≤ 16 ms (DRV-06) | done | AC-FE-15: 300 steps x 200 runners median 0.236-0.267 ms (≤16 ms) (evidence/launch-*.log, main 64e5a9b engine code, Node 22.23.5/24.23.0/26.14.0, 2026-12-08) | Virgo |
| L8 | Open S3/S4 findings and the report's follow-ups are in the backlog or dropped with a reason | done | No S1-S4 finding open. Report §7 follow-ups backlogged as FU-01 to FU-04 in docs/discovery/werewolf-chase/handoff.md; Node 22/24 item closed by L3-L7 evidence | Virgo |
