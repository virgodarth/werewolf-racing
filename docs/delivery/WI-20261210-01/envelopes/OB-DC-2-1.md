## Stage return: WI-20261210-01/OB attempt 1

**Verdict:** FAIL
**Brief:** SB-WI-20261210-01-v1 · **Skill:** observer · **Observes:** DC-2.md · **Date:** 2026-12-11T00:00:00Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| OB-1 | S2-high | README.md "Engine API": table rows `advance(nowMs)` ("`FINISHED` after a `winner` event") and the code example ("until a winner is reported", then `celebrationStarted()`) | Contradicts the new "Run-on" bullet: after the first crossing the race stays in `RACING` and ends at `FINISHED` when all cross or the clock hits zero. A reader copying the example calls `celebrationStarted()` in the wrong state. The skip command is also absent from the command table | Align the row and example with Run-on; add the skip command | AC-DC-01 |
| OB-2 | S2-high | README.md "Measure the race screen" (parameter table and its lead-in) | Lead-in says "Besides the parameters of the Harness table", then the table repeats `n`, `seed`, `clock`, `lang`. It gives `clock` as presets only, while the Harness table says 22 to 900. Two values for one parameter | List only `find` and the preset note; point to the Harness table for the rest | AC-DC-01 |
| OB-3 | S2-high | README.md "App" table, "Race rules and timing" and "Race flow" | The same behaviour is described three times: Stop race, Restart countdown, Skip to results, Cancelled, Race again and New race each appear in all three. Updating one leaves the others stale | Keep each fact in one place; let the others refer to it | AC-DC-01 |
| OB-4 | S2-high | design-spec.md "Errata of the build", line "These lines record what the build settled. Nothing above changed." | The erratum lines for rows 33 and 34 (every runner in view drawn, 5 rows, leader at 0.5x, overlap reported not gated) supersede body statements ("draws at most 10 characters", "Ten shared rows", the NFR-19 gate). The first screen and the claim "Nothing above changed" mislead a reader who stops there | Replace the sentence with one that says which body statements the errata supersede; add a pointer from the first screen | AC-DC-02 |
| OB-5 | S3-medium | design-spec.md errata, first line and "rows 33 to 36", "row 31", "row 37" | "rows" and "A-200 to A-204" are not defined in the document. "Rows" are rows of handoff.md. The NFR-19 line packs three thresholds and two measurements into one sentence | Name handoff.md at first use; split the NFR-19 line | AC-DC-02 |
| OB-6 | S3-medium | README.md intro "What" line, App table, "Fairness and pacing runs", "Measure the race screen" | "Nước rút" is used before it is defined. "Task 6.a" and "Task 6.b" are not explained. "FE lane" and "the lane's laptop" are internal jargon | Define or link at first use; say "the build run" | AC-DC-01 |
| OB-7 | S3-medium | README.md "What" line vs "Race flow" ("Ten steps") | "What" lists eleven names plus Cancelled, "Race flow" counts ten steps with Podium and Final results as one | Use one count and one name list | AC-DC-01 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| README.md (e15c69d) | doc | observed |
| docs/discovery/werewolf-chase/design/design-spec.md (e15c69d) | doc | observed |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| Read diff against main | `git diff main...e15c69d -- README.md docs/discovery/werewolf-chase/design/design-spec.md` | 0 | 85 lines added, 5 removed |
| Facts spot-checked against Brief and handoff.md | grep (2.5 s, 1,500 ms, 85% to 95%, rows 31 to 38, AC-DC-02) | 0 | consistent |

### Acceptance criteria status
None

### Assumptions
- Findings on text outside the diff (OB-1) are included because the shipped README contradicts the new section.

### Open questions
- None

### Handoff notes for next lane
- None
