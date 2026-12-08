## Stage return: WI-20261204-01/FE attempt 2

**Verdict:** PASS
**Brief:** SB-WI-20261204-01-v3 · **Skill:** nextjs-principal-agent · **Date:** 2026-12-08T03:45:29Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV-01 | S3-medium | src/engine/game.ts | fixed in 61639dc. `newGameWithRules` now returns a frozen plain object of arrow functions, so `game.constructor` is `Object` and no property or prototype leads to `RaceGame`. The rules and the draw-count probe are reachable only inside game.ts. The comment is corrected | boundary.test.ts `AC-FE-12 d (RV-01)` walks every value reachable from a real game. It checks that no `drawCounts` key exists and that no reachable function can construct a game | AC-FE-12 d |
| RV-02 | S4-low | src/engine/stop.test.ts | fixed in f894345, test only. With a stall backlog, `stopRace(lastNowMs)` gives the same draw counts as a twin after `advance(lastNowMs)`. The test also asserts that the counts do move, which documents the AC wording gap. The wording goes to the strategist | stop.test.ts `AC-FE-16 d (RV-02)` | AC-FE-16 d |
| RV-03 | S4-low | src/engine/test-support/lexer.ts | fixed in d75fcd0. A backslash in code state, which is an identifier escape such as `Date` or `\u{72}andom`, counts as a hit (`'\\'`). Escapes inside strings and regex literals do not | lexer.test.ts `AC-FE-12 b, e (RV-03)` | AC-FE-12 b, e |
| RV-04 | S4-low | src/engine/timing.test.ts | fixed in b587e68. The 1,000 one-runner races now run in `beforeAll` with a 60 s timeout, so a bound failure is reported by the `AC-FE-19 a` or `b` test | timing.test.ts | AC-FE-19 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| feat/WI-20261204-01-fe @ b587e68 | code | 4 fix commits on top of attempt 1's 9cea9c3. Worktree /Users/devvirgo/Workspace/primetech/werewolf-racing/.claude/worktrees/agent-ae210d62d97826f84; not pushed |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261204-01-20261207T1049/evidence/fe/gate-run-attempt-2.log | log | ci, typecheck, test, test:stat and build, each with its exit code |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261204-01-20261207T1049/evidence/fe/audit-worktree-attempt-2.txt | audit | audit_project.py at b587e68, exit 0, 0 findings |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261204-01-20261207T1049/FE-1.md | doc | attempt 1 envelope: per-task checks, AC evidence and assumptions, all still valid |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| T-FE-01 | npm ci && npm run typecheck && npm test -- --passWithNoTests && npm run build | 0 | 35b3efc (attempt 1) |
| T-FE-02 | npx vitest run src/engine/rng.test.ts | 0 | eacbe88 (attempt 1; red run exit 1 before rng.ts) |
| T-FE-03 | npx vitest run src/engine/roles.test.ts | 0 | 62c5401 (attempt 1; red run exit 1) |
| T-FE-04 | npx vitest run src/engine/race.test.ts src/engine/winner.test.ts | 0 | 173ac14 (attempt 1; red run exit 1) |
| T-FE-05 | npx vitest run src/engine/clock.test.ts src/engine/leaderboard.test.ts | 0 | 140ca17 (attempt 1; red run exit 1) |
| T-FE-06 | npx vitest run src/engine/game.test.ts src/engine/clock.test.ts | 0 | b6b7b52, test rename 9cea9c3 (attempt 1; red run exit 1) |
| T-FE-07 | npm test | 0 | 7bc920b (attempt 1; staged red runs exit 1 for the lexer and the planted boundary violation) |
| T-FE-08 | npm run test:stat | 0 | 44acac2 (attempt 1; staged red run exit 1) |
| T-FE-09 | npx vitest run src/engine/stop.test.ts src/engine/game.test.ts | 0 | e400fcb (attempt 1; red run exit 1) |
| T-FE-10 | npx vitest run src/engine/names.test.ts && npm run test:stat | 0 | 7f64b1b (attempt 1) |
| T-FE-11 | npx vitest run src/engine/timing.test.ts | 0 | 924dcf3 (attempt 1) |
| RV-01 test (red) | npx vitest run src/engine/boundary.test.ts | 1 | `game.constructor` was RaceGame |
| RV-01 | npm run typecheck && npm test | 0 | 61639dc |
| RV-02 | npx vitest run src/engine/stop.test.ts | 0 | f894345 (test-only: the code already met the backlog case, so no red) |
| RV-03 test (red) | npx vitest run src/engine/lexer.test.ts | 1 | escapes were not reported |
| RV-03 | npm run typecheck && npx vitest run src/engine/lexer.test.ts src/engine/boundary.test.ts | 0 | d75fcd0 |
| RV-04 | npm run typecheck && npx vitest run src/engine/timing.test.ts | 0 | b587e68 (restructure only, so no red) |
| npm ci | npm ci | 0 | b587e68 |
| typecheck | npm run typecheck | 0 | b587e68 |
| test | npm test -- --silent=false | 0 | 105 tests in 14 files; AC-FE-15 median 0.234 ms |
| test:stat | npm run test:stat | 0 | 8 tests in 4 files; no rerun needed; statistics identical to attempt 1 (fixed seeds) |
| build | npm run build | 0 | vite 8.4.1 build ok |
| audit | python3 ".../audit_project.py" <worktree> | 0 | 0 findings |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | ci, typecheck, test and build exit 0 at b587e68 |
| AC-FE-02 | met | rng.test.ts, test exit 0 |
| AC-FE-03 | met | test:stat exit 0 (positions ≤ 17.34, table 37,977.7) |
| AC-FE-04 | met | roles.test.ts, test exit 0 |
| AC-FE-05 | met | roles.test.ts and game.test.ts, test exit 0 |
| AC-FE-06 | met | game.test.ts and stop.test.ts, test exit 0 |
| AC-FE-07 | met | winner.test.ts, test exit 0 |
| AC-FE-08 | met | clock.test.ts and game.test.ts, test exit 0 |
| AC-FE-09 | met | one-winner.stat.test.ts, test:stat exit 0 |
| AC-FE-10 | met | test:stat exit 0 (lane 2.690, role 4.452) |
| AC-FE-11 | met | replay.test.ts, test exit 0 |
| AC-FE-12 | met | boundary.test.ts, including the RV-01 reachability walk, and lexer.test.ts, including RV-03 escapes; test exit 0 |
| AC-FE-13 | met | leaderboard.test.ts, test exit 0 |
| AC-FE-14 | met | game.test.ts, test exit 0 |
| AC-FE-15 | met | perf.test.ts median 0.234 ms ≤ 16 ms |
| AC-FE-16 | met | stop.test.ts, including the RV-02 backlog case; test exit 0 |
| AC-FE-17 | met | names.test.ts, plus test:stat 200-lane χ² 226.40 |
| AC-FE-18 | met | test:stat timeout pick 7.824, tie draw 8.804 |
| AC-FE-19 | met | timing.test.ts `a`, `b`, `c` after the RV-04 restructure, test exit 0 |

### Assumptions
- Attempt 1's assumptions (FE-1.md) still hold.
- For RV-01, the frozen facade is chosen over WeakMaps and a `static {}` block. It removes the class from every reachable path and needs no change in testing.ts: `createTestGame` keys its WeakMap on the facade object.
- For RV-03, the hit string for an identifier escape is a single backslash `'\\'`, one per escaped word.

### Open questions
- (non-blocking, carried from FE-1) The reading of "the step that holds nowMs" in AC-FE-16 b, and AC-FE-12 (e)'s one-hit text for the `node:crypto` line, against the two hits (b)'s rules give.
- (non-blocking, RV-02) AC-FE-16 d's "do not change at all" holds only with no backlog. The wording is for the strategist.

### Handoff notes for next lane
- No change outside the four findings was needed. `Game` objects are now frozen plain objects, and the `Game` type and every method are unchanged for WI-02 and WI-03.
- RV can re-run the RV-01 check with `npx vitest run src/engine/boundary.test.ts -t RV-01`.
