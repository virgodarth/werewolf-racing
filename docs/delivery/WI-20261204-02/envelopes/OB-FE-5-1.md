## Stage return: WI-20261204-02/OB attempt 1

**Verdict:** FAIL
**Brief:** SB-WI-20261204-02-v2 · **Skill:** observer · **Observes:** FE-5.md · **Date:** 2026-12-09T09:30Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| OB5-01 | S2-high | `spike/task-3a-report.md`, header "Status: gate decided 2026-12-09" and the first screen | The first screen reads as a closed gate. The camera pick (decision 4, FE1-02) is still Virgo's and blocks the merge, and the phone is unproven. A reader who stops at the first screen misses the one open decision; it appears only in the last table section ("The pick is Virgo's") | Add the open camera pick and "phone NOT PROVEN" to the Status line | AC-FE-10, AC-FE-04 |
| OB5-02 | S3-medium | `task-3a-report.md`, "Why:" line | Says the gate decides before "find, finish and lifecycle work start". T-FE-10 to T-FE-14 are already built (FE-5). Stale purpose | Reword Why to the gate's actual role now | AC-FE-10 |
| OB5-03 | S3-medium | `task-3a-report.md`, "Not in scope: the gate decision itself" against the section "Gate decisions (Virgo, 2026-12-09)" | The report says the decision is out of scope, then quotes all five decisions and their effects | Say it records the decisions but does not make them | AC-FE-10 |
| OB5-04 | S3-medium | `task-3a-report.md`, "Pop-in is small but not zero" bullet | One bullet of about 200 words holds the bar, the numbers, a prediction for slower devices and a guess about when the 3 frames fall. The heading is a binary-contrast tell and the bar restates Brief section 4 | Split into numbers, bar (link to Brief), and a one-line unmeasured note; plain heading | AC-FE-07 |
| OB5-05 | S3-medium | `task-3a-report.md`, Results "Art MB 1.04" against Brief DRV-04 "measured 1,032,510 bytes" | Two art totals: 1,036,670 bytes in `shots/task-3a-mac.json` (1.04 MB) and 1,032,510 in the Brief. The report does not say which is which | Note the difference or align the figure | AC-FE-10, DRV-04 |
| OB5-06 | S3-medium | `task-3a-report.md`, whole document | IDs used without a definition or link: NFR-15, ADR-003, OPT-1, OPT-2, A-36, A-107, A-110, A-114, A-120, DRV-0x, FE1-02. Only the Brief header names the source | One line pointing to the Brief and ADR-003 for the IDs | - |
| OB5-07 | S4-low | `task-3a-report.md`, "Against the launch checks" | Caption name px (25.5) and cell px are measured and tabled, but no row compares them with DRV-05 (names at least 12 px, cells 115 to 192 px). Not a content change, a missing line | Add a DRV-05 row | AC-FE-10, DRV-05 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| `docs/delivery/WI-20261204-02/spike/task-3a-report.md` | doc | Read in full against F1-F5, R1-R6, S1-S4 |
| `docs/delivery/WI-20261204-02/spike/camera.mjs` | code | Read; header comment states purpose, prerequisites and usage; no finding |
| `docs/delivery/WI-20261204-02/spike/shots/camera-A-race.png`, `camera-D-race.png` | screenshot | Viewed; they match the report's descriptions (A: pack overlaps; D: spread). B and C, and the start shots, not opened |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| Numbers in report against raw rows | read `shots/task-3a-mac.json`, `filter-colours.txt` | 0 | Match, except OB5-05 |
| Report against Brief and handoff.md | read Brief DRV-01 to DRV-05, AC-FE-04, AC-FE-10, A-120; handoff "Task 3.a gate" sections | 0 | Gate decisions agree with handoff; no invented figures found |

### Acceptance criteria status
None

### Assumptions
- None

### Open questions
- None

### Handoff notes for next lane
- FE: apply OB5-01 (Major); apply the Minor findings unless one changes a fact. The camera pick and the AC-FE-14 c wording stay with Virgo.
