## Stage return: WI-20261204-02/OB attempt 1

**Verdict:** PASS
**Brief:** SB-WI-20261204-02-v2 · **Skill:** observer · **Observes:** FE-6.md · **Date:** 2026-12-09T10:30Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| OB6-01 | S3-medium | `spike/task-3a-report.md`, first screen, "Why:" line | "let find, finish and lifecycle (T-FE-10 to T-FE-14) be built; they are built" is muddled. T-FE-14 is the camera task, which is a decision recorded here, not work the decisions unlock | Name the tasks the gate unlocked (T-FE-10 to T-FE-13) or drop the clause | AC-FE-10 |
| OB6-02 | S3-medium | `task-3a-report.md`, first screen | The measured result is not on the first screen. A reader who stops there learns the decisions and that the phone is unproven, but not that DRV-01, DRV-03, DRV-04 and DRV-05 pass on this Mac. That is only in "Against the launch checks" | Add one line with the pass/not-proven count | AC-FE-10 |
| OB6-03 | S3-medium | `task-3a-report.md`, "Decisions" bullet 2, "What" line, Results row 4, DRV-02 row | "Phone not proven" is stated four times | Keep it in Decisions and the DRV-02 row; drop it from "What" | - |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| `docs/delivery/WI-20261204-02/spike/task-3a-report.md` | doc | Read in full against F1-F5, R1-R6, S1-S4 |
| `docs/delivery/WI-20261204-02/spike/camera.mjs` | code | Read; header comment gives purpose, prerequisite and usage; no finding |
| `docs/delivery/WI-20261204-02/spike/shots/camera-A-start.png`, `camera-B-start.png` | screenshot | Viewed; A shows all 10 on one spot, B shows them spread, as the report says. The other six shots were not opened |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| Report numbers against raw rows | read `shots/task-3a-mac.json`, `filter-colours.txt` | 0 | Match (fps, 27.3 MB, 1.04 MB, 3 and 1 frames, 25.5/192/144 px, 66 and 720 colours) |
| Report decisions against handoff.md | read handoff "Task 3.a gate" sections and "FE attempt 5" | 0 | Match, including both quotes for decision 4 |
| Report against Brief DRV-01 to DRV-05, AC-FE-04, AC-FE-10, A-120 | read Brief | 0 | Targets agree; no invented figure found |
| Initial download | sum bytes of `dist/` without `art/` | 0 | 1,784,361 bytes against 1.77 MB in the report; not in the raw rows. Within rebuild noise, not a finding |

### Acceptance criteria status
None

### Assumptions
- None

### Open questions
- None

### Handoff notes for next lane
- The three findings are optional wording fixes; none blocks.
