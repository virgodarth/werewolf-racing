**Observer report: solution-brief-v2.md — FAIL**

**Observer report: solution-brief-v2.md, Gate 2** · 4 findings: 0 Critical, 1 Major, 3 Minor · Verdict: fix then ship

Round 2. Of the 15 findings of round 1 (`observer-solution-brief-v2.r1.md`), 13 are resolved. v2-05 is resolved except for the Brief's own basis text (w2-02). v2-14 is answered by a new rule that has no task or check (w2-01). The new numbers (10,000,000 B, 75,000 B, 104 px, 162 against 192 MB, 62 against 64 MB) agree across the Brief, the requirements delta and ADR-016, and the sums are right. No document still asks for a hop.

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| w2-01 | Major | Brief §4 DRV-02 and requirements NFR-183: "only the first place's pieces load before a race, so the first download stays ≤ 15 MB" | R5, F3 | This is new behaviour with no acceptance criterion, task or test. The loader already built for T-FE-08 does the opposite: `RoadScene.load` on `feat/WI-20261225-03-fe` reads all 16 pieces at once when the look is set. Without a task the rule will be missed, and the two art caps still add up to 13.5 MB before code, fonts and music. Nothing says when the other four places load, or what shows if one is late | Add the rule to a task and to AC-FE-07 or AC-FE-11 with a measured first download, or drop the rule and show that everything together stays within 15 MB |
| w2-02 | Minor | Brief §4 Download, Basis column | S2 | The basis still names only the 6.7 KB still. The source of 6.8 MB, 34.8 KB a strip, is now in `samples/README.md` "Sizes", but the Brief does not point to it. That figure comes from six turning views standing in for running poses | Name the strip measurement, its stand-in material and the file |
| w2-03 | Minor | ADR-016, "Analysis record" line and Decision outcome "4.40 each in the Brief" | R4 | The ADR links to `solution-brief.md`, which is version 1 and says 4.60 | Link to version 2 |
| w2-04 | Minor | Requirements §2 "Stand-in"; FR-358 against FR-352 | R2, R4 | A stand-in is still defined as "a still", but it now also has a run strip. FR-358 draws every role from Virgo's catalogue picture, while I141 to I160 are not in it (FR-352) | Update both rows |

**Fix first:** w2-01.

**Open for the owner:**

- Virgo: version 2 raises two limits he accepted in version 1: the characters' download from 3,000,000 to 10,000,000 B (about 8.1 MB expected), and the memory limit on this Mac from 128 to 192 MB. Does he accept both?
