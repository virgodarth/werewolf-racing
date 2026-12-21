**Observer report: design-spec.md (v2, round 2), Gate 2** · 5 findings: 0 Critical, 2 Major, 3 Minor · Verdict: fix then ship

Round 1: C-01 (tablet ID line), M-01 (open-question count), M-02 (keyboard size), M-03 (delta-wins header), M-05 (cut match row in pl), M-06 (net and box) and the six Minors are fixed. M-04 is not fixed (M-01 below).

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| M-01 | Major | Measured, Tags bullet ("0 tags touching or under ... a distance chip, with 3 px clearance ... the check counts the chips"); `boards/pp640-findpanelkb-vi.png` | S2, R4 | In the board the yellow followed-runner tag still covers the "50%" distance chip, which shows as "0%". `measures.json` has `tagOcc` 0 and `tagHits` 0 for that render. This is round 1's M-04, unchanged. The claim of 0 tags on chips and the "pass on 218 of 220" floor rest on a check that misses it. | Fix the chip test and the tag placement in the short strip, or drop the claim. Re-count the floor. |
| M-02 | Major | Summary ("the clock and the followed runner's ID stay visible at all times"; "All five sizes meet their race-area targets"); Measured (800x360, 300 px keyboard: "Fails"); Design record Status "DONE" | F3, F1 | The Summary and Status say nothing about the failure. At 800x360 with the delta's 300 px keyboard, the ID is hidden, the field, Đóng and the match fall under the keyboard, and the race is 23.3% of the visual viewport, below NFR-34's 25%. The header also says A-341 is "the one exception", but the spec cannot meet NFR-34 as A-331 is written. A reader who stops at the first screen will think NFR-34 is met. | State the failure and Q-42's effect in the Summary. Say what the spec delivers if Q-42 is refused. |
| m-01 | Minor | Header ("the delta wins"); Open questions Q-41, Q-42 (Owner: "the delta, then Virgo") | R3, D2 | The delta's question table holds only Q-36, Q-37 and Q-38. Q-41 and Q-42 change delta A-322 and A-331 text, and Q-40 changes A-323's wording. The delta cannot trace them. | Add Q-40 to Q-42 to the delta's table. |
| m-02 | Minor | Sheet and panel open table (800x360 row: "58.2% / 87.2%" under "net / box", and "87.2%" under "no keyboard") | R4 | The box figure at 800x360 is the unchanged race box, 314 ÷ 360. It repeats the panel column and says nothing about the open Top 10. | Show "–" for the box, or state that the box is the closed race box. |
| m-03 | Minor | Changes in version 2, item 5 ("A-346"); A-346 row ("Withdrawn in v2's fix round") | S3, F5 | The row cites a withdrawn assumption and names the fix round. That is the document's own history, not a design fact. | Drop A-346 and its citation. A-285 and A-320 carry the tablet rule. |

**Fix first:** M-01, with M-02 next. M-01 is a claim the board contradicts, and M-02 leaves a failed requirement out of the first screen.
**Open for the owner:**
- Virgo: Q-42. Should NFR-34's keyboard be 300 px in portrait and 180 px in landscape? At 300 px no layout at 800x360 can keep the field, Đóng and the ID visible.
- Virgo: Q-41, the ID in the standings overlay in landscape, against the delta's "top bar".
- Virgo: Q-40, the ID as tag text cut at 18 code points. Two names that share those characters give the same line.
- Delta owner: add Q-40 to Q-42 to the delta (m-01).

Verdict: fix then ship; 0 Critical, 2 Major.
