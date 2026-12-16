**Observer report: SB-WI-20261204-05-v2 (solution-brief.md), Gate 2, round 2** · 4 findings: 0 Critical, 1 Major, 3 Minor · Verdict: fix then ship

Round 1 check: C-01 fixed (decision 8 and Q-42 on the first screen, AC-FE-21 (c), AC-FE-22 (b), TC-19, TC-20 and A-353 gated at 300 px portrait and 180 px landscape, matching design Q-42's measured 134 px and 74.4%). M-01 fixed (§7 now "stage size ... no drawing rule changes"). M-03 fixed (superseded list on the first screen). m-01 to m-05 fixed (rows 33 to 37 confirmation, TC-11 sheet and panel open, AC-FE-20 cap, §8 revision date, Key gaps, A-312). M-02 changed, not fixed (see M-01 below).

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| M-01 | Major | §5 Build order ("T-FE-18 to T-FE-20 run after T-FE-09 and before T-FE-10"); T-FE-18 (AC-FE-20 b), T-FE-20 (AC-FE-22) vs T-FE-10 | Served by a task | The round-1 fix reversed the dependency. T-FE-10 builds the per-class race-screen CSS, the 81 px pp top bar, the band and the progress strip. AC-FE-20 (b) needs the band ("above the band") and AC-FE-22 (b), (c) measure the clock and ID on the top bar and race share, so T-FE-18 and T-FE-20 cannot pass before T-FE-10 | Split T-FE-10 into the per-class bars, band and strip (first), and the AC-FE-12 measurements (after T-FE-18 to T-FE-20); or order 10, 18, 19, 20 and move AC-FE-12 (c), (d) to the later task |
| m-01 | Minor | §12 Shape assumptions A-331 (still 300 px, in the range A-320 to A-331 that decision 1 accepts) and §8 "Departures from the delta" (lists only Q-41 and A-289) | F3 | A-331 as the delta wrote it and the Brief's gated 180 px landscape differ; the departure is stated only in decision 8 and the A-331 note | Add A-331 and Q-42 to the §8 departures sentence |
| m-02 | Minor | §12 decision 8 "non-blocking" with ACs "written to that answer" | F5 | No fallback if Virgo answers no: AC-FE-21 (c) and AC-FE-22 (b) would fail at 800x360, which the design already shows | State that a "no" returns the Brief to the design step for landscape |
| m-03 | Minor | §12 FAQ order: Q-18 to Q-20 still sit between Q-13 and Q-14 | R2 | Out of sequence | Reorder |

**Fix first:** M-01, the task order for T-FE-10, T-FE-18 and T-FE-20.
**Open for the owner:** Landscape keyboard 180 px against the delta's 300 px (decision 8) — Virgo.

Verdict: fix then ship; 0 Critical, 1 Major.
