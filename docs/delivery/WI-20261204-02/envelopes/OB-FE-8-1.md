## Stage return: WI-20261204-02/OB attempt 1

**Verdict:** PASS
**Brief:** SB-WI-20261204-02-v2 · **Skill:** observer · **Observes:** FE-8.md · **Date:** 2026-12-09T14:00:00Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| OB-01 | S3-medium | `spike/task-3a-report.md`, "Where the IDs come from" | Lists NFR-15 and FE1-02, which the report never uses again. Uses RV-FE-01, RV-FE-03, T-FE-10 to T-FE-14 and "G3 fix round 1" without defining them | Drop the unused rows; add or link the used IDs | AC-FE-10 |
| OB-02 | S3-medium | `spike/task-3a-report.md`, What: "the camera options he chose from" vs section "Camera (decision 4)" | The first screen promises the options; the body now holds one paragraph on camera A and a pointer to `shots/camera-*.png` | Reword the What line to match | AC-FE-10 |
| OB-03 | S3-medium | `spike/task-3a-report.md`, "Gate decisions", intro: "This is the one place the report records them." | The document talks about itself | Delete the sentence | AC-FE-10 |
| OB-04 | S3-medium | `README.md`, Harness: "prints the allowed ranges and starts nothing" and the paragraph before the table, "lists the allowed ranges and starts no race" (Run locally) | Same behaviour described twice. Also "WI-02" and "WI-03" are used in the Seam section after the long IDs, with no short-form definition | Keep one description; define the short form once | AC-DC-01 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| `README.md` | doc | Read at e1507c1; first screen passes F1 |
| `docs/delivery/WI-20261204-02/spike/task-3a-report.md` | doc | Read at e1507c1; first screen passes F1. Numbers agree with `task-3a-mac.json` and `task-3a-mac-round1.json` (low1Fps, popInFrames, heap ranges, 1,036,670 art bytes, 66 and 720 colours) |
| `docs/delivery/WI-20261204-02/spike/measure.mjs` | code | Read; default label now matches the report (OB-05 closed) |
| `docs/delivery/WI-20261204-02/spike/shots/task-3a-mac-round1.json` | data | Read |
| `docs/delivery/WI-20261204-02/envelopes/FE-8.md`, `solution-brief.md` | doc | Not in the e1507c1 checkout; read from the main working tree |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| Read all inputs, cross-check report numbers against both JSON files and filter-colours.txt | cat / grep | 0 | No S1 or S2; four S3 |

### Acceptance criteria status
None

### Assumptions
- The Brief and envelope were read from the main working tree.

### Open questions
- None

### Handoff notes for next lane
- OB-01 to OB-05 of the previous round are closed (README note, one decisions table, one camera paragraph, no self-referencing README bullet, measure.mjs default label).
