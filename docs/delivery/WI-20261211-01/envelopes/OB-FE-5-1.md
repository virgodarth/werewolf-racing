## Stage return: WI-20261211-01/OB attempt 1

**Verdict:** PASS
**Brief:** SB-WI-20261211-01-v4 · **Skill:** observer · **Observes:** FE-5.md · **Date:** 2026-12-18T02:00:00Z

Re-check of OB-FE-4-1. OB4-01 to OB4-05 are all fixed. FE-5.md first screen: it wants Virgo's ruling on the dense frame (21 of 50 against 48), says why, and says AC-FE-15 (d) stays open until the full e2e exits 0. task-7b-report.md first screen: it states the NFR-40 and lead-frame results and that NFR-48 is not run.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| OB5-01 | S3-medium | FE-5.md, "Answer to OB4-01" vs solution-brief.md row RK-30 (line 494) | FE-5 says the Brief's 41, 48 and 50 are design-board counts. The Brief labels the 41 "(rendered)" and the 48 "measured, not rendered". A reader of both sees "rendered" on two different numbers. | Add one line: the Brief's "(rendered)" means board-rendered, not the shipped build | AC-FE-17 d |
| OB5-02 | S3-medium | task-7b-report.md, line under the title ("All five settings and Stories 7.2 to 7.6") | "Five settings" is not listed. A reader cannot tell what was measured without the Brief. | Name the settings or point to the Brief section | - |

### Fix confirmation
| Prior ID | Status | Evidence |
|---|---|---|
| OB4-01 | fixed | FE-5.md "Answer to OB4-01" gives both sources, the frame, and that 21 is the figure to decide on |
| OB4-02 | fixed | Report title and first line carry NFR-48 NOT RUN (Virgo) |
| OB4-03 | fixed | Header reads "measured on 8a1707d, committed in 23d5c7a"; JSON head ref is 8a1707d |
| OB4-04 | fixed | Headers shortened; one pointer to the Brief for the IDs; leftover IDs in the table are then covered by that pointer |
| OB4-05 | fixed | FE-5 lists the AC-FE-15 (d) re-run among the verdict reasons and in Open questions |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| docs/delivery/WI-20261211-01/envelopes/FE-5.md | doc | observed |
| docs/delivery/WI-20261211-01/spike/task-7b-report.md | doc | observed; figures (120.5, 97.1, 54.4 MB, +7.5 KB, 419018 vs 411341 B) agree with task-7b-mac.json head and base |
| docs/delivery/WI-20261211-01/spike/task-7b-mac.json | data | not judged as prose; head ref checked |
| docs/delivery/WI-20261211-01/spike/measure-7a.mjs | code | script, not judged as prose |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| Head ref and size delta | head of task-7b-mac.json | 0 | ref 8a1707d, 419018 B; base 8c2f911, 411341 B |
| Brief RK-30 wording | grep RK-30 solution-brief.md | 0 | "(rendered)" label noted, see OB5-01 |

### Acceptance criteria status
None

### Assumptions
- None

### Open questions
- None

### Handoff notes for next lane
- None
