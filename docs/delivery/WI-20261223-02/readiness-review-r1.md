# RR-WI-20261223-02-r1: Readiness review, round 1

**Readiness review:** RR-WI-20261223-02-r1
**Work item:** WI-20261223-02
**Type:** feature
**Round:** 1
**Date:** 2026-12-23
**Documents reviewed:**
- `docs/discovery/werewolf-chase/wi-20261223-02/requirements-delta.md` (requirements version 14, accepted by Virgo at P2 on 2026-12-23) and `virgo-answers.md` (P2 and P3 answers).
- `docs/discovery/werewolf-chase/design/wi-20261223-02/design-spec.md` (direction A, Phố giao thừa, approved at P3 with A-657's retry strings).
- `docs/delivery/WI-20261222-01/`: `solution-brief.md` v2, `delivery-report.md`, `launch.md`; ADR-011.
- `docs/delivery/WI-20261223-01/solution-brief.md` v1 and ADR-012 (version 13, building on `feat/WI-20261223-01-arena` at d0765fe, not merged).
- `docs/delivery/WI-20261221-02/delivery-report.md` §7 and `envelopes/RV-fe-1.md` (open sheet-tool findings).
- Code at `main` 8f6256a: `src/styles/themes.ts`, `src/app/options.ts`, `src/arena/assets.ts`, `decor.ts`, `harness.ts`; `e2e/app-helpers.ts`, `app-perf.spec.ts`, `theme-art.spec.ts`; `tools/art/`; `package.json`.

**Judged:** the Happy New Year theme (G-20): a third picker entry, a date default, 75 outfits from new concept sheets with one extra each, 120 kits, a code-drawn landscape of 15 switchable parts, the CR-02 fix; two merges (30 Dec, 4 Feb).

## 1. Verdict

**Readiness verdict:** READY-WITH-ASSUMPTIONS

Thirteen challenges, none blocking. Four change what the lanes build:

- The sheet tools still carry twelve review findings from WI-20261221-02, four of which were to be fixed "before any further `--approve`". The delta does not mention them. They are fixed first (CH-01, Q-166).
- From 27 Dec the real date picks New Year, so every app spec that assumes Christmas as the default fails on the day QA runs. `openApp` pins the browser date (CH-04).
- The pilot's "8 sets over 200 runners" and NFR-102 at the first merge, before the 75 outfits exist, are measured with test routes that serve the pilot sets in place of missing ones (CH-02, CH-03).
- Version 13 is not merged. The baselines, the final theme entry and the greeting wait for it; everything else starts on today's `main` (CH-05).

## 2. Challenge log

| ID | Target | Lens | Counter-argument | Evidence | Proposed resolution | Asked of | Status | Blocking |
|---|---|---|---|---|---|---|---|---|
| CH-01 | FR-213, NFR-111 | completeness | New sheets go through `check_sheets.py`, whose open findings RV-fe-1-01, 04 and 06 must be fixed before any further `--approve` and 07 before new sheets are committed | WI-20261221-02 `delivery-report.md` §7; `envelopes/RV-fe-1.md` (12 findings, 10 in `check_sheets.py`, 2 in `sheet_board.py`) | T-FE-31 fixes all 12, each with a self-test case that fails before the fix, before sheet gate 1's approve (A-702, Q-166) | Virgo at G0 | open | no |
| CH-02 | FR-221 (a) | feasibility | The app deals 200 runners from 195 roles. An `index.json` that lists the 8 pilot roles leaves 187 on Normal strips, not 25 per pilot set | `assets.ts` `listed()`; `app-perf.spec.ts` | The perf spec routes every `art/themes/newyear/<id>/` request to one of the 8 staged pilot sets, round-robin, and serves a 195-id index. Nothing goes under `public/` and no app code changes (A-690) | Virgo at G0 | open | no |
| CH-03 | NFR-102 at merge 1 | nfr | At 30 Dec the 75 outfit roles have no shipped sets, so "New Year sets on all 200 runners" cannot hold with the real folder | NFR-113; Q-160 (a) | The M1 run uses the shipped folder plus routed pilot outfit sets (mounted first) for each outfit role not yet shipped. M2 runs on the real folder alone (A-691) | Virgo at G0 | open | no |
| CH-04 | FR-211, NFR-110 | edge-case | From 27 Dec a fresh load picks New Year. Version 12 and 13 specs that expect Christmas as the default then fail by calendar, not by code | `e2e/theme-art.spec.ts:37`; delta §3 row 3; `openApp` in `e2e/app-helpers.ts:15` | `openApp` calls `page.clock.setFixedTime(E2E_TODAY ?? '2026-12-20T10:00')` before `goto`. Date specs set their own date. The app specs pass at `E2E_TODAY` 2026-12-20 and 2027-01-10 (A-692) | Virgo at G0 | open | no |
| CH-05 | A-639, NFR-101, NFR-105 | consistency | The final entry, FR-224, the Christmas baselines and the JS base all need version 13's merge. It is not built | `feat/WI-20261223-01-arena` at d0765fe (T-FE-02 of 16) | FE/code starts on `main` with a provisional entry. T-FE-11 records the baselines on the version 13 merge commit. T-FE-12 merges `main` and fills version 13's fields. Slip rule RK-91 (A-693) | Virgo at G0 | open | no |
| CH-06 | NFR-112 | clarity | "0 lines outside the theme list name newyear" also catches a draw module or import named after the theme | AC-FE-01 c pattern of WI-20261222-01 (`git grep -il`) | Draw code is named by part (`decor-night.ts`, `bursts`, `drawLanterns`), never by theme (A-694) | Virgo at G0 | open | no |
| CH-07 | NFR-109 | feasibility | A 60 s capture at 60 fps of a WebGL canvas cannot be screen-recorded reliably, and the repository has no PNG decoder | `package.json` devDependencies (4 packages); `decor.ts` phase from the wall clock | A test-only harness parameter `phasestep=1` advances the decoration phase by exactly 1000/60 ms per drawn frame. The spec takes one screenshot per frame (3,600) and scans each in the page with `createImageBitmap`. No new dependency (A-695) | Virgo at G0 | open | no |
| CH-08 | FR-232 | edge-case | Try again re-fetches the same theme, but `setArtTheme` does nothing when the theme is unchanged, and the store already holds Normal strips for every role | `assets.ts` `setArtTheme` (`next.id === theme.id` returns) | A new `retryArtTheme()` bumps the generation, clears the index and store, and the arena resets residency before a new preload. A valid `[]` index counts as success (A-696) | Virgo at G0 | open | no |
| CH-09 | NFR-105, A-634 | feasibility | 14 new part kinds, the date rule and CR-02 within 10,240 B: Christmas's 6 kinds took 2,743 B, so about 6.4 KB for kinds alone | `merge-js-965105f.json`; WI-20261222-01 report | Each landscape task records its gzipped JS growth. Over 9,216 B (90%) before T-FE-13, the orchestrator tells Virgo at the landscape gate (A-697) | Virgo at G0 | open | no |
| CH-10 | BR-41 | security-compliance | A zodiac mask, a kirin, a champagne bottle or a clock tower can drift toward a known product or a brand label | BR-41; RK-89 | Prompts and draw code name no product, brand or known character. Bottles and the year sign carry no brand text. Checked at every sheet and sprite gate (A-698) | Virgo at G0 | open | no |
| CH-11 | FR-212 | completeness | The season row (year sign, Goat) must reach the arena, but `harness.ts` must not read `Date` (NFR-110) | `harness.ts:138` reads `?theme=` only | `ArenaHandle.setTheme(theme, season)`. The harness takes `?season=<id>`, by default the first listed row (A-699) | Virgo at G0 | open | no |
| CH-12 | A-635 | nfr | 9.9 GiB is free now, not 11 GiB | `df -h /System/Volumes/Data`, 2026-12-23 | Under 1 GB of renders and sheets; a lane stops and reports under 5 GiB; Playwright with `--trace=off` (A-700) | Virgo at G0 | open | no |
| CH-13 | FR-213 | feasibility | The sheets need a signed-in Codex CLI. It is installed, but the sign-in is unverified | `/opt/homebrew/bin/codex`; RK-82 | If the forge route fails, sheet work stops and is reported. Kits, landscape and code go on (A-701) | Virgo at G0 | open | no |

## 3. Lens scorecard

| Requirement | clarity | completeness | consistency | conflict | feasibility | value | simpler-alternative | edge-case | nfr | security-compliance |
|---|---|---|---|---|---|---|---|---|---|---|
| FR-210, FR-211, FR-212, NFR-110 | clean | CH-11 | clean | clean | clean | clean | clean | CH-04 | clean | clean |
| FR-213, FR-214, NFR-111 | clean | CH-01 | clean | clean | CH-13 | clean | clean | clean | clean | CH-10 |
| FR-215 to FR-220, NFR-103 | clean | clean | clean | clean | clean | clean | clean | clean | clean | clean |
| FR-221, FR-222, NFR-102 | clean | clean | clean | clean | CH-02 | clean | clean | clean | CH-03 | clean |
| FR-223 to FR-231, BR-42 | clean | clean | clean | clean | clean | clean | clean | clean | clean | clean |
| FR-232 | clean | clean | clean | clean | clean | clean | clean | CH-08 | clean | clean |
| BR-40, BR-41 | clean | clean | clean | clean | clean | clean | clean | clean | clean | CH-10 |
| NFR-100, NFR-101, NFR-104 to NFR-106, NFR-112 | CH-06 | clean | CH-05 | clean | CH-09 | clean | clean | clean | CH-12 | clean |
| NFR-107 to NFR-109 | clean | clean | clean | clean | CH-07 | clean | clean | clean | clean | clean |
| NFR-113 | clean | clean | CH-05 | clean | clean | clean | clean | clean | clean | clean |

## 4. Definition of Ready scorecard

| # | Criterion | Status | Note |
|---|---|---|---|
| DoR-01 | INCOSE C1–C15 pass | met with assumptions | not assessed against INCOSE by name; the clarity, consistency and completeness lenses found CH-01, CH-05, CH-06, CH-11 |
| DoR-02 | Testable behaviour (EARS / Gherkin) | met | delta §4, §6 |
| DoR-03 | Measurable NFRs | met | NFR-100 to NFR-113; CH-02, CH-03, CH-07 fix how three are measured |
| DoR-04 | Glossary, one meaning per term | met | delta §2 |
| DoR-05 | No conflict with ADRs or invariants | met | ADR-011 kept; `isDefault` replaced by windows as FR-211 says; ADR-013 records it |
| DoR-06 | Data known at field level | met | Brief §6 |
| DoR-07 | Dependencies and owners named | met | version 13 merge (CH-05); forge sign-in (CH-13) |
| DoR-08 | Out of scope listed | met | NG-70 to NG-78 |
| DoR-09 | Blocking challenges closed | met | none blocking |

## 5. Requirement rewrites

None. Each resolution is a build rule in the Brief's ACs and FAQ. Two change how a requirement is measured, offered at G0: NFR-102 at the first merge with routed pilot outfit sets (A-691), and NFR-109 with a stepped phase in place of a live capture (A-695).

## 6. Assumptions

A-690 to A-714 are listed in the Brief (A-690 to A-702 come from this review), §12, awaiting confirmation at G0. They start at A-690 because the version 15 delta (`wi-20261223-03`) already uses A-680 to A-689.

## 7. Next step

READY-WITH-ASSUMPTIONS. Waiting on Virgo at G0: accept SB-WI-20261223-02-v1 and ADR-013; confirm A-690 to A-714; answer Q-166 (sheet-tool findings fixed in this item) and Q-167 (New Year sheets committed to git history).
