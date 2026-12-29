## Stage return: WI-20261223-03/OB attempt 1

**Verdict:** PASS
**Brief:** SB-WI-20261223-03-v1 · **Skill:** observer · **Observes:** DC-1.md · **Date:** 2026-12-25T12:03:33Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| OB-DC-1-01 | S3-medium | README.md:374, "Same speed at every clock" | "The course length follows the clock" and "the engine's track stays the same" read as opposites; "course" and "track" are not told apart | Say which length is on-screen and which is the engine's | AC-DC-01 |
| OB-DC-1-02 | S3-medium | docs/architecture/adr/ADR-014, "Amended 2026-12-25" paragraph | "The race camera is unchanged." is followed at once by a change to the camera's settle distance, which the race camera uses. This is separate from the attribution point in DC-1-05 | Limit "unchanged" to the race camera's view limits | - |
| OB-DC-1-03 | S3-medium | docs/architecture/adr/ADR-014, "Amended 2026-12-25" paragraph and "Confirmation" | The amendment does not say it replaces A-722 and AC-FE-05 for the still (run-ledger.md:56 does), and Confirmation names no check for it; a reader of the Brief sees "limits × k" for the still | Name the replaced items and the check (TC-Q09) | AC-DC-01 |
| OB-DC-1-04 | S4-low | README.md:446, "with two exceptions" | The clock-scaled items listed are blends and snow drift; the label switch distance, which README.md:431 says also scales, is missing | Add the label switch to the list | - |
| OB-DC-1-05 | S4-low | docs/architecture/adr/ADR-014, "Context and problem statement", "(context note)" | The reference has no path or link | Give the path (wi-20261223-03/context-note.md) | - |
| OB-DC-1-06 | S4-low | docs/architecture/adr/ADR-014, "Consequences", two "Bad" rows | "view 3× wider" at 60 s is stated in both rows | Keep it in one row | - |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| README.md @ df024454 | doc | Observed, changes of 6f16184b..df024454 only; not edited |
| docs/architecture/adr/ADR-014-course-length-follows-clock-in-camera-span.md @ df024454 | doc | Observed; not edited |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| Scope of change | git diff 6f16184b df024454 -- README.md docs/architecture/adr/ADR-014* | 0 | read in full |
| Claims against code and records | read camera.ts, the arena.ts frame call, grep of journey.ts, run-ledger.md and review envelopes | 0 | "13 of 120", blend cap 16% and the 85% hold are supported; exceptions are in Findings |

### Acceptance criteria status
None

### Assumptions
- The DC-1.md findings are fixed in the scheduled docs-only commit, so none is repeated here; none was rated S1 or S2.

### Open questions
- None

### Handoff notes for next lane
- OB-DC-1-01 to OB-DC-1-03 can go into the same docs-only commit as DC-1's fixes.
