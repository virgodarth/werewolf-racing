**Observer report: requirements-delta.md — FAIL**

Round 2 on revision 3.2. Open: 1 Critical, 1 Major, 1 Minor. Verdict: fix then ship.

| ID | Status | Severity | Location | Problem | Fix |
|---|---|---|---|---|---|
| V-01 | Fixed | Critical | FR-301, NFR-151 | FR-52 and NFR-20 are kept; FR-301 only adds a nudge (see N-01). | |
| V-02 | Fixed | Major | NFR-151 | The leader and followed pair at one spot is excluded. | |
| V-03 | Reopened | Major | FR-300, NFR-150, Q-210 (a), A-850 | The band and the replacement are now stated, but 16 depths over the same band cannot reduce the measured share: only a feet separation of 26 of 41.5 stage px gets a pair under 50%, and 16 levels spread like 8. A simulation of the 24.7 × 52 box (random x, 10 to 40 runners in a row) gave 16 depths a share 0.7 to 1.4 points higher than 8. Virgo would accept a fix that does not fix "a lot of overlap chars". | Pick a lever that can move the figure (wider band, smaller drawn scale, x spread) and ask him, or tell him 16 depths will not reduce overlap and drop the halving target. |
| V-04 | Fixed | Major | FR-300 | Depth is a function of the lane only, so no hopping. | |
| V-05 | Fixed | Major | FR-302, A-853, NFR-153 | Dev server only; `dist/` is checked for the path and both labels (see N-02). | |
| V-06 | Fixed | Minor | NFR-150, NFR-152 | Per seed, viewport and rig scale stated. | |
| V-07 | Fixed | Minor | NFR-152, A-854 | Kit over kit added; the reading of clothes is stated and open to his correction. | |
| V-08 | Fixed | Minor | §1, Story 12.9, §10 | All traced. | |
| N-01 | New | Critical | FR-301 500 ms hold, NFR-151 vs FR-52, NFR-20 | A nudged tag that runs into a higher-ranked tag 100 ms later must be hidden (0 overlapping frames), but may not change again for 500 ms. The same applies to two changes within 500 ms in a moving pack. Both rules cannot pass. | Hiding is always immediate; the hold applies only to showing again or removing a nudge. |
| N-02 | New | Minor | FR-302 vs Q-211, "preview" | The preview Virgo saw was a test run on a build. A dev-server-only stand-in does not appear there or in `vite preview`. | Say he views the stand-in on the dev server. |

**Open for the owner:** Virgo, which lever may reduce pack overlap (V-03).
