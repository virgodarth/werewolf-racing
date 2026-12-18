**Observer report: solution-brief.md (SB-WI-20261211-01-v3), Gate 2, round 3 (final confirmation of observer-sb.v3r2.md)** · 1 finding: 0 Critical, 0 Major, 1 Minor · Verdict: ship

## Round 2 findings

| Finding | State | Evidence |
|---|---|---|
| N-01 (hold asymmetric; (e) counted ladder drops) | Resolved | A-426 now holds "a show or hide ... caused by rank (entering or leaving `top10`)" for 2,000 ms, so entering and leaving are held alike. It says ladder drops are not held and are measured by AC-FE-17 (d). AC-FE-17 (a) repeats "entering and leaving alike" and "the collision ladder of (b) is not held and is measured by (d)". (e) reads "no tag has more than one rank-driven role-line change in any 2 s window (collision-ladder drops are excluded here and measured by (d))". The §10 risk row agrees. |
| N-02 (no rule before GO) | Resolved | A-427 states it: before GO the first 10 names listed (lanes 0 to 9) plus the followed runner. AC-FE-17 (a), the §8 "Role line on tags (v3)" row and AC-FE-16 (g) ("the first 10 names listed and the followed runner before GO; the key tags and ranks 1 to 10 from GO") all say the same. |

## New findings

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| M-01 | Minor | §12 decision 19 | D2 | The decision Virgo answers names coverage as "the leader, the followed runner and ranks 1 to 10". It does not say the start line and Countdown use the first 10 listed names instead (A-427). He answers without seeing that. | Add the pre-GO rule to decision 19 in one clause. |

No new Critical or Major issue found in the sections read (AC-FE-16, AC-FE-17, A-426, A-427, decision 19, the §8 row, the §10 risk row).

**Fix first:** M-01, one clause, not blocking.
**Open for the owner:** none new. Virgo still answers decisions 18 to 20 (G0, coverage, cap).

Not checked: the design spec, the delta, and all v2 sections other than those named above.
