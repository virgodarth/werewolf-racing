## Stage return: WI-20261211-01/OB attempt 1

**Verdict:** PASS
**Brief:** SB-WI-20261211-01-v4 · **Skill:** observer · **Observes:** FE-7.md · **Date:** 2026-12-17T20:33:48Z

Re-check after OB-FE-5-1. The only doc change since 844d3ec is the cap line in task-7b-report.md and the same text in the measure-7a.mjs report template; the envelope is new. Both read cleanly: FE-7.md opens with the verdict, the one decision Virgo owes (accept 21 of 50 or restate 48) and the reason. The report line says the run was at cap 18 and cap 22 came after.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| OB7-01 | S3-medium | FE-7.md, finding FE4-01 | The Finding cell opens "Resolved by Virgo" while the envelope's verdict asks Virgo to decide the same row's target. A reader skimming the table sees "resolved" beside an open decision. | Start the cell "Cap resolved by Virgo (22); the 48 target is open:" | AC-FE-17 d |
| OB7-02 | S3-medium | FE-7.md first screen vs Brief A-421 | Brief A-421 says that if cap 18 also misses, the lane returns NEEDS-DECISION. The envelope gives the cap-22 figure (21 of 50) but not what cap 18 gave, so the reader cannot tell the A-421 path was walked. The fact sits only in the T-FE-20 row ("failed at caps 22 and 18"). | Add to the first screen: "cap 18 also missed the 48 target (A-421), so this is NEEDS-DECISION" | AC-FE-17 d |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| docs/delivery/WI-20261211-01/envelopes/FE-7.md | doc | observed |
| docs/delivery/WI-20261211-01/spike/task-7b-report.md (af5e4e0) | doc | observed; cap line is accurate and dated |
| docs/delivery/WI-20261211-01/spike/measure-7a.mjs (af5e4e0) | code | template text only; not judged as prose |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| Doc diff | git -C <worktree> diff 844d3ec af5e4e0 -- docs | 0 | 2 files, one line each |
| Commit count | git rev-list --count 6785b0d..af5e4e0 | 0 | 14, matches the envelope |
| Brief A-421 and decision 20 | grep solution-brief.md | 0 | fallback path matches OB7-02 |

### Acceptance criteria status
None

### Assumptions
- None

### Open questions
- None

### Handoff notes for next lane
- None
