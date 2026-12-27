# SB-WI-20261227-01-v1: Solution brief

## 1. Header

**Brief:** SB-WI-20261227-01-v1
**Work item:** WI-20261227-01
**Type:** feature
**Version:** 1
**Status:** accepted
**G0 (Virgo, 2026-12-27):** accepted
**Risk tier:** trunk (the camera view is shared by the scenery, the progress bar and the arena; undone by a revert)
**Readiness:** RR-WI-20261227-01-r1 (READY-WITH-ASSUMPTIONS)
**ADR:** ADR-018
**Analysis record:** AR-WI-20261227-01
**Date:** 2026-12-27
**Source:** docs/discovery/werewolf-chase/wi-20261227-01/requirements-delta.md, no backlog item

## 2. Goal

In a race of 50 or more names and up to 180 s, the audience can tell the runners apart. **Done when:** with 200 names on a 60 s clock, crowding falls from 81% to 60% or less in Normal and Christmas and from 72% to 50% or less in New Year, with the same winner, order and run speed. Crowding is the share of runners on screen whose body box overlaps another's by more than half, averaged from 10% to 80% of the course. Christmas was not measured on its own; it uses Normal's rows, so its figures should match.

**What Virgo accepts:**

- The leader stands at 65% of the width instead of 40%.
- Gaps look larger than they are. They ease back from 85% of the course and are true from 97%.
- Up to 20 of 200 runners may be off the left edge at times (8 or 9 in the prototype).
- A few runners seem to slide back: at most 8% of those on screen, or 15% at 30 s (5% and 11% in the prototype).
- A runner you search for keeps today's view (A-970).
- Races under 50 names (A-971) or over 180 s don't change.
- The first seconds and the last stretch stay crowded.

## 3. Chosen approach

Option A with a smooth start. A new pure module, `spread.ts`, reads positions and returns two numbers a frame: where the leader stands (`at`) and how much wider to draw the gaps (`widen`). `View` gets an optional `at`, which the scenery and progress bar follow. Only the runners use `widen`.

**Figure: Only the runners are widened; scenery and progress bar follow `at`**

```mermaid
flowchart LR
    E["Engine snapshot"] -->|positions| C["CameraView"]
    E -->|positions| S["PackSpread (new)"]
    C -->|centre, span| S
    S -->|at| V["View"]
    C --> V
    V --> B["Scenery and progress bar"]
    V --> R["Runners"]
    S -->|widen| R
```

A throwaway prototype on `a647a12f` meets the limits for crowding, sliding, order and runners on screen (`evidence/figures-a647a12f.txt`; pictures `evidence/b-*.jpg`, today left, new right). An earlier version ran at 59.9 fps median (`options.md`). Run speed and replayed results are checked in the build.

## 4. Drivers

| ID | Scenario | Measure |
|---|---|---|
| DRV-01 | 200 names, 30 to 180 s: runners stand apart | NFR-210: crowding ≤ 60% Normal and ≤ 50% New Year at 60 to 180 s, ≤ 65% and ≤ 55% at 30 s. NFR-213: ≥ 180 of 200 on screen. Prototype: 55 / 45 at 60 s, 60 / 50 at 30 s, 191 on screen |
| DRV-02 | Nobody seems to run backwards | NFR-211: ≤ 8% sliding back faster than 10 px/s at 60 to 180 s, ≤ 15% at 30 s, up to 85% of the course |
| DRV-03 | Same result and order | NFR-212: 0 pairs out of order; 0 changed results |
| DRV-04 | Run speed and frame rate as today | ±10% speed; median ≥ 55 fps, 1% low ≥ 45 |

## 5. Lane split

| Lane | Skill | Scope in this WI | Acceptance criteria | Depends on | Artifacts expected |
|---|---|---|---|---|---|
| DB | dba-agent | not applicable: no data | — | — | — |
| BE | backend-principal-agent | not applicable: no server | — | — | — |
| FE | nextjs-principal-agent | The spread rule, the view field and their tests in `src/arena` | AC-FE-01 to AC-FE-08 | G0 | code, tests, figures |
| RV | nextjs-reviewer-agent | the diff | PASS; no open S1/S2 | FE | review envelope |
| QA | playwright-qa-agent | TC-01 to TC-06 on a local build, never the live site | all TC pass | G3 | run report |
| DC | technical-writer-agent | README's camera paragraph | AC-DC-01 | G3 | doc diff |

**Acceptance criteria:**

| AC | Statement | Check |
|---|---|---|
| AC-FE-01 | `atOf(view)` replaces `FOLLOW_AT` in `screenX`, `worldAt`, `planJourney`, `planProgress` and `TrackScroll`; a view without `at` gives today's output. `viewTarget` keeps `FOLLOW_AT`, so the zoom does not change. In a spread race the progress bar keeps true positions and its window marks the track the scenery shows (FR-423) | unit tests |
| AC-FE-02 | `PackSpread` implements FR-417 to FR-421 (exact factor in FR-418): 65% and widening, growth limit, ease from 85% to 97%, 400 ms switch (one frame under reduced motion); steady input gives steady output | `spread.test.ts` |
| AC-FE-03 | NFR-210 to NFR-213 and NFR-46 hold with the real engine and camera, seeds 1 to 3, at 30, 60, 90, 120 and 180 s | `spread.stat.test.ts` |
| AC-FE-04 | Under 50 names, over 180 s, on the Verification still and with the test hook `viewAt`: every x and the scenery equal today's; no scene record is recorded again | unit test; e2e scene hashes |
| AC-FE-05 | Run speed stays within ±10% of the 180 s speed at every clock up to 85% of the course, spread on | `speed.stat.test.ts` |
| AC-FE-06 | Seeded results equal the merge base; `src/engine` has no diff; `spread.ts` reads no role, name or lane | replay test; `git diff --exit-code` |
| AC-FE-07 | Key tags always show and tags never overlap in the existing 200-name checks; the `xShareInside` figure in `arena.ts` and the 35% to 45% checks use `atOf(view)` ± 5 points | e2e |
| AC-FE-08 | 200 names, 30 s, New Year, 1920 x 1080 on this Mac: median ≥ 55 fps, 1% low ≥ 45 | `tet-speed.spec.ts` |
| AC-DC-01 | README says where the leader stands and when gaps are widened | doc_audit.py exit 0 |

**Tasks:**

| Task | Lane | AC | Files or area | Proving command |
|---|---|---|---|---|
| T-FE-01 | FE | AC-FE-01 | `camera.ts`, `journey.ts`, `progress.ts`, `scenery.ts` | `pnpm vitest run src/arena` |
| T-FE-02 | FE | AC-FE-02 | `spread.ts`, `spread.test.ts` | `pnpm vitest run src/arena/spread.test.ts` |
| T-FE-03 | FE | AC-FE-04, AC-FE-06 | `arena.ts` | `pnpm typecheck && pnpm test` |
| T-FE-04 | FE | AC-FE-03, AC-FE-05 | `spread.stat.test.ts`, `speed.stat.test.ts` | `pnpm vitest run --config vitest.stat.config.ts src/arena` |
| T-FE-05 | FE | AC-FE-07 | `arena.ts` `xShareInside`, e2e checks that expect 40% with 50 or more names | `pnpm e2e` |
| T-FE-06 | FE | AC-FE-08 | none, a measurement | `pnpm e2e tet-speed` |

**Review focus:**

| **Lane** | Focus |
|---|---|
| FE | The on/off blend must hold still at 1: the prototype's first version alternated between 1 and 0.96 each frame and shook the ground (`analysis-record.md` §2). The leader changing hands during a 400 ms pan |

## 6. Data delta

**Migration intent:** additive (nothing stored)

```dbml
// No data change.
```

### Process delta

not applicable

## 7. API sketch

| Method | Path | Request | Response | Errors |
|---|---|---|---|---|
| none | internal only | `PackSpread.step({positions, leader, span, k, dt, follows, cut})` | `{at, widen}` | none |

## 8. UI states

| Screen or component | Loading | Empty | Error | Success |
|---|---|---|---|---|
| Race area | start line at 65% from Ready | under 50 names: today's view | unchanged | leader at 65%, pack across the track; today's view from 97% |

## 9. Test cases

TC-01 covers: AC-FE-01, AC-FE-02, AC-FE-03

```gherkin
Scenario: The pack spreads in a 60 s race
  Given 200 names and a 60 s clock
  When the leader is between 10% and 80% of the course
  Then the leader stands at 65% of the width, within 5 points
  And mean crowding is at most 60% in Normal and 50% in New Year
  And at most 8% of runners on screen slide back faster than 10 px/s, the first second included
  And at least 180 runners are on screen, all in true order
  And the progress bar shows each runner's true position
```

TC-02 covers: AC-FE-01, AC-FE-04

```gherkin
Scenario: Small and long races do not change
  Given 49 names on a 60 s clock, or 200 names on a 300 s clock
  When the race runs
  Then the followed runner stands at 40% and nothing is drawn differently
```

TC-03 covers: AC-FE-02, AC-FE-07

```gherkin
Scenario: The host finds a runner and returns to the leader
  Given a spread race
  When the host follows a runner at the back
  Then within 400 ms that runner stands at 40% with true gaps
  When the host follows the leader again
  Then the leader returns to 65% within 400 ms and the pack spreads smoothly
```

TC-06 covers: AC-FE-02, AC-FE-07

```gherkin
Scenario: The finish is drawn true
  Given a spread race
  When the leader goes from 85% to 97% of the course
  Then the leader moves smoothly from 65% to 40% of the width
  And from 97% every runner stands where today's view draws it
```

TC-04 covers: AC-FE-05, AC-FE-08

```gherkin
Scenario: The race looks as fast and runs as smoothly
  Given 200 names and a 30 s clock in New Year
  When the race runs
  Then run speed is within 10% of the 180 s speed until 85% of the course
  And the median is at least 55 fps and the 1% low at least 45
```

TC-05 covers: AC-FE-06, AC-DC-01

```gherkin
Scenario: The result does not change
  Given a seed, names and clock recorded before the change
  When the race runs again
  Then the winner and finishing order are the same
  And the README says where the leader stands and when gaps are widened
```

## 10. Risks and irreversible steps

| Risk | Likelihood | Impact | Mitigation | Owner |
|---|---|---|---|---|
| RK-178 A runner sits left of a 10% marker it has already passed | High | Low | The progress bar is true; gaps are true at the finish | Virgo accepts |
| RK-179 The Top 10 panel covers more of the scenery ahead, the finish line included | High | Low | The view is back at 40% before the finish | QA checks |
| RK-180 WI-20261225-03 also edits `arena.ts` | High | Medium | This merges first; that branch rebases, and its own Brief decides whether its road spreads | WI-20261225-03 |

**Irreversible steps needing human approval:** merge to `main`; push of `main`, which releases to the live site. Each needs Virgo's own yes.

**Trunk paths:** `src/arena/camera.ts`, `src/arena/spread.ts`, `src/arena/arena.ts`, `src/arena/scenery.ts`, `src/arena/journey.ts`, `src/arena/progress.ts`

### Rollout

**Flag:** none: the project has no flag client
**Kill switch:** set `SPREAD_FROM` to `Infinity` or revert, then redeploy
**Exposure steps:** local build → Virgo watches one race per theme → live
**Launch checks:** Virgo watches a 200-name, 60 s race on the event screen
**Flag cleanup:** n/a

## 11. Traceability

| Source (BA / DRV) | AC | TC |
|---|---|---|
| FR-27, FR-417, FR-418, FR-419, NFR-210, NFR-211, NFR-213, DRV-01, DRV-02 | AC-FE-02, AC-FE-03 | TC-01 |
| FR-421, NFR-46 | AC-FE-02, AC-FE-07 | TC-03 |
| FR-420 | AC-FE-02 | TC-06 |
| FR-422 | AC-FE-01, AC-FE-04 | TC-02 |
| FR-423 | AC-FE-01 | TC-01 |
| ADR-014, DRV-04 | AC-FE-05, AC-FE-08 | TC-04 |
| BR-81, NFR-212, DRV-03 | AC-FE-03, AC-FE-06, AC-DC-01 | TC-01, TC-05 |

## 12. Open questions and assumptions

1. A-970: a followed runner who is not the leader keeps today's view (non-blocking)
2. A-971: spreading starts at 50 names (non-blocking)
3. Phones were not checked; the rule is the same there (non-blocking)

### Implementation FAQ

| Q | Question | Answer | Status |
|---|---|---|---|
| Q-260 | What is deleted or cascades? | n/a: nothing is stored | answered |
| Q-261 | Which point do gaps widen from? | The leader: `x = screenX(leader + (pos − leader) × widen, view)`. From the camera centre, each pan is magnified and the leader leaves its band | answered |
| Q-262 | What are the constants? | `prototype/spread-a647a12f.ts.txt` holds the full rule. Treat it as the reference, not as reviewed code | answered |
| Q-263 | Why does `TrackScroll` change? | It adds up camera travel, so it must also subtract the change in `at × width`, or the ground texture drifts from the markers between 85% and 97% | answered |
| Q-264 | What if the host finds a runner before the start or in the last stretch? | Same rule: the blend goes to 0 in 400 ms; after 97% there is nothing to undo | answered |
| Q-265 | Which span does the progress bar's window show? | The scenery's, with `at` | answered |
| Q-266 | What if a scene record changes? | Stop: records use fewer than 50 names, so a change is a bug | answered |
| Q-267 | Who may see or change it? | n/a: no roles or settings; it is always on | answered |
| Q-268 | Does each theme need its own value? | No. One rule for all themes, no theme named in code (R-026) | answered |
