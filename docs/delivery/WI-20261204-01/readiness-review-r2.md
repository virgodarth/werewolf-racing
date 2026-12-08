# RR-WI-20261204-01-r2: Readiness review, round 2

**Readiness review:** RR-WI-20261204-01-r2
**Work item:** WI-20261204-01
**Round:** 2
**Date:** 2026-12-07
**Documents reviewed:** docs/discovery/werewolf-chase/discovery-package.md version 3 (accepted by Virgo at P2, 2026-12-07): "Changes in this version", Epic-1 (Stories 1.1 to 1.6), FR-08 to FR-24, FR-33, FR-39 to FR-43, BR-01 to BR-08, NFR-03 to NFR-06, NFR-16, C-04, D15, D19 with its command table, D20-1, A-12, A-16, A-34, A-60 to A-74; handoff.md ("Virgo's answers of 2026-12-07", "Version 3 accepted"); role-roster-195.json; SB-WI-20261204-01 v2 and RR-WI-20261204-01-r1

## 1. Verdict

**Readiness verdict:** READY-WITH-ASSUMPTIONS
Two blocking gaps came with version 3: how a stop is timed against a winner (CH-12) and how the app validates the registry at load (CH-15). Nobody can answer during this run, so A-77 and A-78 carry them. Five of r1's eleven challenges are now answered by version 3 itself.

## 2. Challenge log

Round 1 rows keep their IDs. Their status is updated where version 3 answers them.

| ID | Target | Lens | Counter-argument | Evidence | Proposed resolution | Asked of | Status | Blocking |
|---|---|---|---|---|---|---|---|---|
| CH-01 | FR-15, Story 1.5 | completeness | Unchanged from r1: version 3 still states no base speed or variation model (FR-15 only renames "tick" to "step") | FR-15 v3; D9b | Movement model as in r1 | A-36 (confirmed by Virgo 2026-12-07, handoff.md) | answered | yes |
| CH-02 | FR-12, FR-21 | completeness | r1: the UI-signalled transitions had no named trigger | FR-12, FR-21 v3 and the D19 command table name `revealDone` and `celebrationStarted` (MV-08) | Adopted by the package | package v3, accepted at P2 | answered | no |
| CH-03 | Story 1.3 AC 1 | clarity | r1: 10.20 s and 10.25 s cannot share a step | Story 1.3 v3 uses 10.205 s and 10.210 s (MV-15) | Adopted by the package | package v3, accepted at P2 | answered | no |
| CH-04 | FR-33, D15 seed | consistency | Unchanged: D15 still types `race_config.seed` as bigint | D15 v3 | Seed is a uint32 | A-35 (awaiting Virgo confirmation) | accepted-risk | no |
| CH-05 | BR-06, FR-15 | edge-case | Unchanged from r1 | BR-06 v3 | One movement stream in lane order | A-37 (awaiting Virgo confirmation) | accepted-risk | no |
| CH-06 | NFR-03 | consistency | r1: "within 100 ms" conflicted with hidden-tab catch-up | NFR-03 v3 decides expiry at T in simulation time, holds the display to 100 ms and reports on the first frame at or after the deciding step (MV-12) | Adopted by the package | package v3, accepted at P2 | answered | no |
| CH-07 | NFR-05, NFR-06 | nfr | Unchanged: fresh random seeds make the chi-square tests flake | A-27 | Fixed seed ranges (A-40); 195-role table limit A-58 | A-40, A-58 (awaiting Virgo confirmation) | accepted-risk | no |
| CH-08 | FR-08, C-04 | security-compliance | Unchanged; the clock range is now 22 to 900 s | C-04 v3, FR-01; Virgo's 22 s minimum of 2026-12-07 (handoff.md) | `confirmSetup` rejects count, clock (22 to 900) and registry errors itself | A-41 (awaiting Virgo confirmation) | accepted-risk | no |
| CH-09 | C-01 | feasibility | r1: Phaser 3 vs 4 | handoff.md decision 9; C-01 v3 names Phaser 4.2.1 | Adopted | Virgo, 2026-12-07 (handoff.md) | answered | no |
| CH-10 | FR-23, FR-33 | completeness | r1: where a Race again seed comes from | FR-33 v3 and A-69: the app derives or draws every seed and passes it; the engine draws none | Adopted | package v3, accepted at P2 | answered | no |
| CH-11 | A-14 rankings | edge-case | Unchanged: equal-distance non-finishers have no order | A-14 v3 | Lane ascending, display only | A-43 (awaiting Virgo confirmation) | accepted-risk | no |
| CH-12 | FR-41, Story 1.6 AC 2 and AC 4, BR-08 | edge-case | FR-41 discards a stop when a winner is "recorded before the host confirms", and Story 1.6 says "in the same step as the stop confirmation". But a stop carries no time. The engine records a winner only when `advance` simulates the deciding step, so whether a stop wins depends on whether the caller called `advance` first. AC 4 ("had no effect on the new race") names no observable result | FR-41, Story 1.6, A-16 (300-step cap), Brief AC-FE-08 | `stopRace(nowMs)` first runs `advance(nowMs)` under the same rules and cap. If that records a winner, the stop is discarded and the winner's events are returned. Otherwise the race ends with no winner. The stop adds no random draw beyond what `advance(nowMs)` makes. This reads FR-41 and Story 1.6 AC 2 as written, taking the confirmation's step to be the step that holds `nowMs`; no requirement text changes. AC 4 is tested as: stop, then `confirmSetup(S)`, gives the same deal, positions and winner as a new game set up with seed S | A-77 (confirmed by Virgo 2026-12-07, handoff.md) | answered | yes |
| CH-13 | FR-09 | clarity | "Each naming the role ids" cannot name an entry whose `id` is missing or blank | FR-09 v3 | Such an entry is named by its 0-based index in the list, written `#12` | A-75 (awaiting Virgo confirmation) | accepted-risk | no |
| CH-14 | FR-09 | clarity | "Equal to another entry's after case folding" has two readings: compare `name_vi` with `name_vi` only, or also with other entries' `name_en`. JavaScript also has no full Unicode case fold | FR-09 v3, A-08. Roster check run 2026-12-07: no blank id, no duplicate in either field, and no collision across fields, both under `toLowerCase` and under full case folding; lower case and case folding agree on every roster name | Compare within one field (`name_vi` with `name_vi`, `name_en` with `name_en`), after trim and NFC, using `toLowerCase()` as the fold. The roster passes under either reading, so the choice changes no current result | A-75 (awaiting Virgo confirmation) | accepted-risk | no |
| CH-15 | FR-43, FR-08 | completeness | FR-43 validates the registry when the app loads, before any setup exists. The Brief's engine validates only inside `confirmSetup`, so WI-03 would have to copy FR-09 into the app, or the two copies would drift | FR-43 v3, Brief v2 §7, AC-FE-12 (only `game.ts` imports `roles.ts`) | The engine exports `validateRegistry(roles)`, a pure function returning the same errors `confirmSetup` reports. It is re-exported through `game.ts` so the import boundary holds | A-78 (confirmed by Virgo 2026-12-07, handoff.md) | answered | yes |
| CH-16 | C-04, FR-01 (16 s minimum in version 3 as first accepted; now 22 s) | value | Virgo raised the minimum to 16 s because shorter clocks always end in a timeout pick. Under A-36 the fastest possible crossing is 20 s / 1.25 = 16 s, held at full speed from step 0, which has probability 0. The mean crossing is about 20 s, so clocks of 16 s to about 20 s still mostly end in a timeout pick until pace-to-clock ships | A-36, handoff.md decision 8, A-04 | Raised with Virgo. Virgo raised the minimum so races can be won on the track, so the residual is not taken as accepted. Simulated under A-36 on 2026-12-07: no first crossing at or before 18 s at any field size, 99% by about 21 s. Options for Virgo: accept for the MVP, raise the minimum to 22 s, or pull pace-to-clock forward (Brief §12 item 1) | Virgo: minimum raised to 22 s on 2026-12-07 (handoff.md); the package now reads 22 to 900 s (C-04, FR-01) and the Brief follows | answered | no |
| CH-17 | FR-11, Story 1.1 | edge-case | With the lazy reshuffle, the reshuffle count at an exact multiple of the registry size is easy to get wrong. Eight roles and 16 participants make one reshuffle, not two | FR-11 v3 ("WHEN a participant still needs a role and the deck is empty"), MV-16 | The Brief's AC states the counts: 8 roles × 16 participants, 1 reshuffle; × 20, 2; 195 roles × 195 participants, 0 | package v3 (FR-11 wording) | answered | no |

## 3. Lens scorecard

Only requirements that version 3 changed or added are scored here. The r1 scorecard stands for the rest.

| Requirement | clarity | completeness | consistency | conflict | feasibility | value | simpler-alternative | edge-case | nfr | security-compliance |
|---|---|---|---|---|---|---|---|---|---|---|
| FR-09 v3 registry rules | CH-13, CH-14 | clean | clean | clean | clean | clean | clean | clean | clean | clean |
| FR-39 to FR-41, BR-08, Story 1.6 stop | clean | clean | clean | clean | clean | clean | clean | CH-12 | clean | clean |
| FR-43 validate at load | clean | CH-15 | clean | clean | clean | clean | clean | clean | clean | clean |
| C-04, FR-01 clock (16 s when scored; 22 to 900 s since Virgo's answer of 2026-12-07) | clean | clean | clean | clean | clean | CH-16 | clean | clean | clean | clean |
| FR-11 lazy reshuffle, Story 1.1 | clean | clean | clean | clean | clean | clean | clean | CH-17 | clean | clean |
| NFR-03 v3, Story 1.4 | clean | clean | clean | clean | clean | clean | clean | clean | clean | clean |
| FR-12, FR-21, BR-07 command table | clean | clean | clean | clean | clean | clean | clean | clean | clean | clean |
| FR-33, A-69 seeds | clean | clean | clean | clean | clean | clean | clean | clean | clean | clean |
| NFR-04 v3 (races not stopped) | clean | clean | clean | clean | clean | clean | clean | clean | clean | clean |

Notes on clean lenses. `conflict`: no requirement in version 3 contradicts ADR-001. The stop is one more command on the facade and adds no random draw of its own (its catch-up draws exactly what `advance` would), so INV-4 and the boundary test hold. `simpler-alternative` for the stop: a stop with no time argument is simpler, but then FR-41's outcome depends on call order (CH-12). `security-compliance` for the stop: the risk that a host stops a race whose leader he dislikes is R-07; the package accepts it, and the engine can do nothing more than add no draw on stop. `consistency` of D15's `win_method` values (`finish_crossing`, `timeout_pick`) against the Brief's `finish` and `timeout`: D15 is a conceptual sketch, so the Brief keeps its API names. NFR-16's heap and 1 s targets are measured in the browser by WI-03; the engine's share is a synchronous `stopRace`.

## 4. Definition of Ready scorecard

| # | Criterion | Status | Note |
|---|---|---|---|
| DoR-01 | INCOSE C1–C15 pass | met with assumptions | CH-12 to CH-15 carried by A-75, A-77, A-78 (A-77 and A-78 confirmed by Virgo 2026-12-07); CH-16 answered by Virgo (22 s minimum); r1 rows as before |
| DoR-02 | Testable behaviour (EARS / Gherkin) | met | Story 1.6 AC 4 made observable by CH-12 |
| DoR-03 | Measurable NFRs | met | NFR-03 v3 measurable as rewritten; NFR-04 now counts races that are not stopped |
| DoR-04 | Glossary, one meaning per term | met | "Step" replaces "tick"; "Stop race" defined |
| DoR-05 | No conflict with ADRs or invariants | met | INV-1 now reads "none for a stopped race"; INV-4 matches ADR-001 |
| DoR-06 | Data known at field level | met | FR-09 fields with A-75 |
| DoR-07 | Dependencies and owners named | met | the stop dialog is Story 2.4 and the load-time check is FR-43, both WI-03; this WI exposes `stopRace` and `validateRegistry` |
| DoR-08 | Out of scope listed | met | Stop race control and dialog, language toggle, registry file loading, rendering, art, pace-to-clock |
| DoR-09 | Blocking challenges closed | met | CH-01 → A-36, CH-12 → A-77, CH-15 → A-78, all three confirmed by Virgo on 2026-12-07 (handoff.md) |

## 5. Requirement rewrites

**FR-41 and Story 1.6 AC 2 (CH-12): a reading, not a rewrite.** FR-41: "IF a winner is recorded before the host confirms Stop race, THE SYSTEM SHALL discard the stop request and continue to WINNER_CELEBRATION." Story 1.6 AC 2: "Given a winner recorded in the same step as the stop confirmation or earlier". The text stays as accepted. The Brief takes the confirmation's step to be the step that holds the `nowMs` passed to `stopRace`, and simulates up to that step before checking whether a winner is recorded (A-77).

```gherkin
Scenario: A stop that arrives after the deciding step is discarded
  Given a race whose seed makes a runner cross at race time 21 s
  And the last advance call simulated up to race time 20.9 s
  When stop is confirmed at race time 21.1 s
  Then the runner crossing at 21 s is declared winner by finish
  And the state is FINISHED, not SETUP
```

**Story 1.6 AC 4 (CH-12).** Proposed: "Given a race set up with seed S1 and stopped, When the game is set up again with seed S2, Then its deal, positions after every step and winner equal those of a new game set up with seed S2."

**FR-09 (CH-13, CH-14).** Proposed additions: "An entry with a missing or blank `id` is named by its 0-based index. Duplicate names are compared within the same field, after trimming, NFC and lower-casing."

**FR-43 (CH-15).** Proposed addition: "The check is the engine's FR-09 check, called without a setup."

## 6. Assumptions

| ID | Assumption | Accepted by |
|---|---|---|
| A-75 | FR-09 details: text is trimmed and NFC-normalized before any check; blank means empty after that; an absent or non-string field fails like a blank one; lengths count code points; duplicate `id`s compare exactly after trim; duplicate names compare within one field after `toLowerCase()`; an entry without a usable `id` is named by its 0-based index (`#12`) | awaiting Virgo confirmation |
| A-77 | `stopRace(nowMs)` runs `advance(nowMs)` first under the same rules and 300-step cap. A winner recorded by that call discards the stop. Otherwise the race ends with no winner and no rankings, the state is SETUP with `lastSetup` kept, and no stream is drawn. A crossing beyond a backlog of more than 5 s is never decided, which matches what the room saw: no winner | confirmed by Virgo 2026-12-07 (handoff.md) |
| A-78 | `validateRegistry(roles)` is exported, re-exported through `game.ts`, and returns the same errors `confirmSetup` reports, so WI-03 runs FR-43 with the engine's own rules | confirmed by Virgo 2026-12-07 (handoff.md) |

A-76 and A-79 are Brief assumptions recorded in SB-WI-20261204-01-v3 §12. A-36 (from r1), A-77 and A-78 were confirmed by Virgo on 2026-12-07 (handoff.md). CH-16 was answered the same day: the race clock is 22 to 900 s.

## 7. Next step

Hand off to SB-WI-20261204-01-v3, which re-checks the Brief against package version 3. The ADR-001 decision is unchanged (see Brief §1, "Changes in v3"). A-75 to A-79 are listed in Brief §12 for Virgo to confirm.
