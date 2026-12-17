**Observer report: SB-WI-20261216-01-v1 (solution brief), Gate 2, round 2** · 6 findings: 0 Critical, 1 Major, 5 Minor · Verdict: fix then ship

Round 1 findings M-01 to M-06 and m-07 to m-15 are fixed in the draft. Only what is still wrong or new is listed.

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| M-01 | Major | § 5 AC-FE-07 and § 9 TC-07 ("seeded 8-runner race at the 60 s preset ... at the final stretch C4 stops and C5 starts") | O2 | No seed is named. The only known seed (`TC01_SEED = 4602` in `e2e/audio-flow.spec.ts`) was found by search for 8 runners at 30 s so that FinalStretch starts before the first crossing (file comment, Q-25). Nothing shows this holds at 60 s, and a runner crossing first would end C4 without C5 and fail check (b). The race also runs about 44 s of real time before C5, and the Brief names no timeout. The round 1 fix for M-05 swapped the 300 s case for 60 s without saying why | Name the preset and the seed and how it was found, or reuse 4602 at 30 s; state the Playwright timeout |
| m-02 | Minor | § 1 track-table caption ("Virgo named the carols, the BA added the two classical themes") and § 12 item 4 | S2, F3 | Virgo's answer 1 names two carols (We Wish You a Merry Christmas, Jingle Bells). Deck the Halls is also the BA's addition, so Virgo is told the list holds only two additions when it holds three. The delta's Q-61 has the same wording, but the Brief is what he accepts at G0 | Say he named two carols and the BA added Deck the Halls, William Tell and the Mountain King |
| m-03 | Minor | § 5 AC-FE-02 (e) "master peak ≤ −1 dBFS in the busiest permitted mix" | O2, R2 | NFR-50 defines the mix (the track, the crowd and 4 one-shots at once). The AC names it "busiest permitted mix", which a builder can read differently | Use NFR-50's mix in the AC |
| m-04 | Minor | § 10 risk row 1, mitigation "tunes loop a short section (A-403)" | F5 | A-403 allows 8 to 32 bars, and the row itself says a 32-bar tune never finishes at 30 s. The clause does not reduce the impact | Drop the clause, or cap the section length and say so |
| m-05 | Minor | § 9 TC-05 ("Given the setup screen in English at 1280x720 ... nothing is clipped at either size in either language") | O2 | Only one size is given, so "either size" has no referent. AC-FE-05 (f) requires 1280×720 and 1920×1080 and the open-list screenshot per language, which TC-05 does not show | Name both sizes in the case, or point to AC-FE-05 (f) |
| m-06 | Minor | § 12 items 8 and 9, the assumptions table between them, and the Terms paragraph last | R1, R2 | Item 9 (RK-31) sits after the table that belongs to item 8, so the list breaks. Terms (track, tune, C4, INV-1) come last, though § 1 and § 3 already use them | Move item 9 above the table; put Terms before the table or link to them from § 1 |

**Fix first:** M-01. AC-FE-07 is the only end-to-end proof that the tune plays and C5 takes over, and as written it may not reach the final stretch.
**Open for the owner:**
- Delivery lead: which seed and preset prove "C4 stops, C5 starts" with a tune picked (M-01).
- Virgo: Q-61 is decided on a list that holds three BA additions, not two (m-02).
