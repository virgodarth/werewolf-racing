## Stage return: WI-20261223-03/RV attempt 4

**Verdict:** PASS
**Brief:** SB-WI-20261223-03-v1 · **Skill:** engineering:code-review · **Date:** 2026-12-25T09:42:25Z

### Findings
None

Reviewed `git diff 96175458 0a2fc0eb -- src README.md docs/architecture`. RV-cr-3-01 and RV-cr-3-02 are fixed. No finding from attempts 1 to 3 is open.

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| 0a2fc0eb | commit | Read by hash; nothing in the worktree was changed |
| /private/tmp/claude-502/s/939113858209/scratchpad/rv4 | scratch copy | Used for the simulation and broken copies; not for committing |

### Checks run
All in the scratch copy, without a browser.

| Check | Command | Exit code | Result |
|---|---|---|---|
| guard and camera tests | `vitest run src/arena/journey.test.ts src/arena/camera.test.ts` | 0 | 25 passed |
| typecheck | `tsc --noEmit -p .` | 0 | no errors under src |
| break-it: camera: the race camera changes when there is no still | read arena.ts and every `showStill` caller at 0a2fc0eb | 0 | held: without a still, `frameK` is k, so both calls get the value they had at 96175458 or the finish call is not used. The app sets a still only on entering Verification and clears it on leaving; the harness sets one only when a test asks |
| break-it: still: an all-random still at 300 s or 600 s loses a placed runner | forced races 20% too slow, 20 each at 300 and 600 s with 3, 10 and 200 runners, old and new framing | 0 | held: 0 of 120 missed one, against 57 of 120 with the old framing (300 s: 3, 5, 15; 600 s: 4, 11, 19) |
| break-it: still: the change alters the all-random still at 180 s | the same races at 180 s | 0 | held: unchanged, 8 of 20 missed with 200 runners, 0 with 3 or 10, the same as before this work item |
| break-it: tests: the rule can be broken unnoticed | three broken copies of arena.ts: always k, always `Math.max(k, 1)`, follow call back to k | 1 | held: the guard in journey.test.ts fails on all three |
| documents | read the README sentence and the ADR-014 amendment | 0 | both match the code; the ADR's 13 of 120 is the figure from attempt 1 |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | As in attempt 3 |
| AC-FE-02 | met | As in attempt 3; no engine file changed |
| AC-FE-03 | met | camera.test.ts passes |
| AC-FE-04 | met | As in attempt 3 |
| AC-FE-05 | met | The guard passes and fails when the rule is broken |
| AC-FE-06 | met | As in attempt 3 |
| AC-FE-07 | met | As in attempt 3; the race camera is unchanged |
| AC-FE-08 | met | As in attempt 3; at 180 s `frameK` equals k |
| AC-FE-09 | met | As in attempt 3; the build was not measured again |
| AC-FE-10 | met | As in attempt 3 |
| AC-FE-11 | met | As in attempt 3 |
| AC-FE-12 | met | As in attempt 3 |
| AC-FE-13 | met | As in attempt 3 |
| AC-FE-14 | n/a | Not mine to close; not checked in this attempt |

### Assumptions
- AC-FE-14 is marked n/a because the validator refuses a PASS beside "not met".
- PASS means no open S1 or S2 in this diff. It is not approval of a merge or a deploy.
- The README says places 1 to 3 "stay in the picture". That held in all 480 simulated finishes in attempt 3. An all-random still with 200 runners at 180 s can still miss one, as it did before this work item; no simulated race at 180 s with the real pacing ended that way.

### Open questions
- cannot-verify, from attempt 1: frame rate of a 60 s race with 200 names on the event machine and on a phone. (non-blocking)

### Handoff notes for next lane
- If the branch is squashed, compare its tree with 0a2fc0eb before relying on this review.
