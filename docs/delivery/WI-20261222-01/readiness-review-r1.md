# RR-WI-20261222-01-r1: Readiness review, round 1

**Readiness review:** RR-WI-20261222-01-r1
**Work item:** WI-20261222-01
**Type:** feature
**Round:** 1
**Date:** 2026-12-22
**Documents reviewed:**
- `docs/discovery/werewolf-chase/wi-20261222-01/requirements-delta.md` (requirements version 12 delta, accepted by Virgo at P2 on 2026-12-22 with the recommended answers to Q-125, Q-128 to Q-131) and its observer report round 8 (3 Minor notes left for the Brief).
- `handoff.md` sections "Backlog left by WI-20261221-02" and "WI-20261222-01 shape".
- Code at `main` `ffc6dc5`: `src/arena/assets.ts`, `residency.ts`, `arena.ts`, `scenery-draw.ts`, `overlay.ts`, `journey-contrast.test.ts`; `src/styles/scene.ts`; `src/app/shell.ts`, `options.ts`, `screens/setup.ts`, `screens/podium.ts`; `e2e/journey-budget.spec.ts`, `app-perf.spec.ts`; `tools/art/code_pack.py`, `check_sprites.py`; `art/README.md`; `docs/steering/constraints.md`.

## 1. Verdict

**Readiness verdict:** READY-WITH-ASSUMPTIONS

Ten challenges, none blocking. Virgo should read three first, because they add a file or a check the delta does not name:

- Each theme folder gets an `index.json` listing its roles, so a role with no Christmas set falls back without a failed request (CH-02, A-556).
- "Normal draws exactly as before" becomes a measured check: canvas hashes of 7 views recorded at the merge base (CH-05, A-559).
- Stars and string lights never blink, in any motion setting; only the snow moves (CH-06, A-560).

## 2. Challenge log

| ID | Target | Lens | Counter-argument | Evidence | Proposed resolution | Asked of | Status | Blocking |
|---|---|---|---|---|---|---|---|---|
| CH-01 | FR-186 (observer m-01) | completeness | The followed runner's ring centre is filled with `COLOR.road`, outside `scenery-draw.ts`, so a snowy track would show a brown disc | `src/arena/arena.ts:536` | The ring centre reads the picked theme's `road` | lane | answered | no |
| CH-02 | FR-174, NFR-78 | edge-case | Until every role is drawn, each missing Christmas strip is a failed request (up to 780 at page load); Chrome logs each one as a console error, and the e2e specs that watch the console would fail | `assets.ts` `loadRole`; `e2e/qa-*.spec.ts` console listeners | The art lane writes `public/art/themes/<theme>/index.json`, the role ids moved after their gate; the loader fetches it first and loads unlisted roles straight from the normal set. A listed role whose strip fails still falls back (FR-174) | A-556 | accepted-risk | no |
| CH-03 | FR-175 | edge-case | A theme pick while the previous theme's preload is running lets late answers of the old theme land in the cache | `preloadArt` workers | A generation number: answers of an earlier pick are dropped; the store, failed set and arena textures are cleared on each pick | lane | answered | no |
| CH-04 | NFR-83 | feasibility | The base must be "recorded before the first code change", but no figure exists for `ffc6dc5`: the last record is `d06c358`, before WI-20261221-01's merge | `docs/delivery/WI-20261221-01/merge-base-js-d06c358.json` only | T-FE-01 builds the lane branch's merge-base in a scratch worktree and records it; the budget spec reads that file | lane | answered | no |
| CH-05 | FR-186 ("exactly as before") | nfr | No check says what "exactly" means, and the refactor routes every Normal colour through new code | `scenery-draw.ts` `COLOR`, `PAL` | Canvas sha256 of 7 fixed views (S1 to S5, bridge, finish) under reduced motion, recorded at the merge base; the head must match under Normal | A-559 | accepted-risk | no |
| CH-06 | FR-183, FR-184, NFR-86 | simpler-alternative | Twinkling stars and blinking lights need a motion path, a reduced-motion path and a test for each, inside a 10,240 B allowance | NFR-83; FR-97 | Stars and lights are always still; only the snow moves, and it stands still under reduced motion | A-560 | accepted-risk | no |
| CH-07 | FR-188, NFR-85 | clarity | "Every tag, chip and mark plate" mixes HTML plates and canvas plates; which canvas plates count is not listed | `overlay.ts` tags (HTML); `scenery-draw.ts:410,418,547`; `arena.ts:534` | HTML: tags, chips and the find-list rows get a 1 px `#C9C3EE` outline from one CSS rule keyed on a `data-rim` attribute. Canvas: marker posts, arch board plate and the ring's plate edge get a 1 px rim (FAQ Q-07) | lane | answered | no |
| CH-08 | NFR-80 | clarity | "0 lines naming christmas in `src/`" also catches CSS and file names | NFR-80 text | The check is `git grep -il christmas -- src` minus tests and `src/styles/themes.ts`; CSS keys on `data-rim`, never on a theme id | lane | answered | no |
| CH-09 | NFR-81 | nfr | "No new rows dated in the item's span" fails: WI-20261221-02 wrote rows dated 2026-12-22 today | `.forge/ledger.jsonl` (352 lines) | T-FE-01 records the line count at the start; the check is equal line count at the end | A-562 | accepted-risk | no |
| CH-10 | Backlog of WI-20261221-02 | conflict | Review findings RV-fe-1-01, 04, 06, 07 gate approving any further concept sheet; this item uses sheets | `handoff.md` "Backlog left by WI-20261221-02" | Not blocking: this item approves sprites drawn from the 75 sheets already approved and committed, and makes no sheet (NG-55) | lane | answered | no |

## 3. Lens scorecard

| Requirement | clarity | completeness | consistency | conflict | feasibility | value | simpler-alternative | edge-case | nfr | security-compliance |
|---|---|---|---|---|---|---|---|---|---|---|
| FR-170, FR-171, FR-172 | CH-08 | clean | clean | clean (R-016: in memory only) | clean | clean | clean | clean | clean | clean |
| FR-173 to FR-175 | clean | clean | clean | clean (R-011: one theme's strips, about 1 MB) | clean | clean | clean | CH-02, CH-03 | clean | clean |
| FR-176 to FR-181 | clean | clean | clean | CH-10 | clean (RK-60 accepted at P2, Q-130) | clean | clean | clean | CH-09 | clean (R-005, BR-30) |
| FR-182 to FR-187 | clean | CH-01 | clean | clean (R-019: no theme colour is #FFD23F) | clean | clean | CH-06 | clean | CH-05 | clean |
| FR-188, NFR-85 | CH-07 | clean | clean | clean | clean | clean | clean | clean | clean | clean |
| BR-29, NFR-82 | clean | clean | clean | clean (R-001, R-004) | clean | clean | clean | clean | clean | clean |
| NFR-76 to NFR-79, NFR-83 to NFR-86 | clean | clean | clean | clean | CH-04 | clean | clean | clean | CH-05 | clean |

## 4. Definition of Ready scorecard

| # | Criterion | Status | Note |
|---|---|---|---|
| DoR-01 | INCOSE C1–C15 pass | met | one testable statement per FR; observer round 8 passed |
| DoR-02 | Testable behaviour (EARS / Gherkin) | met | EARS FR-170 to FR-188; 9 scenarios |
| DoR-03 | Measurable NFRs | met | NFR-76 to NFR-86 carry numbers; CH-04, CH-05, CH-09 fix how three are measured |
| DoR-04 | Glossary, one meaning per term | met | delta §2 |
| DoR-05 | No conflict with ADRs or invariants | met | ADR-002 and ADR-007 extended by ADR-011; R-001, R-005, R-011, R-019 hold |
| DoR-06 | Data known at field level | met | theme entry fields in FR-172 and FR-186; nothing stored |
| DoR-07 | Dependencies and owners named | met | Virgo owns 4 gates; 75 sheets committed in `052418f` |
| DoR-08 | At least three non-goals | met | NG-53 to NG-60 |
| DoR-09 | Blocking challenges closed | met | none blocking |

## 5. Assumptions raised in this round

| ID | Assumption | Challenge |
|---|---|---|
| A-556 | Each theme folder holds `index.json`, the role ids moved after their gate; the loader loads only listed roles from it | CH-02 |
| A-559 | Normal is proven unchanged by canvas hashes of 7 views recorded at the merge base | CH-05 |
| A-560 | Stars and string lights are always still; only the snow moves | CH-06 |
| A-562 | NFR-81 is checked as an unchanged line count of `.forge/ledger.jsonl` from T-FE-01 to the end | CH-09 |
