**Observer report: requirements-delta.md — PASS**

Gate 2, round 2 of 2 (round 1: `requirements-delta.observer.r1.md`, C=2 M=8 m=9, all fixed and confirmed by round 2). Round 2 found C=1 M=3 m=4; every row below was fixed in the draft after the round. No third observer round was run (two-round limit), so the fixes are writer-applied, not re-observed.

| ID | Severity | Location | Check | Problem | Fix applied |
|---|---|---|---|---|---|
| C-01 | Critical | FR-210 vs NFR-100, NFR-101 | Contradiction | A third, longer option widens the native theme `<select>`, so the Normal and Christmas setup hashes could not match | NFR-100 and NFR-101 mask `#setup-theme` in setup captures, the only allowed difference |
| M-01 | Major | FR-232 | Untestable | Re-picking the same option in a native select fires no change event | Notice carries a "Try again" / "Thử lại" button; a pick of another theme also retries |
| M-02 | Major | FR-212 vs FR-225, FR-226 | Contradiction | Season sign and Goat need the date, which may not reach the arena; season unstated for a manual pick | FR-212 resolves the season row once at load (window, else next, else latest) and passes only sign and animal; A-643 |
| M-03 | Major | RK-91 vs A-639 (was A-609) | Contradiction | Fallback rebase on version 12 would remove FR-224's mechanism | Fallback dropped: wait for version 13, the date moves by the slip, Virgo told |
| m-01 | Minor | FR-223 | Consistency | Moon not in FR-223 | Moon added, stays with fireworks off |
| m-02 | Minor | §3a | Unbacked claim | "own arch" | Removed |
| m-03 | Minor | NFR-101 | Testability | No capture conditions | Reduced motion, 60 s clock, fonts loaded |
| m-04 | Minor | Header, §7, §8 | Factual | A- and Q- IDs collided with the WI-20261223-01 Brief (A-614, Q-151) | Renumbered A-620 to A-643, Q-160 to Q-165; header names the Brief's highest |

**Open for the owner:** Virgo at P2: Q-160 to Q-165; the frame-rate and byte risk of "All of it" is measured only at the pilot.

VERDICT PASS C=0 M=0 m=0
