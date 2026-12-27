# Launch checklist: WI-20261223-03

**Work item:** WI-20261223-03 · **Run:** RUN-WI-20261223-03-20261223T1420
**Risk tier:** trunk · **Flag:** none

Merge-ready is not launched. Each row is closed by a person, with evidence: `done` (what was seen, where),
`n/a` (why) or `waived` (who accepts the risk). Rows are edited only through `run_ledger.py launch --set`.

| ID | Check | Status | Evidence | By |
|---|---|---|---|---|
| L1 | The merged commit runs in the target environment and the main test case passes there | open | | |
| L2 | A person has read the trunk files (src/engine/pacing.ts, src/arena/camera.ts, src/arena/arena.ts, src/arena/journey.ts, src/arena/decor.ts, src/app/options.ts) and owns the change | open | | |
| L3 | L1: the orchestrator re-runs AC-FE-11's command, its report greps included, on the merged commit (T-FE-09's run is pre-merge); `frame-rate-600.md` and `frame-rate-30.md`: median ≥ 55 fps and 1% low ≥ 45 fps per seed (NFR-122, DRV-04) | open | | |
| L4 | L2: gzipped JS ≤ base + 10,240 B; `merge-js-<sha>.json` (and CSS after v13) recorded as the next base (NFR-123, DRV-05) | open | | |
| L5 | L3: the 7 arena hashes at 180 s match on the merged commit (NFR-121, DRV-03) | open | | |
| L6 | L4: AC-FE-07's command, then AC-FE-12's, re-run on the merged commit; `speed.md`: all 21 cells (7 presets × 3 field sizes, 63 races) within ±10% of R(N), and the browser check at 30 s and 600 s (NFR-120, DRV-01) | open | | |
| L7 | L5: Virgo runs a 30 s race and a Marathon on the event machine and sees the same speed | open | | |
| L8 | Exposure step `every host gets it at the deploy`: errors and alerts watched before the next step | open | | |
| L9 | Open S3/S4 findings and the report's follow-ups are in the backlog or dropped with a reason | open | | |
