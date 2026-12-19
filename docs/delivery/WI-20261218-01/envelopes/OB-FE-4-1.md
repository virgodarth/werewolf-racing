## Stage return: WI-20261218-01/OB attempt 1

**Verdict:** PASS
**Brief:** SB-WI-20261218-01-v2 · **Skill:** observer · **Observes:** FE-4.md · **Date:** 2026-12-19T00:00:00Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| OB-FE-4-01 | S3-medium | docs/delivery/WI-20261218-01/envelopes/FE-4.md, Findings FE-4-05, last sentence ("dropping them is Virgo's call") vs Open questions "None" | A decision that belongs to Virgo (keep or drop `miterLimit: 1` and its probe test) is not in Open questions, and RV-fe-1 lists it as a G4 question (R2/F5) | List it under Open questions | AC-FE-05 |
| OB-FE-4-02 | S3-medium | FE-4.md, Findings FE-2-03 Finding cell | Carried over from OB-FE-3-01, not fixed: the 13 frames over 50 ms in baseline2 are stated twice in one cell of about 150 words (R3, R5) | State the 13 once; shorten the cell | AC-FE-07 d |
| OB-FE-4-03 | S3-medium | FE-4.md, Findings FE-2-02 Fix cell: "Settled: the orchestrator ruled on 2026-12-19" vs header Date 2026-12-18T19:28:36Z | Carried over from OB-FE-3-02, not fixed: the ruling is dated after the document (or two time zones are mixed); "Settled" restates the finding instead of a fix (R4) | Align the date or state the zone; write "None needed" in Fix | AC-FE-06 b |
| OB-FE-4-04 | S3-medium | FE-4.md, AC-FE-07 row, part e: "after the after2 run there are two commits" | Carried over from OB-FE-3-03 in new form: `847f8c5` (the after2 outputs) also comes after the run, so "two commits" is wrong as written; 71a05d4 and 5300707 come after `847f8c5` (R4) | Say "after `847f8c5`, there are two commits" | AC-FE-07 e |
| OB-FE-4-05 | S3-medium | FE-4.md, Artifacts, after2 row: "**NOT-WORSE: PASS**" | Carried over from OB-FE-3-04, not fixed: bold inside a table cell (S1) | Drop the bold | AC-FE-07 b |
| OB-FE-4-06 | S4-low | FE-4.md, Findings table order and IDs | Rows run FE-2-01, -02, -03, FE-4-05, FE-4-06, FE-3-04; the attempt-4 rows are numbered 05 and 06 but sit before FE-3-04 (R2) | Order rows by ID or by attempt | - |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| docs/delivery/WI-20261218-01/envelopes/FE-4.md | doc | Observed |
| .claude/worktrees/agent-a36000fa6db2d2235/docs/delivery/WI-20261218-01/spike/measure-baseline2-report.md, measure-after2-report.md, measure-baseline-report.md, measure-after-report.md | doc | Read in full; the JSON files were checked only for head and base refs and byte counts |
| /Users/devvirgo/Workspace/primetech/werewolf-racing/docs/delivery/WI-20261218-01/solution-brief.md (v2) | doc | Source of truth; consulted through FE-3 observer checks, not re-read in full |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| Attempt 4 is comments only | `git show 5300707 -- src e2e` in the FE worktree | 0 | Two files, 5 insertions, 4 deletions, all comment lines; the `miterLimit: 1` call is unchanged. FE-4.md describes both edits (FE-4-05, FE-4-06) accurately |
| Commit count and order | `git rev-list --count 7e9c106..HEAD; git log` | 0 | 17, as stated; 5300707 last; attempt 2 range and 71a05d4 as stated |
| Attempt 3 text-only claim | `git show 71a05d4 --stat` | 0 | Only the two attempt-1 reports, 2 lines each |
| Nothing earlier lost | compared FE-4.md with FE-3.md and FE-1/FE-2 findings | 0 | FE-2-01..03 and FE-3-04 kept; all attempt-3 checks, ACs and handoff notes carried; attempt-4 rows added |
| Numbers | manual against the four reports and JSON heads | 0 | 419,842 / 475,554 / 411,341 B, 64,213 B growth, 13 and 0 whole-race counts, 58.4 / 50.0 / 16.3 ms, 97.1 to 100.0 fps all agree |
| Attempt-1 reports marked superseded | read both report headers | 0 | Both carry the line under the title |
| Slop scan | read | 0 | Only OB-FE-4-05 |

### Acceptance criteria status
None

### Assumptions
- None

### Open questions
- None

### Handoff notes for next lane
- None
