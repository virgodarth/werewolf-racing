# ADR-005: Race timing model: run-on, three places and pacing in the engine

**Status:** proposed
**Date:** 2026-12-10
**Decision-makers:** Virgo (at G0 of WI-20261210-01, and at the Task 6.b and Task 6.a gates) · **Consulted:** solution-strategist-agent · **Informed:** delivery-orchestrator, the WI-20261210-01 lanes, WI-20261204-05
**Work item:** WI-20261210-01 · **Analysis record:** kept in this ADR, section "Evaluation" (as ADR-002 to ADR-004 do; no separate file) · **Readiness:** RR-WI-20261210-01-r1 (READY-WITH-ASSUMPTIONS)

> In the context of MA SÓI RACE's proven race engine, facing Virgo's version 5 timing model (the race runs on after the winner, three places with a fair random fill only when time runs out, the first finish paced to 90% of the clock, and a skip once the places are decided), we decided to extend the pure core in place, with places in a new pure module, pacing from a frozen table keyed by clock and runner count, and one new facade command, delivered in one work item with no flag and gated by the fairness runs, and neglected a second engine behind a build flag, closed-loop pacing and an engine-first split, to achieve one engine path whose fairness is proven before any screen is built on it, accepting a calibration table to keep in step with the movement constants and one large merge read in three slices.

## Context and problem statement

ADR-001 made the engine a pure core behind one `Game` facade, with time and seed passed in. Version 4 of that engine stops at the first crossing (`game.ts` `simulate`), runs at a fixed base of 20 s whatever the clock (A-36), and draws one timeout pick. Version 5 of the requirements (FR-34, FR-67 to FR-70, D20-3, BR-10) changes all three, and Virgo set the tier to trunk (handoff.md, row 12). The screens that show the result (Verification, Podium, Final results) cannot exist without it. The question is where the new rules live, how pacing is computed, and how the change is delivered without weakening the fairness that WI-01 proved.

## Decision drivers

- DRV-01 fairness: chi-square p > 0.01 per check for the winner and places 2 and 3 (NFR-05) and for every random fill (NFR-24); exactly one winner and min(3, N) places in 100% of 10,000 races (NFR-04)
- DRV-02 pacing: first finish within 85% to 95% of the clock in ≥ 90% of races for 8 and 200 runners, 80% to 100% for 1 and 7, median 88% to 92% (NFR-13)
- DRV-03 frame rate with the new screen: median ≥ 55 fps, 1% low ≥ 45 fps on the reference laptop (NFR-01), proven before the bulk build
- DRV-04 the room sees the spectator-first screen and the full flow (NFR-18 to NFR-21, NFR-07)
- DRV-05 replay: same seed, same deal, positions, crossing times and places over 1,000 seeds
- DRV-06 cost of change: one engine path, no new dependency, at most ten trunk files to read

## Considered options

- OPT-0 Defer
- OPT-1 Extend the core in place, one work item, no flag
- OPT-2 A second engine beside version 4, behind a build-time flag
- OPT-3 Extend the core in place, split into an engine-first work item and a screens work item

Pacing was decided inside OPT-1 between three variants: P-1 a frozen table per preset and anchor runner count (chosen), P-2 one constant per runner count, P-3 closed-loop pacing during the race.

## Decision outcome

Chosen option: "OPT-1 Extend the core in place, one work item, no flag", with pacing variant P-1, because it keeps one engine path (DRV-06), lets the fairness runs gate the build before any screen depends on the engine (DRV-01), and needs no flag where nothing is deployed. It scores 4.00 against 3.85 for OPT-3; the lead is sensitive (see "Evaluation").

How it works:

1. **Run-on.** `simulate` no longer returns at the deciding step. D20-1 still records the winner once; the race stays in RACING, every later crossing keeps its interpolated time, and D20-3 ends the race in the step where every runner has crossed or the step end reaches T. Crossed runners keep moving, so the movement stream draws the same values whoever has crossed (A-195).
2. **Places.** A new pure `places.ts` implements D20-3: places 1 to P from crossings in time order, exact ties by the tie-break stream; at T, each open place in place order goes to `nextInt(timeout, m)` over the m runners not yet placed, indexed in lane order (A-141). With no crossing the first draw is version 4's timeout pick, so that rule is unchanged. It imports no role code.
3. **Pacing.** A new pure `pacing.ts` returns the base crossing seconds for a clock and a runner count from a frozen table (P-1, A-194), using only `+ - * /` and comparisons so replay is identical across browsers. `createGame` keeps one parameter and applies it at `confirmSetup` and `restart`; only `testing.ts` can replace it with a fixed base (A-199).
4. **Contract.** The facade gains `skipToResults(nowMs)`; the event list gains `places`; the snapshot gains `places`, `finishedCount`, `decidingPositions` and per-runner flags (A-197). `stopRace` refuses once a winner is recorded (A-198). `index.ts`'s runtime exports stay `createGame` and `validateRegistry`.
5. **Delivery.** Task 6.b (`pnpm test:stat`) runs on the changed engine before any screen task, and Virgo decides at its gate (A-191).

**Figure: one engine path; the race runs on in RACING and D20-3 ends it**

```mermaid
flowchart LR
    RS["confirmSetup / restart: base = pacing(clock, N)"] --> ST["stepRace: movement stream, all lanes"]
    ST --> W{"D20-1: winner recorded?"}
    W -->|"first crossing or T"| REC["record winner, keep RACING"]
    W -->|"already recorded"| P
    REC --> P{"D20-3: all crossed or step end at T?"}
    P -->|"no"| ST
    P -->|"yes"| FILL["places.ts: places 1 to P, timeout stream for open places at T; DNF the rest"]
    SK["skipToResults(nowMs): only once P places crossed"] --> FILL2["DNF the rest, no draw"]
    FILL --> FIN["FINISHED, places event"]
    FILL2 --> FIN
```

### Consequences

- Good, because fairness, replay and the one-winner rule stay testable headless in Node, as ADR-001 intended; the new rules add draws only to the tie-break and timeout streams, after the winner, so the movement stream and the winner rule of version 4 are untouched.
- Good, because the pacing factor is one number per race, the same for every runner, from the clock and the runner count only (FR-34, BR-09).
- Bad, because the table must be regenerated whenever a movement constant in `race.ts` changes; a stale table fails NFR-13 rather than unfairness, but it fails it.
- Bad, because four version 4 behaviours change for callers: FINISHED comes at the last crossing or T, `remainingMs` keeps falling after the winner, ranking order puts placed runners first, and `stopRace` refuses after a winner. The arena and the shell change in the same work item to match.
- Neutral, because ADR-001's decision stands: this ADR extends it. ADR-001's DRV-01 grows from one winner to one winner and P places, and its confirmation's fixed-timing test (WI-01 AC-FE-19) gives way to the pacing tests.

### Confirmation

- Unit tests per module: `places.test.ts` (D20-3 rows, ties, k = 0 equal to version 4's draw), `pacing.test.ts` (one value per race, interpolation, clamps, a non-anchor count), `race-on.test.ts`, `skip.test.ts`, `stop.test.ts`, `leaderboard.test.ts`, `replay.test.ts`.
- `pnpm test:stat`: NFR-04, NFR-05, NFR-13 and NFR-24, the Task 6.b gate, before any screen task.
- `boundary.test.ts`: the new files are shipped engine files under the time-and-entropy scanner and the no-role-import rule; `createGame.length` stays 1.
- A trunk review with break-it passes on the engine slice; Virgo reads the engine trunk files before the merge.

## Pros and cons of the options

### OPT-0 Defer

- Good, because nothing changes in a proven engine.
- Bad, because there are no places 2 and 3, no pacing, and none of Epic-6 reaches the room.

### OPT-1 Extend the core in place, one work item, no flag

- Good, because there is one engine and one shell to prove, read and keep.
- Good, because both proofs gate the bulk build, as Task 3.a did for WI-02.
- Bad, because one large merge; the review runs in three slices and Virgo reads ten trunk files at once.

### OPT-2 A second engine beside version 4, behind a build-time flag

- Good, because version 4 could be switched back on without a revert.
- Bad, because two state machines, two shells and two fairness suites live in the trunk, and the flag sits in the engine path, for a game no user has yet.

### OPT-3 Extend the core in place, split into two work items

- Good, because the engine merges and is read on its own.
- Bad, because main's version 4 app cannot run on the version 5 engine unchanged: the arena's `onFinishShown` answers the `winner` event, `celebrationStarted` then arrives in RACING, is ignored and never repeats (RR CH-13). The engine item must patch the old screens, and main shows defeat on runners still running until the second merge.
- Bad, because it needs two Briefs, two G0 and two G4 cycles.

### Pacing variants inside OPT-1

- P-1 frozen table per preset and anchor runner count: Good, because the measured ratio of first finish to base depends on both the clock and N (0.94 at base 20 s and 0.98 at base 270 s for 200 runners, `pacing-spread-check.mjs`); Bad, because about 100 constants must be regenerated with the movement.
- P-2 one constant per runner count: Good, because it is smaller; Bad, because the clock dependence above moves the median by up to 4 points between presets, against NFR-13's 88% to 92% median band.
- P-3 closed-loop pacing: Bad, because the factor would depend on positions during the race, against FR-34's "derived only from the race clock and the runner count".

## Evaluation

This section is the analysis record for WI-20261210-01 (AR-WI-20261210-01).

**Context scan (2026-12-10, `dd987aa`).** TypeScript 7.0.2, Vite 8.4.1, Vitest 5.1.2, `@playwright/test` 1.65.2, Phaser 4.2.1, pnpm 12.6.0 (`package.json`); no flag client, no server. `game.ts` stops at the deciding step and freezes `remainingMs` at the winner; `race.ts` moves every runner every step and redraws targets for all lanes every 30 steps; `winner.ts` draws one timeout pick; `leaderboard.ts` ranks `top10` by position only; `arena.ts` calls `onFinishShown` 1,500 ms after the `winner` event and `shell.ts` answers with `celebrationStarted()`; `boundary.test.ts` lists the shipped engine files and pins `index.ts` and `game.ts` exports. Steering R-017 to R-020 (SR-1 to SR-4) are drafted with status `ready`, not active. Nothing is deployed. Estimated on a re-implementation of the movement (a different random generator; numbers indicative, not the engine's own; Task 6.b measures the engine) (`docs/delivery/WI-20261210-01/pacing-spread-check.mjs`): the 90% target is reachable in every NFR-13 cell; the median top-10 spread at 80% of the track falls from 2.01% unpaced to 1.25% at the 60 s preset and 0.60% at 300 s; a 200-runner race to the first finish at the 300 s preset costs about 11 ms in Node.

**Frame.** Problem: one prize where Virgo has three, a race that ends about 19 s after GO at every clock, and a screen the review scored 6.5/10. In scope: Epic-6 (Tasks 6.a, 6.b; Stories 6.1 to 6.11). Out of scope: sound and phone layouts (Epic-5), drawing all 200 runners (NG-08), new art, approving SR-1 to SR-4, deploying. Constraints: C-01, R-001, R-003, R-004, R-010, R-011, R-015, R-016, no new dependency. Assumptions: A-191 to A-216 (Brief §12).

**Drivers as six-part scenarios:**

| ID | Source | Stimulus | Artifact | Environment | Response | Measure |
|---|---|---|---|---|---|---|
| DRV-01 | G-02, G-03, NFR-04, NFR-05, NFR-24 | 100,000 seeded 8-runner races; slowed timeout builds | engine | `pnpm test:stat` | winner and places independent of lane and role | p > 0.01 per check (one rerun, A-166); 100% one winner and min(3, N) places |
| DRV-02 | FR-34, NFR-13 | 10,000 races per preset and runner count | pacing | Node | first finish near 90% | the NFR-13 windows and median band |
| DRV-03 | NFR-01, NFR-02 | a 200-runner race with tags, rows and scenery | arena | M4 Pro, Chrome, 1920x1080; iPhone if named | smooth animation | median ≥ 55, 1% low ≥ 45; phone ≥ 30 or NOT PROVEN |
| DRV-04 | NFR-07, NFR-18 to NFR-21 | a race from paste to Final results | race screen and shell | 1280x720 and 1920x1080 | readable, quick | race area ≥ 75%; A-200; 0 tag collisions; ≤ 5 actions |
| DRV-05 | FR-33 | the same seed twice, and a countdown restart | engine and shell | Node | identical race | 0 differences over 1,000 seeds |
| DRV-06 | cost of change | the next change to the race | repository | after merge | one path | 0 new dependencies; ≤ 10 trunk files |

**Mode: feature.**

| Field | Content |
|---|---|
| BA source | discovery-package.md v5: Epic-6, Tasks 6.a and 6.b, Stories 6.1 to 6.11, UC-01 to UC-06, UC-11 to UC-13, D19, D20-1 to D20-3; design-spec.md v3, direction B |
| Actors and goals | Host (AG-01 to AG-03, AG-05, AG-10 to AG-13), spectators (AG-06); no actor added |
| Affected contexts | Race (core) gains run-on, places and pacing; Race Spectacle (core) gains flow states over the engine states. Race → Spectacle stays published language and conformist; the language grows by one command, one event and four snapshot fields (Brief A-197). No new cross-context dependency |
| Data impact | in memory only: snapshot additions and the shell's rule options (Brief §6); nothing persisted (A-11) |
| UI impact | Rules card, Setup, Reveal, start line, countdown with restart, Racing, FinalStretch, Finishing, Verification, Podium, Final results, Cancelled and standings; the version 4 Winner screen goes (Brief §8) |
| Rollout | no flag: nothing is deployed and there is no flag client; kill switch is revert and redeploy; no migration (Brief §10) |

**Security lens (OWASP Top 10:2025).** No access control, authentication, cryptography or supply-chain change: no package is added and nothing leaves the browser. Touched: A05 Injection (participant names reach new DOM nodes, tags, banner, Podium, Final results; mitigated by R-016, `textContent` only, checked by `seam.test.ts`); A08 Software or Data Integrity Failures, read here as result integrity (a place or a pick influenced by anything but crossings and the seed; mitigated by R-001, R-003, the stat gate and break-it review); A10 Mishandling of Exceptional Conditions (a stop, skip or restart racing a finish, a hidden-tab catch-up; mitigated by Brief A-198, A-206, A-211 and FAQ Q-02 to Q-07). Every option shares these; none is a score differentiator except through DRV-01.

**Matrix.** Weights were set before scoring. Fairness and delivered requirements weigh most: the first is the promise to the room, the second is what Virgo accepted at P2 and P3.

| Criterion | Weight | OPT-0 | OPT-1 | OPT-2 | OPT-3 |
|---|---|---|---|---|---|
| DRV-01 fairness proven before merge | 0.20 | 3: version 4's proof stands, but places 2 and 3 do not exist | 4: the Task 6.b gate comes before the bulk build; break-it review on the engine slice | 3: two engines to prove and keep proven; the flag sits in the engine path | 4: the same proof and engine review, merged alone |
| DRV-02 pacing window | 0.10 | 1: none; first finish about 19 s at every clock | 4: calibrated table, NFR-13 gate | 4: as OPT-1 | 4: as OPT-1 |
| DRV-03 frame-rate risk retired early | 0.15 | 3: proven at 120.5 fps without tags; nothing improved | 4: Task 6.a gate before the bulk build | 4: as OPT-1 | 4: Task 6.a first in the second item |
| DRV-04 requirements delivered | 0.20 | 1: none of Epic-6 | 5: all of Epic-6 at one launch | 5: all, behind the flag | 5: all, after the second merge |
| DRV-06 cost of change | 0.15 | 5: nothing added | 4: one path; the table follows the movement constants | 2: two state machines and two shells until a cleanup item | 3: throwaway patches to the version 4 screens between merges |
| Review and reversibility | 0.10 | 5: nothing to review | 3: one merge read in three slices, ten trunk files, one revert | 2: more trunk to read; a flag inside the engine | 4: two merges of about five trunk files each |
| Delivery effort and time to launch | 0.10 | 5: none | 3: XL, one run, one launch | 2: XL plus flag plumbing and a double test matrix | 2: two runs, two G0 and G4 cycles |
| **Weighted total** | **1.00** | **3.10** | **4.00** | **3.30** | **3.85** |

DRV-05 is not a column: every building option meets it with the same replay test.

**Sensitivity:** OPT-1 leads OPT-3 by 0.15, under 0.3, so the choice is sensitive. Moving 0.08 of weight from delivery effort to review and reversibility (effort 0.02, review 0.18) makes OPT-3 win (OPT-3 4.01, OPT-1 4.00): OPT-1 scores 3 on both, so it loses nothing, while OPT-3 gains 2 points per unit moved. That is Virgo's call: one launch with one approval cycle, or two smaller human reads. OPT-2 trails because a flag protects no live user here.

**Recommendation:** OPT-1 with P-1. We accept one large merge read in three slices, ten trunk files and a pacing table tied to the movement constants, because the engine change shows nowhere until the arena and shell land, an engine-first merge breaks main's version 4 app (RR CH-13), and nothing is deployed that a flag could protect.

**Routing:** none. No new technology, database, process engine or mobile app.

## More information

- Revisit when Virgo prefers the split (Brief §12 question 1); when Task 6.b cannot hold NFR-13 for 1 to 7 runners (R-12); when a movement constant in `race.ts` changes (recalibrate the table); or when a second consumer needs push events (ADR-001's own revisit condition).
- Related: ADR-001 (extended, not superseded), ADR-003 (holds: HTML text, at most 48 resident strips; canvas tags only under R-020 and a new Brief version), ADR-004 (holds, except that the screen now comes from the engine state plus the app's flow state, A-137).
- Brief: `docs/delivery/WI-20261210-01/solution-brief.md`; readiness: `readiness-review-r1.md` in the same folder.
