**Observer report: design-spec.md — PASS**

**Observer report: design-spec.md, Gate 2, round 5** · 2 findings: 0 Critical, 0 Major, 2 Minor · Verdict: ship

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| m-18 | Minor | "The HUD", Lead message: "y 622 to 662", 16 px on two lines | R4 | Two lines of Barlow Condensed need about 38.4 px, because its content box is 1.2 em (`src/styles/arena.css`, `.ar-clock-digits` comment). With today's 2 px border on both sides that is about 42 px in a 40 px plate, before any padding, so Vietnamese marks may touch the edge | Use 14 to 15 px type or a thinner border for two lines, and check with a 40-character name |
| m-19 | Minor | "Design need": "at least 190 of 200 runners are in view (NFR-182)"; "Screens and states", Final stretch: "as few as 174 just before the finish" | R4 | Both are right, but the first leaves out that NFR-182 counts at five points of the course only, so they read as a contradiction | Add "at 10, 30, 50, 70 and 90% of the course" to the first |

**Round 4 findings**

| ID | State |
|---|---|
| M-10 shortened name | Resolved: the full name always shows, as FR-47 and NFR-14 ask. The plate lies below the near kerb (road edge at y 607 at x 520) and clear of the left stack and the bar |
| m-17 number of runners | Resolved: y 688 is below the road edge, which reaches y 682 at x 1270 |

The "Success (finish)" row agrees with FR-364, and the "Final stretch" row with FR-362 and RK-162.

**Fix first:** m-19.

**Open for the owner:** none.
