**Observer report: Requirements version 13 delta (WI-20261223-01), Gate 2, round 5** · 2 findings: 0 Critical, 0 Major, 2 Minor · Verdict: ship

Round 4 fixes: C-01, m-01 and m-02 confirmed. NFR-96 (a) and (b) no longer conflict: (b) leaves out panel-covered frames, and the chips sit above the runner band.

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| m-01 | Minor | NFR-96 "roughly 80% of its on-screen time" | S2, R5 | The estimate leaves out the chip's own width. The list is 216 px of 1280, but a chip about 115 px wide is hidden over a wider span, so the visible share would be nearer 70 to 80% (computed, not measured). The sentence is also an explanation inside a test requirement. | Drop the figure, or move it to § 9 and state it as an unmeasured estimate that depends on chip width. |
| m-02 | Minor | FR-194 "directly below the FINISH chip" | F3 | From the draw code, the four finish lanterns sit at about y 93 to 104 stage px, and a chip directly below the FINISH chip covers about y 93 to 111 and is wider than the board. The greeting would hide the lanterns that mark the finish arch (not checked in the app). | Let the design check set the chip's position so the lanterns stay visible. |

**Fix first:** m-02, during the design check.
**Open for the owner:** Virgo: at P2, note that a track greeting disappears while it passes behind the ranked list.

VERDICT PASS C=0 M=0 m=2
