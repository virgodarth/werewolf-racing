## Stage return: WI-20261211-01/OB attempt 1

**Verdict:** FAIL
**Brief:** SB-WI-20261211-01-v7 · **Skill:** observer · **Observes:** FE-11.md · **Date:** 2026-12-18T00:00:00Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| OB-01 | S1-critical | FE-11.md "Why NEEDS-DECISION" (1 of 451 lead windows; other 450) and Findings row FE10-01 and Open questions; task-7b-report.md "The one miss" ("The other 450 windows") | The window count does not match the data. The Lead-change table's Banners column sums to 378 (12+15+15+12+15+15+43+48+56+43+48+56), and `task-7b-mac.json` holds 378 `leadWindows` across the 12 rows. 451 and 450 appear nowhere in the data. A reader would take the miss rate as 1/451 and the rest as 450 when they are 1/378 and 377. | Recount from the JSON and replace 451 and 450 in all three places (or state where 451 comes from) | AC-FE-20 b2 |
| OB-02 | S2-high | FE-11.md header and "Why NEEDS-DECISION" vs the Brief field | The header names Brief v6 and the verdict and open question still ask Virgo to decide the 33.2 ms miss. The Brief is now v7 and the miss is accepted (decision 40). A reader acting on this envelope would chase a closed decision. | Name v7 and add a one-line note that decision 40 closed the question, or mark the envelope as superseded on this point | AC-FE-20 b2 |
| OB-03 | S3-medium | FE-11.md paragraph "Attempt 11 adds the four sections..." and "What changed since FE-9" | Attempt bookkeeping (attempt 10, attempt 11, since FE-9) pushes the main point down and leaves the reader unsure which attempt the content belongs to. | Cut to one line on what this attempt is for; move the rest to the ledger | - |
| OB-04 | S3-medium | FE-11.md Findings table | The table mixes 50-odd fixed review items with the single open item (FE10-01). The one finding that needs action sits in row 5 of the table. | Put FE10-01 first, or list it above the table | AC-FE-20 b2 |
| OB-05 | S3-medium | FE-11.md Findings, FE10-01 Finding cell vs task-7b-report.md | The envelope says neighbouring frames took "8 to 9 ms"; the report lists 9.4, 8.2, 8.4, 8.4, 8.3, 8.3. 9.4 is outside 8 to 9. | Say "8 to 9.4 ms" | AC-FE-20 b2 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| docs/delivery/WI-20261211-01/envelopes/FE-11.md (inbox copy) | doc | observed |
| docs/delivery/WI-20261211-01/spike/task-7b-report.md | doc | observed; worktree head 2026a55 |
| docs/delivery/WI-20261211-01/spike/task-7b-mac.json | data | read for counts only; 12 rows, 378 lead windows, one worst 33.2 ms, next worst 16.4 ms |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| Window count | python3 sum of len(leadWindows) over rows in task-7b-mac.json | 0 | 378, not 451 |
| Banner sum | sum of the report's Banners column | 0 | 378 |
| Worst frames | sorted worstMs over all windows | 0 | 33.2, then 16.4 and 13.1; matches the report's "other windows' worst 16.4 ms" |
| Per-row worst, over-33 and run values | compared JSON with report table | 0 | match |
| Brief file in worktree | ls docs/delivery/WI-20261211-01 | 0 | solution-brief.md absent in the FE worktree, so v6 vs v7 was judged from the task statement |

### Acceptance criteria status
None

### Assumptions
- Decision 40 (acceptance of the miss) is taken from the task statement; not re-opened.

### Open questions
- None

### Handoff notes for next lane
- Fix OB-01 and OB-02 in FE-11.md and the 450 in task-7b-report.md before the envelope is recorded.
