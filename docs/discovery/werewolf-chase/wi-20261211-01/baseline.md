# WI-20261211-01 baseline: where to read the WI-20261210-01 end state

The journey work item builds after WI-20261210-01 merges. `main` does not yet hold that end state. Read it here (read only; never write in these places):

| What | Where |
|---|---|
| Virgo's answers rows 1 to 28, WI-05 answers | `docs/discovery/werewolf-chase/handoff.md` on main |
| Rows 29 to 40 (5 rows lane mod 5, staggered depth, leader drawn at 0.5x, everyone in view drawn, up to 50 track tags, more landscape, start-line hold, finish camera "follow to the line", suspense option D) | `git show feat/WI-20261210-01-fe:docs/discovery/werewolf-chase/handoff.md` |
| Design spec v3 plus DC errata | `git show feat/WI-20261210-01-dc:docs/discovery/werewolf-chase/design/design-spec.md` |
| Requirements v5 and errata | `docs/discovery/werewolf-chase/discovery-package.md` |
| WI-05 requirements v6 delta and phone design (accepted, builds after WI-20261210-01 too) | `wi-20261204-05/requirements-delta.md`, `design/wi-20261204-05/design-spec.md` |
| WI-20261210-01 Brief | `docs/delivery/WI-20261210-01/solution-brief.md` |
| WI-20261210-01 code, latest | worktree `/Users/devvirgo/Workspace/primetech/werewolf-racing/.claude/worktrees/agent-afe963da704c2abd2` (branch feat/WI-20261210-01-fe), notably `src/arena/scenery.ts`, `progress.ts`, `find.ts`, `tags.ts`, `camera.ts`, `draw.ts`, `overlay.ts`, `src/app/screens/arena.ts`. Still changing: the fix round reworks ranked order, camera easing, the finish camera, overlapping ranks, the clipped footer and the conflicting leader/followed markers |
| Steering | `docs/steering/` (R-001 to R-020, `constraints.md`) |

## ID blocks reserved for this work item

Main's highest ids on 2026-12-11: FR-83, NFR-32, BR-11, Q-35, A-319, SR-5, Epic-6. Blocks leave a gap for other sessions.

| Kind | ba-discovery | design | strategist |
|---|---|---|---|
| FR | FR-90 to FR-119 | none | none |
| NFR | NFR-40 to NFR-49 | none | none |
| BR | BR-15 to BR-19 | none | none |
| A | A-330 to A-349 | A-350 to A-369 | A-370 to A-399 |
| Q | Q-40 to Q-49 | Q-50 to Q-54 | Q-55 to Q-59 |
| SR | SR-6 to SR-8 | none | none |
| Backlog | Epic-7, Story 7.n, Task 7.x | | |
