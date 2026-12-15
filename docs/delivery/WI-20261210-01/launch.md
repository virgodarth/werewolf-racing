# Launch checklist: WI-20261210-01

**Work item:** WI-20261210-01 · **Run:** RUN-WI-20261210-01-20261210T1614
**Risk tier:** trunk · **Flag:** none

Merge-ready is not launched. Each row is closed by a person, with evidence: `done` (what was seen, where),
`n/a` (why) or `waived` (who accepts the risk). Rows are edited only through `run_ledger.py launch --set`.

| ID | Check | Status | Evidence | By |
|---|---|---|---|---|
| L1 | The merged commit runs in the target environment and the main test case passes there | open | | |
| L2 | A person has read the trunk files (src/engine/game.ts, src/engine/places.ts, src/engine/pacing.ts, src/engine/types.ts, src/engine/leaderboard.ts, src/app/shell.ts, src/app/flow.ts, src/arena/index.ts, src/arena/arena.ts, src/arena/draw.ts) and owns the change | open | | |
| L3 | NFR-01 on the deployed site on the MacBook Pro M4 Pro at the 60 s and 300 s presets: median ≥ 55 fps, 1% low ≥ 45 fps (DRV-03) | open | | |
| L4 | the Task 6.b numbers quoted in the launch row, NFR-13 per preset (DRV-02) | open | | |
| L5 | one race per kind on the deployed site: three crossings, one crossing at zero, none at zero, each with Verification matching the engine's record (DRV-01) | open | | |
| L6 | paste to RACING in ≤ 5 actions and ≤ 10 s of waiting; Race again within 1 s (DRV-05) | open | | |
| L7 | `popInFrames` = 0 per race from READY to the finish, the 250 ms after each drawn runner's animation change counted apart in `finishPlaceholderFrames` (AC-FE-15 e), as WI-02 and WI-03 | open | | |
| L8 | NFR-02 on an iPhone in Safari, or recorded NOT PROVEN with Virgo's name | open | | |
| L9 | Exposure step `production build on this Mac (`vite preview`)`: errors and alerts watched before the next step | open | | |
| L10 | Exposure step `(recommended first) deploy `dd987aa`, the merged WI-01 to WI-04, so this merge has a deployed fallback`: errors and alerts watched before the next step | open | | |
| L11 | Exposure step `merge and deploy`: errors and alerts watched before the next step | open | | |
| L12 | Exposure step `one rehearsal race with real names on the event screen at the 60 s preset`: errors and alerts watched before the next step | open | | |
| L13 | Exposure step `the first event`: errors and alerts watched before the next step | open | | |
| L14 | Open S3/S4 findings and the report's follow-ups are in the backlog or dropped with a reason | open | | |
