**Observer report: requirements-delta.md — FAIL**

Gate 2, round 3 (only the four r4 findings) · Open: 0 Critical, 1 Major, 0 Minor · Verdict: fix then ship

## Round r4 findings

| ID | Severity | Status |
|---|---|---|
| C-04 strip colour check | Critical | Fixed, confirmed (NFR-107: only colours the role's normal palette lacks are checked) |
| M-06 Christmas hash baseline | Major | Fixed, confirmed (NFR-101, Task 12.a: recorded on the version 13 merge commit) |
| n-01 greeting before the gate | Minor | Fixed, confirmed (Task 12.b) |
| n-02 red flash definition | Minor | Definition added, but it is the wrong version: reopened as M-07 |

## Open findings

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| M-07 | Major | §4 NFR-109, red flash clause | S2 | It gives "(R − G − B) × 320 > 20" as WCAG 2.2's saturated red test. That is the earlier working definition. WCAG 2.2 (Note 3 of the thresholds definition, https://www.w3.org/TR/WCAG22/) says: one state of a transition has R/(R+G+B) ≥ 0.8, and the two states differ by more than 0.2 in the CIE 1976 UCS chromaticity diagram. The safety test would be built to the wrong rule. | Replace the formula with the WCAG 2.2 definition. |

**Fix first:** M-07, a one-clause change.

**Open for the owner:** none.
