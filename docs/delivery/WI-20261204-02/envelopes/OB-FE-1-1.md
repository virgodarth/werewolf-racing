## Stage return: WI-20261204-02/OB attempt 1

**Verdict:** FAIL
**Brief:** SB-WI-20261204-02-v2 · **Skill:** observer · **Observes:** FE-1.md · **Date:** 2026-12-09T07:40:00Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| OB1-01 | S2-high | `spike/task-3a-report.md`, "What the gate should look at", 3rd bullet: "the sprite area holds 66 distinct colours with nearest filtering and 720 with linear" | S2: the two colour counts appear in no artifact. `measure.mjs`, `shots/task-3a-mac.json` and the shots carry no such count, so the reader cannot trace or repeat them. The gate may lean on them to pick the filtering | Add the command that produced them to `measure.mjs` or the report, or drop the figures | AC-FE-10 |
| OB1-02 | S3-medium | `spike/task-3a-report.md`, "Pop-in is small but not zero" | Gives 3 and 1 frames but not the bar they are judged against. The bar (popInFrames = 0, uploadLongFrames ≤ 2 per race, reference phone) lives only in Brief gate decision 1 | State the bar beside the count | AC-FE-10 |
| OB1-03 | S3-medium | `spike/task-3a-report.md`, Results table header | `uploadLongFrames`, `popInFrames` and `finishPlaceholderFrames` are never defined in the report; only popInFrames is explained, and only in a later bullet | One-line definition of each, or point to the Brief ID | AC-FE-10 |
| OB1-04 | S3-medium | `spike/task-3a-report.md`, Results table, row 1 Device cell | First row carries "(macOS 27.2.1, 120 Hz display)", rows 2 and 3 do not; same device named two ways | Same device label on all three rows | AC-FE-10 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| `docs/delivery/WI-20261204-02/spike/task-3a-report.md` | doc | Observed in the worktree on `feat/WI-20261204-02-fe`. The first screen states purpose, scope and status. Numbers agree with `shots/task-3a-mac.json` (fps, texture MB, art MB, popIn, px sizes) |
| `docs/delivery/WI-20261204-02/spike/measure.mjs` | code | Not judged as prose. Used to trace report claims |
| `docs/delivery/WI-20261204-02/envelopes/FE-1.md` | doc | Envelope observed. Read from the main checkout, because the worktree branch does not hold it |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| F1 first screen of report | read title, metadata, Why/What/Not in scope | 0 | Pass: wants gate numbers, why is the frame-rate/memory/download decision, status partial, reference rows pending |
| R4 numbers vs JSON | compared report rows to `shots/task-3a-mac.json` | 0 | Match; 27.3 MB agrees with 48 x 0.52 MB plus the placeholder set |
| S2 claim trace | grep for "66 distinct", "720" across the worktree and delivery folder | 1 | Only the report holds them (OB1-01) |
| S2 claim trace | `du -sh dist/art` in the worktree | 0 | 10 MB, consistent with the "about 9 MB" fallbacks note |

### Acceptance criteria status
None

### Assumptions
- The worktree holds no `envelopes/` or `solution-brief.md`, so I read them from the main checkout.

### Open questions
- None

### Handoff notes for next lane
- Fix OB1-01 before the gate message. A re-measure of the colour counts is needed only if the figures are kept.
