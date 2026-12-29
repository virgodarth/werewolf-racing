**Observer report: requirements-delta.md — FAIL**

Round 3 on revision 3.2. Open: 0 Critical, 1 Major, 1 Minor. Verdict: fix then ship.

| ID | Status | Severity | Location | Problem | Fix |
|---|---|---|---|---|---|
| N-01 | Fixed | Critical | FR-301, NFR-151 | Hiding is immediate; only re-showing and nudges are held. Zero overlap holds. | |
| V-03 | Reopened | Major | FR-300, A-850, Q-210 (a), RK-140 | The band is barely taller overall. Today feet span 445 to 911 (466 px); FR-300 spans 445 to 920 (475 px), 9 px more. A-850 compares 475 with 5 × 62 = 310, leaving out the gaps between rows. Those 39 px gaps are why adjacent rows never overlap by more than 50% today (half a 78 px box is 39 px); touching bands remove that. A simulation of 200 runners (37 × 78 box, random x, four densities) gave today 92/72/47/34% against FR-300 90/69/44/31%. Halving is out of reach, and Virgo chose this lever to "really reduce" the overlap. | Tell Virgo the gain is about 3 points and ask again (smaller drawn scale in New Year, a track that starts higher, or accept it), and drop the 1.5 times claim. |
| N-02 | Fixed | Minor | A-853, FR-302 | Dev server only is stated; built previews use test routing. | |
| P-01 | New | Minor | FR-300 band edges | "Touching bands" with depths in each band lets the lowest depth of one row equal the highest of the next (540, 635, 730, 825). | Inset the depths from the edges. |

Band clearance at 1080p: top feet 445 equals today, so fence and top UI (panel, banner, Top 10) are no worse; bottom feet 920 are above the foreground strip (928) and bottom band (984). A found runner's 1.0x ring at 920 may dip about 6 px under the foreground strip, which is not worth a row.

**Open for the owner:** Virgo, the overlap lever in view of the measured gain (V-03).
