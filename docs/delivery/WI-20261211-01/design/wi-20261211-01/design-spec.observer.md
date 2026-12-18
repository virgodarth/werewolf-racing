**Observer report: design-spec.md (WI-20261211-01, version 3 after errata), Gate 2, round 4** · 1 finding: 0 Critical, 0 Major, 1 Minor · Verdict: ship

Round-3 items checked against the file on disk. M-01 (A-362 density row): resolved; the Assumptions row, "The five settings" intro, Tokens `scene.detail-anchor` and Q-51 all say one anchor per 300 scenery px (1,200 px at 1080p), at most 2 of each detail in view. m-01 (title version): resolved. m-02 (confetti trigger): resolved, the Confetti row now reads "from the first crossing (winner `method` `finish`)". m-03 (race-area range): resolved, the Design record separates the scene boards (76.8% to 78.6%) from the two blend boards (65.1%, Q-52). m-04 (unnamed departures): resolved, the intro lists the ordinal suffix and the leader-followed status line as small differences. m-05 (per-detail cap): resolved in Q-51 and A-362. m-06 (self-narration): resolved, the clause is gone. m-07: partly resolved, see m-08. No new Critical or Major found.

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| m-08 | Minor | Accessibility, pair table row "World bridge over the river" ("1.32; 5.32 ... decorative scenery, no minimum") vs delta NFR-44 ("bridge and flag ≥ 3:1 against the scenery behind them") and the intro's list of departures | D2 | The row states a result that fails NFR-44's 3:1 for the world bridge deck, and calls it "no minimum". The delta wins, and this departure is not in the intro's named list, so a QA lane testing NFR-44 would fail it | Name it with the other departures, or raise it as a Virgo question: does NFR-44's "bridge" mean the bar icon only? |

**Fix first:** m-08, a one-line naming of the NFR-44 reading. It does not block P3.
**Open for the owner:**
- Virgo: Q-50 (direction A), Q-52 to Q-54, and Q-40 and Q-42 to Q-46 in the delta. The finish-time line depends on Q-46.
- Virgo (m-08): is the world bridge's 1.32:1 deck contrast acceptable because the "50%" chip and the bar icon carry the meaning? NFR-48 says "from the scenery alone", yet FR-94 requires the readable banner.
- Not verified: no motion, frame rate, blend sweep or wolf cycle has been seen; the boards are stills and the spec says so.
