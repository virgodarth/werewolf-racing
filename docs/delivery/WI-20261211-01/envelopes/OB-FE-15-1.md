## Stage return: WI-20261211-01/OB attempt 1

**Verdict:** PASS
**Brief:** SB-WI-20261211-01-v7 · **Skill:** observer · **Observes:** FE-15.md · **Date:** 2026-12-18T00:00:00Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| OB15-01 | S3-medium | FE-15.md, opening paragraphs, "This round:" | "This round" lists the attempt 12 fixes, but the envelope is attempt 15 and the paragraphs above it describe attempts 13 to 15. A reader cannot tell which round is meant. | Say "Attempt 12 fixed:" | - |
| OB15-02 | S3-medium | FE-15.md, Handoff notes "Partial items" and "Skipped items" | Both lists repeat the open rows of the Findings table (Sa-04, Sa-05, Sa-06, Sa-10, S3-04, S4-03, S4-05, Sa-12) in the same words. | Keep one place, or link to the table | - |
| OB15-03 | S3-medium | docs/delivery/WI-20261211-01/spike/task-7b-report.md, "Lead-change frames", first line | "Lead frames: FAIL · Lead frames: accepted by Virgo, decision 40 ..." repeats the label and the title already carries both facts. | Merge into one sentence | AC-FE-20 |

Prior findings (OB-FE-11-1): both are fixed.
- The 451 vs 378 count: FE-15.md and the report now say 378 everywhere, and no "451" remains in either. The JSON holds 378 lead windows (84 in the six 60 s rows, 294 in the six 300 s rows), and each row's `leadWindows` length equals its `leadBanners`.
- Brief v6 vs v7: FE-15.md names SB-WI-20261211-01-v7, and the report cites decision 40 (Brief v7). Brief v7 header "Accepted" and decision 40 (line 612) say 33.2 ms in 1 of 378 windows.

Report numbers against task-7b-mac.json: all match.
- Per-row table values match, 12 of 12 rows: median fps 120.5, 1% low 106.4 to 107.5, texture 53.4 / 54.4 MB, tags shown mean, frames (`racingFrames`), figure overlap share, and the lead table's banners, worst ms, windows over 33 ms and longest run. The report's "Texture MB" is decimal MB (bytes / 1e6).
- Summary bounds: lowest median 120.5, lowest 1% low 106.4, highest texture 54.4 MB, JS +8.1 KB (419655 - 411341 = 8314 B, 8.1 KiB), chrome 159.0.8154.112, refs bdb979a and 8c2f911.
- The one miss: 60 s, leader, seed 2, banner 15 of 15, at 57239.3 ms, 59 frames, the 31st is 33.2 ms. The three frames before it are 9.4, 8.2, 8.4 and the three after are 8.4, 8.3, 8.3. The report's "neighbours 8.2 to 9.4 ms" holds.
- The other 377 windows' worst frame is 16.4 ms (300 s, found, seed 1). `longFrames` is 0 for the miss race, which supports "0 frames over 50 ms".
- FE-15.md figures (378 windows, 33.2 ms, median 120.5, 1% low >= 106.4, 54.4 MB, +8.1 KB) agree with the report. Decision 40 was not re-opened.

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261211-01-20261216T1050/FE-15.md | envelope | observed |
| .claude/worktrees/agent-a922d75051f177b48/docs/delivery/WI-20261211-01/spike/task-7b-report.md | doc | observed at head a1a2b24 |
| .claude/worktrees/agent-a922d75051f177b48/docs/delivery/WI-20261211-01/spike/task-7b-mac.json | data | observed, 12 rows, 378 lead windows |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| Report vs JSON, all rows | python3 over task-7b-mac.json (medians, lows, texture, windows, worst, over33, runs, miss frames) | 0 | all match |
| Window count | python3: sum of len(leadWindows) and leadBanners | 0 | 378 = 378 |
| Stale "451" search | grep -n 451 FE-15.md task-7b-report.md | 1 | no match |
| Brief v7 decision 40 | grep decision 40 in solution-brief.md | 0 | line 612 says 378 |

### Acceptance criteria status
None

### Assumptions
- None

### Open questions
- None

### Handoff notes for next lane
- None
