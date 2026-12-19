## Stage return: WI-20261218-01/OB attempt 1

**Verdict:** FAIL
**Brief:** SB-WI-20261218-01-v2 · **Skill:** observer · **Observes:** FE-2.md · **Date:** 2026-12-19T00:00:00Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| OB-FE-2-01 | S2-high | FE-2.md, Assumptions, last bullet ("During attempt 1's baseline I edited files and ran greps and git while the first races were going, against orchestrator note 4") | A breach of a run rule that touches the kept attempt-1 baseline (and so A-464's "same sitting" and the NOT-WORSE FAIL it produced) sits among assumptions. It is not in Findings or Open questions, so nobody is asked whether the attempt-1 pair still counts. This repeats OB-FE-1-03 in a new place | Move to Findings with an owner and the effect on the attempt-1 pair | AC-FE-07 a |
| OB-FE-2-02 | S3-medium | FE-2.md, Findings FE-2-03, "each produced one isolated slow frame" vs "13 frames over 50 ms in its first race" | Baseline2's race had 13 frames over 50 ms but is called one isolated frame; only the lead-window count is 1 (R4) | Say "one lead-window frame" and keep the 13 as a separate figure | AC-FE-07 d |
| OB-FE-2-03 | S3-medium | spike/measure-after-report.md (attempt 1), first screen; spike/measure-baseline-report.md line 3 | OB-FE-1-08 and -09 were fixed in measure.mjs only. The kept attempt-1 after report still shows its verdict on the last line, and the attempt-1 baseline report names `dac219a` while FE-2 and baseline2 name `675120a` for the same code (R2) | Add one line under each kept report's title: verdict, and "same code as `675120a`" | AC-FE-06, AC-FE-07 |
| OB-FE-2-04 | S3-medium | FE-2.md, Checks run, T-FE-04 row, Result cell | One cell of about 130 words mixes the attempt-1 result, the attempt-2 command, a file-name explanation and a why-no-red-run note (R3, R5) | Split into attempt-1 and attempt-2 rows; move the no-red-run reason to Assumptions | AC-FE-04 |
| OB-FE-2-05 | S3-medium | FE-2.md, Artifacts, code row for `src/arena/arena.ts` … and its Note "Trunk files to read: …" | The Note repeats four of the seven paths already in the cell, and the reading list is also needed in no other row (R3) | Drop the repeated paths or move the reading list to Handoff notes | AC-FE-08 |
| OB-FE-2-06 | S3-medium | FE-2.md, Findings FE-2-02 Finding cell, "So the bound is set to **64,213 B**" | Sprinkled bold inside a table cell; the finding is also a decision the Brief v2 Q-103 may already cover (S1) | Drop the bold | AC-FE-06 b |

OB-FE-1 findings: 01 and 02 addressed (AC-FE-04 c now has both halves; AC-FE-05 now states what is unproven, though its status stays "met"). 03 partly: the remount hook is now Finding FE-2-01, but the note-4 breach (OB-FE-2-01) is still among assumptions. 04, 05, 06 and 07 addressed. 08 and 09 addressed for new reports only (OB-FE-2-03).

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261218-01-20261218T1210/FE-2.md | doc | Observed |
| .claude/worktrees/agent-a36000fa6db2d2235/docs/delivery/WI-20261218-01/spike/measure-baseline2-report.md, measure-after2-report.md | doc | Observed in full; the .json files were checked for shape only |
| spike/measure-baseline-report.md, measure-after-report.md | doc | Attempt-1 pair, read against OB-FE-1 |
| docs/delivery/WI-20261218-01/solution-brief.md (v2) | doc | Source of truth |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| Report numbers | Manual arithmetic on 475554, 419842, 411341 B and both tables | 0 | 64,213 B, +8.3 KB, +54.4 KB, every bound row and the 13 and 0 whole-race counts agree with the envelope |
| Commit counts | `git log --oneline 7e9c106..HEAD`, `git log 0890559^..HEAD` | 0 | 15 and 7, as stated |
| Attempt 2 touches no code after the after2 run | `git diff --stat b629bdb 847f8c5` | 0 | Only the after2 report, JSON and four PNGs |
| Audit | `audit_project.py .` in the lane worktree | 0 | 0 blocking, 0 should-fix, 0 nits, 0 notes |
| Brief quotes (Q-103, AC-FE-05 c, AC-FE-07 d and e) | grep on solution-brief.md | 0 | Agree |
| Slop scan | read | 0 | Only OB-FE-2-06 |

### Acceptance criteria status
None

### Assumptions
- None

### Open questions
- None

### Handoff notes for next lane
- None
