## Stage return: WI-20261204-02/OB attempt 1

**Verdict:** PASS
**Brief:** SB-WI-20261204-02-v2 · **Skill:** observer · **Observes:** FE-4.md · **Date:** 2026-12-09T08:30:00Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| OB4-01 | S3-medium | docs/delivery/WI-20261204-02/envelopes/FE-4.md, Artifacts row for `spike/task-3a-report.md` | Note says "this Mac's rows, and both reference rows PENDING". The report and the header paragraph say the laptop row is measured and only the iPhone is pending | Reword the note to "laptop rows measured, iPhone PENDING" | AC-FE-10 |
| OB4-02 | S3-medium | FE-4.md, Artifacts row for the branch ("@ 35ba16b, 10 commits, 44cd183..35ba16b") | Head named here is 35ba16b; the header paragraph and git say the head is 9b1fbe2 | Give the current head and commit range | - |
| OB4-03 | S3-medium | FE-4.md, opening paragraph under Verdict | One paragraph of about 20 sentences carries attempts 2 to 4, the reference-laptop ruling and the gate stop; the skim test finds the verdict but not what the human must do | Split into short items: what changed in attempt 4, what blocks, what Virgo decides | AC-FE-10 |
| OB4-04 | S3-medium | spike/task-3a-report.md, "Results" Art MB (1.04) vs Brief section 4 DRV-04 (1,032,510 bytes, about 1.03 MB) | Two art sizes for the same files with no reason given; the report measures encoded bytes from Resource Timing (1,036,670), the Brief counts file bytes | Add one clause saying why they differ | AC-FE-10 |
| OB4-05 | S3-medium | spike/task-3a-report.md, "How it was measured", Device bullet | One bullet holds machine, OS, the ruling, the old label, and why runs were not repeated; the reader has to dig out the one fact "this Mac is now the reference laptop" | Split into device facts and a separate label note | AC-FE-10 |
| OB4-06 | S3-medium | spike/task-3a-report.md, "What the gate should look at", filtering and pop-in bullets | OPT-2, READY, Reveal and "A-107" are used without a gloss or link; "Pop-in is small but not zero" is a binary-contrast opener | Define or link once; open with the numbers | - |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| docs/delivery/WI-20261204-02/spike/task-3a-report.md | doc | First screen gives status, why, what and scope; targets are in "Against the launch checks". Numbers agree with `shots/task-3a-mac.json` (120.5, 95.2/92.6/93.5, 27.3 MB, 1.04 MB, 3 and 1 frames) and with 60 - 42 = 18 s |
| docs/delivery/WI-20261204-02/spike/measure.mjs, spike/count_colours.py | code | Not judged as prose. Header comments match the report's commands. `filter-colours.txt` (66 and 720) matches the report |
| docs/delivery/WI-20261204-02/envelopes/FE-4.md | doc | Read in the main checkout; the worktree has no `envelopes/` or Brief |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| Rubric F1-F5, R1-R6, S1-S4, D1-D2 | read by hand, report against FE-4.md, the Brief, handoff.md and the JSON | 0 | 6 S3 findings, no S1/S2 |
| Numbers cross-check | compared the report table, `task-3a-mac.json`, `filter-colours.txt` | 0 | match, except OB4-04 |

### Acceptance criteria status
None

### Assumptions
- The Brief and the envelope were read from the main checkout, because the worktree does not hold them.

### Open questions
- None

### Handoff notes for next lane
- Fix OB4-01 and OB4-02 in the envelope when the FE lane next returns; OB4-04 to OB4-06 in the report. No blocker.
