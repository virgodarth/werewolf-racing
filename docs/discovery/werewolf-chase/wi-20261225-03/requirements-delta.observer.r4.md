**Observer report: requirements-delta.md — FAIL**

**Observer report: requirements-delta.md, Gate 2, round 4 (confirmation)** · 2 findings: 0 Critical, 2 Major, 0 Minor · Verdict: fix then ship

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| M-05 | Major | § 4.2 FR-362, against NFR-182 and § 9 RK-162 | F3, R4 | The two limits in FR-362 can't both hold in the final stretch. At 85% the camera closes in by 1.43 times in about 0.6 s (`src/arena/camera.ts`), but the gap factor may fall by only 0.2 per second. From 2 to the 1.3 that RK-162 needs takes 3.5 s. The leader runs from 85 to 90% in about 2.7 s (estimated from a finish at 54 s of a 60 s clock), so the factor is still about 1.46 at the 90% point. That leaves 182, 186 and 190 of 200 in view on the three seeds (calculated with `views.py`, leader at 61%), below NFR-182's 190 on two of them. Before that point fewer are in view. RK-162's response assumes the factor is already down | Say which limit wins, or let the factor fall faster or earlier for the final stretch; then correct RK-162 |
| M-06 | Major | § 4.2 FR-364, against FR-374 | F3, R5 | FR-364 holds the camera at the line when the leader finishes, with no condition. FR-374 keeps a found runner at 40 to 60% of the width while it is followed. If the host is following a runner far behind when the leader finishes, both can't be met. FR-364 cites "today's rule", but today the camera stays with the found runner until that runner reaches the line (`src/arena/arena.ts`, `camera.ts`) | Limit FR-364's hold to the followed runner reaching the line, or state that the leader's finish ends the follow |

**Checked in this round**

| Change | State |
|---|---|
| N-12, bridge and flag signs in FR-370 | resolved |
| FR-363, leader eased from 85% of the course to 50% of the width | clear; agrees with § 11 and with NFR-181 |
| FR-364, run-on within 15% of the width | with the leader followed, finishers stop at 65% of the width in the middle row, left of the Top 10 panel in every row |
| RK-162 figures | reproduced to within a few runners and 1 point of crowding: about 91 to 94, 196 and 200 in view at factors 2, 1.3 and 1 |

M-05 and M-06 rest on text that was already there in round 3. The new figures and the finish rule brought them to light; the earlier reports missed them.

**Fix first:** M-05. As written, a correct build of FR-362 is likely to fail NFR-182.
**Open for the owner:**

- Virgo, with the Brief: the plain progress bar (A-898), and keeping the place name and the 10% signs (A-894).
- Virgo, if the writer can't settle M-06 from today's rule: when the leader finishes while the host follows another runner, should the camera stay with that runner?
