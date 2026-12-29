**Observer report: solution-brief.md — PASS**

**Observer report: solution-brief.md, Gate 2** · 6 findings: 0 Critical, 0 Major, 6 Minor · Verdict: fix then ship

Round 2. All 18 findings of round 1 (`observer-solution-brief.r1.md`) are resolved in the documents; m-05 leaves a new, smaller question about the manifest's path (n-02).

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| n-01 | Minor | §12 Q-09: "neither waits for the other until T-FE-16"; §5 T-FE-11: "shown in motion"; T-FE-08: "until T-FE-12 lands" | R4 | The first gate shows the 8 stills hopping, which needs FE/code's `pose.ts` (T-FE-03) and the arena change (T-FE-04). T-FE-08 also swaps its test pieces for those of T-FE-12. So the lanes do wait for each other before T-FE-16 | Name these two dependencies in Q-09 |
| n-02 | Minor | §5 AC-FE-12; §6; §7 | R2 | `art/themes/normal/` has two meanings. In §7 it is a site address, served from `public/art/themes/normal/`. For the manifest (AC-FE-12, §6) it could be that or the repository's own `art/themes/normal/`, which FE/art also owns | Write the manifest's path from the repository root |
| n-03 | Minor | §9 and §11, rows FR-365 to FR-373 and FR-367, FR-372 | R4 | The trace table sends the five places, landmarks, place name and distance signs to TC-04 and TC-08, and the tag rule to TC-02. Those cases test reduced motion, approval, and runners in view with their order. No test case looks at the places, signs or tags | Add one case for them, or correct the TC column |
| n-04 | Minor | §5 AC-FE-15, T-FE-16: "new hash records exist for Normal with the look on" | R5 | Neither the records' folder nor the spec that compares them is named. The command checks that `look-gate.md` is not empty but not that the records exist | Name the folder and the spec |
| n-05 | Minor | ADR-016, Confirmation and DRV-02 | R4 | The ADR cites AC-ART-03, which does not exist; the size check on the stills is AC-FE-13. Its DRV-02 also leaves out the 64 MB limit for a phone-size window that the Brief's DRV-02 has | Correct the AC and add the limit |
| n-06 | Minor | `readiness-review-r1.md` CH-04, CH-07, §3, §6 | R4, S2 | The review lags behind version 17. CH-04 is marked answered by Virgo, but the two answers it quotes are about name tags and places, not about the find, follow, stop, sound and language controls (A-893 is still an assumption). CH-07 counts 50 pictures and leaves out the 16 scene pieces. The scorecard has no row for FR-368, FR-369 or FR-372 to FR-374. §6 lists A-892 and A-895 as awaiting confirmation, although both are settled | Update these four places |

**Fix first:** n-01, because the first gate of 27 December depends on code that Q-09 says it does not need.

**Open for the owner:**

- Virgo: accepting the Brief also accepts requirements version 17, the design spec and assumptions A-890 to A-897. Two of them are readings of what he said or drew: every control of today's race screen stays although his picture leaves them out (A-893), and the place names and 10% marks stay (A-894). Does he agree with both?
