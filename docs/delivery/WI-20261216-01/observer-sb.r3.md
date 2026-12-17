**Observer report: SB-WI-20261216-01-v1 (solution brief), Gate 2, round 3** · 1 finding: 0 Critical, 0 Major, 1 Minor · Verdict: fix then ship

Round 2 findings M-01 and m-02 to m-06 are fixed in the draft (seed 4602 at 30 s with the file's timeout; the three BA additions named; NFR-50's mix in AC-FE-02 e; the clause dropped from risk row 1; both sizes in TC-05; item 9 and the Terms moved). Only what is still wrong or new is listed.

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| m-01 | Minor | § 9 TC-07 ("Given "We Wish You a Merry Christmas" is picked and sound is on / When GO shows") | O2 | The round 2 fix for M-01 went into AC-FE-07 only. The test case names no seed, preset or runner count, and "at the final stretch C4 stops and C5 starts" holds only for seed 4602, 8 runners, 30 s (the file comment on `TC01_SEED`). A QA lane designing from the TC alone can pick a race where a runner crosses first and C5 never starts | Add "8 runners, seed 4602, 30 s preset" to the Given line, or point to AC-FE-07 |

**Fix first:** m-01.
**Open for the owner:** none new. Virgo's open items are those in § 12 (decisions 3 to 9).
