# SB-WI-20261204-01-v2: Solution brief

## 1. Header

**Brief:** SB-WI-20261204-01-v2
**Work item:** WI-20261204-01
**Type:** feature
**Version:** 2
**Status:** proposed
**Risk tier:** trunk (a shared module WI-02, WI-03 and WI-05 call, holding the game state machine and the one-winner rule, plus the new build configuration; undone by reverting the WI's commits, nothing is deployed)
**Readiness:** RR-WI-20261204-01-r1 (READY-WITH-ASSUMPTIONS), issued on package v1; no r2 round was run for package v2. This Brief re-checks the changed requirements (Changes in v2, A-56 to A-59), and r1 was edited only where it contradicted them
**ADR:** ADR-001 (proposed)
**Analysis record:** AR-WI-20261204-01
**Date:** 2026-12-04
**Source:** docs/discovery/werewolf-chase/discovery-package.md version 2 (accepted by Virgo 2026-12-04), backlog item Epic-1 (Stories 1.1 to 1.5, Tasks 1.a, 1.b); handoff.md answers of 2026-12-04; versions from docs/discovery/werewolf-chase/context-scan.md, section "Tool versions (Task 1.a, verified 2026-12-04)"

**Decision:** build the race core as framework-free TypeScript with a pure rule layer behind one `Game` facade, stepped at a fixed 60 Hz from a wall clock and a seed the caller passes in. Target: exactly one winner in 10,000 of 10,000 seeded races and every fairness check passing at p 0.01: each df 7 chi-square ≤ 18.475 and the 195-role shuffle table statistic ≤ 38,474.50 (A-58). We accept owning a small PRNG and chi-square helper and a renderer that polls the engine each frame, because hidden time or hidden randomness in the winner rule is what the host cannot be asked to trust.
**Assumptions to confirm:** A-35 to A-49 and A-56 to A-59, one row each in §12; the Phaser 4 question (§12 item 1) does not block this WI.
**Terms:** D19 and D20-1 are the state model and the winner decision table in discovery-package.md §4; INV-1 to INV-3 are Epic-1's invariants (§5 of the package); G3 is the delivery gate after the build lanes pass, and `break-it` is the trunk review pass that tries to make the change fail (solution-brief contract §5a, §6).

### Changes in v2

v1 was written against discovery-package.v1.md. Package version 2 (Virgo's 195-role roster) changes this WI as follows; the ADR decision, risk tier, rollout and scope are unchanged.

- FR-09 is stricter: a role is also rejected for a `name_vi` over 32 characters, a faction outside the four, or a color that is not 6-digit hex. The record is `id`, `name_en`, `name_vi`, `faction`, `color`. Changed: AC-FE-05, T-FE-03, TC-04, §6 `role` table, §7 error codes; new TC-15; A-57.
- The registry is the 195-role roster, not 8 placeholders (A-02 as replaced in package v2). Changed: DRV-02, AC-FE-03, AC-FE-04, AC-FE-09, AC-FE-10, T-FE-03, T-FE-08, TC-02, TC-03, TC-10, the chi-square risk row, the launch checks; new TC-14; A-58, A-59. The placeholder file `roles.placeholder.json` is dropped.
- Loading the registry file is Story 4.1, carried by WI-20261204-03. This engine receives the parsed `roles` array as input and validates it (A-56, §3, §7, FAQ Q-14 to Q-16).
- Pace-to-clock: checked, no change. Confirmed on by default (A-04) and ships with WI-20261204-05 (§12 item 3, Q-10).
- Observer round 1 fixes: the 195-role table limit is corrected to 38,474.50 (A-58, M-02); `shuffle` lives in `rng.ts` only (M-04); QA runs TC-01 to TC-15; `engines.node` follows Vitest's range (A-48).
- New assumptions A-56 to A-59. A-35 to A-49 keep their numbers and text; A-52 to A-55 are the package's, A-50 and A-51 are not this Brief's.

## 2. Goal

Give WI-02 and WI-03 a tested engine that turns a list of 1 to 200 names, a role registry (the 195-role roster or any other valid one), a clock and a seed into exactly one fair winner, on time, with no browser needed to prove it.
**Done when:** `npm ci`, `npm run typecheck`, `npm test`, `npm run test:stat` and `npm run build` exit 0 on a clean clone, covering AC-FE-01 to AC-FE-15, and the README documents the engine API and the toolchain (AC-DC-01).

## 3. Chosen approach

Pure functions hold every rule: `shuffle` (`rng.ts`, Fisher-Yates over a given stream) and `dealRoles` (`roles.ts`, which calls it), `step` (movement), `decideWinner` (D20-1), `rank` (rankings). One `Game` object holds state and accepts commands; each command and `advance(nowMs)` returns the events it caused. Time enters only as `nowMs`, converted to a whole number of 1/60 s steps since the race began, with at most 300 steps (5 s) simulated per call. Randomness enters only as the seed argument of `confirmSetup` and `restart`; the caller (WI-03) draws it with `crypto.getRandomValues` or takes the debug parameter (A-42). Four streams (FAQ Q-08) derive from that seed. The race module never imports the role module, so BR-01 holds by construction.

**Registry input:** loading `role-roster-195.json` is Story 4.1, carried by WI-20261204-03. The engine receives the file's parsed `roles` array through `createGame`, validates it against FR-09 at `confirmSetup`, and deals from it (A-56).

**Spec §6 modules (C-05) as files:** GameStateManager and RaceEngine → `game.ts`; RoleDeckManager and RoleAssignmentService → `roles.ts`; RaceSimulation → `race.ts`; CountdownManager → `clock.ts`; WinnerSelectionService → `winner.ts`; LeaderboardManager → `leaderboard.ts`. ParticipantManager belongs to WI-03, SpriteManager to WI-02, AudioManager to WI-05.

**Figure: callers supply time and seed; one facade applies every rule**

```mermaid
flowchart LR
    UI["WI-03 screens"] -->|"confirmSetup(seed), revealDone, startRace, celebrationStarted, restart(seed), newRace"| G["game.ts: Game facade and state machine"]
    AR["WI-02 arena"] -->|"advance(performance.now()) each frame"| G
    G -->|"events, snapshot()"| UI
    G -->|"events, snapshot()"| AR
    G --> CL["clock.ts: wall ms to steps, 300-step cap"]
    G --> SIM["race.ts: step(), crossing times"]
    G --> W["winner.ts: decideWinner() D20-1"]
    G --> LB["leaderboard.ts: rank(), top 10"]
    G --> RO["roles.ts: validate, deal"]
    SIM --> RNG["rng.ts: sfc32 streams from the given seed"]
    W --> RNG
    RO --> RNG
```

## 4. Drivers

| ID | Scenario | Measure |
|---|---|---|
| DRV-01 | Any race, 1 to 200 runners, clock 10 to 900 s, any stall pattern, ends with one winner never revised (NFR-04) | 100% of 10,000 seeded races |
| DRV-02 | Win share independent of lane and role; shuffle positions uniform (NFR-05, NFR-06) | chi-square ≤ 18.475 (df 7, p 0.01) over 100,000 8-runner races at a 60 s clock and 100,000 shuffles of 8; one role-by-position Pearson sum ≤ 38,474.50 (the 195/194-scaled df 37,636 critical value, p 0.01) over 100,000 shuffles of the 195-role roster (A-58) |
| DRV-03 | Frames late or tab hidden: expiry stays on time and catch-up runs before any timeout pick (NFR-03, A-34, A-44) | simulated expiry at step 60 × clock; the reporting call is the first at or past T, so wall-clock lateness ≤ the caller's gap plus 16.7 ms (≤ 33.4 ms at 60 fps) |
| DRV-04 | A seed replays the same race (FR-33) | 1,000 seeds × 2 runs, 0 differences in deal, positions, winner |
| DRV-05 | Cost of change: a renderer swap or a new role needs no edit to race rules (G-06) | 0 changed lines in `race.ts` and `winner.ts` |
| DRV-06 | A 5 s catch-up fits in one frame (NFR-01 headroom, A-47) | 300 steps × 200 runners ≤ 16 ms median of 20 runs in Node |

## 5. Lane split

| Lane | Skill | Scope in this WI | Acceptance criteria | Depends on | Artifacts expected |
|---|---|---|---|---|---|
| DB | dba-agent | not applicable: no database; nothing is persisted (A-11, NG-03) | - | - | - |
| WF | camunda-senior-agent | not applicable: no BPMN process or DMN engine; D20-1 is implemented as a TypeScript function | - | - | - |
| BE | backend-principal-agent | not applicable: no server; the game runs in one browser tab (NG-03) | - | - | - |
| FE | nextjs-principal-agent (TypeScript lane, A-46) | Vite + TypeScript + Vitest scaffold; `src/engine/**` race core; `src/engine/__fixtures__/role-roster-195.json` test fixture (A-56); unit, boundary and statistical tests | AC-FE-01 to AC-FE-15 | - | code, tests, `npm test` and `npm run test:stat` logs, audit report |
| MO | mobile-principal-agent | not applicable: no native or Flutter app; phone support is the browser build (WI-05) | - | - | - |
| RV | nextjs-reviewer-agent | FE diff, with a break-it pass (trunk): one winner, clock stalls, state commands out of order, seed replay | reviewer PASS; no open S1/S2; at least three `break-it:` rows | FE | one review envelope |
| QA | playwright-qa-agent | TC-01 to TC-15 run as Vitest suites in Node 22 (no browser: the engine has no UI); JUnit via `--reporter=junit` | all TC pass | G3 | run report, JUnit |
| DC | technical-writer-agent | README: setup, scripts, toolchain record, engine API with a usage example, links to ADR-001 and context-scan.md | AC-DC-01 | G3 | doc diff, doc_audit report |

**Acceptance criteria:**

| AC | Statement | Check |
|---|---|---|
| AC-FE-01 | `package.json` pins `typescript` 7.0.2, `vite` 8.4.1, `vitest` 5.1.2 as devDependencies (versions from context-scan.md, "Tool versions"), has no runtime dependencies, sets `engines.node` to `^22.12.0 \|\| ^24.0.0 \|\| >=26.0.0`, Vitest 5.1.2's range and defines `typecheck`, `test`, `test:stat` and `build` scripts | `npm ci && npm run typecheck && npm test && npm run build` exit 0 |
| AC-FE-02 | `createStream(seed, id)` returns the same uint32 sequence for the same seed and id, different sequences for different ids; `nextInt(n)` is unbiased by rejection sampling for 1 ≤ n ≤ 2^32 | `rng.test.ts` |
| AC-FE-03 | 100,000 Fisher-Yates shuffles of 8 items give a per-position chi-square ≤ 18.475 at every position, and 100,000 shuffles of the 195-role roster give a Pearson sum over the 195 × 195 role-by-position table (expected count 100,000/195 per cell) ≤ 38,474.50, which is 195/194 times the df 37,636 critical value 38,277.19 at p 0.01 (A-58) (NFR-06) | `npm run test:stat` |
| AC-FE-04 | With an 8-role fixture and 20 participants every participant gets exactly one role, and each consecutive block of 8 deals holds each role once (FR-11, BR-05); with the 195-role roster and 200 participants, deals 1 to 195 hold 195 different roles, `dealRoles` reports exactly one reshuffle and deals 196 to 200 hold 5 different roles, so at most 5 roles appear twice; with the roster and 1 to 195 participants no role repeats and no reshuffle is reported (Story 1.1); registries of 3, 195 and 200 roles deal with no code change (FR-30) | `roles.test.ts` |
| AC-FE-05 | `confirmSetup` emits `setupRejected` and stays in SETUP for: empty registry, duplicate id, blank `name_vi`, `name_vi` over 32 Unicode code points after NFC, `faction` not one of `VILLAGE`, `WEREWOLF`, `INDEPENDENT`, `SPECIAL`, `color` not `#` plus 6 hex digits (each naming the role ids, all in one event, FR-09, A-53, A-57); participant count outside 1 to 200; clock not a whole number in 10 to 900; seed absent or not a whole number in 0 to 4294967295 (A-35, A-41, A-42). The 195-role roster and a `name_vi` of exactly 32 code points pass | `roles.test.ts`, `game.test.ts` |
| AC-FE-06 | States follow D19 plus `revealDone` and `celebrationStarted` (A-39); every command in any other state returns `[]` and leaves the snapshot unchanged; a second `startRace` starts no second countdown (FR-14, INV-3) | `game.test.ts` |
| AC-FE-07 | `decideWinner` implements D20-1 rows 1 to 5, counts a crossing at exactly T as a finish, and breaks an exact tie with the tie-break stream; crossings at 10.205 s and 10.210 s in one step pick 10.205 s (A-45) | `winner.test.ts` |
| AC-FE-08 | START_COUNTDOWN lasts 3,000 ms from the `startRace` time; simulated expiry falls on step 60 × clock; a finish is reported by the `advance` call that simulates the step containing the crossing, which can be before T; a timeout pick, when the caller's gaps are under 5 s, is reported by the first `advance` whose `nowMs` is at or past wall-clock T, never by an earlier call; no call simulates more than 300 steps, so after a longer stall the deciding step, finish or timeout, is reached and reported by a later call, and a runner whose crossing is before T still wins over a timeout pick (NFR-03, A-34, A-44) | `clock.test.ts`, `game.test.ts` |
| AC-FE-09 | With the 195-role roster, 10,000 seeded races spread over 1 to 200 runners and clock 10 to 900 s each emit exactly one `winner` event and none after it (NFR-04, FR-20) | `npm run test:stat` |
| AC-FE-10 | With the 8-role fixture registry (A-59), 100,000 seeded 8-runner races at a 60 s clock (so a finish, not a timeout pick, decides them) give chi-square ≤ 18.475 for wins per lane and wins per role (NFR-05, FR-15, BR-01, BR-06) | `npm run test:stat` |
| AC-FE-11 | For 1,000 seeds, two runs produce identical role deal, positions after every step and winner (FR-33) | `replay.test.ts` |
| AC-FE-12 | In non-test files under `src/engine/`: only `game.ts` imports `roles.ts`; `race.ts`, `winner.ts` and `clock.ts` import no role code; `Math.random`, `Date.now`, `performance.now` and `crypto` do not appear. Test files are exempt, so `perf.test.ts` may time with `performance.now` (ADR-001 Confirmation) | `boundary.test.ts` |
| AC-FE-13 | `snapshot().top10` lists the 10 leading lanes by position; final rankings list crossed runners by crossing time, then the rest by position descending, equal positions by lane ascending; a timeout-picked winner is first and marked `timeout` (A-14, A-43) | `leaderboard.test.ts` |
| AC-FE-14 | `restart(seed)` from WINNER_CELEBRATION returns to READY with the same participants and roles, positions 0 and the given seed (FR-23, A-42); `newRace()` from READY or WINNER_CELEBRATION returns to SETUP and `snapshot().lastSetup` holds the previous names and clock (FR-24) | `game.test.ts` |
| AC-FE-15 | 300 steps of 200 runners take ≤ 16 ms, median of 20 runs (A-47) | `perf.test.ts` |
| AC-DC-01 | README covers setup with Node 22.12+, 24 or 26+, the four scripts, a "Toolchain" section recording the Task 1.a result (pinned versions and the Phaser 3 or 4 status, from context-scan.md), a code example driving `createGame` through one race, and links to ADR-001 and context-scan.md | `grep -A8 '^## Toolchain' README.md` shows typescript 7.0.2, vite 8.4.1, vitest 5.1.2, node ^22.12.0 \|\| ^24.0.0 \|\| >=26.0.0 and the Phaser 3 or 4 status; doc_audit.py exit 0 |

**Tasks:**

| Task | Lane | AC | Files or area | Proving command |
|---|---|---|---|---|
| T-FE-01 | FE | AC-FE-01 | `package.json`, `package-lock.json`, `tsconfig.json` (strict), `vite.config.ts` (Vitest config: `npm test` excludes `**/*.stat.test.ts`), `index.html`, `src/main.ts` stub | `npm ci && npm run typecheck && npm test -- --passWithNoTests && npm run build` |
| T-FE-02 | FE | AC-FE-02 | `src/engine/rng.ts`, `rng.test.ts`: splitmix32 stream seeds, sfc32, `nextInt`, `nextFloat`, `shuffle` | `npx vitest run src/engine/rng.test.ts` |
| T-FE-03 | FE | AC-FE-04, AC-FE-05 | `src/engine/roles.ts` (FR-09 validation per A-57, deal with a reshuffle count, calling `shuffle` from `rng.ts` on the deal stream), `roles.test.ts`, `src/engine/__fixtures__/role-roster-195.json` (verbatim copy of `docs/discovery/werewolf-chase/role-roster-195.json`, test-only, A-56) | `npx vitest run src/engine/roles.test.ts` |
| T-FE-04 | FE | AC-FE-07 | `src/engine/race.ts` (movement per A-36, crossing time by linear interpolation), `src/engine/winner.ts`, their tests | `npx vitest run src/engine/race.test.ts src/engine/winner.test.ts` |
| T-FE-05 | FE | AC-FE-13 | `src/engine/clock.ts`, `src/engine/leaderboard.ts`, their tests | `npx vitest run src/engine/clock.test.ts src/engine/leaderboard.test.ts` |
| T-FE-06 | FE | AC-FE-05, AC-FE-06, AC-FE-08, AC-FE-14 | `src/engine/game.ts`, `src/engine/types.ts`, `src/engine/index.ts`, `game.test.ts` | `npx vitest run src/engine/game.test.ts src/engine/clock.test.ts` |
| T-FE-07 | FE | AC-FE-11, AC-FE-12, AC-FE-15 | `src/engine/replay.test.ts`, `boundary.test.ts`, `perf.test.ts` | `npm test` |
| T-FE-08 | FE | AC-FE-03, AC-FE-09, AC-FE-10 | `src/engine/stat/*.stat.test.ts`, `src/engine/stat/chi-square.ts` (Pearson statistic only; limits 18.475 for df 7 and 38,474.50 for the 195-role table, A-58); seed ranges fixed in the file before the first run (A-40) | `npm run test:stat` |

## 6. Data delta

**Migration intent:** additive (new in-memory types and one test fixture; no database, nothing persisted)

```dbml
Project masoi_race_engine {
  Note: 'WI-20261204-01. In-memory types and the registry records the engine receives, not a database.'
}

Table role {
  id varchar [pk, note: 'unique within the registry (FR-09); V001-N195 in the roster']
  name_en varchar [not null, note: 'carried, not validated (A-57)']
  name_vi varchar [not null, note: 'non-blank after trim, at most 32 Unicode code points after NFC (FR-09, A-53)']
  faction faction [not null, note: 'one of the four, exact case (FR-09)']
  color varchar [not null, note: '# plus 6 hex digits (FR-09); faction palette color, used by WI-02 and WI-03 placeholders']
  Note: 'One element of the roles array of role-roster-195.json, which WI-03 loads (Story 4.1) and passes to createGame (A-56). Extra fields such as ability_en are kept and never read (BR-01)'
}

Enum faction {
  VILLAGE
  WEREWOLF
  INDEPENDENT
  SPECIAL [note: 'Neutral and special']
}

Table setup {
  seed int [not null, note: 'uint32, 0-4294967295 (A-35); always supplied by the caller (A-42)']
  clock_seconds int [note: 'whole number, 10-900']
  Note: 'Argument of confirmSetup; kept as lastSetup for New Race (FR-24)'
}

Table participant {
  lane int [pk, note: '0-199, input order']
  name varchar [note: 'validated by WI-03; the engine never logs or reads it for any draw']
  role_id varchar [ref: > role.id]
}

Table runner {
  lane int [pk, ref: - participant.lane]
  position float [note: '0 at start, 1.0 at the finish line']
  speed float [note: 'track lengths per step']
  target_speed float [note: 'redrawn every 30 steps, 0.75-1.25 x base (A-36)']
  crossed_at_ms float [null, note: 'interpolated crossing time since race start']
}

Table result {
  winner_lane int [ref: > participant.lane]
  method win_method
  at_ms float [note: 'simulation time of the decision']
  Note: 'Exactly one per race (BR-02)'
}

Enum win_method {
  finish
  timeout
}
```

### Process delta

not applicable: no BPMN or DMN deployment; D20-1 lives in `winner.ts`.

## 7. API sketch

The engine is a TypeScript module, not an HTTP service, so the columns read as: Method = function, Path = module, Errors = event or return value. Every command returns `GameEvent[]`; `[]` means ignored. Events: `{type:'state', state}`, `{type:'setupRejected', errors}`, `{type:'winner', lane, method, atMs}`.

| Method | Path | Request | Response | Errors |
|---|---|---|---|---|
| `createGame(registry)` | `src/engine/index.ts` | the parsed `roles` array of the registry file (`unknown`), loaded by WI-03 (Story 4.1, A-56) | `Game` in SETUP | none at creation; the registry is checked by `confirmSetup` |
| `confirmSetup(setup)` | `Game` | `{ names: string[], clockSeconds: number, seed: number }` | `state` ROLE_SHUFFLING then CHARACTER_REVEAL | `setupRejected` with codes `REGISTRY_EMPTY`, `REGISTRY_DUPLICATE_ID`, `REGISTRY_MISSING_NAME_VI`, `REGISTRY_NAME_VI_TOO_LONG`, `REGISTRY_FACTION_INVALID`, `REGISTRY_COLOR_INVALID` (each with ids), `COUNT_OUT_OF_RANGE`, `CLOCK_OUT_OF_RANGE`, `SEED_INVALID`; `[]` outside SETUP |
| `revealDone()` | `Game` | - | `state` READY | `[]` outside CHARACTER_REVEAL |
| `startRace(nowMs)` | `Game` | `performance.now()` value | `state` START_COUNTDOWN | `[]` outside READY |
| `advance(nowMs)` | `Game` | `performance.now()` value, each frame | `state` RACING at countdown start + 3,000 ms; `winner` then `state` FINISHED | `[]` when nothing changed; a `nowMs` lower than the previous call is ignored |
| `celebrationStarted()` | `Game` | - | `state` WINNER_CELEBRATION | `[]` outside FINISHED |
| `restart(seed)` | `Game` | uint32 drawn by the caller | `state` READY, same participants and roles, the given seed | `[]` outside WINNER_CELEBRATION; `setupRejected` `SEED_INVALID` |
| `newRace()` | `Game` | - | `state` SETUP; `lastSetup` kept | `[]` outside READY and WINNER_CELEBRATION |
| `snapshot()` | `Game` | - | `{ state, seed, clockSeconds, remainingMs, participants[{lane,name,roleId}], positions[], top10[], winner?, rankings?, lastSetup? }` | none |

## 8. UI states

No screen is built in this WI. The engine states below are what WI-02 and WI-03 render; their loading, empty, error and success views belong to those Briefs.

| Screen or component | Loading | Empty | Error | Success |
|---|---|---|---|---|
| not applicable: engine only | - | - | `setupRejected` event for WI-03 to show | `winner` event and `snapshot()` for WI-02 to show |

## 9. Test cases

TC-01 covers: AC-FE-01

```gherkin
Scenario: Clean clone builds and tests
  Given a clean clone on Node 22.12 or later 22.x, 24.x, or 26 or later
  When "npm ci && npm run typecheck && npm test && npm run build" runs
  Then every command exits 0
```

TC-02 covers: AC-FE-11

```gherkin
Scenario: Same seed replays the same race
  Given seeds 0 to 999 and 8 participants with the 195-role roster
  When each seed is run to its winner twice
  Then both runs match step for step
```

TC-03 covers: AC-FE-03, AC-FE-04

```gherkin
Scenario: Deck deals each role once per deck
  Given an 8-role fixture registry and 20 participants
  When roles are dealt
  Then deals 1-8, 9-16 and 17-20 contain no repeated role
  And the stat suite reports every 8-role position chi-square at most 18.475 and the 195-role table Pearson sum at most 38474.50
```

TC-04 covers: AC-FE-05

```gherkin
Scenario Outline: Setup is rejected and the game stays in SETUP
  Given a game in SETUP
  When confirmSetup is called with <input>
  Then a setupRejected event carries <code>
  And the state is still SETUP
  Examples:
    | input                                  | code                         |
    | a registry with two roles "V001"       | REGISTRY_DUPLICATE_ID V001   |
    | an empty registry                      | REGISTRY_EMPTY               |
    | role "V003" with name_vi "  "          | REGISTRY_MISSING_NAME_VI V003 |
    | role "V060" with a 33-character name_vi | REGISTRY_NAME_VI_TOO_LONG V060 |
    | role "W076" with faction "VAMPIRE"     | REGISTRY_FACTION_INVALID W076 |
    | role "I131" with faction "village"     | REGISTRY_FACTION_INVALID I131 |
    | role "N171" with color "#57969"        | REGISTRY_COLOR_INVALID N171  |
    | role "N172" with color "teal"          | REGISTRY_COLOR_INVALID N172  |
    | 0 names                                | COUNT_OUT_OF_RANGE           |
    | 201 names                              | COUNT_OUT_OF_RANGE           |
    | clock 9                                | CLOCK_OUT_OF_RANGE           |
    | clock 60.5                             | CLOCK_OUT_OF_RANGE           |
    | no seed                                | SEED_INVALID                 |
    | seed 4294967296                        | SEED_INVALID                 |
```

TC-05 covers: AC-FE-06

```gherkin
Scenario: Commands in the wrong state are ignored
  Given a game in READY
  When startRace is called at 1000 ms and again at 1200 ms
  Then the first call returns a state event START_COUNTDOWN
  And the second call returns no events
  And revealDone, restart and celebrationStarted each return no events
```

TC-06 covers: AC-FE-07

```gherkin
Scenario: Earliest crossing inside one step wins
  Given runner 3 crosses at 10.210 s and runner 7 at 10.205 s, both in the step ending at 10.2167 s
  And the race clock T is 60 s
  When decideWinner resolves the step
  Then runner 7 is declared winner by finish
```

TC-07 covers: AC-FE-07

```gherkin
Scenario: Rows 1, 3, 4 and the boundary of D20-1
  Given no winner recorded
  When a step has a crossing at exactly T
  Then that runner wins by finish
  When a step has crossings only after T
  Then a timeout pick is made over all runners
  When a step ends at T with no crossing
  Then a timeout pick is made over all runners
  When a winner is already recorded and another crossing arrives
  Then no second winner is declared
```

TC-08 covers: AC-FE-08

```gherkin
Scenario: Timeout reported by the first late frame, not earlier or later
  Given a 10 s race of 200 runners started with startRace at 0 ms, so wall-clock T is 13000 ms
  When advance is called every 500 ms starting at 130 ms
  Then RACING begins at 3000 ms of wall time
  And the call at 12630 ms reports no winner
  And the call at 13130 ms reports the timeout winner with atMs 10000
  When the same race is replayed with calls every 16 ms
  Then the reporting call is at most 33.4 ms after 13000 ms
```

TC-09 covers: AC-FE-08

```gherkin
Scenario: Hidden tab catch-up lets a real finisher win
  Given a 60 s race whose seed makes a runner cross at 21 s
  When advance is called at race time 2 s and then repeatedly at 62 s
  Then no call simulates more than 300 steps
  And the winner is reported by a later call at 62 s, the one whose catch-up reaches 21 s
  And no timeout pick is made
  And the runner crossing at 21 s is declared winner by finish
```

TC-10 covers: AC-FE-09, AC-FE-10

```gherkin
Scenario: Statistical invariants hold
  Given the fixed seed ranges in the stat suite
  When "npm run test:stat" runs
  Then 10,000 of 10,000 races with the 195-role roster have exactly one winner event
  And the lane and role chi-square values with the 8-role fixture are each at most 18.475
```

TC-11 covers: AC-FE-12, AC-FE-15

```gherkin
Scenario: Boundaries and step budget
  Given the engine source under src/engine
  When boundary.test.ts and perf.test.ts run
  Then no non-test engine file contains Math.random, Date.now, performance.now or crypto, and only game.ts imports roles.ts
  And the median of 20 runs of 300 steps of 200 runners is at most 16 ms
```

TC-12 covers: AC-FE-13, AC-FE-14

```gherkin
Scenario: Rankings, restart and new race
  Given a finished 8-runner race won by timeout pick
  When the celebration starts
  Then the rankings list the picked winner first marked timeout, then the rest by position, equal positions by lane
  When restart is called with seed 7
  Then the state is READY, participants and roles are unchanged, positions are 0 and the seed is 7
  When newRace is called
  Then the state is SETUP and lastSetup holds the previous names and clock
```

TC-13 covers: AC-FE-02

```gherkin
Scenario: Streams are separate and integer draws unbiased
  Given seed 42
  When streams 1 and 2 each produce 1,000 values
  Then the two sequences differ and stream 1 repeats exactly when recreated
  And nextInt(3) rejects exactly the raw values at or above 4294967296 minus (4294967296 mod 3), that is 4294967295
```

TC-14 covers: AC-FE-04

```gherkin
Scenario: The 195-role deck reshuffles once for 200 runners
  Given the 195-role roster and 200 participants
  When roles are dealt with seed 1
  Then participants 1 to 195 hold 195 different roles
  And dealRoles reports exactly one reshuffle
  And participants 196 to 200 hold 5 different roles, so at most 5 roles appear twice
  When roles are dealt to 195 participants with seed 1
  Then no role repeats and no reshuffle is reported
  And registries of 3 and 200 roles each deal 200 participants with no error
```

TC-15 covers: AC-FE-05

```gherkin
Scenario: Valid names at the length limit and the full roster pass validation
  Given the 195-role roster, whose longest name_vi is V060 at 31 code points
  And a 3-role registry whose role "X01" has a name_vi of 32 code points in NFC, stored in NFD
  When confirmSetup is called with each registry, 20 names, clock 60 and seed 1
  Then no setupRejected event is emitted
  And the state is CHARACTER_REVEAL
```

## 10. Risks and irreversible steps

| Risk | Likelihood | Impact | Mitigation | Owner |
|---|---|---|---|---|
| Movement model (A-36) feels wrong once rendered | medium | low: tuning constants only | constants in one place in `race.ts`; WI-02 Task 3.a reviews the look | WI-02 lane, Virgo |
| Float results differ between browsers and break replay | low | medium: FR-33 replay fails in one browser | FAQ Q-12 | FE lane, RV |
| A fair engine fails a chi-square check by chance: 11 checks each at p 0.01 (8 shuffle positions, the 195-role table, lane, role) give 1 - 0.99^11, about 10.5% (at most 11%), chance of one failure for a given seed set; this holds only with the corrected table limit, since 38,277.19 on the unscaled sum fails a fair shuffle about 6% of the time (A-58) | medium | medium: a false alarm blocks G3 | seed ranges fixed before the first run (A-40); a failure is an RV finding, never fixed by changing seeds; only Virgo may accept it | FE lane, RV |
| API needs a change once WI-02 or WI-03 start | medium | medium: Brief v2 and rework | API sketch frozen here; a change is a new Brief version, not a lane ruling | strategist |
| TypeScript 7.0.2 (Go compiler) lacks an API a tool needs | low | low: typecheck script only | no ESLint or tool that loads the TS API in this WI | FE lane |
| Stat suite too slow for every commit | low | low | separate `test:stat` script; run at G3 and before merge | FE lane |

**Irreversible steps needing human approval:** none. Nothing is deployed, migrated or published; merging to `master` is the only gate, and it is Virgo's.

**Trunk paths:** `src/engine/game.ts`, `src/engine/winner.ts`, `src/engine/race.ts`, `src/engine/clock.ts`, `src/engine/rng.ts`, `src/engine/types.ts`, `src/engine/index.ts`, `package.json`
`leaderboard.ts` and `roles.ts` are left out: rankings are display only and never feed the winner, and the deal decides which role a runner gets but never who wins, because `race.ts`, `winner.ts` and `clock.ts` cannot import role code (AC-FE-12). The deal shuffle itself is in `rng.ts`, which stays a trunk path because the movement, tie-break and timeout-pick draws share it.

### Rollout

**Flag:** none: the repo has no flag client and nothing is deployed; the engine is unreachable by any user until WI-02 and WI-03 call it, so there is no behaviour to gate
**Kill switch:** `git revert` of the WI's commits; there is no deployment to roll back, so the revert is complete once merged
**Exposure steps:** n/a
**Launch checks:**
- 10,000 of 10,000 races with exactly one winner (DRV-01)
- every df 7 chi-square (lane, role, 8-role shuffle positions) ≤ 18.475 and the 195-role shuffle table Pearson sum ≤ 38,474.50 (DRV-02)
- 300 steps × 200 runners median ≤ 16 ms (DRV-06)
**Flag cleanup:** n/a

## 11. Traceability

| Source (BA / DRV) | AC | TC |
|---|---|---|
| C-01, C-06, A-48 | AC-FE-01 | TC-01 |
| Task 1.a, C-01, Q-04 (discovery), A-38 | AC-DC-01 | - |
| Task 1.b, FR-10, FR-33, A-35 | AC-FE-02 | TC-13 |
| NFR-06, DRV-02, A-58 | AC-FE-03 | TC-03 |
| Story 1.1, FR-11, BR-05; Story 1.2, FR-30; A-02, A-56 | AC-FE-04 | TC-03, TC-14 |
| Story 1.2, FR-08, FR-09, C-04, A-41, A-42, A-53, A-57 | AC-FE-05 | TC-04, TC-15 |
| FR-13, FR-14, FR-21, INV-3, A-39 | AC-FE-06 | TC-05 |
| Story 1.3, FR-18, FR-19, BR-03, BR-04, D20-1, A-45 | AC-FE-07 | TC-06, TC-07 |
| Story 1.4, NFR-03, A-34, A-44, DRV-03 | AC-FE-08 | TC-08, TC-09 |
| NFR-04, FR-20, BR-02, INV-1, DRV-01 | AC-FE-09 | TC-10 |
| Story 1.5, FR-15, NFR-05, BR-01, BR-06, INV-2, A-36, A-37, A-59, DRV-02 | AC-FE-10 | TC-10 |
| FR-33, DRV-04 | AC-FE-11 | TC-02 |
| BR-01, BR-06, C-05, ADR-001, DRV-05 | AC-FE-12 | TC-11 |
| A-14, A-43, FR-17 (top 10 data) | AC-FE-13 | TC-12 |
| FR-23, FR-24, A-42 | AC-FE-14 | TC-12 |
| DRV-06, A-47 | AC-FE-15 | TC-11 |

## 12. Open questions and assumptions

1. Phaser 4.2.1 instead of the spec's Phaser 3 for WI-02 (A-38): the last 3.x release is 3.90.0 (2025-05-23) and the vendor tells new projects to start on 4 (context-scan.md, "Tool versions"). This WI imports no renderer. Virgo confirms before WI-02 starts. (non-blocking)
2. Virgo confirms A-44: NFR-03's "within 100 ms of wall clock" is met by the engine reporting on the first call at or past T (adding at most 16.7 ms), while a caller calling every 500 ms can still report up to 500 ms late. The engine cannot close that gap; WI-02 calls `advance` every frame. (non-blocking)
3. Under A-36 the fastest possible crossing is 20 s / 1.25 = 16 s, so a clock of 10 to 15 s never produces a finish and always ends in a timeout pick, and clocks up to about 20 s often do. Virgo confirmed pace-to-clock on by default on 2026-12-04 (handoff.md; A-04 confirmed), and it ships with WI-05, which removes this. Until then the MVP accepts it. (non-blocking)
4. Assumptions A-35 to A-49 and A-56 to A-59 below await Virgo's confirmation. (non-blocking)
5. Story 4.1 (loading `role-roster-195.json`) is WI-20261204-03's. WI-03's Brief must pass the file's `roles` array to `createGame` and show `setupRejected` registry errors; this WI ships no loader (A-56). (non-blocking)

| ID | Assumption | Status |
|---|---|---|
| A-02 | The MVP ships Virgo's 195-role roster (`role-roster-195.json`); the engine stays registry-agnostic (FR-30). Replaces v1's 8 placeholder roles | adopted in package v2 (Q-01 closed) |
| A-04 | Pace-to-clock on by default, ships with WI-05 | answered: confirmed by Virgo 2026-12-04 (handoff.md) |
| A-35 | The seed is an unsigned 32-bit integer, 0 to 4294967295 | awaiting Virgo confirmation |
| A-36 | Movement: 60 Hz steps, track length 1.0, base speed crosses in 20 s, each runner's target speed redrawn every 30 steps from 0.75 to 1.25 times base, speed changes by at most 0.02 times base per step | awaiting Virgo confirmation |
| A-37 | One movement stream is consumed in lane order each step; lane index is never an argument to a draw, a seed or a weight | awaiting Virgo confirmation |
| A-38 | WI-02 uses Phaser 4.2.1 (context-scan.md) | awaiting Virgo confirmation |
| A-39 | CHARACTER_REVEAL → READY and FINISHED → WINNER_CELEBRATION happen on the commands `revealDone()` and `celebrationStarted()`, because only the screens know when the reveal was shown or the runners stopped. This makes explicit the trigger FR-12 and FR-21 leave implicit | awaiting Virgo confirmation |
| A-40 | Statistical tests use seed ranges fixed in the test file and the df 7 critical value 18.475 (p 0.01) | awaiting Virgo confirmation |
| A-41 | The engine rejects bad count, clock, seed and registry input itself; name rules (blank, duplicate, 40 characters) stay in WI-03 | awaiting Virgo confirmation |
| A-42 | The seed is a required argument of `confirmSetup` and `restart`; WI-03 draws it with `crypto.getRandomValues` or takes the debug parameter | awaiting Virgo confirmation |
| A-43 | Non-finishers at equal position rank by lane ascending (display only) | awaiting Virgo confirmation |
| A-44 | NFR-03 is measured as in item 2 and AC-FE-08 | awaiting Virgo confirmation |
| A-45 | Story 1.3 AC 1 uses crossings at 10.205 s and 10.210 s, because the source pair (10.20 s, 10.25 s) is 50 ms apart and cannot share one 16.7 ms step | awaiting Virgo confirmation |
| A-46 | The FE lane runs on nextjs-principal-agent, reviewed by nextjs-reviewer-agent; a "not a Next.js project" audit result is noted, not failed | awaiting Virgo confirmation |
| A-47 | 300 steps of 200 runners run in 16 ms or less, median of 20 runs, in Node | awaiting Virgo confirmation |
| A-48 | Pins: TypeScript 7.0.2, Vite 8.4.1, Vitest 5.1.2, `engines.node` `^22.12.0 \|\| ^24.0.0 \|\| >=26.0.0` (Vitest 5.1.2's engines range, narrower than Vite's `^20.19.0 \|\| >=22.12.0`), no runtime dependencies; React, Tailwind and Phaser are not installed in this WI (context-scan.md) | awaiting Virgo confirmation |
| A-49 | Each command and `advance` returns its events (pull model); there is no event emitter | awaiting Virgo confirmation |
| A-56 | `createGame` takes the parsed `roles` array of the registry file, not the file or its path. WI-03 loads the file (Story 4.1). Engine tests use a verbatim, test-only copy at `src/engine/__fixtures__/role-roster-195.json` | awaiting Virgo confirmation |
| A-57 | FR-09 details: `name_vi` length is counted in Unicode code points after NFC, 32 allowed (as A-53 counts); faction must equal one of `VILLAGE`, `WEREWOLF`, `INDEPENDENT`, `SPECIAL`, case-sensitive (package glossary); color must match `#` plus 6 hex digits, either case; an absent faction or color fails its rule; `name_en` is carried but not validated, since FR-09 names no rule for it; every rule broken yields its own error with the role ids, all in one event | awaiting Virgo confirmation |
| A-58 | NFR-06 for the 195-role deck is one Pearson test over the 195 × 195 role-by-position table of 100,000 shuffles, expected count E = n/k ≈ 513 per cell (A-27), k = 195. For a uniform permutation each cell indicator has variance (1/k)(1 - 1/k), so the Pearson sum S has mean k(k - 1) = 37,830, not (k - 1)² = 37,636. Row and column sums are fixed, which leaves (k - 1)² free cells, and on them the covariance is k/(k - 1) times that of independent cells, so ((k - 1)/k)·S follows chi-square with df (k - 1)² = 37,636. Test: S ≤ (k/(k - 1))·38,277.19 = 38,474.50 at p 0.01 (38,277.19 from scipy `chi2.ppf(0.99, 37636)`, Wilson-Hilferty agrees). Simulated 2026-12-04, 1,500 runs of 5,000 shuffles: mean S 37,836, sd 281; a fair shuffle exceeds 38,474.50 in 1.1% and the v2 draft's 38,277.19 in 6.0% of runs. 195 per-position tests at p 0.01 were rejected because a fair shuffle fails at least one about 86% of the time. The 8-role deck keeps 8 per-position tests at 18.475 (A-40); each is a plain multinomial, simulated rejection rate 0.94% over 3,200 tests | awaiting Virgo confirmation |
| A-59 | NFR-05's role-win test runs with an 8-role fixture registry, so each of the 8 runners holds a distinct role and df stays 7; the one-winner run (AC-FE-09) and replay (AC-FE-11) use the 195-role roster | awaiting Virgo confirmation |

### Implementation FAQ

| Q | Question | Answer | Status |
|---|---|---|---|
| Q-01 | Deletion cascade | n/a: nothing is deleted or persisted (A-11). `restart` keeps participants and roles; `newRace` drops them and keeps `lastSetup` | answered |
| Q-02 | Conflicting state: a crossing and clock expiry in the same step? | `decideWinner` per D20-1: a crossing at t ≤ T wins (row 2). Crossing times are compared in step units (step index plus interpolated fraction ≤ 1), and T sits on a step boundary, so row 3 cannot occur through `advance`; it is still implemented and unit-tested (TC-07) | answered |
| Q-03 | Conflicting state: a command while another is under way, such as `restart` during RACING or `startRace` twice? | Commands are synchronous and checked against the current state; any command outside its allowed state returns `[]` (AC-FE-06). There is no abort while RACING (A-12) | answered |
| Q-04 | Access-control edge | n/a: one host on one device, no server, no accounts (A-11, A-20). The engine never logs, stores or sends participant names | answered |
| Q-05 | What if `advance` gets a `nowMs` smaller than the last one, or is called before `startRace`? | Smaller `nowMs` is ignored (returns `[]`); `advance` outside START_COUNTDOWN and RACING returns `[]` | answered |
| Q-06 | Where does race time 0 come from: the `advance` call that notices the countdown ended, or the countdown end itself? | The countdown end: race time 0 is `startRace` nowMs + 3,000 ms, so a late frame does not shorten or lengthen the race | answered |
| Q-07 | How are random integers drawn without bias? | `nextInt(n)`: draw uint32 values and reject those at or above the largest multiple of n not above 2^32. Never `Math.floor(nextFloat() * n)` for a decision draw | answered |
| Q-08 | Which stream feeds which draw? | Stream ids: 1 deal (shuffle), 2 movement (initial and target speeds), 3 tie-break, 4 timeout pick; each seeded by splitmix32(seed XOR id constant). Adding a draw to one stream never shifts another | answered |
| Q-09 | Do duplicate names reach the engine? | WI-03 blocks them (FR-05). The engine identifies runners by lane, never by name | answered |
| Q-10 | Which files will pace-to-clock (WI-05) touch? | `types.ts` and `game.ts` (an optional setup field, default on per A-04) and `race.ts` (one factor on base speed for all runners). `winner.ts` and `decideWinner` stay unchanged. Not built here | answered |
| Q-11 | What does a seed reproduce after `restart`? | The seed in `snapshot().seed` reproduces that race: the one given to `confirmSetup` reproduces the first race, the one given to `restart` the race it started | answered |
| Q-12 | How are float results kept identical across browsers? | `race.ts` and `winner.ts` use only + - * / and comparisons on float64; no `Math.exp`, `Math.sin`, `Math.pow` or other transcendental functions | answered |
| Q-13 | How is `remainingMs` computed while RACING? | `clockSeconds × 1000 - simulatedSteps × 1000 / 60`, floored at 0; it reaches 0 only when the race ends by a timeout pick, and a finish before T leaves it above 0 | answered |
| Q-14 | Where do engine tests get the 195-role roster, and who ships the app's copy? | Tests read `src/engine/__fixtures__/role-roster-195.json`, a verbatim copy of the discovery file, from test files only. The shipped file, its location and its loader are Story 4.1 in WI-20261204-03 (A-56) | answered |
| Q-15 | What does the engine do with `ability_en`, `name_en` and unknown fields? | Keeps the records unchanged and never reads them for a draw or a rule (BR-01). `snapshot()` exposes `roleId` only; the screens look the role up in the registry they passed | answered |
| Q-16 | What if one role breaks several FR-09 rules, or several roles do? | One error per rule broken, each listing the role ids; all errors in one `setupRejected` event; nothing is dealt and the state stays SETUP (A-57) | answered |
