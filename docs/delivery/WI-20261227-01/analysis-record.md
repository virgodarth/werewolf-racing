# AR-WI-20261227-01: Analysis record

**Analysis record:** AR-WI-20261227-01
**Work item:** WI-20261227-01
**Type:** feature
**Status:** complete
**Date:** 2026-12-27
**Readiness:** RR-WI-20261227-01-r1 (READY-WITH-ASSUMPTIONS)
**Inputs read:** `options.md`, `requirements-delta.md`, `src/arena/{arena,camera,scenery,journey,progress,draw}.ts`, ADR-003, ADR-014, `docs/steering/`

## 1. Header

The change draws runners further apart in races of 50 or more names and up to 180 s. Success: crowding at 60 s falls from 81 / 72 (Normal / New Year) to 60 / 50 or less, with the same result, order and run speed.

## 2. Context scan

**Stack detected:** Phaser 4.3.0, TypeScript 7.0.2, Vite 8.4.1, Vitest 5.1.2, Playwright 1.65.2 (`package.json`, 2026-12-27)
**Anchor match:** no: a Vite and Phaser browser game, no server or database
**Contexts touched:** the arena (`src/arena`); the engine is only read
**ADRs touched:** ADR-014 kept; ADR-018 new
**Related items:** WI-20261225-03 (slanted road for Normal, own branch)
**Prototype findings (2026-12-27, `a647a12f`):** the first on/off blend alternated between 1 and 0.96 each frame and shook the ground, raising sliding at 60 s from 5% to 12%; widening from the camera centre magnified pans, so the leader left its band at 30 s (94.6%). Both are fixed in `prototype/spread-a647a12f.ts.txt`

## 3. Frame

The camera holds the leader at 40% of the width, so 200 runners share a narrow strip while the right side is empty. In scope: where runners are drawn in a spread race, all three themes. Out of scope: NG-135 to NG-138. Constraints: a role, name or lane never affects the race (R-001); the engine keeps its own time and randomness out (R-003, R-004); one run speed at every clock (ADR-014). Assumptions, for Virgo: a followed runner keeps today's view (A-970); spreading starts at 50 names (A-971).

## 4. Drivers

| ID | Source | Stimulus | Artifact | Environment | Response | Measure |
|---|---|---|---|---|---|---|
| DRV-01 | Audience | A race with 200 names | Race area | 30 to 180 s | Runners stand apart | NFR-210 |
| DRV-02 | Audience | Runners move | Race area | Same | Few runners seem to slide back | NFR-211 |
| DRV-03 | Host | Any race | Result and order | Any | Same winner, places and order | NFR-212; 0 changed results |
| DRV-04 | Host | Any race | Run speed, frame rate | This Mac | Same as today | ±10% speed (ADR-014); median ≥ 55 fps, 1% low ≥ 45 |

## 5. Mode section: feature

| Field | Content |
|---|---|
| BA source | FR-27, FR-417 to FR-422, NFR-210 to NFR-213 |
| Actors and goals | Audience: tell runners apart. Host: same race, same result |
| Affected contexts | Arena only |
| Data impact | None |
| UI impact | Race area from Ready to Finishing |
| Rollout | No flag client; revert and redeploy |

## 6. Options

### OPT-0 Defer

Today's crowding stays: 81 / 72 (Normal / New Year) at 60 s.

### OPT-1 Spread the pack

Leader at 65%, wider gaps, smooth start. 55 / 45 at 60 s. Size S. No new input or dependency.

### OPT-2 Spread the pack, sprites 20% smaller

39 / 30 at 60 s without the smooth start, where OPT-1 gives 51 / 43. Not measured with it. Characters at 0.4x, below the 0.5x floor Virgo accepted. Size S.

### OPT-3 Closer camera for the first 6 s

77 / 68. Runs three times faster at the start, which undoes ADR-014 there. Size S.

## 7. Evaluation

| Criterion | Weight | OPT-0 | OPT-1 | OPT-2 | OPT-3 |
|---|---|---|---|---|---|
| DRV-01 crowding | 0.40 | 1: 81 / 72 | 4: 55 / 45 | 5: about 12 points below OPT-1, like for like | 2: 77 / 68 |
| DRV-02 motion | 0.25 | 5: no sliding | 4: at most 5% at 60 s, 11% at 30 s | 4: same rule, not measured | 3: a fast start |
| DRV-03 fairness | 0.20 | 5: untouched | 5: drawing only | 5: drawing only | 5: drawing only |
| DRV-04 speed and look | 0.15 | 5: today | 5: same speed; 59.9 fps before the smooth start | 2: small, uneven pixels | 1: breaks ADR-014 |
| **Weighted total** | **1.00** | 3.40 | 4.35 | 4.30 | 2.70 |

**Sensitivity:** OPT-2 is 0.05 behind and leads once crowding weighs a little more (about 0.45) at the cost of motion or fairness. Virgo saw both in pictures and chose OPT-1.

## 8. Recommendation

**Recommendation:** OPT-1. We accept that gaps look larger than they are, easing back from 85% and true from 97% of the course, that the leader stands at 65%, that 8 or 9 of 200 runners are off screen at times and that the last stretch stays crowded, because the pack becomes readable, the progress bar stays true and the finish is drawn true.
**Revisit when:** the slanted road merges, or 55% still looks crowded on the event screen.
**ADR:** ADR-018

## 9. Routing

| Need | Routed to | Why |
|---|---|---|
| none | | |

## 10. Open questions

1. Virgo: confirm A-970 and A-971 with the Brief (non-blocking)
