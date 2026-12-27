# Five-lane track

Local work item WI-20261225-02, 2026-12-25. Requested in chat with two Tết screenshots. The identifier is provisional.

- Updated the shared arena in main and the lowered track in the existing feat/WI-20261223-02 worktree. No engine, results, role assets or clock changes.
- Separated the shoulder from five equal lanes. All six painted edges use the same scroll. Each solo runner uses the row baseline. Shared rows retain staggered depth.
- Shortened the 10% posts to the shoulder. A single gold line and percentage follow the marked runner during the race, defaulting to the leader.
- Re-recorded the scenery fixture for the changed track. Added checks for aligned dashes, equal lane spacing and solo placement.
- Local checks used the installed TypeScript, Vite, Vitest and Playwright binaries. Main passed 682 tests. After adjusting paint contrast, both builds and arena checks passed (283 main, 354 Tết). Checked Chrome with 2, 5 and 200 runners in Vietnamese and English across scenarios.
