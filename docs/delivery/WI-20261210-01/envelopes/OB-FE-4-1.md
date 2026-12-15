## Stage return: WI-20261210-01/OB attempt 1

**Verdict:** FAIL
**Brief:** SB-WI-20261210-01-v1 · **Skill:** observer · **Observes:** FE-4.md · **Date:** 2026-12-11T00:00:00Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| OB-1 | S2-high | docs/delivery/WI-20261210-01/spike/task-6a-report.md, first screen (**Result:** and **Gate:** paragraphs, lines 5 to 7) | The first screen still states the attempt-2 result (drawn figures 7.9 to 9.1, "38 to 53 frames" of pop-in, arena at `267c13a`) and says Virgo decides the gate. The re-measure is at the bottom ("Re-measure after rows 33 to 36") and reports pop-in 1 or 2 and different drawn figures. A reader who stops at the top acts on superseded numbers (F1, F3, R1). | Mark the first screen as superseded and point to the re-measure, or lift the re-measure result to the top | AC-FE-26 |
| OB-2 | S2-high | docs/discovery/werewolf-chase/handoff.md, last line "T-FE-15 onward may start." versus row 34 ("Task 6.a re-measured for Virgo's go") and report "Re-measure" section | Row 34 says the re-measure goes to Virgo for a go, yet the section ends by releasing T-FE-15, and the re-measure section lists no decision for Virgo except pop-in. A reader cannot tell whether T-FE-15 waits for a new go (F3, R4). | State which message releases T-FE-15 and what Virgo still decides on the re-measure | AC-FE-26 |
| OB-3 | S3-medium | task-6a-report.md, Re-measure **Result:** bullets "rows 34 (4) and 36" and "row 34 (6)" | Sub-item numbers (4) and (6) do not exist in handoff.md row 34, which has no numbered parts (R2). | Cite the AC or Brief item, or drop the numbers | AC-FE-26 |
| OB-4 | S3-medium | task-6a-report.md, Re-measure Results table | 23 columns; "Strip cap" and "Scenery MB" hold one value in all 12 rows and repeat what the How-it-ran table and Result bullets already say (R1, R3). | Drop the constant columns | - |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| docs/discovery/werewolf-chase/handoff.md | doc | rows 34 to 36 read |
| docs/delivery/WI-20261210-01/spike/task-6a-report.md | doc | Re-measure section read; table figures agree with the Result bullets (fps, texture, pop-in, wall time 284 s, most-covered shares) |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| Read both documents against F1-F5, R1-R6, S1-S4 | sed, grep, git diff f3276e5~3 f3276e5 | 0 | 2 S2, 2 S3 |
| Re-measure Result bullets against table | manual | - | consistent |

### Acceptance criteria status
None

### Assumptions
- None

### Open questions
- docs/delivery/WI-20261210-01/envelopes/FE-4.md does not exist in the worktree (envelopes folder absent), so it was not read; the two documents were judged from the worktree at f3276e5.

### Handoff notes for next lane
- None
