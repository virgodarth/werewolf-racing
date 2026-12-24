# RR-WI-20261223-01-r1: Readiness review, round 1

**Readiness review:** RR-WI-20261223-01-r1
**Work item:** WI-20261223-01
**Type:** feature
**Round:** 1
**Date:** 2026-12-23
**Documents reviewed:**
- `docs/discovery/werewolf-chase/wi-20261223-01/requirements-delta.md` (requirements version 13 delta, accepted by Virgo at P2 on 2026-12-23 with the recommended answers to Q-132, Q-133, Q-134) and its observer report round 5 (PASS, 2 Minor left for the design check).
- `docs/discovery/werewolf-chase/handoff.md`, section "WI-20261223-01 shape" and the P2 entry.
- `docs/delivery/WI-20261222-01/`: `solution-brief.md` v2, `delivery-report.md`, `launch.md`, `run-ledger.md`; ADR-007, ADR-011.
- Code at `main` `8f6256a`: `src/styles/themes.ts`, `src/arena/decor.ts`, `scenery-draw.ts`, `arena.ts`, `overlay.ts`; `src/app/shell.ts`, `dom.ts`, `strings.ts`, `screens/setup.ts`, `podium.ts`, `results.ts`, `arena.ts`, `reveal.ts`, `cancelled.ts`; `e2e/app-helpers.ts`, `journey-budget.spec.ts`, `scene-hash.ts`, `theme-landscape.spec.ts`; `package.json`; `docs/steering/constraints.md`.

**Judged:** the Christmas full suite (G-18): sleigh, Christmas Eve sky, greetings, props, setup, podium and results décor, and wording, each switched alone; merge by 2026-12-24 (Q-134).

## 1. Verdict

**Readiness verdict:** READY-WITH-ASSUMPTIONS

Ten challenges, none blocking. Three change what the lanes build, so read them first:

- Christmas is the default and `wording` renames three button labels and two titles that the e2e suite finds by exact name (about 10 specs and `app-helpers.ts`; the lane recounts). Matchers are built from the strings table and the theme entries, so the suite passes with wording on or off (CH-01, A-604).
- `new_race` is also on the arena bar, Reveal and Cancelled, which keep their words (A-575). The override reaches only the three screens (CH-02, A-601).
- NFR-92 asks for axe, which the repository does not have. One dev-only dependency is added (CH-07, A-603, Q-150).

## 2. Challenge log

| ID | Target | Lens | Counter-argument | Evidence | Proposed resolution | Asked of | Status | Blocking |
|---|---|---|---|---|---|---|---|---|
| CH-01 | FR-201, NFR-94 | edge-case | Christmas is the default, so the new words break every spec that finds Deal, Race again, New race or a title by its Normal name | `e2e/app-helpers.ts:34` `dealButton` `^(Chia vai\|Deal the roles)$`; name matches in `app-cycles`, `app-language`, `app-results`, `app-setup`, `app-start`, `app-stop`, `audio-file`, `audio-music`, `toggles-race-only` | `e2e/app-helpers.ts` builds each matcher from `strings.ts` plus every theme's override for that key; the specs use it (A-604) | Virgo at G0 | open | no |
| CH-02 | FR-201, A-575 | consistency | `new_race` is bound on 5 screens; overriding it in `ctx.strings` would reword the arena bar, Reveal and Cancelled | `screens/arena.ts:49`, `reveal.ts:53`, `cancelled.ts:31` | The shell passes setup, podium and results a worded copy through their existing `setLang`; the other screens keep `ctx.strings`. A test reads "New race" on the arena bar under Christmas (A-601) | Virgo at G0 | open | no |
| CH-03 | NFR-87 | feasibility | The Normal screen hashes must be taken at a merge base whose default is Christmas, through a race to the podium | `themes.ts` `isDefault`; `seed.ts` `?seed=` | The capture picks Normal in `#setup-theme` (present at 8f6256a), seeds with `?seed=`, skips to the podium; it captures twice and records only when both agree; a region that changes on its own is masked and named in the record (A-611) | Virgo at G0 | open | no |
| CH-04 | NFR-87, FR-198 | edge-case | A greeting line or décor element kept hidden in the DOM under Normal can still move layout (a `hidden` element under a `display` rule) | `app.css` stage rules | Greeting and décor elements exist only while their part is on; under Normal the DOM is as at 8f6256a (A-602) | Virgo at G0 | open | no |
| CH-05 | FR-189, BR-31 | conflict | The sleigh breaks BR-16 and ADR-007 (scenery by course position only) | ADR-007; BR-16 | Accepted by Virgo at P2 as BR-31; recorded as ADR-012 so the next change sees it. Elapsed time reaches `drawScenery` as one number, null outside RACING | Virgo (P2, BR-31) | answered | no |
| CH-06 | NFR-96 | completeness | The 90% floor and the 0-overlap rule need figure, tag, chip, mark and panel boxes per 100 ms sample; the trace has none of them | `arena.ts` trace fields | The arena trace adds `greetings` (box, board on screen, clear of panels, hidden) and `sleigh`; the hide rule is a pure function with a unit test (A-607); NFR-96 is sampled in the arena harness, a stated departure from "in the frame-rate run" because the app page exposes no trace (A-612, for Virgo at G0) | Virgo at G0 | open | no |
| CH-07 | NFR-92 | feasibility | "axe reports 0 colour-contrast violations", but no axe package is installed | `package.json` devDependencies | Add `@axe-core/playwright` as a devDependency (0 bytes in `dist/`); the fork is Q-150 (A-603) | Virgo at G0 | open | no |
| CH-08 | FR-198 to FR-200 | completeness | Screen décor and greeting placement wait on the design spec, not yet written | delta §6 | Arena parts, wording and greeting lines build from the delta; décor tasks start after P3 and ship off without it (A-600, A-610) | Virgo at G0 | open | no |
| CH-09 | BR-33 | security-compliance | A red-nosed lead reindeer reads as Rudolph, a trademarked character | BR-33 | No glowing red nose, no named reindeer (A-609) | Virgo at G0 | open | no |
| CH-10 | NFR-90 | clarity | The JS base names 965105f; main is at 8f6256a | `git diff --stat 965105f 8f6256a -- src e2e package.json` is empty | T-FE-01 records the base at the merge base; if it differs from 473,936 B the spec uses the smaller figure and the record says so (A-606) | Virgo at G0 | open | no |

## 3. Lens scorecard

| Requirement | clarity | completeness | consistency | conflict | feasibility | value | simpler-alternative | edge-case | nfr | security-compliance |
|---|---|---|---|---|---|---|---|---|---|---|
| FR-189, FR-190, FR-197, BR-31 | clean | clean | clean | CH-05 | clean | clean | clean | clean | clean | clean |
| FR-191, FR-192, FR-195, FR-196 | clean | clean | clean | clean | clean | clean | clean | clean | clean | clean |
| BR-33 | clean | clean | clean | clean | clean | clean | clean | clean | clean | CH-09 |
| FR-193, FR-194, NFR-96 | clean | CH-06 | clean | clean | clean | clean | clean | clean | clean | clean |
| FR-198 to FR-203 | clean | CH-08 | clean | clean | clean | clean | clean | CH-04 | clean | clean |
| FR-201, BR-32, NFR-94 | clean | clean | CH-02 | clean | clean | clean | clean | CH-01 | clean | clean |
| FR-204, FR-205, NFR-97 | clean | clean | clean | clean | clean | clean | clean | clean | clean | clean |
| NFR-87, NFR-88 | clean | clean | clean | clean | CH-03 | clean | clean | clean | clean | clean |
| NFR-89 to NFR-93, NFR-95 | CH-10 | clean | clean | clean | CH-07 | clean | clean | clean | clean | clean |

## 4. Definition of Ready scorecard

| # | Criterion | Status | Note |
|---|---|---|---|
| DoR-01 | INCOSE C1–C15 pass | met with assumptions | not assessed against INCOSE by name; this review's clarity, consistency and completeness lenses found no defect beyond CH-01 to CH-10 |
| DoR-02 | Testable behaviour (EARS / Gherkin) | met | delta §4, §6 |
| DoR-03 | Measurable NFRs | met | NFR-87 to NFR-97; CH-06 names the samples |
| DoR-04 | Glossary, one meaning per term | met | delta §2 |
| DoR-05 | No conflict with ADRs or invariants | met | CH-05: BR-31 accepted; ADR-012 records it |
| DoR-06 | Data known at field level | met | the theme entry's fields, Brief §6 |
| DoR-07 | Dependencies and owners named | met | design spec at P3 for décor (CH-08) |
| DoR-08 | Out of scope listed | met | NG-61 to NG-67 |
| DoR-09 | Blocking challenges closed | met | none blocking |

## 5. Requirement rewrites

None. Each resolution is a build rule carried in the Brief's ACs and FAQ, except one change of method: NFR-96 is sampled in the arena harness, not the frame-rate run (A-612), offered to Virgo at G0.

## 6. Assumptions

A-600 to A-614 are listed in the Brief, §12, all awaiting confirmation at G0.

## 7. Next step

READY-WITH-ASSUMPTIONS. Waiting on Virgo at G0: accept SB-WI-20261223-01-v1 and ADR-012; confirm A-600 to A-614; answer Q-150 (axe as a dev dependency) and Q-151 (a second gate for late décor).
