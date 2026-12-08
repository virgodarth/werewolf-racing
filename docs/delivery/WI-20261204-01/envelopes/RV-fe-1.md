## Stage return: WI-20261204-01/RV attempt 1

**Verdict:** PASS
**Brief:** SB-WI-20261204-01-v3 · **Skill:** nextjs-reviewer-agent · **Date:** 2026-12-08T03:12:59Z

Tier: trunk, as the Brief rates it. Reviewed fe.diff and the config side of cr.diff (.gitignore, tsconfig.json) against the worktree at 9cea9c3. The diff's added lines match the worktree. Overall: a correct, deterministic engine that is built to the Brief. Every AC-FE clause has a test that asserts behaviour. No S1 or S2 findings. There is one S3: a test hook can be reached through `game.constructor`. There are three S4 nits. Approve with nits.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV-01 | S3-medium | src/engine/game.ts:52-55, 207-213 (from diff lines 655-658, 810-819) | 🟡 Should-fix. Any `Game` reaches the test hooks through `game.constructor`, which is the `RaceGame` class. That has two effects. First, the class constructor accepts any `rules`, so a caller can build a game with any timing and skip `createTestGame`'s RangeError check. Second, the class's public static `drawCounts` reads the probe. The comment at game.ts:207 says "Static, so the probe is not reachable from a game instance", and that is false. Brief Q-20 and T-FE-09 say no shipped path can change the 20 s timing or read the probe. The AC-FE-12 d1-d6 checks cannot see this path, because it names no identifier and imports nothing. It does not bias any lane, because the rules apply to every runner alike. No current caller uses it. The risk is that WI-03 or WI-05 code uses it by mistake and no test catches it. | **Repro** (break-it H1, in a throwaway test outside the repo):<br>• `const C = (createGame(ROSTER) as any).constructor; const g = new C(ROSTER, { baseCrossSeconds: 1 });` then race it at 16 ms frames. The winner crossed at 889.8 ms.<br>• `C.drawCounts(game)` returned `{"deal":194,"movement":16,"tieBreak":0,"timeout":0}`.<br>**Fix:** make the rules and the probe module-private.<br>• Remove the `rules` constructor parameter and the public static `drawCounts`.<br>• Add a `#rules: RaceRules = FROZEN_RULES` field and declare `let configure: (g: RaceGame, r: RaceRules) => () => DrawCounts;` at module level.<br>• Inside the class, add `static { configure = (g, r) => { g.#rules = r; return () => { const s = g.#streams; return { deal: s ? s.deal.draws : 0, movement: s ? s.movement.draws : 0, tieBreak: s ? s.tieBreak.draws : 0, timeout: s ? s.timeout.draws : 0 }; }; }; }`.<br>• `newGameWithRules` then does `const game = new RaceGame(registry); return { game, drawCounts: configure(game, { baseCrossSeconds: rules.baseCrossSeconds }) };` and `simulate` reads `this.#rules`.<br>• Add a boundary.test.ts case: `const C = (createGame(ROSTER) as any).constructor; expect(Object.getOwnPropertyNames(C)).not.toContain('drawCounts'); expect(C.length).toBe(1);`<br>This fix was not compiled. | AC-FE-12 d, FAQ Q-20, T-FE-09 |
| RV-02 | S4-low | src/engine/stop.test.ts:97-115; Brief AC-FE-16 d | 🟢 Nit. AC-FE-16 d says that when `nowMs` equals the last call's, the draw counts do not change at all. That only holds when no backlog is left. With a backlog, `stopRace(lastNowMs)` simulates up to 300 more steps, the same draws a twin makes after a second `advance(lastNowMs)`. So the code follows A-77 ("runs advance(nowMs) first") and AC-FE-16 b; the second sentence of the AC is the part that does not hold. The test at stop.test.ts:104-107 uses a game with no backlog, so it does not cover this case. | **Repro** (break-it H2): use `createTestGame(ROSTER)` with 8 names, a 60 s clock and seed 11, then call `startRace(0)`, `advance(3000)` and `advance(15000)`. The movement count is 80. `stopRace(15000)` returns `stopped` and SETUP, and the movement count becomes 160, equal to a twin that called `advance(15000)` twice.<br>**Fix:** no code change.<br>• Add this case to stop.test.ts: `racing()`, then `advance(30_000)`, then `stopRace(30_000)`, compared with a twin that calls `advance(30_000)` twice.<br>• Ask the strategist to reword AC-FE-16 d to "...when nowMs equals the last call's and no backlog remains, the counts do not change". | AC-FE-16 d, TC-16 |
| RV-03 | S4-low | src/engine/test-support/lexer.ts:27, 142-144 | 🟢 Nit. The boundary lexer does not decode identifier escapes. `Date.now()` and `Math.\u{72}andom()` are valid JS for `Date.now()` and `Math.random()`, and `findHits` returns no hit for either. That is an evasion of AC-FE-12 b, of the same kind as computed access. No shipped file contains `\u` (grep exit 1), so nothing slips through today. The check guards the later edits to race.ts and game.ts that WI-05 plans (Q-10). | **Repro:** `findHits('const t = \\u0044ate.now();')` returns `[]`.<br>**Fix:**<br>• In the final `else` branch of `scan`, when `c === '\\'`, push `'\\'` to `identifiers`, and add `'\\'` to `BANNED_IDENTIFIERS`. Shipped engine code never needs a backslash outside a string or regex.<br>• Add `expect(findHits('const t = \\u0044ate.now();')).not.toEqual([])` to lexer.test.ts. | AC-FE-12 b, e |
| RV-04 | S4-low | src/engine/timing.test.ts:23 | 🟢 Nit. `firstCrossings(1, ONE_RUNNER_SEEDS)` runs 1,000 races in the `describe` body, at collection time. Its `expect(w.method).toBe('finish')` would fail as a file collection error, not as clause `AC-FE-19 a` or `b`. That breaks the Brief's §5 rule that a failure names the clause that broke. It also runs when only clause c is selected. | Move it into a `beforeAll`: `let one: number[] = []; beforeAll(() => { one = firstCrossings(1, ONE_RUNNER_SEEDS); }, 60_000);` | AC-FE-19 a, b, TC-20 |

**Part 1, spec compliance**
- **Missing:** none. Every AC-FE-01 to AC-FE-19 clause has a lettered test in the diff. The envelope claims nothing that the diff lacks. README is AC-DC-01, which belongs to the DC lane.
- **Extra:** none that counts. `index.ts` also exports the types `Role` and `Faction`, which nothing in the engine uses. They type the §6 `role` record that WI-03 passes in, and they have no runtime effect (d1 holds), so they are not a finding.
- **Misunderstood:** none. The API matches the §7 sketch: the commands, the `[]` rules, the events `state`, `setupRejected`, `winner` and `stopped`, and the snapshot fields. `seed` and `clockSeconds` are `null` in SETUP, which the sketch does not forbid. Stream ids 1 to 4 follow Q-08, `nextInt` uses rejection sampling as Q-07 asks, and race.ts and winner.ts use only `+ - * /` (Q-12). `newGameWithRules`, `testing.ts`'s WeakMap probe and the rules object are built as T-FE-09 lays out. RV-01 is a leak in how that was built, not a misunderstanding of the spec.

**Part 2, quality.** This is an engine with no UI, server, Server Actions, Route Handlers, auth, cookies or secrets, so the skill's Next.js and React checks do not apply. The security pass is clean:
- no runtime dependencies, and the dev dependencies are pinned exactly;
- no `next` or `react` package, so the CVE floors do not apply;
- `main.ts` writes `textContent` only.

The `as` casts in game.ts are guarded by the state machine: each runs only in states where the field is set. Allocation per frame in `snapshot()` is small; the lane measured AC-FE-15 at a 0.235 ms median, and that is the lane's claim.

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| /private/tmp/claude-502/s/948195715692/scratchpad/rv/breakit.test.ts | test | throwaway break-it probes H1, H2 and H4, run against the worktree; not committed |
| /private/tmp/claude-502/s/948195715692/scratchpad/rv/h3.test.ts | test | throwaway probe of wall time T in exact BigInt arithmetic; not committed |
| /private/tmp/claude-502/s/948195715692/scratchpad/rv/lexer2.test.ts | test | throwaway lexer evasion probe (RV-03); not committed |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| audit_project.py (from FE envelope) | python3 .../audit_project.py <worktree> at 9cea9c3 | 0 | 0 blocking, 0 should-fix; not a Next.js app (A-46). The FE code has not changed since, so it was not re-run |
| diff matches worktree | git diff of the empty tree to HEAD, count of `+` lines compared with fe.diff | 0 | equal |
| worktree untouched | git -C <worktree> status --short, after the throwaway runs | 0 | empty |
| lane stat evidence | read evidence/fe/final-gate-run.log | 0 | 14 unit files with 102 tests, and 4 stat files with 8 tests, passed. Lane χ² 2.690, role 4.452, 200-lane 226.40, timeout pick 7.824, tie draw 8.804, 195-role table 37,977.7. All are within their limits with no rerun |
| break-it: clock catch-up reports the timeout late, or early, when performance.now() values are fractional | vitest run h3.test.ts: 600,000 calls placed at the first double at or past exact wall T, and at the last double before exact T, in BigInt arithmetic, with starts on 0.1 ms and 5 µs grids, clocks 22, 60 and 900 s | 0 | held: all 600,000 calls at or past exact T reported the timeout (0 late), so AC-FE-08 d's "first call at or past T" holds. A call 1 ULP before exact T (at most 2e-9 ms) reports it in 4% of probes. That is how far `raceStart + clock × 1000` itself rounds, and it is far below performance.now()'s 5 µs resolution, so no real call is early |
| break-it: frame cadence or a stall changes who wins (fairness across lanes against frame timing) | vitest run breakit.test.ts H4: 300 seeds × 4 cadences (16 ms, 500 ms, 16 ms with an 8 s stall, 4,999 ms), 1 to 200 runners, clocks 22 to 61 s | 0 | held: 0 seeds had a cadence-dependent winner. `stepRace` never reads nowMs, so the cadence only delays a decision and never changes it |
| break-it: hidden time or entropy in shipped engine code through computed globals or escapes | grep in game, race, winner, clock, rng, roles, leaderboard, types, index, testing and main.ts for globalThis, window, self, eval, Function(, Reflect, constructor, import.meta, ['…'], Symbol, Proxy, new Date, Math.*, and `\u` | 0 | held: the only global uses are `Math.floor` in clock.ts:20 and `Math.imul` in rng.ts. The only dynamic index is `tied[nextInt(...)]`. There are no `\u` escapes. The lexer gap is noted as RV-03 |
| break-it: a stop that races a winner, with a crossing in the in-progress step just before the host confirms | read game.ts:134-143 and clock.ts:19-24 | 0 | held: `stopRace` runs `advance(nowMs)` first, as A-77 says. Steps whose end is at or before nowMs are simulated, and a winner found there discards the stop (stop.test.ts AC-FE-16 b). A crossing inside the step still in progress (≤16.7 ms) is not decided, and the screen has not drawn it either, since it renders simulated steps only. A second `stopRace` returns `[]` from SETUP |
| break-it: role or name leaks into who wins, or a stopped race's streams are reused | read race.ts, winner.ts, clock.ts imports; game.ts:57-76, 151-161 | 0 | held: race.ts, winner.ts and clock.ts import only clock and rng. Names are read only for `.length` and the snapshot. `confirmSetup` and `restart` always build fresh streams from the caller's seed (AC-FE-16 f is tested) |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | package.json pins and has no `dependencies`, engines and 4 scripts; the lane's full gate exit 0 |
| AC-FE-02 | met | rng.test.ts a, b (n=3 limit, 2^31+1, 2^32, range errors), c |
| AC-FE-03 | met | shuffle.stat.test.ts; statistics in the evidence log |
| AC-FE-04 | met | roles.test.ts a to e |
| AC-FE-05 | met | roles.test.ts and game.test.ts a to l; validateRegistry output equals confirmSetup's (h) |
| AC-FE-06 | met | game.test.ts a to d; stop.test.ts covers d for stopRace |
| AC-FE-07 | met | winner.test.ts a (rows 1 to 5), b, c, d |
| AC-FE-08 | met | clock.test.ts a, b, e, f; game.test.ts a, c, d, e, f |
| AC-FE-09 | met | one-winner.stat.test.ts, including 2,500 timeout races checked by assertion |
| AC-FE-10 | met | fair8.stat.test.ts a, b |
| AC-FE-11 | met | replay.test.ts |
| AC-FE-12 | met | boundary.test.ts and lexer.test.ts. The d checks pass as written; RV-01 is a hook path they cannot see, and RV-03 is a lexer gap. On (e) I read the `node:crypto` line the way the lane did: (b)'s rules give two hits |
| AC-FE-13 | met | leaderboard.test.ts a, b, c |
| AC-FE-14 | met | game.test.ts a, b |
| AC-FE-15 | met | perf.test.ts |
| AC-FE-16 | met | stop.test.ts a to f. RV-02: the second sentence of d holds only when no backlog remains; the code follows A-77 |
| AC-FE-17 | met | names.test.ts a; fairness.stat.test.ts b |
| AC-FE-18 | met | fairness.stat.test.ts a, b |
| AC-FE-19 | met | timing.test.ts a, b, c (RV-04 is about test structure only) |

### Assumptions
- I read the D20-1 rows from the Brief (AC-FE-07, Q-02), because the discovery package is not in this review's context.
- No project steering is approved, so no `principles.md` or `conventions.md` rule IDs apply.
- Severities follow solution-brief-contract.md §7: Should-fix is S3 and Nit is S4. RV-01 stays at S3, not S2, because the shipped `createGame` behaves correctly and reaching the hook takes deliberate code that no caller has.
- I skipped package-lock.json and the roster fixture under Virgo's ruling of 2026-12-08.
- CodeGraph was unavailable, so I used grep. The impact list has no callers outside the WI.

### Open questions
- (non-blocking, strategist) AC-FE-16 d: reword the equal-nowMs sentence for the backlog case (RV-02).
- (non-blocking, strategist) AC-FE-12 e: the Brief expects one hit for the `node:crypto` import line, but (b)'s rules give two. Correct the Brief text; the test follows (b).
- (non-blocking, strategist) AC-FE-16 b: "the step that holds nowMs" is implemented as `advance(nowMs)` catch-up of completed steps only, as A-77 states. Confirm the wording when the Brief is next revised.

### Handoff notes for next lane
- Human reading list:
  - game.ts:52-55 and 207-227: the RV-01 hook leak and its fix.
  - game.ts:134-143: the stop semantics.
  - clock.ts:19-24: the floor that decides when T is reached.
  - winner.ts:27-43: D20-1.
  - package.json: the pins.
- QA: TC-16 has no stop-during-backlog case; RV-02 gives the steps.
- DC: the README example should use only `index.ts` exports (`createGame`, `validateRegistry`). It should not mention `testing.ts` or `newGameWithRules`.
