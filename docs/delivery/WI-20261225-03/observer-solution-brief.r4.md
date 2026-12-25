**Observer report: solution-brief.md — FAIL**

**Observer report: solution-brief.md, Gate 2** · 3 findings: 0 Critical, 1 Major, 2 Minor · Verdict: fix then ship

Round 4. f-01 and f-02 of round 3 (`observer-solution-brief.r3.md`) are resolved. The Brief, the requirements delta and the design spec agree on the leader's place (66% easing to 50% from 85% of the course), the hold at the line and the 15% run-on. g-01 was already in the earlier versions and was missed in rounds 1 to 3.

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| g-01 | Major | §5 AC-FE-05: "from the leader's finish the camera holds"; requirements FR-364 against FR-374; design spec, "Success (finish)" | R4 | FR-364 holds the camera at the line when the leader finishes, whoever is followed. FR-374 keeps a followed found runner at 40 to 60% of the width. Both cannot hold when that runner is still far behind. FR-364 cites "today's rule", but today the camera goes on following the found runner until that runner reaches the line (`src/arena/camera.ts`, `viewTarget`; `src/arena/arena.ts:649` to 668). Built as written, a found runner could leave the screen at the leader's finish | Limit the hold at the leader's finish to when the leader is followed, and say when the camera holds for a found runner, in FR-364, AC-FE-05 and the design spec |
| g-02 | Minor | §5 AC-FE-05: "for every row and depth, no HUD plate ... covers the leader" | R5 | While a found runner is followed, the leader can be anywhere ahead, also behind the Top 10 or off the screen. Read literally, the check cannot pass | Limit it to the followed leader, a followed found runner and finishers |
| g-03 | Minor | §5 AC-FE-04; requirements FR-362, NFR-182, RK-162 | R4 | The gap factor may change by at most 0.2 per second. At 60 s, 85% to 90% of the course takes about 3 s, so a factor of 2 can fall only to about 1.4 by the 90% point. RK-162 needs about 1.3 there for 195 runners in view, and gives 88 at factor 2. The limit of 190 may be missed when the factor is still near 2 at 85% | Say whether the factor may start to fall before 85%, or allow a faster change in the final stretch |

**Fix first:** g-01.

**Open for the owner:**

- Virgo: accepting the Brief also accepts three readings of his picture: every control of today's race screen stays (A-893), the 10% signs stay (A-894), and the progress bar shows only the leader and a followed runner (A-898). Does he agree with all three?
