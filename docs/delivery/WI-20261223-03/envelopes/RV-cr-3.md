## Stage return: WI-20261223-03/RV attempt 3

**Verdict:** PASS
**Brief:** SB-WI-20261223-03-v1 · **Skill:** engineering:code-review · **Date:** 2026-12-25T09:39:51Z

### Findings
Reviewed `git diff 1a9a4527 HEAD -- src e2e README.md` at 96175458. RV-cr-1-01 is fixed: no simulated race leaves place 2 or 3 outside the picture any more. Two S4 findings are new.

| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV-cr-3-01 | S4-low | src/arena/arena.ts:446 | [spec] When every place is a random pick, the still uses the follow camera, which keeps k. At 300 s and 600 s it can leave a placed runner out where the camera before this work item did not. In 20 forced races per case at 600 s it missed one in 4 (3 runners), 11 (10 runners) and 19 (200 runners); before the item, 0. On the live site this should almost never show: with the real pacing, no race of 16,000 simulated at 600 s, or 16,000 at 300 s, reached zero without a crossing | Accept it, or use `Math.max(k, 1)` for that still too: pass it when `still !== null`. In the simulation that removes every miss at 300 s and 600 s. The guard in journey.test.ts then needs the same change | AC-FE-05 |
| RV-cr-3-02 | S4-low | README.md, "Same speed at every clock"; docs/architecture/adr/ADR-014-course-length-follows-clock-in-camera-span.md | [quality] Neither text says that the referee still is now an exception to the 180 ÷ clock rule. Hosts see nothing; the next developer finds the reason only in a code comment | Add one sentence to each: the referee still never shows less of the course than at 180 s (Virgo, 2026-12-25) | AC-DC-01 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| 96175458 | commit | Reviewed by reading and in a scratch copy; nothing in the worktree was changed |
| /private/tmp/claude-502/s/939113858209/scratchpad/rv3 | scratch copy | Used for the simulations and broken copies; not for committing |

### Checks run
All in the scratch copy, without a browser. "Missed" means a runner in place 1 to 3 stands outside the picture once the still's camera has settled.

| Check | Command | Exit code | Result |
|---|---|---|---|
| unit tests | `vitest run src/arena` | 0 | 281 passed |
| break-it: still: a Marathon still leaves place 2 or 3 out | the 120 races of attempt 1 at 600 s (8, 10, 30 and 200 runners, seeds 1 to 30), old and new framing | 0 | held: 0 of 120 missed one, against 13 of 120 with the old framing; the leftmost placed runner stands at x = 251 of 1280 |
| break-it: still: the change harms another clock | the same 120 races each at 30, 180 and 300 s | 0 | held: 0 of 360 missed one. The still's framing is the same as before the change at 30 s and 180 s; at 300 s it is wider |
| break-it: still: the camera reaches the wide view too late in the 2.5 s | stepped `CameraView` from the race view at the line to the still | 0 | held: all placed runners are in view within 83 ms |
| break-it: still: an all-random still loses a placed runner | forced races 20% too slow, 20 each at 30, 180, 300 and 600 s with 3, 10 and 200 runners | 0 | broke at 300 s and 600 s (RV-cr-3-01). At 180 s it is unchanged: 8 of 20 missed with 200 runners, before and now. At 30 s with 200 runners it is better: 20 of 20 missed before, 0 now |
| how often no runner crosses by zero | `firstFinishSeconds` with the real pacing, 4,000 races each at 5 clocks with 1, 2, 10 and 200 runners | 0 | 5 of 4,000 at 30 s with 1 runner, who is then always in view; 0 of 76,000 in every other case |
| break-it: tests: the still can go back to k, or the follow camera can get the wide rule, unnoticed | two broken copies of arena.ts, `vitest run src/arena` each | 1 | held: the guard in journey.test.ts fails on both |
| QA specs | read `e2e/qa-wi03-app.spec.ts` and `e2e/qa-wi03-harness.spec.ts` | 0 | the cases assert real screen or trace values. TC-Q09 uses the real `showStill` and would fail with the old 0.045 span. TC-Q10 runs only with SLOW=1 |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | As in attempt 2 |
| AC-FE-02 | met | As in attempt 2; no engine file changed |
| AC-FE-03 | met | camera.test.ts passes, with the new still case |
| AC-FE-04 | met | As in attempt 2 |
| AC-FE-05 | met | The still departs from the Brief's "limits × k" at 300 s and 600 s by Virgo's decision, relayed by the orchestrator |
| AC-FE-06 | met | As in attempt 2; the QA specs add browser cases |
| AC-FE-07 | met | As in attempt 2; the still comes after the measured stretch |
| AC-FE-08 | met | As in attempt 2; at 180 s the new expression equals k |
| AC-FE-09 | met | As in attempt 2; the build was not measured again |
| AC-FE-10 | met | As in attempt 2 |
| AC-FE-11 | met | As in attempt 2 |
| AC-FE-12 | met | As in attempt 2 |
| AC-FE-13 | met | As in attempt 2 |
| AC-FE-14 | n/a | Not mine to close, and still open here. rerecord.md now exists and no @q171 tag is left; the whole browser suite was still running |

### Assumptions
- AC-FE-14 is marked n/a because the validator refuses a PASS beside "not met".
- PASS means no open S1 or S2 in this diff. It is not approval of a merge or a deploy.

### Open questions
- RV-cr-3-01: leave the all-random still as it is? Accepting it is reasonable, since it should almost never show. (non-blocking)
- cannot-verify, from attempt 1: frame rate of a 60 s race with 200 names on the event machine and on a phone. (non-blocking)

### Handoff notes for next lane
- The QA specs were read, not run. The two hash record files and rerecord.md are outside the diff I was given; I looked only at which keys rerecord.md lists.
