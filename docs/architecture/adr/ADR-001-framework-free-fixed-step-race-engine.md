# ADR-001: Framework-free fixed-step race engine

**Status:** proposed
**Date:** 2026-12-04
**Decision-makers:** Virgo · **Consulted:** solution-strategist-agent · **Informed:** builders of WI-20261204-02, -03, -05
**Work item:** WI-20261204-01 · **Analysis record:** AR-WI-20261204-01 · **Readiness:** RR-WI-20261204-01-r1 (READY-WITH-ASSUMPTIONS)

> In the context of MA SÓI RACE's race core, facing the need for exactly one fair winner when finish crossings, clock expiry and stalled frames meet, we decided for a pure TypeScript core behind one stateful facade, stepped at a fixed 60 Hz from an injected wall clock with seeded random streams, and neglected mutable manager classes on timers and simulation inside the Phaser scene, to achieve a provable one-winner rule, seed replay and a renderer-independent API, accepting about 100 lines of our own PRNG and statistics code and a renderer that must poll the engine every frame.

## Context and problem statement

The arena (WI-02) and the screens (WI-03) both drive the race, and spec §7 asks for timer expiry and finish crossings handled "without race-condition bugs". The rule the host must trust (BR-02, D20-1) has to be testable over 10,000 races before any screen exists (Epic-1 hypothesis). See AR-WI-20261204-01 §3 and §6.

## Decision drivers

- DRV-01 exactly one winner in 100% of 10,000 seeded races that are not stopped; none for a stopped race (Brief v3)
- DRV-02 chi-square ≤ 18.475 (df 7) for lane, role and 8-role shuffle position over 100,000 runs; Pearson sum ≤ 38,474.50 for the 195-role shuffle table, the df 37,636 critical value scaled by 195/194 (Brief v2, A-58)
- DRV-03 simulated expiry at step 60 × clock; reporting on the first call at or past T (lateness at most the caller's gap plus 16.7 ms); catch-up before any timeout pick
- DRV-04 same seed, same race: 0 differences over 1,000 seeds
- DRV-05 renderer swap or new role changes 0 lines of race code

## Considered options

- OPT-0 Defer
- OPT-1 Pure core with a thin stateful facade
- OPT-2 One mutable class per spec §6 module, wired by an event emitter
- OPT-3 Simulate inside the Phaser scene

## Decision outcome

Chosen option: "OPT-1 Pure core with a thin stateful facade", because time and randomness enter only as explicit inputs, so one headless function decides every winner and every test can replay it (weighted 4.55 against 3.40 for OPT-2).

### Consequences

- Good, because 10,000-race and 100,000-race checks run in Node without a browser or fake timers.
- Good, because WI-02 can move to Phaser 4.2.1, as A-38 recommends (docs/discovery/werewolf-chase/context-scan.md, section "Tool versions"), or stay on Phaser 3, with no engine change.
- Bad, because the renderer must call `advance(performance.now())` every frame and read events from the return value; nothing is pushed.
- Bad, because the PRNG (sfc32 with splitmix32 stream seeds), unbiased integer draw and chi-square statistic are ours to maintain.
- Neutral, because the spec §6 module names survive as files and functions, not as classes; the mapping is in the Brief §3.
- Bad, because the caller (WI-03) must draw every seed, for `confirmSetup` and for `restart` (A-42); the engine has no randomness source of its own.

**Note 2026-12-18.** The renderer moved from Phaser 4.2.1 to 4.3.0 in WI-20261218-01. The engine is unchanged, as this decision intended: it imports no renderer.

### Confirmation

- `npm test` runs the D20-1 table, state-machine and clock tests; `npm run test:stat` runs NFR-04 to NFR-06.
- A boundary test fails if any shipped file under `src/engine/` other than `game.ts` imports `roles`, or if a one-pass lexer that skips comments, string and template text and regex literals, and scans `${…}` expressions as code, finds an identifier token for a time or entropy source (`Date`, `Temporal`, `performance`, timers, `requestAnimationFrame`, `requestIdleCallback`, `process`, `hrtime`, `crypto`, `random` and the other `random…` names, `getRandomValues`, `Intl`) or a non-relative import specifier (Brief v3 AC-FE-12). It is a strong check backed by review, not a proof. The same test pins the export lists of `index.ts` and `game.ts`, keeps `createGame` to one parameter, and keeps the test hooks in `testing.ts` out of every shipped import path. A separate timing test on the real `createGame` holds A-36's confirmed timing (Brief v3 AC-FE-19). Test files are exempt so `perf.test.ts` can time steps.

## Pros and cons of the options

### OPT-0 Defer

- Good, because nothing is built.
- Bad, because WI-02 and WI-03 are blocked or grow their own race logic.

### OPT-2 One mutable class per spec §6 module

- Good, because it mirrors the spec's module list.
- Bad, because expiry and crossing arrive as two timer-ordered events, the bug class spec §7 names.

### OPT-3 Simulate inside the Phaser scene

- Good, because it reuses Phaser's loop and physics.
- Bad, because render frames drive simulation time, breaking Epic-3 INV-1 and seed replay.

## More information

Revisit when a second consumer needs push events, or when WI-02's Task 3.a shows the step budget (A-47) missed on the reference desktop. Brief: docs/delivery/WI-20261204-01/solution-brief.md.
