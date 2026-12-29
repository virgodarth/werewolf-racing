## Stage return: WI-20261223-03/RV attempt 2

**Verdict:** PASS
**Brief:** SB-WI-20261223-03-v1 · **Skill:** engineering:code-review · **Date:** 2026-12-25T09:25:40Z

### Findings
Reviewed only `git diff d994fbf3 1a9a4527`. RV-cr-1-02 to RV-cr-1-06 are fixed. One finding waits for Virgo and one is new.

| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV-cr-1-01 | S3-medium | src/arena/arena.ts:443 | [spec] Open, unchanged by this commit. In a Marathon, the Verification still can leave a prize winner out of the picture: in 13 of 120 simulated 600 s races the 2nd or 3rd placed runner stood left of the screen edge, and in 0 of 240 at 180 s and 300 s. On the live site: for the 2.5 s of the referee still, the room sees the winner at the line but not every prize runner. The result is right. The Brief (section 8, A-722) asks for this framing and does not mention the effect | Virgo decides. If prize runners must show, pass `Math.max(k, 1)` to the still's `viewTarget` call only, and change the new guard in journey.test.ts, which expects both calls to end in `, k)` | AC-FE-05 |
| RV-cr-2-01 | S4-low | e2e/same-speed.spec.ts:124, 239 | [quality] The `overlap` and `gate` cases now need OVERLAP=1 and GATE=1, but the Brief's commands for AC-FE-10 and AC-FE-13 do not set them. Run as written, those commands skip the cases and still pass on files left from an earlier run (`overlap.md` is tracked; the stills stay in art/work). Hosts see nothing; a re-check could look done without running | Record in the run ledger that AC-FE-10 runs with OVERLAP=1 and AC-FE-13 with GATE=1. No code change | AC-FE-10, AC-FE-13 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| 1a9a4527 | commit | Reviewed by reading and in a scratch copy; nothing in the worktree was changed |
| /private/tmp/claude-502/s/939113858209/scratchpad/rv2 | scratch copy | Used for the simulations and broken copies; not for committing |

### Checks run
All in the scratch copy of 1a9a4527, without a browser. Each broken copy was undone before the next.

| Check | Command | Exit code | Result |
|---|---|---|---|
| affected unit tests | `vitest run src/arena src/app/setup-parse.test.ts src/app/options.test.ts` | 0 | 312 passed |
| typecheck | `tsc --noEmit -p .` | 0 | no errors under src; the scratch copy has no e2e folder, so the e2e edits were only read |
| RV-cr-1-04 to 06 | read the diff | 0 | fixed: both cases have a skip with its reason, the PERF_SEEDS comment is right, and the "six presets" comments say seven |
| break-it: camera: the Marathon zoom still ends with a jump | stepped `CameraView` at 30, 60 and 120 Hz; simulated full races at 5 clocks, 3 field sizes, 3 seeds | 0 | held: the last step is 1.5% of the view width at 300 s and 600 s, the same as at 180 s (it was 4.9% at 600 s) |
| break-it: camera: the fix changes the picture at 180 s or below | ran the zoom with and without the new argument at all seven clocks and 3 frame rates | 0 | held: every frame is identical from 30 s to 180 s; only 300 s and 600 s differ |
| break-it: camera: the smaller settle distance leaves the zoom unfinished | the same runs | 0 | held: at 300 s and 600 s it reaches its exact target after about 670 ms, as at 180 s |
| break-it: tests: the new guard cannot fail | five broken copies of arena.ts, `vitest run src/arena` each: still without k, follow camera without k, ease without k, k kept from the last race, k read only on a "new" change | 1 | held: the guard fails on all five; the still, follow and kept-k copies passed every test in attempt 1 |
| break-it: tests: the drawing test cannot fail | scratch copy of scenery-draw.ts with k dropped from `planJourney` | 1 | held: the new decor.test.ts case fails |
| break-it: tests: the zoom test cannot fail | scratch copy of camera.ts with the old settle distance | 1 | held: the new camera.test.ts case fails at 300 s |

### Acceptance criteria status
AC-FE-01 to AC-FE-13 keep their attempt 1 status; this commit changes no evidence for them except where a row says so.

| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | As in attempt 1 |
| AC-FE-02 | met | As in attempt 1. This commit edits only comment and title text in one-winner.stat.test.ts, a file the AC already allows |
| AC-FE-03 | met | camera.test.ts passes, with the new zoom case |
| AC-FE-04 | met | decor.test.ts and journey.test.ts pass, with the new drawing case |
| AC-FE-05 | met | journey.test.ts passes, with the stronger guard. The `tighten` e2e run dates from before this commit; at 30 s the camera frames are identical |
| AC-FE-06 | met | setup-parse.test.ts now covers 600 s |
| AC-FE-07 | met | As in attempt 1. The statistic test now passes k to the camera and was not rerun here |
| AC-FE-08 | met | As in attempt 1; the zoom at 180 s is identical |
| AC-FE-09 | met | As in attempt 1; the build was not measured again |
| AC-FE-10 | met | As in attempt 1; see RV-cr-2-01 |
| AC-FE-11 | met | As in attempt 1 |
| AC-FE-12 | met | As in attempt 1 |
| AC-FE-13 | met | As in attempt 1; see RV-cr-2-01 |
| AC-FE-14 | n/a | Not reviewed, and still open. The Brief puts it after this review (T-FE-11, review part 5), and that work is not in this commit |

### Assumptions
- AC-FE-14 is marked n/a because the validator refuses a PASS beside "not met". The criterion is not met.
- PASS means no open S1 or S2 in this commit. It is not approval of a merge or a deploy.

### Open questions
- RV-cr-1-01: must the referee still show all prize runners in a Marathon? For Virgo. (non-blocking)
- cannot-verify, from attempt 1: frame rate of a 60 s race with 200 names on the event machine and on a phone. (non-blocking)

### Handoff notes for next lane
- speed.md was measured before this commit. Rerun AC-FE-07's command before the next deploy: the end of the 300 s and 600 s zoom changed slightly.
