# RR-WI-20261223-03-r1: Readiness review, round 1

**Readiness review:** RR-WI-20261223-03-r1
**Work item:** WI-20261223-03
**Type:** feature
**Round:** 1
**Date:** 2026-12-23
**Documents reviewed:**
- `docs/discovery/werewolf-chase/wi-20261223-03/requirements-delta.md` (requirements version 15 delta, accepted by Virgo at P2 on 2026-12-23) and its observer reports r2 to r7 (r7: PASS, 2 Minor, R7-01 and R7-02, settled here).
- `docs/discovery/werewolf-chase/wi-20261223-03/context-note.md` (Virgo's answers, binding).
- `docs/delivery/WI-20261223-01/solution-brief.md` and its branches `feat/WI-20261223-01-arena` at b3704fe and `feat/WI-20261223-01-screens` at 6b8f1ea (commits reviewed; later heads change no file of wave 1); `docs/delivery/WI-20261223-02/solution-brief.md`.
- Code at `main` `8f6256a`: the camera, arena, journey, decor, scenery and harness modules; options, strings, setup and flow; `pacing.ts` and its tests; the budget, hash, perf, setup and harness specs.

**Judged:** the 180 s run speed at every preset by scaling the camera (G-21; NFR-120: ±10% of the 180 s scroll rate from the gun to the leader at 85% of the course), the 600 s Marathon preset and its pacing row. Build rules and assumptions land in SB-WI-20261223-03-v1 (`docs/delivery/WI-20261223-03/solution-brief.md`); v13 below is WI-20261223-01.

## 1. Verdict

**Readiness verdict:** READY-WITH-ASSUMPTIONS

Nine challenges, none blocking. CH-01 and CH-05 are build rules; seven are `accepted-risk`, awaiting Virgo at G0. Three change the build:

- CH-03: the Verification still's `viewTarget` call scales by k too.
- CH-04: the replay proof is a merge-base record plus a test under `src/app/`.
- CH-07: wave 2 waits for v13's merge; a slip past 2026-12-26 goes to Virgo.

One departure from the delta: RK-102's capture moves from G0 to a look gate (CH-02).

## 2. Challenge log

| ID | Target | Lens | Counter-argument | Evidence | Proposed resolution | Asked of | Status | Blocking |
|---|---|---|---|---|---|---|---|---|
| CH-01 | FR-250, Task 13.c | edge-case | A test that only checks the `finalStretch` value comes from FR-250's function passes when the followed runner's position is fed instead of the leader's, and trips on the literal `false` of the Verification still | observer r7 R7-01; `arena.ts:414,419,431-432` | Behaviour test in the harness: 30 s, 200 runners, `find` on a back runner, flow FinalStretch set with the leader at 60% (the app's time trigger fires near 63% at 30 s): the span stays ≥ `MIN_SPAN` × 6 until the leader reaches 85%, then tightens. Only the follow call is tested (AC-FE-05) | strategist (build rule in the Brief) | answered | no |
| CH-02 | RK-102, Task 13.c | consistency | The RK-102 capture (at 30 s and 60 s the "Nước rút" panel shows before the camera tightens) needs the built FR-250 in the app, so it cannot exist at G0 | observer r7 R7-02 | RK-102 is stated to Virgo in words at G0; the capture is shown at a look gate before the merge with the 30 s and 600 s screenshots (A-727) | Virgo at G0 | accepted-risk | no |
| CH-03 | FR-241 | completeness | FR-241 names the follow camera only; the Verification still's target (`look === 'signal'`) would keep the 5% to 15% limits and frame a 30 s finish up to six times tighter than the race | `arena.ts:430-431` | Both `viewTarget` calls pass k; the still keeps `finalStretch: false` (A-722) | Virgo at G0 | accepted-risk | no |
| CH-04 | FR-242, NFR-124 | feasibility | NFR-124's "same winners and order in 100% of cases" for 30 to 300 s needs a comparison against the merge base, but NFR-124 allows engine test edits only at named lines | NFR-124; `src/engine/replay.test.ts` covers determinism, not cross-commit equality | T-FE-01 records winners and orders on the merge base to `seeded-results-base.json`; `src/app/replay-base.test.ts` compares (A-724) | Virgo at G0 | accepted-risk | no |
| CH-05 | NFR-121 | feasibility | The scene-hash capture hard-codes `clock=60` | `e2e/scene-hash.ts:15` | `scene-hash.ts` takes a clock argument; the 180 s record is written on the merge base (AC-FE-01) | strategist (build rule in the Brief) | answered | no |
| CH-06 | NFR-120 | clarity | The harness never sets FinalStretch, so is its browser check comparable with the app? | `harness.ts:37,203` `setFlow` only from the test | By FR-250 no camera tightens before the leader reaches 85%, so the gated window is the same with or without the flow. The Vitest runs 63 races up to 600 s × 200 runners, so it is a stat test (A-723) | Virgo at G0 | accepted-risk | no |
| CH-07 | §3a | conflict | `arena.ts`, `scenery-draw.ts`, `decor.ts`, `harness.ts`, `journey-budget.spec.ts`, `app-perf.spec.ts` change on `feat/WI-20261223-01-arena`; `screens/setup.ts`, `strings.ts`, `app-helpers.ts`, `app-setup.spec.ts` on `feat/WI-20261223-01-screens`; both unmerged | `git diff --stat main feat/WI-20261223-01-arena`, same for `-screens` | Wave 1 (engine row, camera, journey, baselines) from `main` at G0; wave 2 (everything else) after v13 is on `main`, with the JS/CSS base re-taken if the merge base moved; if v13 is dropped or not merged by 2026-12-26, the lane stops with NEEDS-DECISION. WI-20261223-02 (building on `feat/WI-20261223-02-code`, deploy 2026-12-30; edits `options.test.ts`, `app-setup.spec.ts`) is not waited for: whichever of the two merges second rebases and re-records (A-720) | Virgo at G0 | accepted-risk | no |
| CH-08 | FR-245, A-687 | edge-case | The calibration tool fits and prints all rows, so a careless paste nudges 30 to 300 s | `calibrate.stat.test.ts:25-45` | Run the tool unchanged (same seeds, same output for unchanged rows), paste only the 600 s row; a diff count proves 3 changed code lines in engine source (A-725) | Virgo at G0 | accepted-risk | no |
| CH-09 | NFR-122, RK-95 | nfr | At 30 s the span is 30% to 90% of the track, so many more of 200 runners are drawn | RK-95 | Measure first; no cap on k is built in advance. A miss returns NEEDS-DECISION with the figures (A-729) | Virgo at G0 | accepted-risk | no |

## 3. Lens scorecard

| Requirement | clarity | completeness | consistency | conflict | feasibility | value | simpler-alternative | edge-case | nfr | security-compliance |
|---|---|---|---|---|---|---|---|---|---|---|
| FR-240, FR-241 | clean | CH-03 | clean | CH-07 | clean | clean | clean | clean | clean | clean |
| FR-242, BR-45, NFR-124 | clean | clean | clean | clean | CH-04 | clean | clean | clean | clean | clean |
| FR-243, FR-244, FR-248 | clean | clean | clean | CH-07 | clean | clean | clean | clean | clean | clean |
| FR-245 | clean | clean | clean | clean | clean | clean | clean | CH-08 | clean | clean |
| FR-246, FR-247, FR-249 | clean | clean | clean | CH-07 | clean | clean | clean | clean | clean | clean |
| FR-250, RK-102 | clean | clean | CH-02 | CH-07 | clean | clean | clean | CH-01 | clean | clean |
| NFR-120, NFR-121 | CH-06 | clean | clean | clean | CH-05 | clean | clean | clean | clean | clean |
| NFR-122, NFR-123, NFR-125 | clean | clean | clean | CH-07 | clean | clean | clean | clean | CH-09 | clean |

## 4. Definition of Ready scorecard

| # | Criterion | Status | Note |
|---|---|---|---|
| DoR-01 | INCOSE C1–C15 pass | met with assumptions | not assessed against INCOSE by name; the ten lenses found no defect beyond CH-01 to CH-09 (the same basis RR-WI-20261223-01-r1 used); Virgo confirms or rejects at G0 |
| DoR-02 | Testable behaviour (EARS / Gherkin) | met | delta §4, §6 |
| DoR-03 | Measurable NFRs | met | NFR-120 to NFR-125 |
| DoR-04 | Glossary, one meaning per term | met | delta §2 |
| DoR-05 | No conflict with ADRs or invariants | met | engine untouched but one row; ADR-005 pacing kept; ADR-014 records the camera rule |
| DoR-06 | Data known at field level | met | `PRESETS`, `PRESET_SECONDS`, `RATIOS` row |
| DoR-07 | Dependencies and owners named | met | CH-07: merge order against WI-20261223-01 and WI-20261223-02 |
| DoR-08 | Out of scope listed | met | NG-80 to NG-86 |
| DoR-09 | Blocking challenges closed | met | none blocking |

## 5. Requirement rewrites

None to the delta's text. One departure from it: RK-102's 30 s capture moves from G0 to a look gate before the merge (CH-02, A-727), offered to Virgo at G0. CH-01 and CH-02 settle the requirements observer's two Minors (R7-01, R7-02) in `docs/delivery/WI-20261223-03/solution-brief.md`.

## 6. Assumptions

A-720 to A-730 are in SB-WI-20261223-03-v1, §12, awaiting confirmation at G0. New IDs start at A-720 because WI-20261223-02's Brief uses A-690 to A-714; its A-690 clashes with the delta's A-690 (leader position), which the Brief always means.

## 7. Next step

READY-WITH-ASSUMPTIONS. Virgo decides at G0: accept SB-WI-20261223-03-v1 and ADR-014; confirm A-720 to A-730; accept or reject RK-102 (at 30 s and 60 s the "Nước rút" panel shows before the camera tightens).

## 8. Proving commands fail on `main`

Run on `main` at `8f6256a`, 2026-12-23, after the r6 fixes, with `D=docs/delivery/WI-20261223-03`. Each command was run up to its first `pnpm build`; for AC-FE-10 to AC-FE-13 and AC-DC-01, whose Playwright or perf runs were skipped, the file or grep check named here was run instead. Non-zero means the AC cannot pass with nothing built.

| AC | Part run on `main` | Exit |
|---|---|---|
| AC-FE-01 | `ls $D/merge-base-js-*.json …` | 1 |
| AC-FE-02 | engine diff count `-eq 3` | 1 |
| AC-FE-03 | `grep -q 'AC-FE-03: span limits scale with k' src/arena/camera.test.ts && vitest …` | 1 |
| AC-FE-04 | `grep -q 'AC-FE-04: blend and label switch scale with k' src/arena/journey.test.ts && …` | 1 |
| AC-FE-05 | `grep -q 'AC-FE-05: arena.ts passes k to shownLabel' src/arena/journey.test.ts && …` | 1 |
| AC-FE-06 | `grep -qE 'PRESETS = \[30, 60, 90, 120, 180, 300, 600\]' src/app/options.ts && …` | 1 |
| AC-FE-07 | `vitest run --config vitest.stat.config.ts src/arena/speed.stat.test.ts` (no such file) | 1 |
| AC-FE-08 | `grep -q 'scene-hashes-180' e2e/theme-landscape.spec.ts` | 1 |
| AC-FE-09 | `grep -q 'WI-20261223-03' e2e/journey-budget.spec.ts` | 1 |
| AC-FE-10 | `test -s $D/perf/overlap.md` | 1 |
| AC-FE-11 | `grep -q '200 runners at the 600 s preset' $D/perf/frame-rate-600.md` | 2 |
| AC-FE-12 | `test -f e2e/same-speed.spec.ts` | 1 |
| AC-FE-13 | `test -s $D/look-gate.md` | 1 |
| AC-FE-14 | `test -s $D/rerecord.md && …` | 1 |
| AC-DC-01 | `grep -q 'ADR-014' README.md && grep -q 'Marathon' README.md` | 1 |
