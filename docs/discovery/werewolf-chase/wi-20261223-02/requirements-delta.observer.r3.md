**Observer report: requirements-delta.md — FAIL**

Gate 2 · 12 findings: 3 Critical, 5 Major, 4 Minor · Verdict: fix then ship

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| C-01 | Critical | §6 Task 12.b gate order vs §8 Q-160 (a), NFR-113 | F3, R4 | The gate order puts the landscape gate after sprite gate 3 (71 outfits). The recommended dates merge the landscape by 30 Dec and the outfits by 4 Feb. Following the order, the landscape cannot be approved for the first merge. | Put the landscape gate before the first merge, ahead of the outfit sprite gate. |
| C-02 | Critical | §4 NFR-100; §6 Task 12.a | R4 | NFR-100 compares masked captures with `normal-screen-hashes.json`, which version 13 (NFR-87) records unmasked. A masked capture cannot match an unmasked setup hash, so the criterion cannot pass. Task 12.a records no masked Normal baseline. | Record masked Normal setup hashes at this item's merge base, add that to Task 12.a, and compare against them. |
| C-03 | Critical | §4 NFR-109 | S2 | It calls a 341 × 256 px window "25% of a 10° field". In WCAG, 341 × 256 is the estimate of the whole 10° field; the flash area limit is 25% of it (0.006 sr). No area threshold is given, so "a window shows a flash" is undefined and the safety test cannot be built as written. | State the window as the 10° field and a flash as counting when its concurrent area exceeds 25% of the window. |
| M-01 | Major | §4 FR-212, FR-225, FR-226; A-643 | R4 | For 27 Dec 2027 to 1 Jan 2028 (New Year by FR-211, no season row), FR-212 falls through to "the latest listed" row, so the clock shows "2027" and a Goat on New Year 2028. | Say what the sign and animal show when the window has no season row. |
| M-02 | Major | §1 Decisions, §8 Q-160 (a) | F3 | Virgo asked for New Year by default from 27 Dec. The recommended first merge is 30 Dec. The document never says that 27 to 29 Dec will have no New Year theme and still default to Christmas. | State it in Q-160 (a), or move the first merge to 26 Dec or earlier. |
| M-03 | Major | §9 RK-91 vs §8 Q-160 | R4 | Q-160: the dates assume version 13 merges by 24 Dec, and each day of slip moves 30 Dec by about a day. RK-91: the 30 Dec date moves only if version 13 has not merged by 27 Dec. | Use one slip rule. |
| M-04 | Major | §9 RK-91, RK-82 vs FR-221, FR-222, §6 Task 12.b, §3a | F3 | RK-91 says sheets, kits and landscape start in parallel and only the theme entry, FR-224 and the merge wait for version 13. No batch may start before the pilot gate, and the pilot needs the New Year theme with every part on, so kit batches and 71 sheets also wait for version 13. | Say the pilot can run on a provisional theme entry, or show these batches as blocked by version 13. |
| M-05 | Major | §1 Goal | F1 | The measures carry no target value and "Target: Q-160" is only a date question. A reader cannot say how many roles or parts count as success, or by when. | State the counts and dates of the recommended answer (for example 120 kits and landscape by 30 Dec, 195 roles by 4 Feb). |
| m-01 | Minor | §4 FR-230 | F3 | The landscape gate screenshots omit the track banners and the setup, podium and results greeting lines (EN and VI), yet a part ships on only after approval. | Add them to FR-230's list. |
| m-02 | Minor | §4 FR-215, FR-217 | F5 | FR-216 and FR-218 say how a kit or mount fits with rows 0 to 7 empty. No rig-scale limit is given for wings, back pieces or auras on unmounted outfit roles. | Give the allowed rig scale for them. |
| m-03 | Minor | §4 FR-216; §2 Kit | R5 | The held item is defined on `fore_f`, then may "go in the other hand", for which no bone is named. | Name the bone, or only allow leaving the item out. |
| m-04 | Minor | §9 RK-85; NFR-107 | F5 | The risk is gold accents read as signal yellow. NFR-107 tests scene colours only, not the gold on outfit and kit sprites. | Extend the check to sprite golds or name the contact-sheet check. |

**Fix first:** C-01, the gate order blocks the 30 Dec merge the document recommends.

**Open for the owner:** Is it acceptable that 27 to 29 Dec default to Christmas with no New Year theme in the game (Virgo)?
