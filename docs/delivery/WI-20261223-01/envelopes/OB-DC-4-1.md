## Stage return: WI-20261223-01/OB attempt 1

**Verdict:** FAIL
**Brief:** SB-WI-20261223-01-v1 · **Skill:** observer · **Observes:** DC-4.md · **Date:** 2026-12-24T06:17:20Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| OB-DC4-01 | S2-high | /Users/devvirgo/Workspace/primetech/werewolf-racing/.claude/worktrees/agent-a32dfa3368d3b683f/README.md line 11, "**Not in scope:** Roster art (WI-20261204-04)" | The first screen says roster art is not in this repository's scope. public/art/sprites/ holds 195 role folders, "Themes" (lines 131-135) describes them, and handoff.md records WI-20261204-04 as merged (F3). The line was already there at 8f6256a; the DC lane edited it and lists it as an open question | Drop "Roster art (WI-20261204-04)" from the line | AC-DC-01 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261223-01-20261223T1143/OB-DC-4-1.md | doc | this observer envelope |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| First-screen test | read README.md lines 1-13 and ADR-012 header and summary | - | want, why and target stated in both |
| Roster art present | ls public/art/sprites \| wc -l | 0 | 195 |
| ADR-012 tracked | git ls-files docs/architecture/adr | 0 | tracked |
| ADR status quote | grep handoff.md "WI-20261223-01 G0" (main checkout) | 0 | quote and date match |
| Claims against code | read themes.ts, sleighPasses in decor.ts, dress.ts, suite-gate.md | 0 | no mismatch in what was compared |
| Earlier findings | README.md and ADR-012 against OB-DC3-01, 02 | - | both fixed |

### Acceptance criteria status
None

### Assumptions
- Rated S2-high, not S1: the stale line misstates scope but leads a reader to no wrong step in any procedure.

### Open questions
- None

### Handoff notes for next lane
- Not a document finding, not run here: the DC lane reports that pnpm test fails on a clean clone until the main checkout's handoff.md is committed, which the README "Target" line depends on. Commit it with the merge.
