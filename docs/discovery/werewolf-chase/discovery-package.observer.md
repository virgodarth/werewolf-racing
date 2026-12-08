**Observer report: discovery-package.md version 3, Gate 2 (round 3, minimum clock 22 s)** · 10 findings: 0 Critical, 0 Major, 10 Minor · Verdict: ship

The 22 s change is complete: no 16 s clock minimum remains in the requirements, registers, DBML, canvas, glossary, Story 1.3, Story 2.1 or the Brief-effects paragraph (the remaining "16" hits are the 16 reference-sheet characters and an unrelated WSJF score). Findings m-01 to m-06 are carried forward unchanged from round 2.

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| m-01 | Minor | D6 FR-17 ("at most 10 characters"); D5 "Lead pack" and A-74 ("plus a found runner during a cut") | F3 | The cap is 10 in FR-17 and 11 during a cut in D5 and A-74 | Say "at most 10, or 11 during a cut" in FR-17, or exclude the found runner from the cap |
| m-02 | Minor | D6 FR-47 ("single-line lists ... wrap it to a second line") | R5 | A list defined as single-line wraps to two lines; row height is not stated | Rename the lists "name lists", or state the row height |
| m-03 | Minor | § 0 decisions V-1 to V-10, D6 Source column vs role ids V060 and V065 | R2 | The "V-n" decision ids share the prefix V with role ids | Use a prefix that is not a faction letter, for example "VD-8" |
| m-04 | Minor | D10 Option A risks ("by weeks"), Option C ("for weeks"), D16 time-to-learn cells "weeks" for A and C | S2 | No source or estimate for the "weeks" | Remove them, or say "not estimated" as for B |
| m-05 | Minor | § 0 "Changed" and "Added" bullets ("observer round 1"); A-73; A-74 Source ("observer M-03") | S3 | The document names its own review process; A-73 is a withdrawn bookkeeping row | Drop the review references and the A-73 row |
| m-06 | Minor | § 0 "Changes in this version" (about 1,000 words before D1); § 7 rows A-02, A-05, A-12, A-15, A-17, A-32 ("Version 2 text") | R3 | The log restates the Source columns; superseded text sits in current register rows | Cut the MV list to the notes not adopted, and move version-2 text to the history file |
| m-07 | Minor | § 0 decision V-8 ("see the last line of this log"); the 22 s line sits inside the MV notes list, above the "Effect on the Solution Brief" paragraph | R4 | The pointer says "last line" but the 16 → 22 s line is not last. The V-8 changed-list names FR-01, FR-02, C-04, A-07, NFR-04, D15, Story 1.3 and Story 2.1, and omits the other places that now read 22: D5 "Race clock", the D14 Race canvas inbound, H-03 (D6 and § 7) and the MV-18 note | Point to the line by its date, and add D5, D14 and H-03 to the V-8 list |
| m-08 | Minor | D18 Story 2.1 clock AC ("Given clock 901, 21, "60.0" or "+60"") | O2 | The test values cover the invalid side only. No AC checks that 22 and 900 are accepted, so a boundary shift to 21 or 23 would pass | Add a valid case with clocks 22 and 900 |
| m-09 | Minor | § 0 log line "2026-12-07, after P2 ... because under A-36 no runner crosses before about 18 s" | R2 | A-36 is a Brief assumption (A-35 to A-51 belong to the Brief); it is not in this document's register, so the 18 s reason cannot be checked here | Name the Brief and its version, or state the 18 s figure in the log |
| m-10 | Minor | Header "Status: accepted by Virgo (P2, 2026-12-07)"; § 0 "Virgo decides: acceptance of version 3, including the proposed assumptions A-60 to A-74"; § 7 A-60 to A-72 and A-74 status "proposed, awaiting Virgo at P2" | F3 | handoff.md records version 3 accepted with A-60 to A-72 and A-74 (A-73 withdrawn). The header says accepted while the first screen and the register still say awaiting | Set those assumptions to confirmed, and turn "Virgo decides" into the record of the acceptance |

**Fix first:** m-10. After acceptance, the first screen still asks Virgo for a decision he has made, and the register still shows his accepted assumptions as proposed.

**Open for the owner:**
- Virgo: the camera span of 15% and the cap of 10 characters (A-74) were accepted as proposals. Task 3.a is the check.
- Virgo: a host who sees the leader mid-race can stop the race and deal again with a new seed (R-07). Is that acceptable beyond the confirmation and the "stopped, no winner" notice?
- ba-discovery author: with a 22 s minimum and pacing at 85% of the clock, the first finish lands near 18.7 s, close to the 18 s earliest crossing under A-36. Is the NFR-13 band (60% to 100% of the clock) reachable at a 22 s clock?
