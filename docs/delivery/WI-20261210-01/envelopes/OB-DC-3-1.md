## Stage return: WI-20261210-01/OB attempt 1

**Verdict:** PASS
**Brief:** SB-WI-20261210-01-v1 · **Skill:** observer · **Observes:** DC-3.md · **Date:** 2026-12-11T00:00:00Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| OB-8 | S3-medium | README.md "Race flow" step 4: "or to Setup when the Rules card is switched off" | The condition is not in the Brief or the code; AC-FE-24 (b) says only "the Rules card or Setup". A switch that does not exist is implied | Restore the source wording | AC-FE-24 |
| OB-9 | S3-medium | README.md "Fairness and pacing runs", first sentence | Two parentheses in a row ("(the Task 6.b ... run of WI-20261210-01) (`vitest.stat.config.ts`)") | Merge or move the Task 6.b clause to its own sentence | - |

Round-1 findings, re-checked on e6edf01: OB-1 fixed (Engine API row, example and new `skipToResults` row agree with Run-on). OB-2 fixed (the duplicate table is gone; the Harness table says presets, which matches `src/arena/harness.ts` line 80). OB-3 fixed (App table holds states only; buttons live in Race flow, rules in Race rules). OB-4 fixed (pointer line on the first screen; errata scope the superseded statements). OB-5 fixed (rows and A-200 to A-204 defined; NFR-19 split in three). OB-6 fixed ("Nước rút" defined inside step 6; "lane" jargon removed; Task 6.a explained). OB-7 fixed (ten steps, counted the same in "What").

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| README.md (e6edf01) | doc | observed |
| docs/discovery/werewolf-chase/design/design-spec.md (e6edf01) | doc | observed |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| Round-2 diff | `git diff e15c69d e6edf01` | 0 | read in full |
| Harness clock rule | grep `src/arena/harness.ts` | 0 | presets only, matches README |
| Rules card or Setup wording | grep Brief AC-FE-24 | 0 | source has no "switched off" |

### Acceptance criteria status
None

### Assumptions
- None

### Open questions
- None

### Handoff notes for next lane
- OB-8 and OB-9 are minor; apply if no fact changes.
