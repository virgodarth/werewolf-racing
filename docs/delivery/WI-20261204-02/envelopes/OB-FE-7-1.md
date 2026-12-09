## Stage return: WI-20261204-02/OB attempt 1

**Verdict:** FAIL
**Brief:** SB-WI-20261204-02-v2 · **Skill:** observer · **Observes:** FE-7.md · **Date:** 2026-12-09T13:00:00Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| OB-01 | S2-high | `README.md`, Arena > "Measure on a phone", the Note: "Label numbers from this Mac 'Apple M4 Pro, not reference'" | Contradicts `spike/task-3a-report.md`, where Virgo named this Mac the reference laptop on 2026-12-09 and the shipped rows are labelled "Reference laptop (Virgo, 2026-12-09)". A reader would label new numbers wrongly. The note's second sentence only says the phone is unmeasured | Say which label applies now, or point to the report's Device paragraph | AC-DC-01, AC-FE-10 |
| OB-02 | S3-medium | `spike/task-3a-report.md`, top "Decisions" list vs "Gate decisions (Virgo, 2026-12-09)" table | The five decisions are described twice with the same content, and a third time in "What the gate looked at", bullet 1 (camera) | Keep one place; link from the first screen | AC-FE-10 |
| OB-03 | S3-medium | `spike/task-3a-report.md`, "Camera options for decision 4": rows B (withdrawn), C and D | Three options that are not built take most of a table. A reader looking for what ships works through them | Cut to one line on A (ships) and a pointer to `shots/camera-*.png` | AC-FE-10 |
| OB-04 | S3-medium | `README.md`, "Further reading", last bullet: "This README meets AC-DC-01..." | The document talks about itself and its own acceptance criteria | Move to the delivery report | AC-DC-01 |
| OB-05 | S3-medium | `spike/measure.mjs`, `process.argv[3] ?? 'this Mac'` | The default `device` label carries no "not reference" or "Reference laptop" wording, so a run without the argument stores an unlabelled row | Default to the label the report requires | AC-FE-10 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| `README.md` | doc | Read at 7520dc1 |
| `docs/delivery/WI-20261204-02/spike/task-3a-report.md` | doc | Read at 7520dc1. Numbers agree with `task-3a-mac-round1.json` (seed 1, 2, 3 rows) |
| `docs/delivery/WI-20261204-02/spike/measure.mjs` | code | Read |
| `docs/delivery/WI-20261204-02/spike/shots/task-3a-mac-round1.json` | data | Read; art bytes 1,036,670 = 1,032,510 + 4,160 as the report says |
| `/Users/devvirgo/Workspace/primetech/werewolf-racing/docs/delivery/WI-20261204-02/` (`solution-brief.md`, `envelopes/FE-7.md`) | doc | Not in the 7520dc1 checkout; read from the main working tree |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| Read all inputs | cat / grep over the worktree and the main tree | 0 | One S2, four S3 |

### Acceptance criteria status
None

### Assumptions
- The Brief and envelope were read from the main working tree because they are not in the 7520dc1 checkout.

### Open questions
- None

### Handoff notes for next lane
- OB-01 is the only blocking finding. The first screens (README Why/What/Target, report Decisions/Why/What) pass F1.
