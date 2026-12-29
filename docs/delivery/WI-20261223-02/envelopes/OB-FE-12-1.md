## Stage return: WI-20261223-02/OB attempt 1

**Verdict:** FAIL
**Brief:** SB-WI-20261223-02-v4 · **Skill:** observer · **Observes:** FE-12.md · **Date:** 2026-12-25T13:44:05Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| OB-FE-12-01 | S2-high | docs/delivery/WI-20261223-02/perf/tag-rule.md, first screen and table | No target and no result: the reader cannot tell which columns must be 0, that New Year's tag share must be at least Normal's, or whether 84 to 101 nudges are acceptable | State the pass conditions from AC-FE-57 and the result per seed | AC-FE-57 |
| OB-FE-12-02 | S2-high | art/themes/newyear/gates.md, line 28, "their sets stay as approved until he sees the update board" | Stale: row "3 update" (line 21, "Yes, all 14 (Recommended)") and commit afd2a22f show the 14 updated sets as approved and placed, so the two statements conflict | Say the 14 updates were approved and placed (row "3 update") | AC-FE-36 |
| OB-FE-12-03 | S3-medium | art/themes/newyear/kits.md, line 14, "W076's lì xì moved from (33 37) to (33 38)" | Stale: row W076 (line 24) now places the lì xì as an item at (30 36.25), with a Goat and no held part | Drop or update the sentence | AC-FE-34 |
| OB-FE-12-04 | S3-medium | art/themes/newyear/gates.md, line 7, "written after sprite gate 1" | No gate of that name is in the table; the cap row's words come from the kit pilot gate (Brief v4, Character cap) | Name the kit pilot gate | AC-FE-36 |
| OB-FE-12-05 | S3-medium | docs/delivery/WI-20261223-02/perf/flash-v2.md, line 3 | Unlike the other three perf records, it names no commit; "over 20), ; a flash" is garbled | Add the commit; fix the punctuation | AC-FE-46 |
| OB-FE-12-06 | S3-medium | docs/delivery/WI-20261223-02/perf/flash-v2.md and docs/delivery/WI-20261223-02/perf/greeting-visibility.md, first screen | Neither states its target (flash: 0 windows over 3; greeting: at least 90% of clear samples, 0 over an obstacle) or a result line | Add one target and result line | AC-FE-46, AC-FE-13 |
| OB-FE-12-07 | S3-medium | docs/delivery/WI-20261223-02/envelopes/FE-12.md, FE-12-02, AC-FE-36 row, "art gate rows" check | Superseded at 0989c005: that commit adds Virgo's quotes to the branch's handoff.md (every quote in gates.md was found there), while the envelope still asks to commit it | Mark FE-12-02 done, after --check is re-run on the branch | AC-FE-36 |
| OB-FE-12-08 | S3-medium | FE-12.md, "Done in this attempt" and "Open questions: None" | The first bullet is only finding IDs; a NEEDS-DECISION return lists no open question, so the decision must be assembled from the verdict text and handoff notes | Say in words what was done; list the go for the headed runs and suite under Open questions | - |

### Artifacts
None

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| Virgo's quotes | script: every quoted string of the 7 documents and FE-12.md looked up in handoff.md at 0989c005 | 0 | every quote of Virgo's found word for word; the misses are labels, a grep pattern and one phrase of the Brief |
| counts | script over gates.md, kits.md, ears.md | 0 | 195 approved ids, 195 kit rows, 60 ear rows; gate rows 98, 95, 14, 13, 3, 31 |
| commits | git merge-base, git diff, git log | 0 | no src/ or public/ change from 7b39991c to e22adab2; 4dbbd3d7 to e22adab2 changes only the two reports |
| figures | read against FE-12.md and Brief v4 | - | flash, visibility, overlap, tag and byte figures agree; no missed or not-run item is stated as passed (the 90% overlap miss and AC-FE-19, 21, 51 are shown as such) |

### Acceptance criteria status
None

### Assumptions
- FE-12.md was read from the main checkout's envelopes folder (identical to the inbox copy); no browser, build, test or image check was run.

### Open questions
- The "celebrate pilot" row (gates.md line 15) quotes the pilot sets answer, which does not mention celebrate clips, and line 5 says a row follows approval of that gate's contact sheet. Did that board show the celebrate clips? (coordinator)

### Handoff notes for next lane
- Only OB-FE-12-01 and 02 block; both are small text fixes (tag-rule.md is written by e2e/theme-newyear.spec.ts, so fix its writer).
