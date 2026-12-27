**Observer report: requirements-delta (WI-20261223-03), Gate 2, round 7 (R6-01 and R6-02 closure only)** · 2 findings: 0 Critical, 0 Major, 2 Minor · Verdict: ship

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| R7-01 | Minor | §6 Task 13.c | Testability | The stated fail condition checks only that the `finalStretch` value comes from FR-250's function. A call that feeds the function the followed runner's position instead of the leader's would pass it (the assigned Gherkin scenario's Then clause would catch this only if the test drives leader and followed runner apart). Read literally, it also fails on the second `viewTarget` call, `src/arena/arena.ts:431`, which passes the literal `false` for the Verification still | Word the condition as behaviour: flow FinalStretch, leader below then above 85% with a different followed runner, assert the minimum span; limit it to the follow-camera call |
| R7-02 | Minor | §9 RK-102; §6 Task 13.c | Internal consistency | The capture is to be shown "at G0", which is Brief acceptance, before any build. The capture comes from build Task 13.c and needs FR-250 in the app, so it cannot exist at G0 | Name a post-build gate for the capture, or put the assumption to Virgo at G0 in words and show the capture later |

Closure:
- R6-01: closed. FR-250 puts the rule in one exported function in `camera.ts` used by `arena.ts` and the NFR-120 Vitest; Task 13.c adds an arena-level test; the Gherkin scenario is assigned to it; the RK-102 capture is taken in the app, not the harness.
- R6-02: closed. RK-102 now states an assumption that Q-173's answer did not cover, to be shown to Virgo.

**Fix first:** none blocking; R7-02 is a one-line edit.
**Open for the owner:** none.

VERDICT PASS Critical=0 Major=0
