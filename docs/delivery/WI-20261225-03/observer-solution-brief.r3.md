**Observer report: solution-brief.md — PASS**

**Observer report: solution-brief.md, Gate 2** · 2 findings: 0 Critical, 0 Major, 2 Minor · Verdict: fix then ship

Round 3, final confirmation. n-01 to n-06 of round 2 (`observer-solution-brief.r2.md`) are resolved. The Brief agrees with the requirements delta and the design spec on disk, except for f-01.

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| f-01 | Minor | §2 Goal: "all 195 roles as the characters he drew" | R4 | His picture holds 175 characters. The requirements' goal G-23 now says "175 roles as the characters he drew and I141 to I160 in the same style"; the Brief keeps the old wording | Use the wording of G-23 |
| f-02 | Minor | §5 AC-FE-05; §9 TC-03 "it stands on the line at that moment"; requirements FR-364 "today's rule" | R5 | In today's arena a finisher runs on past the line and slows to a stop near 70% of the width (`src/arena/arena.ts:638`, A-195, A-189). No document says whether Normal keeps this run-on, and "stands" can be read as stopping on the line | Say whether the run-on stays after the crossing |

**Fix first:** f-01, because it is in the first text Virgo reads.

**Open for the owner:**

- Virgo: accepting the Brief also accepts three readings of his picture: every control of today's race screen stays (A-893), the 10% signs stay (A-894), and the progress bar shows only the leader and a followed runner (A-898). Does he agree with all three?
