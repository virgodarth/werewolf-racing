## Stage return: WI-20261221-02/OB attempt 1

**Verdict:** FAIL
**Brief:** SB-WI-20261221-02-v1 · **Skill:** observer · **Observes:** FE-7.md · **Date:** 2026-12-22T07:01:24Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| OB-FE-7-01 | S1-critical | docs/delivery/WI-20261221-02/batches/batch-2-report.md, "What was checked", "All are spelled correctly"; also the N171 rows in "Look hardest" and "What differs" | False. art/work/concept-sheets/N171/p2-t3/generated.png reads "Lower body & foutwear". This is N171's last pass, so approving on this report would commit a misspelled sheet, which the report's own test says fails | State the misspelling at N171 and correct the "all spelled correctly" claim; the owner decides the sheet | AC-FE-05 / NFR-74 |
| OB-FE-7-02 | S2-high | docs/delivery/WI-20261221-02/batches/batch-2-report.md, "Look hardest", N171: "only his right arm is furry, front and back. The face is natural" | The front face has a large grey, fur-textured patch from the right eye to the chin (the sprite has a small grey block there). Virgo's change was "fur on one arm only"; the report does not tell him about the face patch | Name the grey face patch in the N171 row | AC-FE-05 |
| OB-FE-7-03 | S2-high | docs/delivery/WI-20261221-02/batches/batch-2-report.md, "Callout arrows on the wrong part": V012 under "No wrong arrow", "two callout lines meet on the trousers", "15 of the 26" | On V012 the "Lower body & footwear" line and the "Weapon & equipment" line merge and both end on the back view's lantern. So the footwear callout is wrong; the count is 16 of 26 | Move V012 to the wrong-arrow table and correct the count | AC-FE-05 |
| OB-FE-7-04 | S3-medium | docs/delivery/WI-20261221-02/batches/batch-2-report.md, "Look hardest", V008: "no arrow is wrong" (and V008 under "No wrong arrow") | On p1-t3 the boot line ends on "Details & palette" and "Lower body & footwear" has no arrow. The report says so lower down but presents p1-t3 as clean against p1-t2's "two arrows are wrong" (that p1-t2 claim is correct) | Say p1-t3's footwear arrow also goes to the wrong panel | AC-FE-05 |
| OB-FE-7-05 | S3-medium | docs/delivery/WI-20261221-02/batches/batch-2-report.md, "Identity traits", "No clear miss on the other eight: I137, I138, ..." | I138 face skin is about #F2D2C4 against the sprite's #E4D6D0, a warmer, pinker shift as large as the one listed for I140 | List I138 or drop it from the eight | AC-FE-05 |
| OB-FE-7-06 | S3-medium | docs/delivery/WI-20261221-02/batches/batch-2-report.md, "Reply wanted" | It does not say how to choose V008's older take, although "Look hardest" offers it; "approve all" would take p1-t3 | Add the words to reply for the older take | AC-FE-05 |
| OB-FE-7-07 | S3-medium | docs/delivery/WI-20261221-02/batches/batch-2-report.md, first screen and "Look hardest" ("second and last pass", "p1-t3") | "pass", "take" and "p1-t2" are defined only in "How they were made", near the end | Define at first use | - |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| 26 picked images against ref-rig and ref-idle | viewed each, with zoom crops where unsure | 0 | identity, views, labels, arrows judged; findings above |
| V008 p1-t2 against p1-t3 | viewed both | 0 | p1-t2 claims hold; p1-t3 see OB-FE-7-04 |
| claimed colour values | .venv-art/bin/python with Pillow and numpy, pixel match on sheet and sprite | 0 | every listed pair found in its sheet and sprite |
| call total and average minutes | hand sum of the "How they were made" table | - | 49 calls, 4.6 minutes: both agree |

### Acceptance criteria status
None

### Assumptions
- None

### Open questions
- None

### Handoff notes for next lane
- None
