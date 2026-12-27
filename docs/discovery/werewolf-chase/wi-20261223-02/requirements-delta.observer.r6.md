**Observer report: requirements-delta.md — PASS**

Gate 2, round 4 (NFR-109 against WCAG 2.2 only; other rows carry the status confirmed in r4 and r5) · Open: 0 Critical, 0 Major, 1 Minor · Verdict: ship

| ID | Severity | Status |
|---|---|---|
| C-01 | Critical | Fixed, confirmed |
| C-02 | Critical | Fixed, confirmed |
| C-03 | Critical | Fixed, confirmed |
| C-04 | Critical | Fixed, confirmed |
| M-01 | Major | Fixed, confirmed |
| M-02 | Major | Fixed, confirmed |
| M-03 | Major | Fixed, confirmed |
| M-04 | Major | Fixed, confirmed |
| M-05 | Major | Fixed, confirmed |
| M-06 | Major | Fixed, confirmed |
| M-07 | Major | Fixed, confirmed |

## Open

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| n-03 | Minor | §4 NFR-109, red flash clause | S2 | "In each transition, one state has R/(R+G+B) >= 0.8" is narrower than WCAG 2.2 Note 3 (https://www.w3.org/TR/WCAG22/), which asks this of one transition of the pair. They differ only when the sequence does not return to a saturated red. | Say "one transition of the pair is to or from a state with R/(R+G+B) >= 0.8". |
