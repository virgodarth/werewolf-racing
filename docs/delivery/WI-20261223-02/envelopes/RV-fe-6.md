## Stage return: WI-20261223-02/RV attempt 6

**Verdict:** BLOCKED(env)
**Brief:** SB-WI-20261223-02-v4 · **Skill:** nextjs-reviewer-agent · **Date:** 2026-12-25T13:45:03Z

The code is approved: no open finding in src/ at 0989c005. The verdict is BLOCKED(env) only because the ledger refuses a PASS while AC-FE-19, 21 and 51 are open, and their runs are planned for after the reviews. Reviewed the changes since 2f8edf03 in full and the whole change (`git diff main...0989c005 -- src/`, merge base 250d4496, 42 files) against Brief v4. Unit tests and typecheck ran in a scratch worktree at 0989c005, now removed. No browser test and no build was run.

**New since 2f8edf03**

| Part | Result | Why |
|---|---|---|
| df024454 merged (arena.ts, camera.ts, setup-parse.ts) | Right | camera.ts, setup-parse.ts, journey.ts and src/engine equal df024454. In arena.ts its four lines sit beside New Year's unchanged. The referee still's wider frame changes only the span, so the street, crowd and fireworks hold; blends, dusk and lion dance still follow the race's own clock |
| cutStep test (73c27d52) | RV-fe-5-01 fixed | All four careless records now fail in the real test, and so do the earlier ones. A correct record for step 4 and for step 6 passes, so the rule can be met. background-gate.md explains the new form |
| Theme-name guard and dress.ts (8293095e) | RV-fe-5-02 fixed | "xmas" and "Tet" are caught, words such as street and market are not, and the plate's real file name is allowed |

**Earlier findings at this head:** RV-fe-1-01 to 07, 2-01, 4-01 to 4-03 and 5-01, 5-02 are closed. RV-fe-1-08 (pnpm) is closed by main. RV-fe-2-02 is closed: the docs branch corrected the Top 10's end height.

**Brief v4:** nothing in it asks for a src/ change that is missing, and nothing in src/ goes against it. The street band equals its new figures (mid 108 to 272, fence 208 to 272), and the pack overlap is now a measurement Virgo accepted. The remaining changes concern art, runs and the release.

### Findings
None

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| feat/WI-20261223-02 @ 0989c005 | code | read; the integration checkout is unchanged |
| FE-12.md | envelope | its browser results are its own claims, not repeated here |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| unit, whole | vitest run --maxWorkers=2 | 0 | 776 passed, 3 skipped: the plate checks need a build, which I did not make |
| typecheck | tsc --noEmit | 0 | clean |
| audit_project.py | python3 audit_project.py <worktree> | 0 | no findings |
| frozen files | git diff --exit-code 250d4496 -- src/engine package.json pnpm-lock.yaml | 0 | unchanged |
| break-it: a careless cut-step record passes | themes.test.ts with ten edited records: borrowed words, another step's words, wrong switch, two rows, unrelated report, missing report, skipped step, no quote, and two correct ones | 0 | held: the eight careless ones fail, the two correct ones pass |
| break-it: the guard misses a short theme name or stops an ordinary word | seam.test.ts with a planted comment each | 0 | held: xmas and Tet fail it; street, market and detail do not |
| break-it: the referee's wider frame moves New Year's street or feeds the wrong clock factor to the blends | read arena.ts, camera.ts, scenery.ts | 0 | held: by reading, a zoom adds no travel, and frameK reaches only the span |
| break-it: the smaller settle distance leaves the zoom unfinished or changes races of 180 s and shorter | read camera.ts step; camera.test.ts | 0 | held: the factor is capped at 1, so those clocks are as before, and the test ends exactly on the target |
| break-it: a setting change blinks the scenery out | read layer-draw.ts:63; layer-draw.test.ts at every preset | 0 | held: one set at full opacity, with only s1 listed |
| break-it: decorations reach the result, seed or engine clock | read market.ts, layers.ts, arena.ts; seam.test.ts | 0 | held: they read three snapshot values; the engine is unchanged |
| break-it: Normal or Christmas gets a New Year part | read every theme.ornament gate in src/ | 0 | held: by reading; FE-12.md reports every hash equal with no tolerance |
| break-it: a held Try again changes strips before New race | read shell.ts:427-449 | 0 | held: by reading, only the SETUP state or New race applies it |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-02 | met | themes.test.ts |
| AC-FE-14 | met | assets.test.ts, layers.test.ts; page cases are FE-12.md's |
| AC-FE-16 | met | seam.test.ts; engine unchanged; the fairness logs are FE-12.md's |
| AC-FE-20 | met | themes.test.ts, with the edited records above |
| AC-FE-42 | met | layer-draw.test.ts |
| AC-FE-47 | met | market.test.ts and by reading; page cases are FE-12.md's |
| AC-FE-19 | not met | can't be verified yet: the headed frame-rate run on the final build comes after the reviews |
| AC-FE-21 | not met | can't be verified yet: the whole suite in one piece and the 10 January run come after the reviews |
| AC-FE-51 | not met | can't be verified yet: the headed decode, memory and cost runs come after the reviews |

### Assumptions
- The plate check on a real build (AC-FE-59) rests on FE-12.md; I confirmed that no plate file is tracked outside docs/.
- The hold on confetti and fallback scenery under the still switch is covered by browser cases only: with that line undone, all unit tests in src/arena still pass. FE-12.md reports those browser cases green, so they must be part of the final whole-suite run.
- The referee still at 300 and 600 s under New Year has not been seen on a page: races over 60 s are a known gap in Brief v4.

### Open questions
- None

### Handoff notes for next lane
- Once those three have their evidence at 0989c005, or at a head with the same src/, this review needs only that evidence added to pass.
- FE-12-01 is settled: local main is now at 250d4496, so AC-FE-21's command compares with the right commit.
- The blend between two different sets must be fixed before any of S2 to S5 is listed (M2).
- A later src/ change needs a new look; a change of cutStep needs its row in background-gate.md.
