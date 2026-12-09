## Stage return: WI-20261204-02/OB attempt 1

**Verdict:** PASS
**Brief:** SB-WI-20261204-02-v2 · **Skill:** observer · **Observes:** FE-2.md · **Date:** 2026-12-09T08:10:00Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| OB2-01 | S3-medium | spike/task-3a-report.md, first screen (Why / What) | The first screen says the gate checks "the targets" but states none (55 fps, 30 fps, 64 MB, 15 MB); they appear only in "Against the launch checks". It also doesn't say that the gate needs two device names from Virgo before it can close | Name the four targets and the one open ask in the Why/What lines | AC-FE-10 |
| OB2-02 | S3-medium | spike/task-3a-report.md, Results rows 1 to 3 vs "How it was measured" Run line and shots/task-3a-mac.json | Table says "MacBook Pro Mac16,7, Apple M4 Pro, not reference"; the run command and the JSON `device` field say "Apple M4 Pro, not reference" | Align the label or say the table label was expanded by hand | AC-FE-10 |
| OB2-03 | S3-medium | spike/task-3a-report.md, DRV-04 row (1.04 MB art) vs solution-brief.md DRV-04 ("measured 1,032,510 bytes") | Art size differs (1,036,670 bytes in the JSON, about 1.03 MB in the Brief) and the report doesn't say why | One clause on the method difference, or use the Brief's figure | AC-FE-10 |
| OB2-04 | S3-medium | spike/task-3a-report.md, "What the gate should look at", bullets "The filtering comparison..." and "Pop-in is small but not zero" | Each bullet holds 6 to 8 sentences mixing a result, the gate bar, a guess and a cause; the gate reader must dig for the ask. The pop-in bullet's last two sentences are speculation (labelled, but long) | Split into result / bar / open point; trim the guess to one line | AC-FE-10 |
| OB2-05 | S3-medium | spike/task-3a-report.md, bullets and tables: A-107, A-110, OPT-2, T-FE-14, AC-FE-07 | Brief IDs are used without a definition or a pointer to where they live | Add the Brief link once, or give each ID a 3-word gloss | - |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| docs/delivery/WI-20261204-02/spike/task-3a-report.md | doc | Read in full; numbers checked against shots/task-3a-mac.json (match), the harness screenshot (0:42 left, 120.5/95.2) and filter-colours.txt (66/720) |
| docs/delivery/WI-20261204-02/spike/measure.mjs, spike/count_colours.py | code | Not rated as documents; read to check the report's method statements |
| docs/delivery/WI-20261204-02/envelopes/FE-2.md | doc | Read against the report: consistent on figures, verdict and open decisions |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| Report numbers vs raw JSON | python3 json load of shots/task-3a-mac.json | 0 | medians, 1% lows, texture, art, popIn and cell px agree |
| Report vs Brief | grep DRV-01..04, gate decision 1, A-107, A-110 in solution-brief.md | 0 | targets and bar quoted correctly; art byte figure differs (OB2-03) |
| Rubric F1-F5, R1-R6, S1-S4 | manual read | - | no S1/S2 finding |

### Acceptance criteria status
None

### Assumptions
- The envelope and Brief were read from the shared checkout (docs/delivery/WI-20261204-02/); the spike files from the FE worktree. The report's mention of "0:42 left" is supported by shots/harness-success-perf.png.

### Open questions
- None

### Handoff notes for next lane
- None
