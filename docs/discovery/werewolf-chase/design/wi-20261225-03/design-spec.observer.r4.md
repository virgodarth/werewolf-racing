**Observer report: design-spec.md — FAIL**

**Observer report: design-spec.md, Gate 2, round 4** · 2 findings: 0 Critical, 1 Major, 1 Minor · Verdict: fix then ship

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| M-10 | Major | "The HUD", Lead message: "the name cut after 18 characters as on tags" | D2, R4 | Version 16 allows a shortened name on floating name tags only: FR-47 calls them "the one exception", and NFR-14 allows no other text to be cut, checked with a 40-character name. Today the message wraps to a second line instead (`src/styles/arena.css`, `.ar-banner`). The delta does not list FR-47 or NFR-14 as changed | Show the full name, on two lines or a wider plate; or list the change to FR-47 and NFR-14 in the delta for Virgo to accept |
| m-17 | Minor | "The HUD", Bottom row: number of runners, x 1110 to 1270, y 676 to 696 | R4 | By the spec's slope the near edge of the road is at y 676 at x 1210 and y 682 at x 1270, so the plate's right end covers up to 6 px of road, against FR-371 | Start it at y 684 or lower |

**Round 3 findings**

| ID | State |
|---|---|
| M-09 strip over row 1 | Resolved. Recalculated for 5 rows, 16 depths and every whole percent of the width: a found runner (40 to 60%), the leader's figure (50 to 70%) and finishers (50 to 65%, normal and double size) meet no plate. Only the leader's tag meets the Top 10, in 10 of 1,680 places with a 170 px tag and in none with a 120 px tag; `layoutTags` in `src/arena/tags.ts` already moves it left of the panel |
| m-14 type size, long name, "Nước rút" | Resolved, except that the way chosen for long names breaks FR-47 (M-10) |
| m-15 labels under the bar | Resolved: the end labels hide near the triangle, and the count has a y (m-17) |
| m-16 camera and gap factor | Resolved; the figures match RK-162 |

The finish line at 50% agrees with FR-363 and FR-364.

**Fix first:** M-10.

**Open for the owner:** none if the full name is kept. If it is cut, Virgo decides on the change to FR-47 and NFR-14.
