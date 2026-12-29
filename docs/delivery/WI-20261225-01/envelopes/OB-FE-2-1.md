## Stage return: WI-20261225-01/OB attempt 1

**Verdict:** FAIL
**Brief:** SB-WI-20261225-01-v1 · **Skill:** observer · **Observes:** FE-2.md · **Date:** 2026-12-26T07:50:39Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| OB-1 | S2-high | docs/delivery/WI-20261225-01/evidence/frame-look-1.md and frame-look-2.md, opening paragraphs | No overall result up top. A reader must scan 39 and 45 rows to learn whether any fault remains. Boards 3 to 5 state it (F1, R1) | Add the result and the clean and open-point counts to the first paragraph | AC-FE-03 |
| OB-2 | S2-high | frame-look-1.md to frame-look-5.md, Verdict column | "open point" is never defined. AC-FE-03 allows "clean, or the frame and the fault", so a reader can take it for an unfixed fault. Rows V045 and V062 on board 5 say "clean" yet fill "Left open" (R2) | Define "clean" and "open point" once per note; make V045 and V062 match | AC-FE-03 |
| OB-3 | S2-high | frame-look-1.md, row I133 ("Last look: 2026-12-26, after approval"; "removed after round 4") | The column implies a look after the four reader rounds but names no looker. The FE envelope says the fan was removed after the readers' last look and the row was then updated. "her fan ... (removed)" and "her own black fan" also read as one fan, both gone and present | Say whether a non-drawing reader saw the final set; name the two fans apart | AC-FE-03 |
| OB-4 | S2-high | docs/discovery/werewolf-chase/wi-20261225-01/matrix-195.md, lines 1 to 15 and the role table | The first screen gives no purpose and no meaning for Free, Adapted, Blocked or Bone. The role table gives no reason and does not mark which roles were judged by eye, so "60 judged" cannot be checked (F1, R2) | Add a purpose line and a legend; mark the judged roles with their reasons, or link to them | AC-FE-01 |
| OB-5 | S3-medium | matrix-195.md line 3; solution-brief.md section 3, "Amount of work" and the compatibility report row | The matrix says 60 roles judged by eye; the Brief says 52 open cases. Neither explains the difference (R4) | State why it is 60 | AC-FE-01 |
| OB-6 | S3-medium | frame-look-1.md, "Weak spots the readers named" | Weak spots for V016, V046, V049, W097, N173, N187 and V053 sit below the table while their rows show "-" under "Left open" | Move them into the rows | AC-FE-03 |
| OB-7 | S3-medium | frame-look-5.md, second paragraph ("the eight Tết hand items") | The eight are not named, and the rows call them "parcel", "loaf", "bánh tét" or "bánh chưng". "parcel" is undefined on boards 1, 3, 4 and 5 (R2) | List the eight ids and items; define "parcel" once | AC-FE-03 |
| OB-8 | S3-medium | frame-look-1.md, first paragraph ("A new check now watches bracers...") | A note about tooling in a review record (S3) | Drop it, or tie it to the fault it covers | - |

### Artifacts
None

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| Row counts per board and matrix totals | python3 -I recount of the six documents | 0 | 39, 45, 50, 31, 30 rows; all nine slot totals match the matrix summary and sum to 195 |
| History of row I133 | git log -p -- frame-look-1.md | 0 | row changed in dc956489 from "round 4" to "after approval" |

### Acceptance criteria status
None

### Assumptions
- matrix-195.md was judged as a generated report; its missing purpose line is graded S2, not a Critical F1, because the title and summary show what it covers.

### Open questions
- None

### Handoff notes for next lane
- matrix-195.md is generated: OB-4 and OB-5 are fixed in tools/art/tet_matrix.py or beside its output, not by hand edit.
