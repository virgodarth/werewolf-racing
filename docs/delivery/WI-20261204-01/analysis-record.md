# AR-WI-20261204-01: Analysis record

**Analysis record:** AR-WI-20261204-01
**Work item:** WI-20261204-01
**Type:** feature
**Status:** draft
**Date:** 2026-12-04
**Readiness:** RR-WI-20261204-01-r1 (READY-WITH-ASSUMPTIONS)
**Note (2026-12-07):** written for package version 1. Package version 3 moves the clock range to 16 to 900 s and adds a stop command; RR-WI-20261204-01-r2 and SB-WI-20261204-01-v3 ("Changes in v3") record both. The option analysis and the decision are unchanged.
**Inputs read:** docs/discovery/werewolf-chase/discovery-package.md, handoff.md, requirements-source.md, context-scan.md; npm registry (2026-12-04); phaser.io news 2026-04 and 2026-05

## 1. Header

See the key lines above.

## 2. Context scan

**Stack detected:** none in the repo (no commits, no code). Toolchain verified for Task 1.a in docs/discovery/werewolf-chase/context-scan.md: TypeScript 7.0.2, Vite 8.4.1, Vitest 5.1.2, Node v22.23.5 in this workspace; Phaser 4.2.1 is current and 3.90.0 (2025-05-23) is the last 3.x.
**Anchor match:** partial: TypeScript 7.0.2 matches the anchor; Next.js, Spring Boot and PostgreSQL do not apply (browser-only game, A-11).
**Contexts touched:** Race (core), Role Catalog (supporting: deck and deal only)
**ADRs touched:** none existed; this WI writes ADR-001
**Related items:** WI-20261204-02 (arena) and WI-20261204-03 (screens) call this engine; WI-20261204-05 adds pace-to-clock on top of it

## 3. Frame

**Problem.** The host must trust that a race of 1 to 200 runners always names exactly one winner, fairly and on time (G-02, G-03). That logic is invisible on screen and easy to get wrong where a finish crossing, clock expiry and a stalled frame meet (spec §7: "without race-condition bugs"). Solved means 10,000 simulated races with exactly one winner and fairness tests that pass before any screen exists, behind an API the arena and screens can build on.

**In scope:** project scaffold (Vite, TypeScript, Vitest); seeded random streams (Task 1.b); registry validation, deck and deal (Stories 1.1, 1.2); game state machine; movement simulation; race clock and catch-up; winner decision D20-1; final rankings and live top 10; statistical test harness; README section for the engine API; Task 1.a version record.

**Out of scope:** rendering and Phaser (WI-02); screens, name validation, React and Tailwind, loading the registry file (Story 4.1) (WI-03); sprites and art (WI-04); pace-to-clock, audio, mobile (WI-05).

**Constraints:** C-01 (stack), C-04 (1 to 200 runners, clock 10 to 900 s), C-05 (module names), C-06 (spec §11 tests); framework-free TypeScript (Epic-1 scope).

**Assumptions:** A-02, A-04, A-06, A-11 to A-16, A-27, A-34 from the package; A-35 to A-45 from RR-WI-20261204-01-r1; A-46 to A-49 in section 10; A-56 to A-59 added in SB-WI-20261204-01-v2 for package version 2.

## 4. Drivers

| ID | Source | Stimulus | Artifact | Environment | Response | Measure |
|---|---|---|---|---|---|---|
| DRV-01 | Host (G-02, NFR-04) | runs any race to its end | winner decision | 1 to 200 runners, clock 10 to 900 s, any stall pattern | exactly one winner is reported, never revised | 100% of 10,000 seeded races |
| DRV-02 | Participant (G-03, NFR-05, NFR-06) | enters a race | deal and movement | 8-runner races, 8-role deck; 195-role roster deck | win share does not depend on lane or role; shuffle positions uniform | chi-square ≤ 18.475 (df 7, p 0.01) over 100,000 races and 100,000 shuffles; Pearson sum ≤ 38,474.50 (df 37,636 critical value scaled by 195/194) for 100,000 shuffles of the 195-role roster (A-58) |
| DRV-03 | Host (NFR-03) | frames arrive late or the tab is hidden | race clock | 500 ms frame gaps; 30 s hidden tab | expiry lands on step 60 × clock; winner reported by the first call at or past T; catch-up before any timeout pick | expiry error ≤ 1 step (16.7 ms); report lag ≤ the caller's gap plus one step |
| DRV-04 | Tester (FR-33) | replays a seed | deal, movement, winner | any config | identical outcome | 1,000 seeds × 2 runs, 0 differences |
| DRV-05 | Builder of WI-02, WI-03, WI-05 (G-06; cost of change, ISO 25010 maintainability) | swaps the renderer or adds a role | engine API | normal development | no edit inside the race module | 0 changed lines in `src/engine/race.ts` and `winner.ts` for a role or renderer change |
| DRV-06 | Arena at 200 runners (NFR-01) | catch-up after a 5 s stall | simulation step | Node 22, CI machine | 300 steps × 200 runners run inside one frame | ≤ 16 ms (A-47) |

## 5. Mode section: feature

| Field | Content |
|---|---|
| BA source | discovery-package.md Epic-1: Stories 1.1 to 1.5, Tasks 1.a, 1.b; FR-08 to FR-11, FR-13 to FR-21, FR-33; NFR-03 to NFR-06; BR-01 to BR-06; D20-1; UC-03 |
| Actors and goals | Host AG-02, AG-03, AG-05; Content maintainer AG-08 (registry-agnostic loading). No actor added |
| Affected contexts | Race (core) and Role Catalog (supporting), as D13 draws them: Role Catalog → Setup → Race, conformist. Race never imports Role Catalog, which keeps BR-01 structural; a test enforces it |
| Data impact | No database. New in-memory types (race config, runner, result) and one test fixture, `src/engine/__fixtures__/role-roster-195.json`, a copy of Virgo's 195-role roster (A-02 as replaced in package v2, A-56). The app's registry file and its loader are WI-03's (Story 4.1). Additive, new files only |
| UI impact | None in this WI. The engine exposes the states and snapshots WI-02 and WI-03 render |
| Rollout | No flag client and nothing deployed; the engine is unreachable by any user until WI-02 and WI-03 call it |

## 6. Options

The browser app is one bundle, so the "modular monolith first" rule is met by every option: none splits the game across processes. A Web Worker variant was considered and dropped: 200 additions per step need no second thread (DRV-06).

### OPT-0 Defer

Ship no engine. WI-02 and WI-03 are blocked, because they render and drive it; the alternative is that each writes its own race logic inside Phaser or React, which is OPT-3 by accident. Cost: the whole MVP (Epics 1 to 3) waits.

### OPT-1 Pure core with a thin stateful facade

Pure functions for each rule (`shuffle`, `deal`, `step`, `decideWinner`, `rank`) over plain data, plus one `Game` object that holds state and exposes commands. Time is injected: callers pass `nowMs` (from `performance.now()`) to `advance`, and the engine maps wall time to a fixed 60 Hz step count, so the clock never drifts and tests need no fake timers. Each command and `advance` call returns its events (pull model). Random draws come from four seeded streams (deal, movement, tie-break, timeout pick) derived from one 32-bit seed that the caller passes in (A-42).

**Figure: OPT-1, renderer and screens drive one engine through commands and `advance(nowMs)`**

```mermaid
flowchart LR
    UI["WI-03 screens (React)"] -->|"confirmSetup, revealDone, startRace, restart, newRace"| G["Game facade (state machine)"]
    AR["WI-02 arena (Phaser)"] -->|"advance(nowMs) each frame"| G
    G --> CL["clock: wall ms to step count, 5 s catch-up cap"]
    G --> SIM["race: step(), crossings"]
    G --> W["winner: D20-1"]
    G --> RC["roles: validate, deal (shuffle from rng)"]
    SIM --> RNG["rng: seeded streams"]
    W --> RNG
    RC --> RNG
    G -->|"events + snapshot"| AR
    G -->|"events + snapshot"| UI
```

Size M (about 1 week): main cost is the statistical test harness. OWASP: A06 Insecure Design (unbiased integer draws, no `Math.random` in the engine), A08 Data Integrity (registry validated on load), A10 Exceptional Conditions (commands in the wrong state are ignored, not thrown). No security floor applies (no Next.js, Boot, PostgreSQL or Playwright in this WI).

### OPT-2 One mutable class per spec §6 module, wired by an event emitter

`GameStateManager`, `RaceEngine`, `CountdownManager`, `WinnerSelectionService` and the others as classes that hold their own state and talk through an emitter; `CountdownManager` owns a `setInterval` and `performance.now()`. Follows the spec's module list literally.

Size M. The finish crossing and the clock expiry arrive as two emitter events in an order set by timers, which is the race-condition class spec §7 warns about. Tests need fake timers. Seven class interfaces become the contract WI-02 and WI-03 code against. OWASP as OPT-1.

### OPT-3 Simulate inside the Phaser scene

Runners as Arcade Physics bodies with randomised velocity; the clock as a Phaser time event; the winner decided in the scene's `update`. Reuses Phaser's loop and physics.

Size M, but it needs WI-02's scene first. Simulation time then follows render frames, which breaks Epic-3 INV-1 ("rendering never drives simulation time"); tests need a headless Phaser; a Phaser 3 to 4 move (A-38) touches race logic. OWASP as OPT-1.

## 7. Evaluation

Weights set from the drivers before scoring: the one-winner rule, the delivery effort and cost of change for three dependent work items weigh most.

| Criterion | Weight | OPT-0 Defer | OPT-1 Pure core + facade | OPT-2 Classes + emitter | OPT-3 In Phaser scene |
|---|---|---|---|---|---|
| DRV-01 exactly one winner | 0.20 | 1: nothing to prove it | 5: one function decides, run headless 10,000 times | 4: provable, but expiry and crossing arrive as separate events in timer order | 2: decision inside render `update`, hard to run 10,000 times |
| DRV-02 fairness | 0.15 | 1: no tests possible | 5: pure `step` runs 100,000 races in seconds | 4: same model, slower harness through classes | 3: physics floats vary with frame delta |
| DRV-03 clock under stalls | 0.15 | 1: no clock | 5: step count derived from absolute wall time | 3: interval timer drifts and stalls with the tab | 2: Phaser time pauses with the render loop |
| DRV-04 seed replay | 0.10 | 1: none | 5: fixed step, seeded streams, no hidden time input | 3: depends on timer interleaving | 2: variable delta breaks replay |
| DRV-05 cost of change | 0.15 | 3: nothing to change, but each screen grows its own logic | 5: one facade and plain data; renderer swap and new roles touch no race code | 3: seven class interfaces form the contract | 1: race logic bound to the renderer version |
| DRV-06 catch-up in one frame | 0.05 | 3: not applicable | 4: plain arrays, no allocation per step | 4: same work plus emitter calls | 4: physics engine is fast enough at 200 bodies |
| Delivery effort | 0.20 | 5: none | 3: M, own RNG and chi-square helper | 3: M | 2: M after WI-02, plus headless setup |
| **Weighted total** | **1.00** | **2.20** | **4.55** | **3.40** | **2.10** |

**Sensitivity:** OPT-1 leads OPT-2 by 1.15. OPT-1 scores at least as high as OPT-2 on every criterion, so no weight change makes OPT-2 win; only OPT-0 overtakes OPT-1, and that needs delivery effort weighted above about 0.63.

## 8. Recommendation

**Recommendation:** OPT-1 Pure core with a thin stateful facade. We accept owning about 100 lines of infrastructure (a 32-bit PRNG with stream derivation, an unbiased integer draw, a chi-square statistic) and an API the renderer must poll every frame, because a library or a renderer-owned loop would put hidden time or hidden randomness into the one rule the host must trust (DRV-01, DRV-03, DRV-04).
**Revisit when:** a second consumer needs push events (then add a subscribe wrapper over the same event list), or DRV-06 fails on the reference desktop in WI-02's Task 3.a.
**ADR:** ADR-001

## 9. Routing

| Need | Routed to | Why |
|---|---|---|
| Phaser 3 or 4 for the arena | Virgo (question in the Brief); WI-02 strategist run | spec constraint C-01 against vendor guidance; does not affect this WI |

## 10. Open questions

1. Confirm Phaser 4.2.1 instead of Phaser 3 before WI-02 starts (A-38). (non-blocking)
2. Confirm A-35 to A-49 (movement model, commands, seed, test thresholds). (non-blocking)

**Assumptions added at this stage:**

- A-46: The FE lane runs on `nextjs-principal-agent` for its TypeScript expertise, reviewed by `nextjs-reviewer-agent`; the repo has no Next.js, so the lane records its `audit_project.py` result as run, with any "not a Next.js project" outcome noted rather than failed.
- A-47: Engine budget: 300 steps of 200 runners (a 5 s catch-up) run in ≤ 16 ms in Node on the CI machine.
- A-48: Scaffold pins (docs/discovery/werewolf-chase/context-scan.md, section "Tool versions"): TypeScript 7.0.2, Vite 8.4.1, Vitest 5.1.2, `engines.node` `^22.12.0 || ^24.0.0 || >=26.0.0`; no React, Tailwind or Phaser installed in this WI; npm as package manager.
- A-49: The engine reports events by return value from each command and `advance` call (pull model); no emitter.
