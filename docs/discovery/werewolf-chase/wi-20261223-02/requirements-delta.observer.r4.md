**Observer report: requirements-delta.md — FAIL**

Gate 2, round 2 · All 12 findings of round r3 are fixed · Open: 1 Critical, 1 Major, 2 Minor, all introduced or exposed by the fixes · Verdict: fix then ship

## Round r3 findings

| ID | Severity | Status |
|---|---|---|
| C-01 gate order | Critical | Fixed, confirmed (Task 12.b) |
| C-02 masked Normal hashes | Critical | Fixed, confirmed (NFR-100, Task 12.a) |
| C-03 flash window and area | Critical | Fixed, confirmed (NFR-109) |
| M-01 2027-28 sign and animal | Major | Fixed, confirmed (FR-212, A-643) |
| M-02 27 to 29 Dec | Major | Fixed, confirmed (§1, Q-160) |
| M-03 slip rule | Major | Fixed, confirmed (RK-91, Q-160) |
| M-04 pilot waiting on version 13 | Major | Fixed, confirmed (Task 12.b, A-639, RK-91); see M-06 |
| M-05 goal target | Major | Fixed, confirmed (§1 Goal) |
| m-01 gate screenshots | Minor | Fixed, confirmed (FR-230) |
| m-02 rig scale for extras | Minor | Fixed, confirmed (FR-217) |
| m-03 other hand | Minor | Fixed, confirmed (FR-216) |
| m-04 sprite golds | Minor | Addressed, but the fix is reopened as C-04 |

## Open findings

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| C-04 | Critical | §4 NFR-107, added clause; FR-214, FR-216 | R4 | No opaque New Year strip pixel may be within ΔE 10 of #FFD23F. New Year rigs are copies of the normal rigs and keep identity colours and signature props. A scan of `public/art/sprites/*/*.png` finds such pixels in 91 of 195 roles today (for example I156 #F2C838, ΔE 2.6; I163 #F4C830, ΔE 2.4). The gate cannot pass without recolouring roles. | Limit the check to colours the New Year outfit, extra or kit adds, or drop it and check golds on the contact sheet. |
| M-06 | Major | §6 Task 12.a, Task 12.b; NFR-101; A-639 | F3 | Work now starts on version 12's shape before version 13 merges, and Task 12.a records the Christmas hashes before any code change. Version 13 then changes the Christmas look (sleigh, moon, décor, wording), so hashes recorded before it cannot match at merge. | Record, or re-record, the Christmas hashes on the version 13 merge commit, before this item's merge. |
| n-01 | Minor | §6 Task 12.b vs FR-230 | F3 | "The greeting parts (FR-224) join at merge", but FR-230 needs the greetings at the landscape gate, which comes before the merge. | Say they join before the landscape gate, once version 13 has merged. |
| n-02 | Minor | §4 NFR-109 | R5 | "Saturated red changes are counted the same way" does not say what a saturated red change is. WCAG defines the red flash separately from the luminance test. | State or cite WCAG's red flash definition. |

**Fix first:** C-04, the new strip colour check fails on colours the roles already have.

**Open for the owner:** none.
