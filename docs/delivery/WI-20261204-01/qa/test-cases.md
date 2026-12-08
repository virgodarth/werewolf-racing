# Test cases: WI-20261204-01 race core engine (QA Part 1)

Brief: SB-WI-20261204-01-v3. Requirements: `docs/discovery/werewolf-chase/discovery-package.md` v3 (Epic-1, Stories 1.1 to 1.6; no Jira keys). Date: 2026-12-08.
The engine has no UI, so every case runs as a Vitest suite in Node 22+ (no browser). Drafted specs are in `qa/specs/` and assume they will be moved to `src/engine/` in Part 2 (imports `./index`, `./testing`, `./__fixtures__/role-roster-195.json`). "Auto" cases have a drafted spec; "script" cases are shell commands; "manual" is stated with a reason.

Conventions. Seeds and fixtures: `roster` is the 195-role fixture; `fixture8(k)` is a generated k-role registry (ids T001.., valid fields). `names(n)` is P1..Pn. Events are plain objects. "Wall T" is startRace nowMs + 3000 + clock x 1000. Statistical cases use the fixed seed ranges A = 0.. and B = 10,000,000.. and rerun once on B before failing (A-81).

## Traceability (cases per AC)

| AC | Story / FR | Cases | Count |
|---|---|---|---|
| AC-FE-01 | G-02 setup | TC-01, TC-Q01 | 2 |
| AC-FE-02 | Task 1.b, FR-33 | TC-13, TC-Q02 | 2 |
| AC-FE-03 | Story 1.1, NFR-06 | TC-03 | 1 |
| AC-FE-04 | Story 1.1, 1.2, FR-11, FR-30 | TC-03, TC-14 | 2 |
| AC-FE-05 | Story 1.2, FR-07, FR-09, FR-43 | TC-04, TC-15, TC-Q04..Q08, TC-Q10 | 8 |
| AC-FE-06 | FR-12, FR-14, FR-21, BR-07, INV-3 | TC-05, TC-Q09, TC-Q11..Q13 | 5 |
| AC-FE-07 | Story 1.3, D20-1 | TC-06, TC-07, TC-Q16 | 3 |
| AC-FE-08 | Story 1.4, NFR-03, FR-13 | TC-08, TC-09, TC-Q17..Q21 | 7 |
| AC-FE-09 | Story 1.3, NFR-04, FR-20 | TC-10, TC-Q28 | 2 |
| AC-FE-10 | Story 1.5, NFR-05 | TC-10 | 1 |
| AC-FE-11 | FR-33 | TC-02 | 1 |
| AC-FE-12 | INV-2, INV-4, ADR-001 | TC-11, TC-Q29 | 2 |
| AC-FE-13 | FR-21, A-14, A-43 | TC-12, TC-Q26, TC-Q27 | 3 |
| AC-FE-14 | FR-23, FR-24 | TC-12, TC-Q14, TC-Q15 | 3 |
| AC-FE-15 | NFR-01, A-47 | TC-11 | 1 |
| AC-FE-16 | Story 1.6, FR-39..41, BR-08 | TC-16, TC-17, TC-Q03, TC-Q22..Q24 | 6 |
| AC-FE-17 | Story 1.5, BR-06 | TC-18, TC-Q25 | 2 |
| AC-FE-18 | FR-19, BR-03, BR-04 | TC-19 | 1 |
| AC-FE-19 | A-36 | TC-20 | 1 |
| AC-DC-01 | docs | TC-Q30 | 1 |

## Brief cases (IDs kept)

| TC | Proves (AC, story) | Preconditions and data | Steps | Expected | Automation |
|---|---|---|---|---|---|
| TC-01 | AC-FE-01 | clean clone, Node 22.12+/24/26+ | `npm ci && npm run typecheck && npm test && npm run build` | every command exits 0 | script (shell), plus TC-Q01 spec |
| TC-02 | AC-FE-11, FR-33 | seeds 0..999, 8 names, roster | per seed run twice to the winner, 16 ms steps | role deal, positions after every call and winner identical | auto `replay.test.ts` |
| TC-03 | AC-FE-03, AC-FE-04, Story 1.1 | fixture8, 20 participants; 100,000 shuffles of 8 and of the 195 roster | deal; then `npm run test:stat` | blocks 1-8, 9-16 and 17-20 hold no repeat; each 8-role position chi-square <= 18.475; 195x195 Pearson sum <= 38,474.50 | auto `roles.test.ts`, `engine.stat.test.ts` |
| TC-04 | AC-FE-05 a-k, Story 1.2 | one row per input of the Brief's outline: 21 rows, plus every rule in AC-FE-05 | `confirmSetup` and `validateRegistry` on each input | `setupRejected` with the code and ids, state SETUP, and `validateRegistry` returns the same code | auto `roles.test.ts` (rows for REGISTRY_* codes, COUNT, CLOCK, SEED) |
| TC-05 | AC-FE-06 b-c, BR-07, INV-3 | game in READY | wrong-state commands; startRace(NaN), (-1); startRace(1000) then (1200) | all `[]`, snapshot unchanged; first startRace gives `state START_COUNTDOWN`; second gives `[]`; no second countdown | auto `game.test.ts` |
| TC-06 | AC-FE-07 b/d, Story 1.3 | crossings lane 3 at 10.210 s, lane 7 at 10.205 s, same step, T 60 | `decideWinner` | lane 7 by finish | auto `winner.test.ts` (assumed signature) |
| TC-07 | AC-FE-07 a-c, D20-1 rows 1-5 | synthetic inputs | rows 1, 2 at exactly T, 3, 4, 5 | none / finish / timeout / timeout / none | auto `winner.test.ts` |
| TC-08 | AC-FE-08 a-d, f | 200 runners, clock 22, `createTestGame` base 60, startRace 0 | advance every 500 ms from 130 ms; then every 16 ms | RACING at the 3130 call; remainingMs 14870 at 10130; no winner at 24630; timeout, atMs 22000, at 25130; 16 ms calls report within 33.4 ms after 25000 | auto `clock.test.ts` |
| TC-09 | AC-FE-08 e | one-runner 60 s race, seed found by probing with crossing at 20.9 to 21.1 s | advance at race time 2 s, then repeatedly at 62 s | <= 300 steps per call, finish winner reported by a later call, no timeout | auto `clock.test.ts` |
| TC-10 | AC-FE-09, AC-FE-10 | 10,000 mixed races on roster; 100,000 8-runner races on fixture8 at 60 s | `npm run test:stat` | exactly one winner per race and none after; slowed races end by timeout; lane and role chi-square <= 18.475 | auto `engine.stat.test.ts` |
| TC-11 | AC-FE-12, AC-FE-15 | source tree under `src/` | boundary, lexer and perf suites | imports, exports, token and hook rules hold; median <= 16 ms | auto `boundary.test.ts`, `lexer.test.ts`, `perf.test.ts` |
| TC-12 | AC-FE-13, AC-FE-14 | finished 8-runner race won by timeout (`createTestGame`, clock 22, base 60) | celebrationStarted; restart(7); newRace | winner first, marked timeout, rest by position then lane; READY with same participants, roles, positions 0, seed 7; SETUP with `lastSetup` | auto `leaderboard.test.ts`, `game.test.ts` |
| TC-13 | AC-FE-02 a-b | seed 42 | streams 1 and 2, 1,000 values each; recreate stream 1; `nextInt(3)` | sequences differ; stream 1 repeats; rejection of raw >= 4294967295 | auto `rng.test.ts` (b only as a proxy, see G-03) |
| TC-14 | AC-FE-04, FR-30 | roster x 200, roster x 1..195, fixture8 x 16 and x 20, 3- and 200-role registries | `dealRoles` / deal through `createGame` | 195 distinct + 5 distinct, one reshuffle; none; 1 and 2 reshuffles; no errors | auto `roles.test.ts` |
| TC-15 | AC-FE-05 l | roster; 3-role registry with `name_vi` and `name_en` of 32 NFC code points stored as NFD; 20 names, seed 1, clocks 22 and 900 | `validateRegistry`; `confirmSetup` | no errors, no `setupRejected`, CHARACTER_REVEAL | auto `roles.test.ts` |
| TC-16 | AC-FE-16 a, c-f | 8 names, clock 60, seed 11, calls every 16 ms to 9984 ms | stopRace(10000); twin game advance(10000); advance(10016); new setup seed 12; stopRace in the five other states | `stopped` then `state SETUP`; draw counts equal; no winner or rankings; `lastSetup`; `lastRaceStopped` true then false; next race equals a fresh game; other states `[]` | auto `stop.test.ts` |
| TC-17 | AC-FE-16 b | one-runner race crossing at ~21 s; last call 23900 ms; stop at 24100 ms | stopRace | winner event, FINISHED, no `stopped`; stop in START_COUNTDOWN at 1000 ms gives `stopped` + SETUP | auto `stop.test.ts` |
| TC-18 | AC-FE-17 | seeds 0..999, 8 runners; 10,000 200-runner races | original, replaced, permuted names; stat run | identical deal, positions, winner lane; lane chi-square <= 248.33 | auto `names.test.ts`, `engine.stat.test.ts` |
| TC-19 | AC-FE-18 | 100,000 8-runner races, clock 22, base 60; 100,000 tie draws | run; `decideWinner` tie | all timeout; chi-square <= 18.475 for each | auto `engine.stat.test.ts` |
| TC-20 | AC-FE-19 | real `createGame`, clock 60 | 1,000 one-runner races; 100 two-hundred-runner races | none before 16 s, >= 990 by 22 s; first crossing in [17.5, 20] s | auto `timing.test.ts` |

## Added cases

| TC | Proves | Steps and data | Expected | Automation |
|---|---|---|---|---|
| TC-Q01 | AC-FE-01 | read `package.json` | typescript 7.0.2, vite 8.4.1, vitest 5.1.2 devDependencies; no `dependencies`; `engines.node` string; four scripts | auto `package.test.ts` |
| TC-Q02 | AC-FE-02 b-c | `nextInt(1)`, `nextInt(2**32)`, `nextInt(3*2**30+1)` x 20,000; draw counts | in range; n=1 gives 0; mean draws per call 1.2 to 1.5 (rejection ~25%); counter counts every uint32 | auto `rng.test.ts` |
| TC-Q03 | Q-20 | `createTestGame` with base 20, 19.9, 0, -5, NaN, Infinity; 20.001 | `RangeError`; 20.001 allowed | auto `testing.test.ts` |
| TC-Q04 | AC-FE-05 h | registry with 2 bad factions and a bad color | one event, one error per rule, faction error lists both ids | auto `roles.test.ts` |
| TC-Q05 | AC-FE-05 b, A-76 | entry that is a string; id of type number | named by `#index`; fails like blank | auto `roles.test.ts` |
| TC-Q06 | AC-FE-05 j-k | clock NaN, "60", undefined, -22, 21, 901, 60.5; seed -1, 1.5, NaN, "1", undefined, 4294967296 | `CLOCK_OUT_OF_RANGE` / `SEED_INVALID`, SETUP | auto `roles.test.ts` |
| TC-Q07 | AC-FE-05 i, l | 1 and 200 names; clock 22 and 900; seed 0 and 4294967295 | accepted | auto `roles.test.ts` |
| TC-Q08 | API sketch | `confirmSetup` outside SETUP | `[]` | auto `roles.test.ts` |
| TC-Q09 | AC-FE-06 a | one full path through D19 with the roster | states in order; `winner` before `FINISHED`; RACING at start+3000 not before | auto `game.test.ts` |
| TC-Q10 | AC-FE-05 a, A-78 | `validateRegistry` on null, undefined, 7, "roles", {} | `REGISTRY_NOT_A_LIST`, no throw, no game needed | auto `testing.test.ts` |
| TC-Q11 | AC-FE-06 d | advance and stopRace with NaN, negative, Infinity, lower nowMs | `[]`, snapshot unchanged | auto `game.test.ts` |
| TC-Q12 | Q-05 | advance in SETUP and READY | `[]` | auto `game.test.ts` |
| TC-Q13 | BR-07 | all commands but confirmSetup in SETUP | `[]` | auto `game.test.ts` |
| TC-Q14 | AC-FE-14, API sketch | restart with -1, 1.5, 2^32, NaN, undefined | `setupRejected` SEED_INVALID, stays WINNER_CELEBRATION | auto `game.test.ts` |
| TC-Q15 | AC-FE-14 b | newRace from SETUP, CHARACTER_REVEAL..RACING; from READY | `[]` outside READY / WINNER_CELEBRATION; `lastSetup` kept | auto `game.test.ts` |
| TC-Q16 | AC-FE-07 c | exact tie of lanes 1 and 4 at t=9, lane 6 at 9.5 | winner is 1 or 4, repeatable for equal streams | auto `winner.test.ts` |
| TC-Q17 | AC-FE-08 b | timeout races with clocks 22, 23, 37 | `atMs` = clock x 1000 exactly | auto `clock.test.ts` |
| TC-Q18 | AC-FE-08 e, A-34 | stall far past T in a race that finishes before T | finish wins over timeout | auto `clock.test.ts` |
| TC-Q19 | AC-FE-08 f | RACING calls at 4000, 4016, 9000, 30000 | remainingMs = max(0, clock x 1000 - (nowMs - race time 0)) | auto `clock.test.ts` |
| TC-Q20 | AC-FE-08 f | after finish | remainingMs = clock x 1000 - atMs | auto `clock.test.ts` |
| TC-Q21 | AC-FE-08 a, FR-13 | startRace 1000, first frame at 9000 | race time 0 is 4000 | auto `clock.test.ts` |
| TC-Q22 | AC-FE-16 c, FR-40 | stop, then rejected confirmSetup, then accepted one | `lastRaceStopped` stays true, then false | auto `stop.test.ts` |
| TC-Q23 | Q-18 | stopRace with nowMs lower than last call | stops, nothing simulated | auto `stop.test.ts` |
| TC-Q24 | Q-17, A-77 | stall > 5 s then stop | stop applies after a 300-step catch-up | auto `stop.test.ts` |
| TC-Q25 | AC-FE-17, Q-15 | rename every role (name, color) | same positions and winner | auto `names.test.ts` |
| TC-Q26 | AC-FE-13 a | top10 at 50 runners and at 3 runners | 10 leaders descending by position; all 3 | auto `leaderboard.test.ts` |
| TC-Q27 | AC-FE-13 b | finish winner | not marked timeout | auto `leaderboard.test.ts` |
| TC-Q28 | AC-FE-09, FR-20 | advance after the winner, five more calls | no further `winner` event, `[]` | auto, inside `engine.stat.test.ts` (TC-10 loop) |
| TC-Q29 | AC-FE-12 e | extra lexer cases: every non-relative import form; regex after a keyword; division after `)` | hits as listed | auto `lexer.test.ts` |
| TC-Q30 | AC-DC-01 | `grep -A8 '^## Toolchain' README.md`; `doc_audit.py` | versions and links present, exit 0 | script, manual: README content is not unit-testable |

## Gaps (for the user, not guessed)

| ID | Gap | Why it matters |
|---|---|---|
| G-01 | Internal APIs the specs need are not in the frozen sketch: `createStream`/`nextInt`/draw counter (`rng.ts`), `dealRoles(registry, count, seed) -> {roleIds, reshuffles}`, `decideWinner(...)`, and the lexer module (`findHits`, `findImports`, `identifiers`). Drafts use assumed names (marked ASSUMED). | Part 2 adapts imports; expectations stay |
| G-02 | `snapshot()` shape is only listed by field name: the element shape of `top10` and `rankings` (lane only, or `{lane, timeout}`), and positions in SETUP, are not fixed. | AC-FE-13, TC-12 |
| G-03 | TC-13's "nextInt(3) rejects raw values >= 4294967295" cannot be run without injecting raw values; the stream has no such hook. Proxy used: a large n with ~25% rejection. | AC-FE-02 b is only proven statistically |
| G-04 | AC-FE-12 e: `import { randomBytes } from 'node:crypto';` is "one hit", yet it holds a banned identifier and a non-relative source. Unclear whether it is one or two hits. Spec asserts at least one. | lexer contract |
| G-05 | Whether a rejected draw counts in the stream's counter ("counts each uint32 produced") is implied yes but not stated; behaviour of `nextInt(n)` for n=0, negative, non-integer or > 2^32 is unspecified. | AC-FE-02, A-37 |
| G-06 | Return shape of `streamDrawCounts(game)` and its behaviour on a game not built by `createTestGame` ("works only on" those) are unspecified (throws? undefined?). | AC-FE-16 d |
| G-07 | `confirmSetup` rejection: whether `participants` stay empty, and whether several bad indices are grouped in one `REGISTRY_MISSING_ID` error (`#2,#3`) or listed as separate errors. | TC-Q04, TC-Q05 |
| G-08 | AC-FE-13 b: after a finish only runners crossing in the winning step have a crossing time, so "crossed runners by crossing time" has at most a handful of cases; how a non-winner crossed runner in that step is marked is not specified. No case beyond the timeout and finish winner can be written. | AC-FE-13 b |
| G-09 | AC-FE-01 and AC-DC-01 clean-clone checks are shell commands, not Vitest cases; the Brief's QA lane scope says "Vitest suites". They run as scripts in Part 2. | coverage by command, not by suite |
| G-10 | AC-FE-15 (<= 16 ms median) and AC-FE-19 depend on machine speed and a seeded float model; a slow CI host can fail AC-FE-15 without an engine defect. Classified as environment unless the median stays above 16 ms on a quiet machine. | triage rule |
| G-11 | `lastRaceStopped` after a REJECTED `confirmSetup` (spec assumes it stays true: "until the next accepted") and `stopRace` with a lower nowMs (Q-18) rest on reading the FAQ; no AC states them. | TC-Q22, TC-Q23 |
| G-12 | Story 1.2 says "the app" reports errors; the engine's per-rule grouping of ids (sorted? order of entries?) is not specified, so order within `ids` is asserted only where one id exists or the input order is natural. | TC-04 |

No Jira keys exist (none). No story or AC lacks a case; AC-FE-13 b and AC-FE-02 b are partly covered (G-08, G-03).
