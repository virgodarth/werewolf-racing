## Stage return: WI-20261210-01/OB attempt 1

**Verdict:** FAIL
**Brief:** SB-WI-20261210-01-v1 · **Skill:** observer · **Observes:** FE-8.md · **Date:** 2026-12-15T16:30:00Z

First screens read: handoff.md (appended rows 39 to 41: pass, each row is question, answer, effect); task-6a-report.md (current result and numbers are stated, but see OB-01, OB-02); task-6b-report.md (current result stated, Gate line stale, see OB-03). Numbers checked: 6a summary vs its 12-row table (fps, 1% low, peak MB, lead changes, banners) agree; handoff row 40 percentages agree with the 6b predictability table.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| OB-01 | S2-high | docs/delivery/WI-20261210-01/spike/task-6a-report.md, opening paragraph and section "Result (current)" vs "## Re-measure on option D" "Result" | The same result (12 races, 120.5 fps, 96.2 to 107.5 low, 53.4 to 54.4 MB, 0 collisions) is written twice within one screen, and the opening paragraph is a chronology of attempts 2, 4, 5 and 8 instead of the target | Keep one result block; move the attempt chronology below | AC-FE-14 |
| OB-02 | S2-high | task-6a-report.md, sections "Re-measure after the G3 fixes", "Attempt 2 measurement", "Re-measure after rows 33 to 36", "Start-line hold" (lines 57 to end, about 3/4 of 26 KB) | Three superseded measurements and their tables stay in the body; reader must skip them to find the one that counts (skim test, size mismatch) | Collapse superseded sections to a one-line pointer each, or move to an appendix file | AC-FE-14 |
| OB-03 | S2-high | docs/delivery/WI-20261210-01/spike/task-6b-report.md, header "**Gate:**" line | Says no task from T-FE-15 starts until Virgo's message is quoted in handoff.md, but handoff.md row 29 already quotes it, and the option D re-run does not say whether a new decision is needed. Reader cannot tell if the gate is open | State the gate status for the D run, and that row 29 answered the v5 run | AC-FE-08 |
| OB-04 | S3-medium | task-6b-report.md, title and line 3 ("version 5 engine", "attempt 1", commit `43ba0f0`) vs the current section "Re-run on option D" | Title and metadata describe the superseded engine; the current result sits under a later heading | Retitle or add current engine and commit in line 3 | AC-FE-08 |
| OB-05 | S3-medium | task-6b-report.md, "What Virgo should know before the gate" ("The pack is tight", 0.75 to 1.25 speed draws) | Pre-D advice stays after D widened the speed draws; a reader may take it as current | Mark it "before D" or drop it | AC-FE-08 |
| OB-06 | S3-medium | task-6a-report.md, "Re-measure on option D" "How it ran" | States the arena commit `ada21b5` but not that V-01 to V-03 landed after it (FE8-01 notes this only in the envelope) | One line in the report: not covered, V-01 to V-03 | AC-FE-14 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261210-01-20261210T1614/OB-FE-8-1.md | doc | this envelope |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| Read three documents against F1-F5, R1-R6, S1-S4 | manual read, grep of headings and gate rows | 0 | 3 S2, 3 S3 findings |

### Acceptance criteria status
None

### Assumptions
- None

### Open questions
- None

### Handoff notes for next lane
- FE: fix OB-01 to OB-03 (S2) before G3 re-pass; S3 items unless they change a fact.
