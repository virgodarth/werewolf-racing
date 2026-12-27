**Observer report: requirements-delta.md (version 16.1), Gate 2, round 2** · 7 of 7 closed, 1 new finding: 0 Critical, 0 Major, 1 Minor · Verdict: ship

| ID | State | Location | Note |
|---|---|---|---|
| M-01 | Closed | Changes table, FR-319 row; FR-319; NFR-175; A-932; Q-224; Q-255; §8 header; Gherkin "close finish" | The extension is now an open question, marked wherever it is used. |
| M-02 | Closed | FR-311; A-874; §4f; RK-149 | The rim change is a requirement and "quicker step" is gone. `tag-contrast-check.py` reproduces its saved output, which matches §4f; New Year's rim is on today (`themes.ts`, `tagRim`). |
| M-03 | Closed | FR-317; NFR-172 | The standing dragon has an 8 px clearance from the panel and Top 10. A 320 px box fits left of the panel. |
| M-04 | Closed | NFR-173; RK-152; Changes table; §1 Recommendation | "Latest" is gone and there is one fallback. |
| m-01 | Closed | Changes table, FR-310 row; FR-310 | The colour change is listed and the row is marked. |
| m-02 | Closed | A-932; `finish-gap-sim.mjs`, `finish-gap-sim.txt` | The rerun is identical to the saved output, and A-932's figures match it. |
| m-03 | Closed | FR-315 | Same wording as NFR-174. |

New:

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| n-01 | Minor | NFR-172, against Q-256 | R4 | FR-317 and §4d mark the 30 s dragon open, but NFR-172 states it as settled (1 pass on 30 s, no overlap with the lion dance). Q-256 (b) would make the count 0, and (c) would break the no-overlap rule. | Mark NFR-172's 30 s figure "open, Q-256". |

**Fix first:** n-01; it does not block asking Virgo.
**Open for the owner:** Virgo: Q-254 (background), Q-255 (finale extension), Q-256 (30 s dragon).
