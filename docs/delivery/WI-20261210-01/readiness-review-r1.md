# RR-WI-20261210-01-r1: Readiness review, round 1

**Readiness review:** RR-WI-20261210-01-r1
**Work item:** WI-20261210-01
**Round:** 1
**Date:** 2026-12-10
**Documents reviewed:** `docs/discovery/werewolf-chase/discovery-package.md` version 5 (accepted at P2 2026-12-10) with its "Errata of 2026-12-10, at P3"; `design/design-spec.md` version 3 (accepted at P3, direction B) and `design/wi-20261210-01/` (states, `measures.json`, `tools/`); `handoff.md` (every 2026-12-10 section, rows 1 to 25, package Q-21 to Q-25); `docs/steering/*.md` (R-001 to R-020); ADR-001 to ADR-004; SB-WI-20261204-01-v3, SB-WI-20261204-02-v2, SB-WI-20261204-03-v1 with their §13 As built; code read at `dd987aa`: `src/engine/{game,race,winner,clock,leaderboard,testing,types,index}.ts`, `src/engine/boundary.test.ts`, `src/arena/{index,arena}.ts`, `src/arena/loop.test.ts`, `src/app/shell.ts`, `e2e/*.spec.ts`, `vitest.stat.config.ts`, `package.json`.
**Run mode:** unattended. Nobody could answer during this run, so each blocking challenge is carried by an `A-nn` assumption (A-191 onward) awaiting Virgo's confirmation at G0.

## 1. Verdict

**Readiness verdict:** READY-WITH-ASSUMPTIONS
Version 5 and design version 3 are well formed: every FR is EARS, every NFR has a number, Q-21 to Q-25 and design rows 22 to 25 are closed. Four gaps would have made two builders build different things: the pacing factor between presets and runner counts, the NFR-19 test threshold the P3 errata leaves to the Brief, the ordering of runners after they cross, and the engine's answer to a stop or a skip that meets a finish. Each is closed by an assumption below. One measurement changes the risk picture: pacing tightens the pack, so the design's geometry figures are unproven at real pace (CH-04).

## 2. Challenge log

| ID | Target | Lens | Counter-argument | Evidence | Proposed resolution | Asked of | Status | Blocking |
|---|---|---|---|---|---|---|---|---|
| CH-01 | FR-34, Story 6.5, A-162 | clarity | "One factor derived only from the clock and the runner count" does not say what the factor is between calibrated points, nor for clocks the engine still accepts outside the presets (22 to 900 s, A-165). Two builders would ship two tables | `src/engine/game.ts` CLOCK_MIN 22, CLOCK_MAX 900; `pacing-spread-check.mjs`: first finish / base is 0.94 at base 20 s and 0.98 at base 270 s for 200 runners, so the ratio depends on the clock as well as on N | A frozen table per preset and anchor runner count, linear between anchors and between presets, clamped outside 30 to 300 s, using only `+ - * /` (A-194) | A-194 (awaiting Virgo confirmation) | accepted-risk | yes |
| CH-02 | NFR-13, Task 6.b | feasibility | If the calibration and the NFR-13 test use the same seeds, the test passes by construction and proves nothing | A-162 "set from recorded simulation runs" | Calibration seeds from a range no test uses (2,000,000,000 + i); the test also checks a runner count that is not an anchor (A-194, A-199) | A-199 (awaiting Virgo confirmation) | accepted-risk | yes |
| CH-03 | NFR-13 runtime | feasibility | 6 presets × 4 runner counts × 10,000 races, 200 runners at 300 s included, might not fit `test:stat`'s 30-minute timeout through the facade | `vitest.stat.config.ts` testTimeout 1,800,000; `pacing-spread-check.mjs` (a re-implementation, indicative only): about 11 ms per 200-runner race to the first finish at base 270 s, so about 5 minutes for all presets at 200 runners | Drive the race core to the first crossing with the same pacing function `createGame` uses, not the facade to the end (A-199); keep the facade for NFR-04, NFR-05 and NFR-24 | A-199 (awaiting Virgo confirmation) | accepted-risk | no |
| CH-04 | NFR-19, design A-169, A-200 | feasibility | Design version 3 measured overlap, drawn figures (9.0 to 9.3 of 10) and the 1.1% leader–followed exception on the unpaced engine (first finish about 19 s). Pacing makes races longer, the 30-step speed redraws average out, and the pack tightens, so more figures share x | `pacing-spread-check.mjs`: median top-10 spread at 80% of the track 2.01% unpaced, 1.25% at the 60 s preset, 0.60% at 300 s; design spec "Material still needed" | Keep the draw rule (it meets NFR-19 by construction), make the exception threshold provisional (A-200), and have Task 6.a report drawn figures, visible tags and the exempt-pair share at the 60 s and 300 s presets on the paced engine (A-205) | A-200, A-205 (awaiting Virgo confirmation) | accepted-risk | yes |
| CH-05 | NFR-19 errata ("the Brief sets the test threshold") | nfr | A test needs a number for the leader–followed exception; "about 1%" is not a pass line | discovery-package Errata of 2026-12-10, at P3, row FR-17/NFR-19 | Virgo's "about 1%" (row 23; pass at ≤ 1.1%) while a non-leader is followed for the race, 0 while the leader is followed, every other pair never above 50%; a higher figure only if Task 6.a measures one, by Virgo at the gate (A-200) | A-200 (awaiting Virgo confirmation) | accepted-risk | yes |
| CH-06 | FR-17, FR-25, FR-67, A-14 | edge-case | After the winner, runners keep moving and a later finisher can pass an earlier one in position. Ranking by position (today's `top10`) would put a slower finisher above a faster one | `src/engine/leaderboard.ts` `top10` sorts by position only; `race.ts` keeps moving every runner | Crossed runners rank by crossing time ahead of everyone still running, in `top10` and in `rankings` (A-196); positions beyond 1.0 are kept (A-195) | A-195, A-196 (awaiting Virgo confirmation) | accepted-risk | yes |
| CH-07 | FR-39, FR-41, BR-07 | edge-case | The package says a stop is not offered after the winner and that a stop confirmed in the winner's step is discarded, but not what `stopRace` returns when a winner is already recorded before the call | `game.ts` `stopRace` simulates first, then returns the winner's events; version 4 then went to FINISHED | With a winner already recorded `stopRace` returns `[]` and simulates nothing; a winner found during its catch-up returns those events, discards the stop and leaves the race RACING (A-198) | A-198 (awaiting Virgo confirmation) | accepted-risk | yes |
| CH-08 | FR-70 | edge-case | "Simulate up to the press time, end the race" meets the 300-step cap per call and the race ending on its own during that catch-up | `clock.ts` MAX_STEPS_PER_CALL 300 | `skipToResults` catches up like `advance`; if the race ends by itself it returns those events and nothing more; if steps remain beyond the cap it ends at the last simulated step; it draws nothing from the tie-break or timeout streams (A-206) | A-206 (awaiting Virgo confirmation) | accepted-risk | no |
| CH-09 | FR-56, A-140 | edge-case | The restart replays `stopRace`, `confirmSetup` and `revealDone`. If the shell syncs between those calls, Setup and the "stopped" notice flash; if the seed sequence advances, the race is not the same race | `src/app/shell.ts` syncs after every command; A-129 seed rule | The shell runs the three calls as one step, syncs once at the end, keeps the seed and shows no stop notice (A-211) | A-211 (awaiting Virgo confirmation) | accepted-risk | no |
| CH-10 | FR-26, FR-55, design open question | consistency | FR-26 gives READY the reveal-card behaviour, but the start line (also READY) has no cards and the design puts a find field on it | design-spec v3 "Open questions: Find on the start line" | On the start line a single match is pinned and followed for 3 s as in RACING; on the Reveal, FR-26's card highlight (A-201) | A-201 (awaiting Virgo confirmation) | accepted-risk | no |
| CH-11 | FR-61, FR-65 | clarity | "WHEN the leader changes, announce it": in Finishing the leader is the winner and runners still pass each other; announcing changes there contradicts the winner card | design-spec v3 Finishing | Lead changes are announced only before the winner is recorded (A-202) | A-202 (awaiting Virgo confirmation) | accepted-risk | no |
| CH-12 | D19 race flow vs design flow | consistency | D19 enters Finishing at clock zero; the design goes from Racing to Verification when nobody crossed. Builders need one answer | discovery-package D19 race-flow diagram; design A-179 | Nobody crossed at T: FINISHED in that step; the Finishing beat shows no winner card or count, runners stop with defeat, then Verification (A-203) | A-203 (awaiting Virgo confirmation) | accepted-risk | no |
| CH-13 | WI-02 AC-FE-12 (d), FR-21 | conflict | The arena calls `onFinishShown` 1,500 ms after the `winner` event and the shell then calls `celebrationStarted`. With the race running on, that call arrives in RACING, is ignored (BR-07) and is never repeated: the version 4 app would stay on the arena for good | `src/arena/arena.ts` line 328; `src/app/shell.ts` line 191; `game.ts` `celebrationStarted` | `onFinishShown` follows FINISHED, not the winner (A-204). Consequence for slicing: an engine-only merge breaks main's app unless it also moves this trigger (ADR-005, OPT-3) | A-204 (awaiting Virgo confirmation) | accepted-risk | yes |
| CH-14 | Epic-6 scope | simpler-alternative | One work item spans the engine, the arena, every screen and new scenery: several thousand changed lines, against a trunk review limit of 500 per side | contract §5a; WI-02 and WI-03 ran sliced reviews by Virgo's choice | Keep one work item and one merge, with the two proofs as gates and the review in three slices (engine, arena, app); offer the split as a decision (A-192, ADR-005 Evaluation) | A-192 (awaiting Virgo confirmation) | accepted-risk | no |
| CH-15 | NFR-02, A-18 | nfr | NFR-02 cannot be measured: no iPhone was available on 2026-12-09 and none is named | handoff.md "Task 3.a gate: no reference iPhone" | Record NFR-02 NOT PROVEN again unless Virgo names an iPhone before T-FE-14 (A-205) | A-205 (awaiting Virgo confirmation) | accepted-risk | no |
| CH-16 | NFR-24 | completeness | "100,000 races that end at T with exactly one crossing" names no construction; a builder must guess the base speed and whether to filter | WI-01 AC-FE-18 slows the base to 60 s | No-crossing races: fixed base 60 s at the 30 s preset (fastest crossing 48 s). One-crossing races: fixed base equal to the 30 s preset divided by the calibrated 8-runner first-finish ratio, keeping only races that end at T with exactly one crossing until 100,000 are kept, and reporting the acceptance rate (A-199) | A-199 (awaiting Virgo confirmation) | accepted-risk | no |
| CH-17 | Rollout | value | A release flag would keep version 4 and version 5 side by side, doubling the trunk Virgo reads and the fairness proofs, for a game no user has yet | nothing deployed (handoff.md row 1 table: every WI "not launched") | No flag; the kill switch is revert and redeploy, and deploying `main` at `dd987aa` first gives that revert a real target (A-193) | A-193 (awaiting Virgo confirmation) | accepted-risk | no |

## 3. Lens scorecard

| Requirement | clarity | completeness | consistency | conflict | feasibility | value | simpler-alternative | edge-case | nfr | security-compliance |
|---|---|---|---|---|---|---|---|---|---|---|
| Story 6.1 Rules card to start line (FR-53, FR-55, FR-42, NFR-07) | clean | clean | clean | clean | clean | clean | clean | CH-09 | clean | clean |
| Story 6.2 Rule options and presets (FR-01, FR-02, FR-54, FR-66) | clean | clean (A-210 for FR-02's path) | clean | clean | clean | clean | clean | clean | clean | clean |
| Story 6.3 Countdown restart (FR-56, BR-08, A-140) | clean | clean | clean | clean | clean | clean | clean | CH-09 | clean | clean |
| Story 6.4 Race on (FR-67, FR-69, FR-70, FR-41) | clean | clean | clean | CH-13 | clean | clean | clean | CH-06, CH-07, CH-08 | clean | clean |
| Story 6.5 Pacing (FR-34, FR-66, NFR-13) | CH-01 | clean | clean | clean | CH-02, CH-03 | clean | clean | clean | clean | clean |
| Story 6.6 Three places (FR-68, BR-10, NFR-24, D20-3) | clean | CH-16 | clean | clean | clean | clean | clean | clean | clean | clean (R-001, R-003 hold) |
| Story 6.7 Race screen (FR-16, FR-17, FR-25, FR-52, FR-62, FR-63, NFR-18 to NFR-22) | clean | clean | CH-10 | clean | CH-04 | clean | clean | clean | CH-05, CH-15 | clean (R-016 textContent) |
| Story 6.8 FinalStretch and events (FR-51, FR-57, FR-61, D20-2) | CH-11 | clean | clean | clean | clean | clean | clean | clean | clean | clean |
| Story 6.9 Verification, Podium, Results (FR-58 to FR-60, NFR-23) | clean | clean | CH-12 | clean | clean | clean | clean | clean | clean | clean (R-002: no "official") |
| Story 6.10 Cancelled (FR-40, A-142, NFR-16) | clean | clean | clean | clean | clean | clean | clean | clean | clean | clean |
| Story 6.11 Microcopy (FR-64, NFR-14) | clean | clean | clean | clean | clean | clean | clean | clean | clean | clean |
| Tasks 6.a and 6.b | clean | clean | clean | clean | CH-03, CH-04 | clean | CH-14 | clean | CH-15 | clean |
| Rollout and slicing | clean | clean | clean | clean | clean | CH-17 | CH-14 | clean | clean | clean |

## 4. Definition of Ready scorecard

| # | Criterion | Status | Note |
|---|---|---|---|
| DoR-01 | INCOSE C1–C15 pass | met with assumptions | every blocking challenge is carried by an assumption awaiting Virgo |
| DoR-02 | Testable behaviour (EARS / Gherkin) | met | FR-51 to FR-70 are EARS; Stories 6.1 to 6.11 carry Given/When/Then |
| DoR-03 | Measurable NFRs | met with assumptions | NFR-19's exception threshold set by A-200 |
| DoR-04 | Glossary, one meaning per term | met | version 5 glossary; "participant" vs "người chơi" settled by A-159 |
| DoR-05 | No conflict with ADRs or invariants | met with assumptions | ADR-001 holds (pure core, injected time and seed) and is extended by ADR-005; ADR-003 holds (HTML text, 48-strip cap); CH-13 resolved by A-204 |
| DoR-06 | Data known at field level | met | D15 `runner_result`, `standings_at_stop`; Brief §6 adds the snapshot fields (A-197) |
| DoR-07 | Dependencies and owners named | met | engine, arena and shell are one FE lane; Virgo owns the 6.a and 6.b gates and the steering approvals |
| DoR-08 | Out of scope listed | met | NG-01 to NG-08; Epic-6 NOT list (sound, mobile layouts, all 200 drawn, new roles or art) |
| DoR-09 | Blocking challenges closed | met with assumptions | CH-01, CH-02, CH-04 to CH-07, CH-13 are accepted-risk through A-nn |

## 5. Requirement rewrites

No requirement text is rewritten: the assumptions sharpen how a requirement is built and tested, not what it asks. The two that read closest to a rewrite:

- **NFR-19 (A-200)**, proposed test text: "Over 3 seeded 200-runner races at the 60 s preset at 1920x1080, in ≥ 95% of RACING frames no two drawn figures overlap by more than 20% of the smaller box, the leader–followed pair excepted; no pair other than the leader and the followed runner ever overlaps by more than 50%; while the leader is followed, no pair does; while another runner is followed for the whole race (the harness test mode `find=5`; a product find lasts only 3 s), the leader–followed pair exceeds 50% in at most 1.1% of those frames (Virgo's "about 1%")."

```gherkin
Scenario: The leader and a found runner may meet, nobody else may stack
  Given three seeded 200-runner races at the 60 s preset at 1920x1080
  And the runner ranked 5th at 2 s after GO is followed for the whole race (harness find=5)
  When every RACING frame is measured
  Then no pair other than the leader and the followed runner overlaps by more than 50%
  And the leader and the followed runner overlap by more than 50% in at most 1.1% of those frames
```

- **FR-34 (A-194)**, proposed build note, not a change of text: "The factor is a frozen table of base crossing seconds per preset and anchor runner count, linear between anchors and presets, clamped to the 30 s and 300 s rows outside them."

```gherkin
Scenario: Pacing is one number per race
  Given a 90 s clock and 37 runners, neither a calibration anchor
  When the race is set up twice with different seeds and names
  Then both races use the same base crossing time for every runner
  And it lies between the values of the neighbouring anchors
```

## 6. Assumptions

| ID | Assumption | Accepted by |
|---|---|---|
| A-191 | Build order and gates: the engine tasks and Task 6.b first; the arena spike and Task 6.a on the paced engine; no later task before both gate messages | awaiting confirmation |
| A-192 | One work item, one merge, reviewed in three slices; the split is a decision for Virgo | awaiting confirmation |
| A-193 | No flag; the kill switch is revert and redeploy; deploy `dd987aa` first | awaiting confirmation |
| A-194 | The pacing table and its interpolation | awaiting confirmation |
| A-195 | Crossed runners keep moving in the engine | awaiting confirmation |
| A-196 | Crossed runners rank by crossing time ahead of the running | awaiting confirmation |
| A-197 | The engine's contract additions | awaiting confirmation |
| A-198 | `stopRace` after a winner | awaiting confirmation |
| A-199 | Test hooks and the 6.b constructions | awaiting confirmation |
| A-200 | NFR-19 thresholds, provisional until the 6.a gate | awaiting confirmation |
| A-201 | Find on the start line | awaiting confirmation |
| A-202 | No lead-change announcements after the winner | awaiting confirmation |
| A-203 | A timeout with no crossing still passes through a Finishing beat | awaiting confirmation |
| A-204 | `onFinishShown` follows FINISHED | awaiting confirmation |
| A-205 | Task 6.a devices, presets and pass bar | awaiting confirmation |
| A-206 | Skip to results: when it is offered and how it catches up | awaiting confirmation |
| A-210 | FR-02's only path to a non-preset clock | awaiting confirmation |
| A-211 | The restart runs as one shell step | awaiting confirmation |

The full text of every assumption, A-191 to A-216, is in the Brief §12; it is the one place they are defined.

## 7. Next step

READY-WITH-ASSUMPTIONS: hand off to the analysis, kept in ADR-005 section "Evaluation" (AR-WI-20261210-01) as ADR-002 to ADR-004 do. Virgo confirms or declines the assumptions at G0, with the Brief.
