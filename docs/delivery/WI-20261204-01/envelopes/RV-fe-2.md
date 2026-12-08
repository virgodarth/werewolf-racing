## Stage return: WI-20261204-01/RV attempt 2

**Verdict:** PASS
**Brief:** SB-WI-20261204-01-v3 · **Skill:** nextjs-reviewer-agent · **Date:** 2026-12-08T03:48:28Z

This re-reviews findings RV-01 to RV-04 from attempt 1 against the fix diff 9cea9c3..b587e68 (6 files, +89 −8), which is identical to fe-fix-rv01.diff. All four findings are closed. The fix introduces no new finding. Tier: trunk. The only shipped-code change is `game.ts`, and the `Game` type and its methods are unchanged for WI-02 and WI-03.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV-01 | S3-medium | src/engine/game.ts:220-238 (commit 61639dc) | 🟢 **Closed.** `newGameWithRules`, and through it `createGame`, now returns a frozen plain object of 9 arrow functions that close over the `RaceGame` instance. From a game, `constructor` is `Object`, the prototype is `Object.prototype`, and every own property is non-writable and non-configurable. Each function's own keys are only `length` and `name`, none of them can be constructed, and `advance.constructor` is the global `Function`, which reaches nothing in the closure. The re-run of the 1 s game attempt now gets the ROSTER array back, not a game. `testing.ts` keys its WeakMap on the facade, so `streamDrawCounts` still works only for `createTestGame` games. The new boundary test walks every reachable value and tries to construct every reachable function (boundary.test.ts:94). The comment at game.ts:207 is corrected. `RaceGame.drawCounts` remains a public static on a class no caller can reach, which is harmless. | None: closed | AC-FE-12 d, FAQ Q-20 |
| RV-02 | S4-low | src/engine/stop.test.ts:117-128 (commit f894345) | 🟢 **Closed** for the test. The new case gives `racing()` a backlog with `advance(60_000)`, then checks that `stopRace(60_000)` returns stopped and SETUP with draw counts equal to a twin's after a second `advance(60_000)`, and that the counts moved. The AC-FE-16 d wording is still open with the strategist (see Open questions). No code change was needed. | None: closed | AC-FE-16 d, TC-16 |
| RV-03 | S4-low | src/engine/test-support/lexer.ts:145-154, findHits (commit d75fcd0) | 🟢 **Closed.** A backslash in code state now counts as a `'\\'` hit, once per escaped word. Escapes inside strings and regex literals still give no hit. My probes:<br>• `Date.now()`, `Math.\u{72}andom()` and `Date.now()` each give one hit.<br>• An unclosed `\u{` swallows the code that follows it, but the hit is already counted, so the file still fails.<br>• The new branch can only add hits, never remove one. Its one side effect is a backslash regex after `)`, as in `if (x) /\d/`, which is now reported (a safe false positive; no shipped file has one, since the lane's `npm test` exit 0 includes boundary b). | None: closed | AC-FE-12 b, e |
| RV-04 | S4-low | src/engine/timing.test.ts:23-27 (commit b587e68) | 🟢 **Closed.** The 1,000 one-runner races now run in `beforeAll` with a 60 s timeout, as attempt 1's fix proposed. A failure there is reported as a hook failure on this describe block, not as a file collection error. | None: closed | AC-FE-19 a, b, TC-20 |

No new findings.

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| feat/WI-20261204-01-fe @ b587e68 | code | reviewed, read-only; the worktree is untouched |
| /private/tmp/claude-502/s/948195715692/scratchpad/rv/fix.test.ts | test | throwaway break-it probes B1 to B4 against b587e68; not committed |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| audit_project.py (from FE-2 envelope) | python3 .../audit_project.py <worktree> at b587e68 | 0 | 0 findings (evidence/fe/audit-worktree-attempt-2.txt). Not re-run: no FE change since |
| lane gate at b587e68 | read evidence/fe/gate-run-attempt-2.log | 0 | ci, typecheck, test (105 tests in 14 files) and test:stat (8 tests, statistics identical to attempt 1) all exit 0. The build is reported ok in the FE-2 envelope |
| fix diff matches commits | diff of `git diff 9cea9c3 b587e68` against fe-fix-rv01.diff, changed lines only | 0 | identical |
| worktree untouched | git -C <worktree> status --short | 0 | empty |
| break-it: a caller still builds a game with other timing or reads the draw counts through `game.constructor`, prototypes, property descriptors or the methods' own properties (re-run of the 1 s attempt) | vitest run fix.test.ts B1 | 0 | held: `constructor` is Object and the prototype is Object.prototype. The game is frozen, and all 9 own properties are non-writable and non-configurable. `new game.constructor(ROSTER, {baseCrossSeconds: 1})` returns the ROSTER array, with no `confirmSetup` and no `drawCounts`. The functions' own keys are `length` and `name`, none can be constructed, and overwriting `game.advance` throws a TypeError. `advance.constructor` is the global `Function`. `Function.prototype.toString` gives only source text |
| break-it: a value the game hands back (events, setupRejected errors, snapshot, rankings, lastSetup) carries a class instance that leads back to RaceGame | vitest run fix.test.ts B2: walk everything returned over a rejected setup, a 200-runner race, restart and newRace | 0 | held: 433 objects walked, all plain objects or arrays |
| break-it: hostile page code sets setters on Object.prototype for RaceGame's field names before `createGame`, so that a setter receives the instance | vitest run fix.test.ts B3: setters for registry, rules, current, setup, race, winner, lastSetup, lastNowMs, raceStart, roleIds and lastRaceStopped, then a full race | 0 | held: 0 setter calls. The class fields are defined, not assigned, so no inherited setter runs and the instance never reaches page code |
| break-it: the new lexer escape branch hides a banned identifier that follows it | vitest run fix.test.ts B4: an unclosed `\u{` followed by `Date.now()`, an escape inside an identifier, a backslash regex after `)` | 0 | held: each still reports at least one hit, so a file with an escape fails boundary b whatever the escape swallows |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | unchanged; lane gate exit 0 at b587e68 |
| AC-FE-02 | met | unchanged |
| AC-FE-03 | met | test:stat at b587e68, statistics identical |
| AC-FE-04 | met | unchanged |
| AC-FE-05 | met | unchanged; game.test.ts passes through the facade |
| AC-FE-06 | met | unchanged; game.test.ts and stop.test.ts pass through the facade |
| AC-FE-07 | met | unchanged |
| AC-FE-08 | met | unchanged |
| AC-FE-09 | met | test:stat at b587e68 |
| AC-FE-10 | met | test:stat at b587e68 |
| AC-FE-11 | met | unchanged |
| AC-FE-12 | met | boundary.test.ts now covers the RV-01 reachability walk, and lexer.test.ts the RV-03 escapes |
| AC-FE-13 | met | unchanged |
| AC-FE-14 | met | unchanged |
| AC-FE-15 | met | perf median 0.234 ms at b587e68 (lane log) |
| AC-FE-16 | met | stop.test.ts now covers the RV-02 backlog case |
| AC-FE-17 | met | test:stat at b587e68 |
| AC-FE-18 | met | test:stat at b587e68 |
| AC-FE-19 | met | timing.test.ts a, b, c after the RV-04 restructure |

### Assumptions
- I re-reviewed only the fix diff, plus the paths it touches: `testing.ts`'s WeakMap now keys on the facade, and every test drives games through it. Code outside the fix is as I reviewed it in attempt 1.
- Severities follow solution-brief-contract.md §7.

### Open questions
- (non-blocking, strategist, carried from attempt 1) AC-FE-16 d's "do not change at all" holds only when no backlog remains (RV-02).
- (non-blocking, strategist, carried from attempt 1) AC-FE-12 e's one-hit text for the `node:crypto` line, against the two hits (b)'s rules give.
- (non-blocking, strategist, carried from attempt 1) the wording of "the step that holds nowMs" in AC-FE-16 b.

### Handoff notes for next lane
- Human reading list:
  - game.ts:220-238: the facade, which is now the only way callers reach a game.
  - game.ts:134-143: the stop semantics.
  - clock.ts:19-24: the floor that decides when T is reached.
  - winner.ts:27-43: D20-1.
  - package.json: the pins.
- WI-02 and WI-03: game objects are now frozen, so callers cannot attach their own properties to a game. Their methods do not use `this`, so a destructured method such as `const { advance } = game` works.
