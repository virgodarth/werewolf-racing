**Observer report: solution-brief.md (SB-WI-20261211-01-v3), Gate 2, round 2 (confirmation of observer-sb.v3r1.md)** · 2 findings: 0 Critical, 1 Major, 1 Minor · Verdict: fix then ship

## Round 1 Majors

| Finding | State | Evidence |
|---|---|---|
| F-01 (41 of 50 "misses 85%") | Resolved | §1 and decision 19 now say the counts are on one dense frame, "not NFR-52's baseline, which only Task 7.b measures". "Only option that meets NFR-52" is gone. |
| F-02 (QA range) | Resolved | §5 QA row reads "TC-01 to TC-18". |
| F-03 (driver, §8, figure) | Resolved | DRV-10 added, a §8 "Role line on tags (v3)" row, the figure's `tags.ts` node and the §3 step 3 phrase. |
| F-04 ("measured", threshold) | Resolved | "measured, not rendered, at cap 18" in decisions 19 and 20, and AC-FE-17 (d) names ≥ 48 a "Brief-level target". |
| F-05 (rank 10 and 11 flicker) | Partly resolved | A-426 adds a hold, AC-FE-17 (e) a check, and the risk table a row. The hold does not deliver the claim made for it (N-01). |

## New findings

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| N-01 | Major | A-426; AC-FE-17 (a) and (e); the risk row "Tags jump when a runner crosses rank 10 and 11" | F5, S2 | A-426 holds the role line for 2,000 ms only when a runner leaves `top10`. A runner entering gains it at once. So a runner can lose the line at t, re-enter at t+0.1 s and gain it back: two height changes inside 2 s. The text still says "a tag changes height at most once per 2 s". AC-FE-17 (e) then requires "no tag changes its line count more than once in any 2 s window". That count also takes in the collision ladder of (b), which drops and restores a role line with no hold. A conforming build can fail its own check, or the lane must invent a rule the Brief does not state. | Say what the hold bounds (loss only), or hold gains too. Scope (e) to coverage changes. Say whether ladder drops count and what stops them flickering. |
| N-02 | Minor | AC-FE-16 (g); §8 role-line row; decision 19 | D2, R2 | (g) says that on the start line and in START_COUNTDOWN a tag's role line equals the Reveal's. Coverage is the leader, the followed runner and `top10` ranks 1 to 10, and FR-99 marks a leader only from RACING. The Brief never says which tags carry a role line before ranks exist. Virgo's decision 19 does not tell him there may be none before GO. | State the rule for the start line and Countdown. If none show, reword (g) and add that to decision 19. |

Checked and fine: AC-FE-03 (d) puts `overlay.ts` in the guard, so F-08 holds. A-420 to A-426 are consistent with AC-FE-16, AC-FE-17 and decisions 20 and 23. The 18-fails path is in A-421. T-FE-19 and T-FE-20 map to AC-FE-16, AC-FE-17 and AC-FE-03 (d). The role line stays display only. No claim calls a role official.

Not checked: the design spec and delta were not re-read. All v2 sections were left unread.

/Users/devvirgo/Workspace/primetech/werewolf-racing/docs/delivery/WI-20261211-01/observer-sb.md: fix then ship
