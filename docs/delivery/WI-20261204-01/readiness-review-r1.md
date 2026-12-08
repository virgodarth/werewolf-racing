# RR-WI-20261204-01-r1: Readiness review, round 1

**Readiness review:** RR-WI-20261204-01-r1
**Work item:** WI-20261204-01
**Round:** 1
**Date:** 2026-12-04
**Documents reviewed:** docs/discovery/werewolf-chase/discovery-package.md (Epic-1, Stories 1.1 to 1.5, Tasks 1.a and 1.b, FR-08 to FR-11, FR-13 to FR-21, FR-33, NFR-03 to NFR-06, BR-01 to BR-06, D20-1, A-01 to A-34), handoff.md (answers of 2026-12-04), requirements-source.md §3, §6 to §8, §11, context-scan.md

## 1. Verdict

**Readiness verdict:** READY-WITH-ASSUMPTIONS
Two blocking gaps (the movement model and the commands for UI-signalled transitions) are carried by A-36 and A-39 because nobody can answer during this run; the rest are non-blocking rewrites.

## 2. Challenge log

| ID | Target | Lens | Counter-argument | Evidence | Proposed resolution | Asked of | Status | Blocking |
|---|---|---|---|---|---|---|---|---|
| CH-01 | FR-15, Story 1.3, Story 1.5 | completeness | No base speed or variation model is stated, so two builders would produce races of different length and no test can fix crossing times. A-04 only says the MVP uses "a fixed base speed" | discovery-package.md A-04, D9b "base speed is an unstated parameter" | Fix the model: 60 Hz steps, track length 1.0, base speed so a runner at base speed finishes in 20 s; every 30 steps each runner draws a target speed uniform in 0.75 to 1.25 times base; speed moves toward the target by at most 0.02 times base per step | A-36 (awaiting Virgo confirmation) | accepted-risk | yes |
| CH-02 | FR-12, FR-21, D19 state model | completeness | CHARACTER_REVEAL → READY ("reveal shown") and FINISHED → WINNER_CELEBRATION ("runners stopped") are triggered by the screens, but no requirement says how the screens tell the engine. WI-02 and WI-03 would each invent a signal | D19 stateDiagram labels; Epic-1 scope excludes rendering | The engine exposes two commands, `revealDone()` and `celebrationStarted()`, accepted only in those states and ignored elsewhere, like FR-14 | A-39 (awaiting Virgo confirmation) | accepted-risk | yes |
| CH-03 | Story 1.3 AC 1 | clarity | "two runners crossing in one tick at t=10.20 s and t=10.25 s": at 60 Hz a tick lasts 16.7 ms, so those times fall in different ticks and the test would not exercise the in-tick rule | A-16 (fixed 60 Hz step); D20-1 rule 2 | Use 10.205 s and 10.210 s, both inside the tick [10.2000, 10.2167); the source pair cannot share a 60 Hz step | A-45 (awaiting Virgo confirmation) | accepted-risk | no |
| CH-04 | FR-33, D15 `race_config.seed bigint` | consistency | The sketch types the seed as bigint; JavaScript numbers are exact only to 2^53 and a 128-bit PRNG state is seeded from 32-bit words, so "bigint" invites a lossy conversion | D15; Task 1.b | Seed is an unsigned 32-bit integer (0 to 4294967295); the debug parameter accepts that range only | A-35 (awaiting Virgo confirmation) | accepted-risk | no |
| CH-05 | BR-06, FR-15 | edge-case | "Lane index never feeds any random draw" can be read as forbidding draws in lane order, yet some order is needed. Draws are independent and identically distributed, so consumption order does not bias any runner | BR-06; NFR-05 tests the outcome | One movement stream consumed in lane order each step; lane index is never an argument to a draw, a seed or a weight. NFR-05 is the check | A-37 (awaiting Virgo confirmation) | accepted-risk | no |
| CH-06 | NFR-03, Story 1.4, A-34 | consistency | NFR-03 promises expiry "within 100 ms of wall clock", while A-34 says a hidden tab's winner is announced when catch-up completes, which can be seconds later | NFR-03; A-16 caps catch-up at 5 s of steps per frame | Split the measure: (a) simulated expiry time equals T exactly, to one step (16.7 ms); (b) with frame gaps up to 500 ms the announcing `advance` call is the first one whose wall time reaches T, so the lag is at most one gap plus one step; (c) after a longer gap, announcement waits for catch-up | A-44 (awaiting Virgo confirmation) | accepted-risk | no |
| CH-07 | NFR-05, NFR-06, A-27 | nfr | A chi-square test at p > 0.01 on fresh random seeds fails about 1 run in 100 with a correct engine, so CI would flake | A-27 thresholds | Run the statistical tests on fixed seed ranges; compare against the df = 7 critical value 18.475 (p = 0.01) | A-40 (awaiting Virgo confirmation) | accepted-risk | no |
| CH-08 | FR-08, C-04 | security-compliance | Name, count and clock validation lives in WI-03's setup screen, but the engine is a public API that WI-02 tests and future callers can reach without it; an out-of-range count or clock would break INV-1 silently | C-04 (1 to 200, 10 to 900 s); FR-02, FR-07 | `confirmSetup` returns a typed error and stays in SETUP when the count is outside 1 to 200, the clock is not a whole number in 10 to 900, or the registry is invalid (FR-09). Name rules (blank, duplicate, 40 characters) stay in WI-03 | A-41 (awaiting Virgo confirmation) | accepted-risk | no |
| CH-09 | C-01, Task 1.a, Q-04 | feasibility | The spec names Phaser 3, but the last 3.x release is 3.90.0 (2025-05-23) and the vendor says a new project has "no reason to start on Phaser 3"; 4.2.1 is current | context-scan.md, npm registry 2026-12-04, phaser.io news 2026-05 | WI-02 uses Phaser 4.2.1; WI-01 imports no renderer, so it is unaffected either way | A-38 (awaiting Virgo confirmation) | accepted-risk | no |
| CH-10 | FR-23, FR-33 | completeness | Restart Race needs "a new seed", but no requirement says where it comes from, or what a debug seed means for the second race | FR-23, FR-33 | The seed is always an explicit argument: `confirmSetup` and `restart` both require one. The caller (WI-03) draws it with `crypto.getRandomValues` or takes the debug parameter, so the engine holds no randomness source of its own | A-42 (awaiting Virgo confirmation) | accepted-risk | no |
| CH-11 | A-14 final rankings | edge-case | Non-finishers with exactly equal distance have no rank order, so two builds could show different rankings | A-14 | Equal distance ranks by lane ascending; ranking is display only and never feeds the winner decision | A-43 (awaiting Virgo confirmation) | accepted-risk | no |

## 3. Lens scorecard

| Requirement | clarity | completeness | consistency | conflict | feasibility | value | simpler-alternative | edge-case | nfr | security-compliance |
|---|---|---|---|---|---|---|---|---|---|---|
| Story 1.1 deal (FR-10, FR-11, BR-05, NFR-06) | clean | clean | clean | clean | clean | clean | clean | clean | CH-07 | clean |
| Story 1.2 registry (FR-09, FR-30) | clean | clean | clean | clean | clean | clean | clean | clean | clean | CH-08 |
| Story 1.3 winner (FR-18 to FR-20, D20-1) | CH-03 | CH-02 | clean | clean | clean | clean | clean | clean | clean | clean |
| Story 1.4 clock (NFR-03) | clean | clean | CH-06 | clean | clean | clean | clean | clean | clean | clean |
| Story 1.5 movement (FR-15, BR-01, BR-06, NFR-05) | clean | CH-01 | clean | clean | clean | clean | clean | CH-05 | CH-07 | clean |
| Task 1.a versions (C-01, Q-04) | clean | clean | clean | clean | CH-09 | clean | clean | clean | clean | clean |
| Task 1.b seeded streams (FR-33) | clean | CH-10 | CH-04 | clean | clean | clean | clean | clean | clean | clean |
| FR-13, FR-14 start | clean | clean | clean | clean | clean | clean | clean | clean | clean | clean |
| FR-21, FR-23 restart (A-14) | clean | CH-02 | clean | clean | clean | clean | clean | CH-11 | clean | clean |

Notes on clean lenses: `value` is clean everywhere because each story traces to G-02 or G-03. `simpler-alternative` is clean for Task 1.b: one stream for everything is simpler, but then a change to the deal would shift every movement draw and break FR-33 reproducibility across versions. `security-compliance` finds no access-control surface: one local host, no server, no persistence (A-11); participant names are personal data held in memory only, and the engine never logs or sends them.

## 4. Definition of Ready scorecard

| # | Criterion | Status | Note |
|---|---|---|---|
| DoR-01 | INCOSE C1–C15 pass | met with assumptions | CH-01 to CH-11 carried by A-35 to A-45 |
| DoR-02 | Testable behaviour (EARS / Gherkin) | met | every FR in scope has SHALL; each story has Given/When/Then; CH-03 fixes one AC |
| DoR-03 | Measurable NFRs | met | NFR-03 split by CH-06; NFR-05, NFR-06 made deterministic by CH-07 |
| DoR-04 | Glossary, one meaning per term | met | race clock vs start countdown resolved by A-06 |
| DoR-05 | No conflict with ADRs or invariants | met | no prior ADR; INV-1 to INV-3 hold |
| DoR-06 | Data known at field level | met | D15 plus CH-04 seed type |
| DoR-07 | Dependencies and owners named | met | callers WI-02, WI-03; registry content Virgo (195-role roster, supplied 2026-12-04); loading the registry file WI-03 (Story 4.1) |
| DoR-08 | Out of scope listed | met | rendering, screens, name validation, registry file loading (Story 4.1, WI-03), pace-to-clock (WI-05), art (WI-04) |
| DoR-09 | Blocking challenges closed | met with assumptions | CH-01 → A-36, CH-02 → A-39 |

## 5. Requirement rewrites

**FR-15 (CH-01, CH-05).** Current: "WHILE RACING, THE SYSTEM SHALL advance every runner each simulation tick with speed variation drawn from the race seed, with no input from role, name or lane index."
Proposed: "WHILE RACING, THE SYSTEM SHALL advance every runner once per 1/60 s simulation step by its current speed; every 30 steps THE SYSTEM SHALL draw each runner's target speed uniformly from 0.75 to 1.25 times base speed from the movement stream, in lane order, and SHALL move current speed toward the target by at most 0.02 times base per step. Base speed covers the track in 20 s. Role, name and lane index SHALL NOT be an argument to any draw."

```gherkin
Scenario: Same seed gives the same race
  Given 8 runners and seed 42
  When the race is simulated twice
  Then every runner's position after every step is identical in both runs
```

**FR-12, FR-21 (CH-02).** Proposed addition: "WHEN the host's screen reports `revealDone` in CHARACTER_REVEAL, THE SYSTEM SHALL enter READY. WHEN the screen reports `celebrationStarted` in FINISHED, THE SYSTEM SHALL enter WINNER_CELEBRATION. IF either command arrives in any other state, THE SYSTEM SHALL ignore it."

**Story 1.3 AC 1 (CH-03).** Proposed: "Given two runners crossing in the step [10.2000 s, 10.2167 s) at t = 10.205 s and t = 10.210 s, When the step resolves, Then the runner at 10.205 s wins (D20-1 rule 2)."

**NFR-03 (CH-06).** Proposed: "Simulated expiry happens at step 60 × clock seconds exactly. The winner is reported by the first `advance` call whose wall time is at or past T, so its wall-clock lateness is at most the caller's gap between calls plus one step (16.7 ms); at a normal 60 fps frame rate that is under 100 ms. After a longer gap the engine simulates at most 5 s per call and reports the winner when simulation reaches the deciding step."

## 6. Assumptions

| ID | Assumption | Accepted by |
|---|---|---|
| A-35 | Seed is an unsigned 32-bit integer | awaiting Virgo confirmation |
| A-36 | Movement model in the FR-15 rewrite: 60 Hz, base speed crosses in 20 s, target speed redrawn every 30 steps from 0.75 to 1.25 times base, max change 0.02 times base per step | awaiting Virgo confirmation |
| A-37 | One movement stream, consumed in lane order; lane index never an argument to a draw | awaiting Virgo confirmation |
| A-38 | WI-02 uses Phaser 4.2.1, not Phaser 3 | awaiting Virgo confirmation |
| A-39 | `revealDone()` and `celebrationStarted()` commands drive the two UI-signalled transitions | awaiting Virgo confirmation |
| A-40 | Statistical tests run on fixed seed ranges against the df = 7 critical value 18.475 (the 195-role shuffle table: A-58, Brief v2) | awaiting Virgo confirmation |
| A-41 | The engine rejects count, clock and registry errors itself; name rules stay in WI-03 | awaiting Virgo confirmation |
| A-42 | The seed is an explicit argument of `confirmSetup` and `restart`; WI-03 draws it with `crypto.getRandomValues` or takes the debug parameter | awaiting Virgo confirmation |
| A-43 | Equal-distance non-finishers rank by lane ascending (display only) | awaiting Virgo confirmation |
| A-44 | NFR-03 measured as in the rewrite above: the engine adds at most one step (16.7 ms) of lateness beyond the caller's frame gap; a 500 ms gap can make the report up to 500 ms late, which the engine cannot prevent | awaiting Virgo confirmation (explicitly asked in the Brief) |
| A-45 | Story 1.3 AC 1 uses crossing times 10.205 s and 10.210 s, because the source pair (10.20 s, 10.25 s) is 50 ms apart and cannot fall in one 16.7 ms step | awaiting Virgo confirmation |

## 7. Next step

Hand off to AR-WI-20261204-01. The assumptions are listed again in SB-WI-20261204-01 §12 (v2 since package version 2) for Virgo to confirm.
