## Stage return: WI-20261223-01/OB attempt 1

**Verdict:** FAIL
**Brief:** SB-WI-20261223-01-v1 · **Skill:** observer · **Observes:** DC-2.md · **Date:** 2026-12-24T06:11:52Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| OB-DC-01 | S1-critical | /Users/devvirgo/Workspace/primetech/werewolf-racing/.claude/worktrees/agent-a32dfa3368d3b683f/README.md lines 148-152, "To switch one part off" | The procedure ends in a failing `pnpm test` for 2 of the 8 parts. With steps 1 and 2 done: `sleigh` fails 1 test (themes.test.ts AC-FE-02 A-614), `wording` fails 2 (shell.test.ts AC-FE-15). The other 6 parts pass 665/665. A host using the kill switch would stop at step 3 | State which tests to update for `sleigh` and `wording`, or have the test owner make them independent of the switches (orchestrator routes) | AC-DC-01 |
| OB-DC-02 | S1-critical | /Users/devvirgo/Workspace/primetech/werewolf-racing/.claude/worktrees/agent-a32dfa3368d3b683f/README.md line 151, "`themes.test.ts` fails while the two disagree" | Untrue one way: a part set to `false` with its record row left `approved` passes the gate record test (AC-FE-22 checks only that a `not approved` part is off). A reader would trust the test to catch a skipped step 2 | Say it fails only when a part marked `not approved` is still on | AC-DC-01 |
| OB-DC-03 | S2-high | /Users/devvirgo/Workspace/primetech/werewolf-racing/.claude/worktrees/agent-a32dfa3368d3b683f/README.md line 437, "It reads the camera view and wall-clock animation phase only" | Out of date beside "Themes": under Christmas the sleigh in the scenery draw reads elapsed race time and the race clock | Name the sleigh's race-clock input as the exception | - |
| OB-DC-04 | S2-high | /Users/devvirgo/Workspace/primetech/werewolf-racing/.claude/worktrees/agent-a32dfa3368d3b683f/README.md line 6, "Not in scope ... effects beyond one confetti burst" | First screen says further effects are out of scope; "Themes" describes falling snow, string lights and a sleigh (F3). The line predates this work item | Narrow the scope line to the effects still not built | - |
| OB-DC-05 | S3-medium | /Users/devvirgo/Workspace/primetech/werewolf-racing/.claude/worktrees/agent-a32dfa3368d3b683f/README.md line 135, ADR-012 link | Link is broken at this head: docs/architecture/adr has no ADR-012 file (already DC-01 in the lane envelope) | Commit the ADR before the merge | AC-DC-01 |
| OB-DC-06 | S3-medium | /Users/devvirgo/Workspace/primetech/werewolf-racing/.claude/worktrees/agent-a32dfa3368d3b683f/README.md line 4, "**What:**" | First-screen sentence runs well over 25 words with several ideas (R5) | Split by engine, arena, app | - |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261223-01-20261223T1143/OB-DC-2-1.md | envelope | This observer return. README not changed |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| Kill-switch procedure, each of 8 parts | on a scratch `git archive` copy of the worktree HEAD: set `parts.<key>` false, mark its suite-gate.md row `not approved`, `HANDOFF=<main checkout handoff.md> vitest run --testTimeout=60000` | 0 (pipeline; failures read from output) | sleigh 1 failed / 664; wording 2 failed / 663; other six 665 passed |
| Step 2 claim | same copy, `sleigh` false with its row still `approved`, themes.test.ts and scenery-draw.test.ts | 0 (pipeline) | only AC-FE-02 A-614 failed; AC-FE-22 passed |
| ADR-012 link target | ls docs/architecture/adr in the worktree | - | no ADR-012 file |

### Acceptance criteria status
None

### Assumptions
- The default test timeout was raised to 60 s in the scratch runs; one scenery-draw test exceeded 5 s on a first run and passed on rerun.

### Open questions
- None

### Handoff notes for next lane
- `pnpm test` alone was run for the switched-off parts; `pnpm build` and `pnpm e2e` were not.
- OB-DC-01 may need a test change outside the DC lane: without it the documented kill switch cannot end green for `sleigh` or `wording`.
