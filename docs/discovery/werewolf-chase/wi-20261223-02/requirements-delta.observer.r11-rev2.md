**Observer report: requirements-delta.md — PASS**

Revision 2, Gate 2, round 2 of 2. Round 1 (`requirements-delta.observer.r7.md`): C=0 M=8 m=5, all fixed; round 2 confirmed M-01, M-02, M-03, M-06 and m-01 to m-05, and found the rows below. Every row was fixed in the draft after round 2. No third round was run (two-round limit), so these fixes are writer-applied, not re-observed. The pre-pivot report is `requirements-delta.observer.r6-prepivot.md`.

| ID | Severity | Location | Check | Problem | Fix applied |
|---|---|---|---|---|---|
| M-01 | Major | §0 rows | Contradiction | NFR-103 and BR-42 listed as both changed and unchanged | Removed from "Unchanged"; BR-16 added to "Changed" |
| M-02 | Major | FR-269, FR-284, NFR-132 | Contradiction | Decode-all-in-10-s vs decode during RACING; READY gated or not | FR-269: decoding starts at once, Start never waits; NFR-132: fetch all, decode sheets and S1, S2 within 10 s |
| m-01 | Minor | FR-262 | Visual | Fixed sun over scrolling far roofs | Sun and cloud anchors above the highest far roofline |
| m-02 | Minor | A-740 | Missing value | No factor for fence or sprites | Fence 1.0; sun fixed; clouds 0.1; sprites with mid; lion lane with fence |
| m-03 | Minor | NFR-131 | Geometry | Near strip 108 px would cover row 4 | Near ≤ 56 px |
| m-04 | Minor | FR-269 | Uncovered case | Backward camera jumps to evicted settings | S1 kept resident; fallback until re-decoded; GPU cap 64 MB for three settings |
| m-05 | Minor | §6, §10 | Traceability | FR-284, FR-215 missing | Added |
| m-06 | Minor | §0 | Completeness | BR-16 not listed | Added |
| m-07 | Minor | NFR-135 | Testability | Per-line deltas within noise | Gate on the total (≤ 3.4 ms incl. 0.5 ms allowance), lines reported |
| m-08 | Minor | BR-42 | Wording | Banner animate-in reacts to a lead change | FR-278 added to the exception |
| m-09 | Minor | FR-283 | Logic | Strips-only miss led to useless cuts | Stop at the gate when the strips-only run misses |

**Open for the owner:** Virgo at P2 (revision 2): Q-180 to Q-186.

VERDICT PASS C=0 M=0 m=0
