## Stage return: WI-20261204-01/FE attempt 1

**Verdict:** PASS
**Brief:** SB-WI-20261204-01-v3 · **Skill:** nextjs-principal-agent · **Date:** 2026-12-08T02:58:00Z

### Findings
None

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| feat/WI-20261204-01-fe @ 9cea9c3 | code | 12 local commits: one per task T-FE-01 to T-FE-11, plus a T-FE-06 test rename. Worktree /Users/devvirgo/Workspace/primetech/werewolf-racing/.claude/worktrees/agent-ae210d62d97826f84; not pushed |
| src/engine/{rng,roles,race,winner,clock,leaderboard,game,types,index,testing}.ts | code | engine; `testing.ts` is test-only (no shipped importer, AC-FE-12 d6) |
| src/engine/stat/chi-square.ts | code | Pearson statistic and the three limits |
| src/engine/*.test.ts, src/engine/stat/*.stat.test.ts | test | 14 unit files (102 tests), 4 stat files (8 tests) |
| src/engine/test-support/{harness,lexer,stat}.ts | test | race driver, AC-FE-12 one-pass lexer, A-81 rerun rule |
| src/engine/__fixtures__/role-roster-195.json | code | verbatim copy, `cmp` identical to docs/discovery/werewolf-chase/role-roster-195.json |
| package.json, package-lock.json, tsconfig.json, vite.config.ts, vitest.stat.config.ts, index.html, src/main.ts | code | scaffold |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261204-01-20261207T1049/evidence/fe/final-gate-run.log | log | `npm ci && typecheck && test && test:stat && build`, exit 0, with every statistic |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261204-01-20261207T1049/evidence/fe/test-stat-t-fe-10.log | log | `npm run test:stat` at T-FE-10, exit 0 |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261204-01-20261207T1049/evidence/fe/audit-worktree.txt | audit | audit_project.py on the worktree at 9cea9c3, exit 0, 0 findings |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| T-FE-01 | npm ci && npm run typecheck && npm test -- --passWithNoTests && npm run build | 0 | 35b3efc |
| T-FE-02 test (red) | npx vitest run src/engine/rng.test.ts | 1 | before rng.ts existed |
| T-FE-02 | npx vitest run src/engine/rng.test.ts | 0 | eacbe88 |
| T-FE-03 test (red) | npx vitest run src/engine/roles.test.ts | 1 | before roles.ts existed |
| T-FE-03 | npx vitest run src/engine/roles.test.ts | 0 | 62c5401 |
| T-FE-04 test (red) | npx vitest run src/engine/race.test.ts src/engine/winner.test.ts | 1 | before race.ts and winner.ts existed |
| T-FE-04 | npx vitest run src/engine/race.test.ts src/engine/winner.test.ts | 0 | 173ac14 |
| T-FE-05 test (red) | npx vitest run src/engine/clock.test.ts src/engine/leaderboard.test.ts | 1 | before the modules existed |
| T-FE-05 | npx vitest run src/engine/clock.test.ts src/engine/leaderboard.test.ts | 0 | 140ca17 |
| T-FE-06 test (red) | npx vitest run src/engine/game.test.ts src/engine/clock.test.ts | 1 | before game.ts existed |
| T-FE-06 | npx vitest run src/engine/game.test.ts src/engine/clock.test.ts | 0 | b6b7b52 |
| T-FE-07 test (red) | npx vitest run src/engine/lexer.test.ts (lexer.ts set aside) | 1 | lexer was written before its test ran, so the red was staged by moving it out |
| T-FE-07 test (red) | npx vitest run src/engine/boundary.test.ts with `Date.now()` planted in race.ts | 1 | AC-FE-12 b caught it; plant reverted |
| T-FE-07 | npm test | 0 | 7bc920b |
| T-FE-08 test (red) | npm run test:stat (chi-square.ts set aside) | 1 | |
| T-FE-08 | npm run test:stat | 0 | 44acac2 |
| T-FE-09 test (red) | npx vitest run src/engine/stop.test.ts src/engine/game.test.ts | 1 | no testing.ts, no stopRace |
| T-FE-09 | npx vitest run src/engine/stop.test.ts src/engine/game.test.ts | 0 | e400fcb |
| T-FE-10 | npx vitest run src/engine/names.test.ts && npm run test:stat | 0 | 7f64b1b (names.test first failed on Vitest's 5 s timeout, exit 1; it got a 120 s timeout. This was not a red for the behaviour.) |
| T-FE-11 | npx vitest run src/engine/timing.test.ts | 0 | 924dcf3 (no red run: the test checks code that already existed) |
| Test rename | AC-FE-08 b, d test renamed to AC-FE-08 d | - | 9cea9c3 |
| Full gate, after the last change | npm ci && npm run typecheck && npm test -- --silent=false && npm run test:stat && npm run build | 0 | 9cea9c3; 102 unit + 8 stat tests; build ok |
| typecheck | npm run typecheck (tsc 7.0.2 --noEmit, strict) | 0 | inside the full gate |
| audit (worktree) | python3 ".../nextjs-principal-agent/scripts/audit_project.py" <worktree> | 0 | 0 blocking, 0 should-fix; not a Next.js app (A-46) |
| audit (main checkout) | python3 ".../audit_project.py" /Users/devvirgo/Workspace/primetech/werewolf-racing | 0 | 1 note "no package.json": main holds no code until this branch merges |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | package.json pins typescript 7.0.2, vite 8.4.1 and vitest 5.1.2 as devDependencies, has no dependencies, sets engines `^22.12.0 \|\| ^24.0.0 \|\| >=26.0.0`, and defines the 4 scripts. Full gate exit 0 |
| AC-FE-02 | met | rng.test.ts `AC-FE-02 a/b/c`, including TC-13's limit 4294967295 for n=3 |
| AC-FE-03 | met | test:stat: positions 0 to 7 χ² 0.62 to 17.34 (all ≤ 18.475); 195×195 sum 37,977.7 ≤ 38,474.50. No rerun was needed |
| AC-FE-04 | met | roles.test.ts `AC-FE-04 a` to `e` |
| AC-FE-05 | met | roles.test.ts `AC-FE-05 a` to `h` and `l`; game.test.ts `AC-FE-05 a` to `l` (all TC-04 rows, TC-15) |
| AC-FE-06 | met | game.test.ts `AC-FE-06 a` to `d` (b sweeps every command, stopRace included, over 7 resting states); stop.test.ts covers `d` for stopRace |
| AC-FE-07 | met | winner.test.ts `AC-FE-07 a` (rows 1 to 5), `b`, `c`, `d` (TC-06, TC-07) |
| AC-FE-08 | met | clock.test.ts `a`, `b`, `e`, `f`; game.test.ts `a`, `b, d` (TC-08: remainingMs 14870 at 10130, nothing at 24630, timeout atMs 22000 at 25130, ≤ 33.4 ms late at 16 ms gaps), `c`, `e` (TC-09: positions after the first stalled call equal a twin at step 420; winner reported on call ⌈(step−120)/300⌉), `f` |
| AC-FE-09 | met | test:stat one-winner.stat.test.ts: 10,000 races, cadences 16/500/16+8 s stall; every i mod 4 = 3 race uses createTestGame(60) at 22–47 s and is asserted timeout (2,500 of them) |
| AC-FE-10 | met | test:stat: lane χ² 2.690, role χ² 4.452 (≤ 18.475) |
| AC-FE-11 | met | replay.test.ts: 1,000 seeds × 2 runs, deal, every step's positions and the winner are equal |
| AC-FE-12 | met | boundary.test.ts `a`, `b`, `c`, `d1` to `d6`; lexer.test.ts `e` covers every listed fixture line. For the `node:crypto` line it gets two hits; see Open questions |
| AC-FE-13 | met | leaderboard.test.ts `a`, `b`, `c` |
| AC-FE-14 | met | game.test.ts `AC-FE-14 a`, `b` (TC-12) |
| AC-FE-15 | met | perf.test.ts: median 0.235 ms (max 1.473 ms) for 300 steps × 200 runners through `advance`, Node 26.13.0 |
| AC-FE-16 | met | stop.test.ts `a` to `f` (TC-16, TC-17), plus Q-18 (stop with a lower nowMs) |
| AC-FE-17 | met | names.test.ts `a` (seeds 0 to 999, names replaced and permuted); test:stat `b` 200-lane χ² 226.40 ≤ 248.33 |
| AC-FE-18 | met | test:stat `a`: 100,000 races, all timeout picks, χ² 7.824; `b` tie draw χ² 8.804 |
| AC-FE-19 | met | timing.test.ts `a`, `b`, `c`. One runner: 18.66 to 21.72 s; 200 runners: 18.36 to 19.10 s, matching sim-first-crossing.py |

### Assumptions
- **Generic FE text does not apply.** This WI is an engine only: no screens, Server Actions, Route Handlers, typed HTTP client or mock, auth, Zod or screenshots. Brief §8 lists no screen, so no screenshots exist. The error and success states the screens will render are covered by tests: `setupRejected` and validateRegistry errors in game.test.ts and roles.test.ts (AC-FE-05); `winner` and `snapshot()` in game.test.ts (AC-FE-06, 08, 13, 14); `stopped` and `lastRaceStopped` in stop.test.ts (AC-FE-16 c).
- **Versions** come from context-scan.md and match the npm registry metadata as installed. Node 26.13.0 and npm 12.2.1 were used locally. No other package was added. In particular there is no `@types/node`: tests read sources through `import.meta.glob(..., { query: '?raw' })` and the fixture through a JSON import.
- **Brief.** The Brief slice was enough. I opened the Brief for §5 line 100 (one test per lettered clause, named with its letter), §9 TC-01 to TC-20, and the D19 and D20-1 tables in discovery-package.md §4. I also read sim-first-crossing.py so the movement matches A-36 exactly: the first target equals the initial speed, targets are redrawn at steps 31, 61 and so on, and the change is clamped before the position update. No other skill reference was opened, because the Next.js references don't apply.
- **G0 status.** CLAUDE.md's gate table says the Brief is "proposed, not accepted". Brief v3 and the orchestrator prompt say Virgo accepted it at G0 on 2026-12-07. I built on the prompt and cannot see Virgo's message myself.
- **Task order.** AC-FE-09 (T-FE-08) needs `createTestGame` from T-FE-09. At T-FE-08 its test built slowed games through `newGameWithRules`, which test files may name (AC-FE-12 d5). T-FE-09 switched it to `createTestGame`, and its evidence is T-FE-10's and the final `test:stat` run.
- **`advance` semantics.** Steps due are `floor((nowMs − raceStart) × 60 / 1000)`, capped at 60 × clock and at 300 per call. A `nowMs` equal to the last one continues a backlog; a lower one is ignored. `startRace`'s nowMs counts as the first "previous call".
- **Snapshot outside a race.** `seed` and `clockSeconds` are `null` in SETUP. `remainingMs` is 0 in SETUP and clock × 1000 from CHARACTER_REVEAL up to RACING. `top10` is an array of lanes. `rankings` entries are `{lane, position, crossedAtMs, method?}`, with `method` set on the winner only. Positions are not clamped at 1.0.
- **Registry details.** `roleId` is the entry's raw `id`; validation compares ids trimmed. Every text field, `faction` and `color` included, is trimmed and NFC-normalized before its check (A-75). Errors come in the fixed code order of the API sketch, with ids in registry order; each duplicated id is listed once; for a duplicate name, every entry that shares it is listed. Setup errors (count, clock, seed) follow the registry errors in the same event.
- **Streams.** sfc32 state is four successive splitmix32 outputs of (seed XOR per-id salt), followed by 12 warm-up rounds that are not counted. `nextFloat` is u / 2^32 and is used for speeds only. The draw-count probe is a static method on the unexported class, so no Game instance exposes it.
- **No `/simplify`.** It was not run before commits: it fans out analyzer sub-agents, which this run's single-agent rule forbids. I read the diff myself instead. Commits are on the lane branch only, with the attribution trailer.
- **Commits.** CLAUDE.md says "commit only when Virgo asks". The per-task commits follow the lane prompt's instruction. They are local to `feat/WI-20261204-01-fe`, and nothing is pushed or merged.
- **Characterization tests.** The replay, perf, names, fairness and timing tests check code that earlier tasks had already written, so they had no natural red run. The red runs recorded for the lexer, boundary and stat suites were staged by setting a module aside or planting a violation.
- **Seed ranges** were fixed in each file before its first run. No statistical check needed its rerun range. The stat suite was run three times on the same fixed seeds (T-FE-08, T-FE-10, final gate); it is deterministic, so every run gave identical statistics.

### Open questions
- (non-blocking) "The step that holds nowMs" (AC-FE-16 b, A-77) is implemented as `advance(nowMs)`'s catch-up, which simulates only steps whose end is at or before nowMs. The ACs allow only this reading:
  - AC-FE-08 d forbids reporting a timeout before wall-clock T, which rules out simulating a step still in progress.
  - AC-FE-16 d ties the stop's draws to those of `advance(nowMs)`.

  Consequence: a crossing at most 16.7 ms before the confirmation, inside the step still in progress, is not decided, and the stop applies.
- (non-blocking) AC-FE-12 (e) contradicts itself. It expects one hit for `import { randomBytes } from 'node:crypto';`. Under (b)'s rules that line gives two hits: the identifier `randomBytes` and the non-relative source `node:crypto`. lexer.test.ts asserts both, following (b). RV and QA should read (e) that way, or the Brief text should be corrected.

### Handoff notes for next lane
- RV break-it targets:
  - `game.ts` `simulate` and `stopRace`, the 300-step cap and the D20-1 call;
  - a stop racing a winner (stop.test.ts `AC-FE-16 b`);
  - computed-access evasion of the lexer, such as `globalThis['Da'+'te']`: none exists in the shipped code, but the lexer cannot prove that.
- QA: TC-01 to TC-20 map to the test names above. Run `npx vitest run --reporter=junit` for the unit suite and `npm run test:stat -- --reporter=junit` for the stat suite. The stat suite takes about 30 s on this machine, not the 25 minutes §10 budgeted.
- DC: the README is not written by this lane (AC-DC-01). The public API is `src/engine/index.ts`, which exports `createGame` and `validateRegistry` plus types. `src/engine/testing.ts` is test-only.
