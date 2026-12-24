# Launch checklist: WI-20261223-01

**Work item:** WI-20261223-01 · **Run:** RUN-WI-20261223-01-20261223T1143
**Risk tier:** trunk · **Flag:** none

Merge-ready is not launched. Each row is closed by a person, with evidence: `done` (what was seen, where),
`n/a` (why) or `waived` (who accepts the risk). Rows are edited only through `run_ledger.py launch --set`.

| ID | Check | Status | Evidence | By |
|---|---|---|---|---|
| L1 | The merged commit runs in the target environment and the main test case passes there | open | | |
| L2 | A person has read the trunk files (src/arena/scenery-draw.ts, src/arena/arena.ts, src/arena/overlay.ts, src/app/shell.ts, src/app/context.ts, src/styles/themes.ts, e2e/app-helpers.ts, e2e/journey-budget.spec.ts) and owns the change | open | | |
| L3 | L1: AC-FE-11's 15 Normal hashes match on the merge commit (DRV-01) | open | | |
| L4 | L2: gzipped JS ≤ 473,936 + 10,240 B and CSS ≤ base + 4,096 B; `merge-js-<sha>.json` and `merge-css-<sha>.json` recorded the same day as the next base (NFR-90) | open | | |
| L5 | L3: `perf/frame-rate-suite.md`: median ≥ 55 fps and 1% low ≥ 45 fps per seed; `perf/greeting-visibility.md`: 0 overlaps, each chip ≥ 90% of clear samples (DRV-04, DRV-07) | open | | |
| L6 | L4: the closing report names every part shipped off, or says none (Q-134) | open | | |
| L7 | L5: Virgo runs one 60 s race under each theme on the event machine and sees two sleigh passes under Christmas | open | | |
| L8 | Exposure step `Christmas stays the default from the deploy`: errors and alerts watched before the next step | open | | |
| L9 | Open S3/S4 findings and the report's follow-ups are in the backlog or dropped with a reason | open | | |
