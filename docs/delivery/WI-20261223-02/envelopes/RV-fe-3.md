## Stage return: WI-20261223-02/RV attempt 3

**Verdict:** PASS
**Brief:** SB-WI-20261223-02-v3 · **Skill:** nextjs-reviewer-agent · **Date:** 2026-12-25T08:43:02Z

Approve. RV-fe-2-01 is fixed at b007d712 (`git diff addb110a..b007d712 -- src/`, one file, src/app/shell.ts). With it all of RV-fe-1-01 to 07 is closed. No new finding. I read the code and the two page tests; I ran unit tests but no browser test.

| Moment the read succeeds | Result | Where |
|---|---|---|
| Rules or Setup | Applied at once: engine state is SETUP | src/app/shell.ts:444 |
| Reveal, start line, countdown, race | Held: the state is not SETUP | src/app/shell.ts:442-444 |
| Verification, podium, results | Held: WINNER_CELEBRATION | src/app/shell.ts:444 |
| Race again | Still held; raceAgain no longer applies it | src/app/shell.ts:427-433 |
| Standings after a stop | Applied at once: the engine is already back in SETUP, no race shows strips, and New race is the only way on | src/app/shell.ts:444 |
| New race, with one held | Applied once, then Setup | src/app/shell.ts:449 |

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV-fe-2-02 | S4-low | src/styles/arena.css:660-663 | [spec] 🟢 Carried over, no code change: the Top 10 ends at about y 331 to 333, accepted; the spec says 300 | Correct the number in the as-built section | AC-FE-48 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| feat/WI-20261223-02-code @ b007d712 | code | read only |
| RV-fe-2.md | envelope | the finding confirmed here |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| audit_project.py | python3 audit_project.py <worktree> at b007d712 | 0 | 0 blocking; main's pnpm 12.10.0 closed the earlier hit |
| unit, retry and loaders | vitest run --maxWorkers=2 on shell, flow, assets, layer-draw and layers tests | 0 | 64 passed in 5 files |
| engine unchanged | git diff --exit-code 1d432703 b007d712 -- src/engine | 0 | no change |
| break-it: a success on Reveal, in a race or on the podium drops the strips | read shell.ts:436-446, engine states in game.ts, flow.ts | 0 | held: by reading, only SETUP applies it; new page tests cover Reveal and the race, podium and results by reading only |
| break-it: Race again drops them just before a race | read shell.ts raceAgain and the race page test | 0 | held: by reading, the call is gone and the change stays held until New race |
| break-it: a held or late retry overrides a later theme pick, or runs twice | read assets.ts retryArtTheme, shell.ts applyRetried; assets.test.ts | 0 | held: a pick changes the generation, so a late read returns null and a held one does nothing; applyRetried empties the slot first |
| break-it: the notice stays on Trying again | read shell.ts retryTheme, showNotices, applyTheme; setup.ts renderNotices | 0 | held: by reading, failure shows the button again, applying clears the notice, a pick clears it, and New race applies a held one before Setup shows. A read still pending keeps it busy, which is true |
| break-it: a stop in the race loses a held retry | read shell.ts stop and newRace, cancelled.ts | 0 | held: by reading, the standings leave only by New race, which applies it |
| break-it: a blend between two different layer sets can happen at M1 | carried from RV-fe-2 | 0 | held: src/arena is unchanged since and only s1 is listed |
| break-it: the still switch left on changes Normal or Christmas | carried from RV-fe-2 | 0 | held: src/arena is unchanged since; the hold needs theme.ornament |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-14 | met | RV-fe-2-01 fixed; assets.test.ts; page tests read, not run |
| AC-FE-42 | met | as RV-fe-2 |
| AC-FE-47 | met | as RV-fe-2 |

### Assumptions
- The rest of src/ is byte for byte what RV-fe-2 reviewed; the diff shows only shell.ts.

### Open questions
- None

### Handoff notes for next lane
- The blend between two different sets must be fixed before any of S2 to S5 is listed in bg/index.json.
- Headed frame-rate and cost runs on the final build are still open; this review does not cover them.
