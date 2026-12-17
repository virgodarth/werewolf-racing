**Observer report: requirements-delta.md (WI-20261216-01, race music picker), Gate 2, round 5** · 4 findings: 0 Critical, 0 Major, 4 Minor · Verdict: fix then ship

Round 4 check: M-01 (A-403 now has one time cap, 8 to 24 s, and no bar range), m-03 (§ 1 names "the two melodies with no print before 1931") and m-04 (Q-63 no longer says "traditional"; A-404 names the Jingle Bells chorus; NFR-52 and Q-63 agree with A-404) are fixed. m-02 is half fixed: RK-31 is restated, § 1 is not. The four findings below are open.

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| m-01 | Minor | § 1 "Biggest risk" ("so a long tune does not finish once") | F3, R4 | RK-31 now says "a loop longer than 17 s", and A-403 allows tunes up to 24 s. § 1 still says "a long tune" with no length, so a reader who stops at the first screen cannot tell which tunes are at risk | Say "a tune longer than 17 s (A-403 allows up to 24 s) does not finish once" |
| m-02 | Minor | § 5 A-403 ("keeps each rendered buffer under about 4.6 MB") | S2, R4 | The figure holds only for mono, 32-bit float, 48 kHz (24 s × 48,000 × 4 B). None of these is stated, and the audio source shows no buffer format. Stereo would double it. The channel count was an open point in round 4 and is still unstated | State the channel count, sample rate and sample size the 4.6 MB assumes, or give the cap as a length only |
| m-03 | Minor | § 3.1 `jingle-bells` row, "Print the note table is typed from" ("The 1857 Ditson print for the verse") vs § 5 A-403, A-404 ("loops its chorus") | R4, R2 | A-403 and A-404 say the track loops the chorus, and NFR-52 types the 1857 chorus if Q-63 is declined. The row names the print "for the verse", so the table does not say which print section is the reference for the looped part | Change the row to "the 1857 Ditson print for the chorus (used only if Q-63 part 2 is declined); the modern chorus has no print" |
| m-04 | Minor | § 3.2 FR-127 vs § 1 "Cost" ("App-layer changes only: the audio recipes, the session options, the setup screen and the strings") | F3, R4 | FR-127 adds the track ID to the cue-log entry. The audio module's `CueLogEntry` has fixed fields (cue, action, times, reason) and no track field. The module reads views only, so the pick also has to reach it. Neither change is in the Cost line | Add "the cue-log entry and how the pick reaches the audio module" to the Cost line, or say where the ID is carried |

**Fix first:** m-02. The 4 MB-class buffer figure sizes the tunes and the build lane's memory check, and it rests on three unstated format choices.
**Open for the owner:**
- Virgo: Q-63 (keep both no-print melodies). The answer decides whether NFR-52 tests the 1857 chorus or only the listening check covers `jingle-bells`.
- Virgo: Q-60 (default track), Q-61 (the list, two classical themes beyond the carols), Q-62 (Vietnamese names).
- Virgo or the design lane: Q-64, skipping the design step.
- Build lane: how the pick reaches the audio module without breaking "reads views only" (BR-11, INV-1), and whether the cue-log schema may gain a field.
