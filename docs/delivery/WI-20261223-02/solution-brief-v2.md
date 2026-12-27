# SB-WI-20261223-02-v2: Solution brief

## 1. Header

**Brief:** SB-WI-20261223-02-v2
**Work item:** WI-20261223-02
**Type:** feature
**Version:** 2 (replaces v1, accepted at G0 on 2026-12-23; Virgo then changed the direction)
**Track:** full (not eligible for the fast track: the item is `trunk`)
**Status:** accepted
**Risk tier:** trunk (the default rule every load runs, the sprite loader, the scenery draw and a new image-layer path beside it, the arena overlay and race UI, setup, podium, the shell and the shared e2e `openApp`; no flag client and Normal runs through it, so only a revert removes it; trunk paths in §10)
**Readiness:** RR-WI-20261223-02-r1 (READY-WITH-ASSUMPTIONS), re-checked for revision 2 in §12 (CH-14 to CH-22, none blocking)
**ADR:** ADR-015 (`docs/architecture/adr/ADR-015-new-year-painted-layers-decoded-ahead-animations-as-pure-parts.md`), extending ADR-013; ADR-013 stands
**Analysis record:** AR-WI-20261223-02-v2 (§3 of this Brief)
**Date:** 2026-12-23
**Source:** `docs/discovery/werewolf-chase/wi-20261223-02/requirements-delta.md` (version 14 revision 2, accepted at P2; §0 lists the ID changes)
**Base:** `main` at `8f6256a`; merges after WI-20261223-01 (version 13), still unmerged. WI-20261223-03 (version 15, ADR-014) builds in parallel: the bases are taken on whichever of the two merges last before M1 (merge-order rule, T-FE-11). If version 13 is late, per Q-194: (a) M1 keeps 30 Dec with the reduced scope, (b) M1 moves day for day
**Design:** `docs/delivery/WI-20261223-02/design/design-spec.md` (revision 2, Chợ Tết, approved at P3 with the still-scenery toggle and the 99% tag target; binding, §8)

**In one line:** "Happy New Year", by date from 27 Dec to 20 Feb: an animated Tết market at sunset in painted layers, a lion dance on the race clock, fireworks at a dusk finish, a dressed race UI, a podium celebration; 75 roles in Tết dress, 120 in Tết kits. Normal, Christmas and the winner unchanged.

| First screen | Text |
|---|---|
| Frame floor | median ≥ 55 fps, 1% low ≥ 45 fps at 200 runners with every kept layer and animation, at the pilot, M1 and M2 (NFR-102) |
| Image cap | background layers and animation sheets ≤ 3,500,000 B (NFR-130); texture memory ≤ 64 MB, 0 decode long tasks (NFR-131, NFR-132) |
| Character cap | set by Virgo at sprite gate 1 from the pilot projection, pending (NFR-103) |
| Code budget | JS ≤ base + 10,240 B, CSS ≤ base + 4,096 B gzipped (NFR-105) |
| **INC-1** | merge **M1** (G4a) by 2026-12-30 23:59, deployed on 30 Dec evening (Virgo's G0 choice): all code, the Chợ Tết layers in all five settings with their own header names, seven animations on and three built off, the finish fireworks, the race UI, the still toggle, the 120 kits and every outfit approved at its sprite gate before M1 |
| **INC-2** | merge **M2** (G4b) by 2027-02-04: S2 to S5 layers and every outfit approved after M1, as art files, manifests and gate rows, plus data edits of switches and `cutStep` in the New Year entry (A-708); any other `src/` change makes a v3 |

**Decision and accepted cost:** OPT-1 (ADR-015). We accept the game's first image scenery, a new loader with its own failure path, a tight JS budget and about 5,600 counted lines in eighteen review parts, the kept v1 commits included. We accept it because only OPT-1 gives the mockup's look within the image, memory and decode caps and lets M2 add settings as files.

**Decisions for Virgo at G0** (§12): accept v2 and ADR-015; confirm A-789 to A-807 (chiefly A-790, A-798, A-805, A-807); Q-190; Q-191; Q-192 to Q-194.

## 2. Goal

An animated Tết market race, picked on Setup or by date, Normal, Christmas and the result untouched (G-20). **Done when:** every AC passes at its increment; anything not approved by the last merge is named in the closing report and falls back (FR-174, FR-267) or ships off.

## 3. Chosen approach

**Analysis record AR-WI-20261223-02-v2.** Problem: the scenery is code-drawn by course position (ADR-007); there is no image-layer path, no animated decoration beyond Christmas's snow and sleigh, no theme-dressed race UI, and no fifth clip (delta §3). Mode: feature in Race Setup and Race Spectacle; no engine change (BR-40, BR-50).

| Option | Approach | Main cost |
|---|---|---|
| OPT-0 | Defer: no New Year theme this season (revision 1's night cannot ship: Virgo replaced it) | Christmas stays the default through Tết |
| OPT-1 | 4 layers per setting (far, mid, fence, near; far as a sky and roofs pair in S1 and S5) as tile sprites with A-740's parallax; `bg/index.json` lists approved settings, others reuse S1; `createImageBitmap` decode, S1 + current + next resident; animations as pure functions on each setting's anchors; race UI ornaments by CSS variables from the entry; a still path shared by reduced motion and the toggle | first image scenery; about 5,600 counted lines |
| OPT-2 | One long painted panorama per setting, no tiling or parallax | 2,731 px per setting per depth breaks NFR-131's 4,096 px and 64 MB caps; no depth |
| OPT-3 | Imitate the mockup in code | misses "Image layers (sprite-forge)"; would exceed the JS allowance |

| Criterion | Weight | OPT-0 | OPT-1 | OPT-2 | OPT-3 |
|---|---|---|---|---|---|
| Meets the accepted delta revision 2 (DRV-07) | 0.30 | 1: none | 5: all of it | 3: no parallax, no anchors per depth | 2: not the asked route |
| Normal, Christmas and fairness kept (DRV-01 to DRV-03) | 0.20 | 5: nothing changes | 4: new path beside Normal's; hashes for both, race UI included | 4: as OPT-1 | 4: code beside Normal's |
| Frame rate, bytes, memory (DRV-04, DRV-05) | 0.25 | 5: as today | 4: tile sprites and bounded residency; pilot measures | 2: texture caps broken | 3: draw cost per frame; JS over budget |
| Dates: M1 30 Dec, M2 as data (DRV-06) | 0.15 | 1: misses both | 4: one setting at M1, files at M2 | 3: one huge file per setting | 2: all code before 30 Dec |
| Reuse of the built work | 0.10 | 2: built code unused | 4: date rule, tools, perf and flash harness kept | 3: as OPT-1 less the loader | 3: draw helpers kept |
| **Weighted total** | **1.00** | **2.90** | **4.30** | **2.95** | **2.75** |

| Note | Text |
|---|---|
| Security lens | no new input but the still toggle, held in memory; nothing stored or sent (R-016); image files load only from the theme folder and only when listed by a gated manifest; the plate and mockup never ship (FR-265) |
| Increments, not a split | INC-2 holds files, manifests and the entry's switch and `cutStep` data only (A-708); any other `src/` change after M1 makes a v3 |
| Y-statement | ADR-015's |
| Revisit when | a second theme wants image layers, or texture memory blocks the event machine |

**Figure: The date only picks the look; gated manifests decide which layers and sets load; nothing reaches the engine**

```mermaid
flowchart LR
    D["local date, read once at load"] --> O["options.ts"] --> P["pickDefault: theme"]
    S["Setup #setup-theme"] -->|"host pick"| O
    P --> A["assets.ts: role sets (index.json)"]
    P --> L["layers.ts: bg/index.json, anchors, layers, anim sheets; retry once; decode ahead"]
    L -->|"setting not listed, failed or not decoded"| F["S1 layers, else Normal scenery with New Year track"]
    P --> R["arena: layer renderer, market parts, fireworks"]
    C["snapshot: clockSeconds, remainingMs, finishedCount"] -->|"lion dance, finish burst only"| R
    T["still toggle or reduced motion"] --> R
    G["Virgo's gates in handoff.md"] -->|"gate rows, manifests"| A
    G --> L
    P -.->|"never"| E["engine"]
```

## 4. Drivers

| ID | Scenario | Measure |
|---|---|---|
| DRV-01 | The host picks Normal or Christmas (NFR-100, NFR-101, NFR-136) | arena, screen and race UI hashes match; no still toggle; 0 bytes change under `public/art/sprites/` and `public/art/themes/christmas/` |
| DRV-02 | A setting or sheet fails or is not approved (FR-267, FR-284) | the S1 layers, else the Normal scenery fallback, never a blank; the scenery notice after one retry |
| DRV-03 | The same seed under 3 themes, animations on (BR-40, BR-50) | identical calls, places and step hashes; lion dance and burst read only `clockSeconds`, `remainingMs`, `finishedCount` |
| DRV-04 | 200 runners under New Year, every kept part, a lion pass in view (NFR-102, NFR-135) | median ≥ 55, 1% low ≥ 45 on 3 seeds; all animations on minus off ≤ 3.8 ms uncapped |
| DRV-05 | A host loads New Year (NFR-103, NFR-104, NFR-105, NFR-130 to NFR-133) | images ≤ 3,500,000 B; textures ≤ 64 MB; 0 decode long tasks at 60 s and 600 s; JS +10,240, CSS +4,096 B |
| DRV-06 | Event dates (NFR-113) | M1 merged by 30 Dec 23:59 and deployed that evening; M2 by 4 Feb |
| DRV-07 | The room watches (NFR-108, NFR-134, NFR-137, NFR-139, WCAG 2.2.2) | still frames identical 1 s apart; 99% of tag-band layer pixels at 3:1; banner fits; 0 flash windows; a still toggle |

## 5. Lane split

| Lane | Skill | Scope in this WI | Acceptance criteria | Depends on | Artifacts expected |
|---|---|---|---|---|---|
| DB | dba-agent | not applicable: no database; nothing is stored (R-016) | - | - | - |
| WF | camunda-senior-agent | not applicable: no process engine | - | - | - |
| BE | backend-principal-agent | not applicable: no server; a static site | - | - | - |
| FE | nextjs-principal-agent as the TypeScript lane (A-46), as **FE/code** and **FE/art** on disjoint files (FAQ Q-12). **FE/code** on `feat/WI-20261223-02-code` (be9975f, kept): `src/styles/themes.ts`, `ciede2000.ts`, `arena.css`, `app.css`; `src/app/options.ts`, `shell.ts`, `strings.ts`, `screens/setup.ts`, `screens/arena.ts`, `screens/podium.ts`; `src/arena/assets.ts`, `layers.ts` (new), `layer-draw.ts` (new), `market.ts` (new), `arena.ts`, `scenery-draw.ts`, `overlay.ts`, `strings.ts`, `harness.ts`, their tests; `src/app/seam.test.ts`, `records.test.ts`; `e2e/app-helpers.ts`, `app-setup.spec.ts`, `app-perf.spec.ts`, `scene-hash.ts`, `screen-hash.ts`, `theme-newyear.spec.ts`, `theme-art.spec.ts`, `toggles-race-only.spec.ts`, `journey-*.spec.ts`; this item's records. **FE/art** on `feat/WI-20261223-02-art` (6d5a328, kept): `tools/art/`, `art/themes/newyear/`, `art/concept-sheets-newyear/`, `public/art/themes/newyear/` (`<id>/`, `bg/`, `anim/`), git-ignored `art/work/` | AC-FE-01 to AC-FE-03, AC-FE-09, AC-FE-11 to AC-FE-21, AC-FE-40 to AC-FE-51 (code); AC-FE-30 to AC-FE-39 (art) | G0 v2; T-FE-11 to T-FE-17, T-FE-28, T-FE-29 after the version 13 merge; placement after each gate | code, tests, baselines, budget, frame-rate, cost and trace reports, gate packs and records; tools with self-tests, sheets, sets, layers, animation sheets, contact sheets, pilot report |
| MO | mobile-principal-agent | not applicable: no native app | - | - | - |
| RV | nextjs-reviewer-agent (RV-fe, code parts) + ui-ux-designer-agent (RV-ux, the race UI, toggle and notices against the design spec) + engineering:code-review (RV-cr, all parts; the only reviewer of the Python tools) | each review part (§5 "Review size") with break-it passes (trunk): a layer answering 404, a corrupt WebP, a 5 MB layer; `bg/index.json` listing S3 with no files; the camera jumping back to an evicted setting; a 600 s clock and a 30 s clock for the lion dance; `finishedCount` jumping from 0 to 3; reduced motion and the toggle flipped mid-burst; Normal after New Year with the Top 10 showing; a 40-code-point name in the banner at 375 × 812; Christmas podium after New Year; `?parts=-crowd`; `cutStep` 12 | each reviewer PASS per part; no open S1 or S2; at least three `break-it:` rows per code reviewer per code part | FE | one review envelope per reviewer per part |
| QA | qa-manual-agent (revises `qa/test-cases.md` to v2 first: retires the cases of retired ACs, A-804), then playwright-qa-agent (execution) | Chrome on the production build by `vite preview` at 127.0.0.1:4173, 1920×1080 and 375×812, `--trace=off`, `E2E_TODAY` 2026-12-20 and 2027-01-10: TC-01 to TC-15 and TC-17 at INC-1; TC-02 (five settings), TC-05, TC-07, TC-11, TC-12, TC-14, TC-15 at INC-2; TC-16 the whole suite at each. Reference-Mac runs (AC-FE-11, AC-FE-19, AC-FE-51) and live-site rows stay launch evidence (ruling G-06) | all TC pass | G3 of each increment | revised test cases, run report, JUnit |
| DC | technical-writer-agent | `README.md` "Themes": New Year's layers and manifests, the animation switches and `cutStep`, the still toggle, both Setup notices, how a setting is added at M2; `art/README.md` "Theme sets": Tết sheets, kits, the celebrate clip, layers and animation sheets with provenance; ADR-015 status line after G0 | AC-DC-01, AC-DC-02 | G3 of INC-1 | doc diffs, doc_audit report |

**Art inputs (FE/art):** "The 75 approved roles" (WI-20261221-02 closing report); costumes by faction (Q-182); 15 riders on lân or kiệu (Q-183); delta §2, FR-260, FR-261, the design spec's forge guidance; the plate as style reference only (A-751).

| Name in commands | Meaning |
|---|---|
| `\|` | Markdown escaping for `|` in a shell command |
| `$D` | `docs/delivery/WI-20261223-02` |
| `$P` | `.venv-art/bin/python tools/art` |
| `$ART_WT` | absolute path of the FE/art worktree |
| `$NY` | `public/art/themes/newyear` |
| `$LAYER_DIR` | `$ART_WT/art/work/staging/newyear-bg`: FE/art's staged `bg/` (with a staged `bg/index.json`) and `anim/`, routed by the perf and gate specs in place of `$NY/bg/` and `$NY/anim/` before their gate (FAQ Q-09, Q-12) |

**Acceptance criteria:**

| AC | Statement | Task | Check |
|---|---|---|---|
| AC-FE-01 | Records (Task 12.a, NFR-100, NFR-101, NFR-105, NFR-111, NFR-136, A-792): the ledger count (done, 352); on the latest of the version 13 and version 15 merges on `main` (merge-order rule, T-FE-11), in a scratch worktree, before this item merges onto it: masked Normal setup hashes, Christmas arena and screen hashes, and `race-ui-hashes.json` (FinalStretch panel, lead-change banner, Top 10 under Normal and Christmas; fixed seed, reduced motion, EN and VI); each taken twice and equal; `budget-base.md` names the JS and CSS records of the commit the hashes came from | T-FE-01, T-FE-11 | `pnpm exec vitest run src/app/records.test.ts -t AC-FE-01` (each record exists, every entry's two takes equal, both base files exist) |
| AC-FE-02 | Entry (FR-210, FR-280, FR-268, FR-282, NFR-112, A-796, A-805): `newyear` third, labels "Happy New Year" / "Chúc Mừng Năm Mới", folder `art/themes/newyear`; track `#C8704F` / `#C06A4A`, speck `#B5603F`, lane lines `#FFF2D5`; the 11 switches `crowd`, `lanterns`, `petals`, `sparkles`, `branches`, `awnings`, `sunClouds`, `lionDance`, `uiIn`, `finishBurst`, `fireworks` with values and `cutStep` equal to what `background-gate.md` records (before any gate: seven on, sparkles, branches and awnings off, `cutStep` 0), so gate edits change the record and the entry together, never the test; location names of A-744; UI ornament colours; all switches off and no names or ornaments under Normal and Christmas; every version 12 switch off, version 13's off except `greeting`; no line in `src/` outside `themes.ts` and tests names "newyear" | T-FE-19 | `pnpm typecheck && pnpm exec vitest run src/styles/themes.test.ts -t AC-FE-02 && test -z "$(git grep -il newyear -- src ':!*.test.ts' ':!src/styles/themes.ts')"` |
| AC-FE-03 | Date default (FR-211, FR-212 changed, NFR-110, BR-40): as built at ff922cc, with no season row: `pickDefault(today)` returns a theme only; `SEASONS` keeps only `tetEnd` per season; no `season` in `RuleOptions`, the arena or the harness; `Date` read only in `options.ts` (tests and `src/engine/test-support` excepted) | T-FE-19 | `pnpm exec vitest run src/styles/themes.test.ts src/app/options.test.ts -t AC-FE-03 && test -z "$(git grep -lw Date -- src ':!*.test.ts' ':!src/engine/test-support' ':!src/app/options.ts')" && ! git grep -nE "yearSign\|seasonById\|season=" -- src && pnpm build && pnpm exec playwright test e2e/theme-newyear.spec.ts -g date` |
| AC-FE-09 | Still (NFR-108, FR-280): in the harness under New Year with `?force=1`, reduced motion set, in READY and in RACING with the camera held, two canvas hashes 1 s apart are equal (overlay hidden, ≥ 8 colours), a lion pass and a firework cell in view; the same with reduced motion off and the still toggle on; NFR-86 and NFR-93 cases pass | T-FE-25 | `pnpm build && pnpm exec playwright test e2e/theme-newyear.spec.ts -g still && pnpm exec playwright test e2e/theme-landscape.spec.ts -g reduced` |
| AC-FE-11 | Pilot (FR-221, FR-283, NFR-102, A-793): with `PERF=1` headed on the reference Mac at its display rate, the harness page (`arena.html?n=200&theme=newyear&force=1`) with the staged S1 layers and every animation on, 8 Tết pilot sets routed round-robin: full run, New Year strips over Normal scenery, Normal strips over New Year layers, 3 seeds each; `$D/perf/frame-rate-pilot-v2.md` gives median and 1% low per run and seed, the display rate, and any cut step applied; if the strips-only run misses NFR-102, nothing is cut and the pilot stops at the gate (FR-283) | T-FE-27 | `PERF=1 PERF_THEME=newyear PERF_FORCE=1 PILOT_DIR="$ART_WT/art/work/staging/newyear-pilot" LAYER_DIR="$LAYER_DIR" PERF_REPORT=$D/perf/frame-rate-pilot-v2.md pnpm exec playwright test e2e/app-perf.spec.ts && test -s $D/perf/frame-rate-pilot-v2.md` |
| AC-FE-12 | Background gate pack (FR-267, FR-285, FR-286): per setting, 1920 × 1080 with 200 runners, tags and race UI, EN and VI, and the same under reduced motion; a 10 s capture (600 frames) of each of the 10 animations and of the finish fireworks (11) in the harness with `?force=1`, from the staged layers and sheets before the gate with the dusk tint; the celebrate clip on the podium; in git-ignored `art/work/newyear-bg-gate/` | T-FE-14 | `pnpm build && LAYER_DIR="$LAYER_DIR" pnpm exec playwright test e2e/theme-newyear.spec.ts -g gate && test "$(ls art/work/newyear-bg-gate/*.png \| wc -l)" -ge 20 && test "$(ls -d art/work/newyear-bg-gate/capture-*/ \| wc -l)" -ge 11` |
| AC-FE-13 | On version 13's shape (A-639, FR-224): `main` with version 13 merged in; the entry fills every version 13 field; `greeting` on with "Happy New Year" / "Chúc Mừng Năm Mới", chips on `ny.chip`; `wording` null; the setup greeting line `#FFF2D5` at x 1248; a New Year `visibility` case samples version 13's greeting trace (0 chips over an obstacle, each ≥ 90% of clear samples) into `$D/perf/greeting-visibility.md`; `theme-suite.spec.ts` passes as before | T-FE-12 | `pnpm typecheck && pnpm exec vitest run src/styles src/arena && pnpm build && pnpm exec playwright test e2e/theme-newyear.spec.ts -g "greeting\|visibility" && pnpm exec playwright test e2e/theme-suite.spec.ts` |
| AC-FE-14 | CR-02 and the scenery notice (FR-232, FR-284, A-656, A-657, A-776; rulings G-01 to G-04): the role index retries once after 2 s, then the notice under the Theme row with Try again (one attempt per press), "Trying again…" with `aria-disabled`, focus to `#setup-theme` on success; any layer, anchor list or animation sheet that fails its retry shows the one-line scenery notice (no button) under it, names box 170 / 110 / 130 / 85 px; both `role="alert"`; test ids `theme-notice`, `theme-notice-retry`, `scenery-notice`; never under Normal | T-FE-13 | `pnpm exec vitest run src/arena/assets.test.ts src/arena/layers.test.ts -t AC-FE-14 && pnpm build && pnpm exec playwright test e2e/theme-newyear.spec.ts -g "cr02\|scenery-notice"` |
| AC-FE-15 | Normal and Christmas unchanged (NFR-100, NFR-101, NFR-112, NFR-136, NG-95): the Normal arena, screen and masked setup hashes, the Christmas hashes and `race-ui-hashes.json` match; no still toggle and no `bg/` or `anim/` request under either; 0 bytes differ under `public/art/sprites/`, `public/art/themes/christmas/`, `art/concept-sheets/` | T-FE-15 | `B=$(git merge-base HEAD main) && test -z "$(git diff --stat "$B" HEAD -- public/art/sprites public/art/themes/christmas art/concept-sheets)" && pnpm build && pnpm exec playwright test e2e/theme-newyear.spec.ts -g unchanged` |
| AC-FE-16 | Fairness (BR-40, BR-42, BR-50, NFR-110): `journey-fairness.spec.ts` gets one log for seeds 1 to 3 under Normal, Christmas and New Year, New Year in the harness with `?force=1`; `seam.test.ts` finds no import of `themes.ts`, `options.ts`, `layers.ts`, `layer-draw.ts` or `market.ts` in `src/engine/`, and finds that `market.ts` receives from the snapshot only `clockSeconds`, `remainingMs` and `finishedCount`; 0 lines differ under `src/engine/` | T-FE-15 | `B=$(git merge-base HEAD main) && git diff --exit-code "$B" -- src/engine && pnpm exec vitest run src/app/seam.test.ts && pnpm build && pnpm exec playwright test e2e/journey-fairness.spec.ts` |
| AC-FE-17 | Budgets (NFR-105, NFR-133): gzipped JS ≤ base + 10,240 B and CSS ≤ base + 4,096 B over `budget-base.md`'s files; an image added under `public/` or `src/` outside `$NY/<id>/`, `$NY/bg/`, `$NY/anim/` fails; no `data:image/` in `src/`; no plate or mockup file under `public/`, `src/` or `dist/` (FR-265) | T-FE-15 | `pnpm build && pnpm exec playwright test e2e/journey-budget.spec.ts e2e/audio-budget.spec.ts && ! git grep -n "data:image/" -- src && test -z "$(find public src dist -iname '*virgo-tet*')"` |
| AC-FE-18 | Loads (NFR-104, NFR-17, NFR-132 fetch half): a fresh New Year load requests ≤ 780 strips plus 4 per fallback role; every `bg/` and `anim/` file of the listed settings is fetched, and the animation sheets and S1, S2 layers decoded, within 10 s of the pick at 50 Mbps; the podium requests at most 3 `celebrate` strips; after a pick of Normal only `art/sprites/` strips load | T-FE-15 | `pnpm build && pnpm exec playwright test e2e/theme-art.spec.ts e2e/theme-newyear.spec.ts -g loads` |
| AC-FE-19 | Merge frame rate (NFR-102): AC-FE-11's full run on the merge candidate with the shipped manifests and only gate-approved switches on; on the app page with the shipped switches; at M1 the shipped folder plus, with `PILOT_FILL=1`, each outfit role not in `index.json` routed to a pilot outfit set (mounted roles to the mounted pilot sets first), a routing T-FE-27 builds; at M2 the shipped folder alone; each seed median ≥ 55, 1% low ≥ 45 | T-FE-16, T-FE-17 | `PERF=1 PERF_THEME=newyear PILOT_DIR="$ART_WT/art/work/staging/newyear-pilot" PILOT_FILL=1 PERF_REPORT=$D/perf/frame-rate-m1.md pnpm exec playwright test e2e/app-perf.spec.ts` (M2: without `PILOT_DIR` and `PILOT_FILL`, report `frame-rate-m2.md`) |
| AC-FE-20 | Gate records (FR-266, FR-267, FR-283, FR-286): `$D/background-gate.md` lists per setting its layers, the painted text Virgo checked letter by letter (FR-266) with his quote, and per animation and fireworks approved with Virgo's quote, or not; a test fails if an approved row's quote is not verbatim in `handoff.md`, if a switch not approved is on, if `cutStep` > 5 has no quoted approval, or if `bg/index.json` lists a setting without an approved row | T-FE-16 | `pnpm exec vitest run src/styles/themes.test.ts -t AC-FE-20` |
| AC-FE-21 | Frozen files and the whole suite (R-015): `src/engine/`, `package.json`, `pnpm-lock.yaml` unchanged; install, typecheck, unit, build and e2e pass, the app specs again at `E2E_TODAY` 2027-01-10 | T-FE-16, T-FE-17 | `B=$(git merge-base HEAD main) && git diff --exit-code "$B" -- src/engine package.json pnpm-lock.yaml && pnpm install --frozen-lockfile && pnpm typecheck && pnpm test && pnpm build && pnpm exec playwright test --trace=off && E2E_TODAY=2027-01-10 pnpm exec playwright test e2e/app-*.spec.ts --trace=off` |
| AC-FE-40 | Direction A removed, the rest kept (A-798): `decor-night.ts` and its test gone; no `nightParts`, `NightColors`, `CUT_STEPS` or direction A palette in `src/`; the date rule, `openApp` pin, `ciede2000.ts`, contrast harness, `?phasestep=`, flash scanner and perf harness still pass | T-FE-18 | `test ! -e src/arena/decor-night.ts && ! git grep -nE "nightParts\|NightColors\|CUT_STEPS\|fireworksSparse" -- src e2e && pnpm typecheck && pnpm test && pnpm exec playwright test e2e/app-perf.spec.ts --list` |
| AC-FE-41 | Layer loading (FR-264, FR-269, FR-284, NFR-131, NFR-132, A-794): `layers.ts` reads `bg/index.json`, then each listed setting's `anchors.json` and layer files and the `anim/` sheets; a failure (network, non-OK, decode) is retried once after 2 s, then logged and reported for the scenery notice; decode by `createImageBitmap` off the main thread; S1 and S2 and the sheets decoded at the pick; at most S1 + current + next resident; an evicted setting shows the fallback until decoded; a trace field gives resident texture bytes; a unit test with fixtures covers listed, unlisted, failed, late and evicted settings | T-FE-20 | `pnpm exec vitest run src/arena/layers.test.ts` |
| AC-FE-42 | Renderer (FR-262, FR-263, FR-267, FR-268, A-740, A-755, A-795): on a recording stub, each setting draws its own layers in FR-262's order with parallax far 0.25, mid 0.6, fence and near 1.0, the 4% blends cross-fading; the fence layer's bottom on the track's top; no layer in a track row; the track, lane lines, arches, bridge and markers code-drawn in the entry's colours; an unlisted setting draws S1's layers and its own header name; with S1 missing, the Normal scenery with the New Year track and only petals, sparkles (as their switch says), lion dance, UI animate-in and finish burst, per FR-267 (the design spec's list omits sparkles; FR-267 governs); tiling holds at every course length (ADR-014) | T-FE-21 | `pnpm exec vitest run src/arena/layer-draw.test.ts` |
| AC-FE-43 | Market parts (FR-270 to FR-276, FR-280, §4a, A-770 to A-773, A-777): pure functions of anchor, index and wall-clock phase, no `Math.random`, `Date` or `performance.now`; on-screen counts within §4a (crowd ≤ 24 at 3 phases, lanterns ≤ 30 at ±6°, petals ≤ 120, sparkles ≤ 40 never blinking, branches ≤ 12 at ±3°, awnings ≤ 8, sun alpha 0.85 to 1.0, clouds ≤ 6 at ≤ 8 px/s); each switch off alone leaves the others' calls unchanged; parts switched off draw at rest (sparkles not at all); drawn below sprites, tags, chips and panels | T-FE-22 | `pnpm exec vitest run src/arena/market.test.ts -t AC-FE-43 && ! grep -nE "Math\.random\|Date\|performance\.now" src/arena/market.ts` |
| AC-FE-44 | Lion dance (FR-277, NFR-138, BR-50, A-746, A-774): `lionAt(elapsedMs, clockSeconds, still)` gives the same stage position on 1,000 calls; passes start only at 8 + 40k s and end within the clock (1, 2, 5, 15 passes on 30, 60, 180, 600 s); ignores the camera; drawn behind the fence, in front of the crowd; under still at world x finish − 520 on frame 0 | T-FE-23 | `pnpm exec vitest run src/arena/market.test.ts -t AC-FE-44` |
| AC-FE-45 | Finish burst (FR-279, A-747, A-775): fires once per race at the first frame with `finishedCount` ≥ 1, ≤ 60 pieces for 1.5 s from the arch, below sprites and tags; under still a fixed scatter for 1.5 s; not again on Race again until a new race's first finish | T-FE-23 | `pnpm exec vitest run src/arena/market.test.ts -t AC-FE-45` |
| AC-FE-46 | Finish fireworks and flash (FR-285, NFR-139, A-755, A-763, A-764): only in the last setting with `fireworks` on, between the far sky and far roofs, ≤ 4 bursts in view, centres y 70 to 104, the dusk tint ≤ 40% on the far sky; off on the Normal-scenery fallback; open and still under still; with `?phasestep=1`, 3,600 frames at the finish show no window over 3 general or red flashes in any 1 s (`$D/perf/flash-v2.md`) | T-FE-24 | `pnpm exec vitest run src/arena/market.test.ts -t AC-FE-46 && pnpm build && pnpm exec playwright test e2e/theme-newyear.spec.ts -g flash && grep -q "windows over 3: 0" $D/perf/flash-v2.md` |
| AC-FE-47 | Still toggle (WCAG 2.2.2, P3, A-790): under New Year only, the arena top bar shows "Cảnh tĩnh" / "Still scenery" beside VI/EN, sound and fullscreen, a `<button aria-pressed>`, 44 px high; on, every market part, the lion dance, the burst and the fireworks take their FR-280 still state at the next frame while the race runs on; the state stays in memory for later races and resets on reload; absent under Normal and Christmas | T-FE-25 | `pnpm build && pnpm exec playwright test e2e/theme-newyear.spec.ts -g toggle && pnpm exec playwright test e2e/toggles-race-only.spec.ts` |
| AC-FE-48 | Race UI (FR-278, FR-281, FR-282, NFR-137, A-765 to A-767): under New Year the FinalStretch panel reads "NƯỚC RÚT" / "FINAL STRETCH" with the gold border, blossom and fret corners; the lead-change banner at top 192 with the gold border; the Top 10 with border, corners and 26 px bottom padding; corners `aria-hidden`; same data, text and timing as Normal; panel and banner animate in within 400 ms (300 ms), at rest under still; a 40-code-point name fits the banner in EN and VI at 1920 × 1080 and 375 × 812; ornaments from CSS variables set from the entry; `uiIn` off appears at rest | T-FE-28 | `pnpm build && pnpm exec playwright test e2e/theme-newyear.spec.ts -g "race-ui"` |
| AC-FE-49 | Celebrate on the podium (FR-286 runtime, NFR-104, A-783): under New Year the podium plays `celebrate` where `victory` plays today, for roles whose set lists it; `victory` plays until the strip is ready and stays if it fails; at most 3 requests, each ≤ 4,000 B; Normal and Christmas podiums unchanged | T-FE-29 | `pnpm build && pnpm exec playwright test e2e/theme-newyear.spec.ts -g celebrate` |
| AC-FE-50 | Contrast and colour (NFR-134, A-778): `journey-contrast.test.ts` covers every New Year code colour (track, lane lines, ornaments, fireworks, burst, dusk): plate or rim ≥ 3:1, UI text ≥ 4.5:1, each ΔE ≥ 10 from `#FFD23F` | T-FE-26 | `pnpm exec vitest run src/arena/journey-contrast.test.ts` |
| AC-FE-51 | Animation cost and cut order (NFR-135, FR-283, NFR-131, NFR-132, A-805): with `PERF_UNCAPPED=1` (`--disable-gpu-vsync --disable-frame-rate-limit`), each part's median frame time on minus off, its active window for lion dance, burst and fireworks, at least 10 races per seed for those; total all on minus all off ≤ 3.8 ms; lines over budget by > 0.3 ms flagged; resident texture bytes at the bridge and the finish ≤ 64 MB; 0 long tasks ≥ 50 ms from decode or upload in a 60 s and a 600 s race (trace); cut steps applied named in `$D/perf/animation-cost.md` | T-FE-27 | `PERF=1 PERF_UNCAPPED=1 PERF_THEME=newyear PERF_FORCE=1 PILOT_DIR="$ART_WT/art/work/staging/newyear-pilot" LAYER_DIR="$LAYER_DIR" PERF_REPORT=$D/perf/animation-cost.md pnpm exec playwright test e2e/app-perf.spec.ts -g "cost\|decode\|memory" && grep -q "total on minus off" $D/perf/animation-cost.md` |
| AC-FE-30 | Sheet tools (FR-213, NFR-111, A-800): as built at 76a1168, plus Tết prompts by faction (Q-182), lân and kiệu extras, the prompt's negative prompt (BR-51), the plate as style reference; `--ledger-span <line> --max 368 --kinds sheet,layer,anim`; Christmas unchanged | T-FE-31, T-FE-45 | `$P/sheet_prompt.py --self-test && $P/check_sheets.py --self-test && $P/sheet_board.py --self-test` |
| AC-FE-31 | Tết sheets (FR-213, FR-260, FR-261, BR-41, BR-51): each approved role folder holds only `sheet.webp` and `provenance.json` naming the costume and extra; the 4 gala sheets are replaced by approved Tết redraws; `check_sheets.py --theme newyear --all` exits 0; forge calls (reservations) since ledger line 352 ≤ 368, of the three kinds only | T-FE-32, T-FE-36 | `$P/check_sheets.py --theme newyear --all && $P/check_sheets.py --theme newyear --ledger-span "$(cat $D/forge-ledger-lines.txt)" --max 368 --kinds sheet,layer,anim && test -z "$(git ls-files public src \| grep -i sheet.webp)"` |
| AC-FE-32 | Set tools (FR-216, FR-219, FR-286, A-802): as built at 78efad3, plus the 16 Tết kit parts of FR-216 in `art/themes/newyear/kit/` and `kits.md` rows; the lân and kiệu mounts; `code_anims.py` writes, for mounted roles, seated rider `idle`, `run` and `victory` clips (legs folded on the mount, A-807) and, for every role, the `celebrate` clip (A-768 rise, rows 0 to 7 empty, ≥ 0.90 scale); `code_pack.py` packs `celebrate.webp`; `check_sprites.py` and `theme_gates.py` accept and check the fifth clip; `theme_contact.py` shows it beside `victory`; Christmas self-tests unchanged | T-FE-33, T-FE-46 | `$P/code_anims.py --self-test && $P/code_pack.py --self-test && $P/hat_rig.py --self-test && $P/theme_contact.py --self-test && $P/theme_gates.py --self-test && .venv-art/bin/python tools/art/check_sprites.py --self-test` |
| AC-FE-33 | Pilot sets and projection (FR-221): 8 sets restaged in Tết (V001, W076, I149, N178 from the Tết pilot sheets; V020, W095, I156, V028 with Tết kits, two with a Goat pet), each with `celebrate`; `pilot-report.md` recomputed with FR-221's celebrate term and linking `frame-rate-pilot-v2.md` | T-FE-34 | `.venv-art/bin/python tools/art/check_sprites.py art/work/staging/newyear-pilot && $P/theme_gates.py --theme newyear --pilot-report $D/pilot-report.md art/work/staging/newyear-pilot` |
| AC-FE-34 | Kit sets (FR-216, FR-231, BR-42): every kit role has one `kits.md` row from the Tết parts; two renders are byte-identical; `--check-kits` passes | T-FE-35 | `$P/theme_gates.py --theme newyear --check-kits art/work/staging/newyear && $P/theme_gates.py --theme newyear --expect kits art/work/staging/newyear $NY` |
| AC-FE-35 | Outfit sets (FR-215, FR-217, FR-218, FR-260, FR-261, FR-286): each from its approved Tết sheet at rig proportions, one extra; a rider ≥ 0.75 on a lân or kiệu, seated in `idle`, `run` and `victory` (`--check-mounts` fails when a rider's leg bones move across run frames) and cheering from the mount in `celebrate`; sheet sha256 in provenance | T-FE-34, T-FE-37 | `S=art/work/staging/newyear && .venv-art/bin/python tools/art/check_sprites.py $S && $P/theme_gates.py --theme newyear --check-sheets $S && $P/theme_gates.py --theme newyear --check-mounts $S && $P/theme_gates.py --theme newyear --expect outfits $S $NY` |
| AC-FE-36 | Gated placement (FR-219, FR-220, FR-286, NFR-103, NFR-113): every set under `$NY/<id>/` passes its checks, is in `index.json` and a gate row quoting `handoff.md`; its `celebrate.webp` ships only with an approved celebrate row; the role folders ≤ the cap row; four strips ≤ 15,000 B unless that gate raises it, `celebrate` ≤ 4,000 B | T-FE-38 | `.venv-art/bin/python tools/art/check_sprites.py $NY && $P/theme_gates.py --theme newyear --check $NY art/themes/newyear/gates.md && $P/theme_gates.py --theme newyear --check-sheets $NY && $P/theme_gates.py --theme newyear --check-kits $NY && $P/theme_gates.py --theme newyear --check-mounts $NY` |
| AC-FE-37 | Hands off (NFR-111, NFR-112, FR-179, FR-265, NG-96): 0 changed bytes under `public/art/sprites/`; image-model calls only for sheets, layers and animation sheets; no plate or mockup copy in the repo outside `docs/` | T-FE-38 | `B=$(git merge-base HEAD main) && test -z "$(git diff --stat "$B" HEAD -- public/art/sprites)" && $P/check_sheets.py --theme newyear --ledger-span "$(cat $D/forge-ledger-lines.txt)" --max 368 --kinds sheet,layer,anim && test -z "$(git ls-files \| grep -i virgo-tet \| grep -v '^docs/')"` |
| AC-FE-38 | Layer and animation tools (FR-264 to FR-266, NFR-130, NFR-131, BR-52, A-797, A-801): `layer_prompt.py` builds each layer or sheet prompt from A-744, the band, the anchors and the guidance; `check_layers.py` fails on a layer over 4,096 px wide or its band height, over 250,000 B, layers over 2,500,000 B, sheets over 1,000,000 B, all over 3,500,000 B (or the gate's figures); an animation part over its §4a byte line (crowd 300,000, lanterns 40,000, petals 10,000, sparkles 5,000, branches 150,000, awnings 60,000, sun and clouds 60,000, lion dance 150,000, lì xì 20,000 B), each part's files named in `anim/parts.json`; a fence whose bottom edge is off the track line; a left and right edge that do not tile; a far roofs image with less than 60% clear sky in y 48 to 112 (S1, S5); an `anchors.json` missing a kind or out of band; provenance without model, prompt sha256, date and the plate note; a perceptual hash within 10 of the plate's or mockup's; it reports the tag-band share (99% target) | T-FE-47 | `$P/layer_prompt.py --self-test && $P/check_layers.py --self-test` |
| AC-FE-39 | Layers and sheets placed (FR-264, FR-267, NFR-130, NFR-134, NFR-113): after the background gate, `$NY/bg/<s>/` and `$NY/anim/` hold only approved files with provenance; `bg/index.json` lists approved settings (S1 at M1; S2 to S5 at M2 as approved); `check_layers.py` exits 0 with tag-band share ≥ 99% per setting | T-FE-48, T-FE-49 | `$P/check_layers.py $NY/bg $NY/anim --tag-band 0.99` |
| AC-DC-01 | `README.md` "Themes" covers the layers and manifests, animation switches and `cutStep`, the still toggle, both Setup notices, adding a setting at M2; links ADR-015 | T-DC-01 | `python3 <technical-writer-agent>/scripts/doc_audit.py README.md && grep -q 'ADR-015' README.md && grep -q 'bg/index.json' README.md` |
| AC-DC-02 | `art/README.md` "Theme sets" covers Tết sheets, kits, `celebrate`, layers and animation sheets, provenance and the plate rule; keeps "code-drawn, no image model" for sets | T-DC-02 | `python3 <technical-writer-agent>/scripts/doc_audit.py art/README.md && grep -q 'celebrate' art/README.md && grep -q 'code-drawn, no image model' art/README.md` |

**Retired from v1:** its ACs 04 to 08 and 10 (direction A); T-FE-18 reverts their code.

**Tasks:**

| Task rule | Text |
|---|---|
| Order | one commit per task (R-021); FE/code and FE/art side by side; both merged into `feat/WI-20261223-02-int` for QA |
| Waits for version 13 | T-FE-11 to T-FE-17, T-FE-28, T-FE-29 (version 13's overlay, shell, setup and podium). T-FE-19, T-FE-21 and T-FE-23 to T-FE-25 also edit files version 13 changes (`themes.ts`, `themes.test.ts`, `arena.ts`, `scenery-draw.ts`, `harness.ts`, `journey-contrast.test.ts`, `app-perf.spec.ts`); they stay additive and T-FE-12 resolves the merge in one reviewed commit |
| Unit tests | a part's tests force that part on, so they pass whatever ships |
| e2e on-cases | `test.skip(!themeById('newyear')!.parts.<key>, 'shipped off')` |

| Task | Lane | AC | Inc | Review part | Files or area | Proving command |
|---|---|---|---|---|---|---|
| T-FE-01 | FE/code | AC-FE-01 | 1 | 1a | done at 202e1d4 (352) | `test -s $D/forge-ledger-lines.txt` |
| T-FE-18 | FE/code | AC-FE-40 | 1 | 1b | `git revert` 5639536, ac7f02b, 2b693e0, ca6dbc0; remove direction A parts of bad62a6 and 3b195dc, the `scenery-draw.ts` hook, and `nightParts`, `NightColors`, `CUT_STEPS`, `fireworksSparse` and the direction A palette from `themes.ts`, `themes.test.ts` and `e2e/app-perf.spec.ts`; keep the rest (A-798) | AC-FE-40's command |
| T-FE-19 | FE/code | AC-FE-02, AC-FE-03 | 1 | 1b | `themes.ts` (v2 entry, switches, `cutStep`, names, colours; season row out), `options.ts`, `arena.ts`, `harness.ts` (`?force=1`: every New Year switch on, harness page only; the app page never reads it), `themes.test.ts`, `options.test.ts` | AC-FE-02's, then AC-FE-03's command |
| T-FE-20 | FE/code | AC-FE-41 | 1 | 2 | new `src/arena/layers.ts`, `layers.test.ts` with fixture manifests | AC-FE-41's command |
| T-FE-21 | FE/code | AC-FE-42 | 1 | 3 | new `src/arena/layer-draw.ts`, `scenery-draw.ts` (New Year branch), `arena.ts`, `strings.ts` header names, `layer-draw.test.ts` | AC-FE-42's command |
| T-FE-22 | FE/code | AC-FE-43 | 1 | 4 | new `src/arena/market.ts` (crowd, lanterns, petals, sparkles, branches, awnings, sun and clouds), `market.test.ts` | AC-FE-43's command |
| T-FE-23 | FE/code | AC-FE-44, AC-FE-45 | 1 | 4 | `market.ts` (`lionAt`, burst), `arena.ts` (elapsed and `finishedCount` from the snapshot) | AC-FE-44's, then AC-FE-45's command |
| T-FE-24 | FE/code | AC-FE-46 | 1 | 5 | `market.ts` (fireworks, dusk), `theme-newyear.spec.ts` (`flash`, reusing the scanner), `$D/perf/flash-v2.md` | AC-FE-46's command |
| T-FE-25 | FE/code | AC-FE-09, AC-FE-47 | 1 | 5 | `arena.ts` (`setStill`), `screens/arena.ts` (toggle), `strings.ts` (2 strings × 2 languages), `theme-newyear.spec.ts` (`still`, `toggle`) | AC-FE-09's, then AC-FE-47's command |
| T-FE-26 | FE/code | AC-FE-50 | 1 | 5 | `journey-contrast.test.ts` over the v2 colours | AC-FE-50's command |
| T-FE-27 | FE/code | AC-FE-11, AC-FE-51 | 1 | 6 | `app-perf.spec.ts` (`PERF_UNCAPPED`; `PERF_FORCE` drives the harness page with `?force=1`; `PILOT_FILL` routing; cost, decode trace, memory; split runs); runs start once T-FE-34 and T-FE-48 have staged sets and S1 layers; reports | AC-FE-11's, then AC-FE-51's command |
| T-FE-11 | FE/code | AC-FE-01 | 1 | 7 | after version 13 merges: scratch worktree at the latest merge on `main` of version 13 and version 15; hash helpers with mask; the four records and `budget-base.md`; `src/app/records.test.ts`. Merge-order rule: if version 15 (or 13) merges after the records are taken and before M1, T-FE-11 runs again on that merge and replaces them; `budget-base.md` names the commit they came from, and T-FE-16 fails if it is not the latest of the two merges on `main` | AC-FE-01's command |
| T-FE-12 | FE/code | AC-FE-13 | 1 | 7 | merge `main`; `themes.ts` (version 13 fields), `shell.ts` (greeting colour variable), `app.css`, `theme-newyear.spec.ts` (`greeting`, `visibility`) | AC-FE-13's command |
| T-FE-13 | FE/code | AC-FE-14 | 1 | 7 | `assets.ts` (index retry, `retryArtTheme`), `layers.ts` (failure report), `shell.ts`, `screens/setup.ts` (two notices), `strings.ts`, `app.css`, `theme-newyear.spec.ts` (`cr02`, `scenery-notice`) | AC-FE-14's command |
| T-FE-28 | FE/code | AC-FE-48 | 1 | 8 | `screens/arena.ts` (panel), `overlay.ts` (banner, Top 10), `arena.css` (ornaments under an attribute set from the entry), `theme-newyear.spec.ts` (`race-ui`) | AC-FE-48's command |
| T-FE-29 | FE/code | AC-FE-49 | 1 | 8 | `screens/podium.ts`, `assets.ts` (celebrate fetch), `theme-newyear.spec.ts` (`celebrate`) | AC-FE-49's command |
| T-FE-14 | FE/code | AC-FE-12 | 1 | 9a | `theme-newyear.spec.ts` (`gate`) | AC-FE-12's command |
| T-FE-15 | FE/code | AC-FE-15, AC-FE-16, AC-FE-17, AC-FE-18 | 1 | 9a | `unchanged`, `loads` cases; `journey-fairness.spec.ts`, `seam.test.ts`, `journey-budget.spec.ts`, `theme-art.spec.ts` | AC-FE-15's to AC-FE-18's commands |
| T-FE-16 | FE/code | AC-FE-19, AC-FE-20, AC-FE-21 | 1 | 9a | on the integration branch: `background-gate.md` and its test, switches and `cutStep` from the gates, the M1 frame run, the whole suite | AC-FE-20's, AC-FE-21's, then AC-FE-19's |
| T-FE-17 | FE/code | AC-FE-12, AC-FE-19, AC-FE-20, AC-FE-21, AC-FE-51 | 2 | 9b | M2: the background gate 2 pack for S2 to S5; the gate record and its test; re-run AC-FE-15 to AC-FE-18, AC-FE-51's memory and decode runs with five real settings, the M2 frame run, the suite; only switch and `cutStep` data in `src/` | AC-FE-19's (M2), then AC-FE-21's |
| T-FE-45 | FE/art | AC-FE-30 | 1 | 10c | `sheet_prompt.py`, `check_sheets.py` (Tết prompts, lân and kiệu, ledger kinds from `jobDir`, A-800) | AC-FE-30's command |
| T-FE-46 | FE/art | AC-FE-32 | 1 | 10c | Tết kit parts, `kits.md`, lân and kiệu mounts; `code_anims.py` (seated rider clips, celebrate), `code_pack.py`, `check_sprites.py`, `theme_gates.py` (`--check-mounts` seated rule), `theme_contact.py` (celebrate) | AC-FE-32's command |
| T-FE-47 | FE/art | AC-FE-38 | 1 | 10c | new `tools/art/layer_prompt.py`, `check_layers.py` | AC-FE-38's command |
| T-FE-32 | FE/art | AC-FE-31 | 1 | - (art, sheet pilot gate) | 4 Tết redraws (V001, W076, I149, N178), about 12 calls | AC-FE-31's command |
| T-FE-48 | FE/art | AC-FE-39 | 1 | - (art, background gate 1) | S1 layers (5 files) and `anchors.json`; the animation sheets and images (A-801); staged for the gate; T-FE-38 places them | AC-FE-39's command |
| T-FE-34 | FE/art | AC-FE-33, AC-FE-35 | 1 | - (art, sprite gate 1 and the cap) | 8 Tết pilot sets with `celebrate` in their own folder `art/work/staging/newyear-pilot/` (batches stage in `art/work/staging/newyear/`); contact sheet; pilot report | AC-FE-33's command |
| T-FE-35 | FE/art | AC-FE-34 | 1 | - (art, sprite gate 2) | 116 kit rows and sets with `celebrate` | AC-FE-34's command |
| T-FE-36 | FE/art | AC-FE-31 | 1 and 2 | - (art, sheet gates 2 and 3) | 71 Tết sheets in two batches (36, 35) | AC-FE-31's command |
| T-FE-37 | FE/art | AC-FE-35 | 1 and 2 | - (art, sprite gates 2 and 3) | 71 outfit sets with `celebrate`; those drawn by 28 Dec shown at sprite gate 2 for M1 | AC-FE-35's command |
| T-FE-49 | FE/art | AC-FE-39 | 2 | - (art, background gate 2) | S2 to S5 layers and anchors (17 files) | AC-FE-39's command |
| T-FE-38 | FE/art | AC-FE-36, AC-FE-37 | 1 and 2 | 11 (manifest and gate-row diffs) | after each gate: sets, layers and sheets to `$NY`, `index.json`, `bg/index.json`, gate rows; cap rows | AC-FE-36's, then AC-FE-37's command |
| T-DC-01 | DC | AC-DC-01 | 1 | - | `README.md` | AC-DC-01's command |
| T-DC-02 | DC | AC-DC-02 | 1 | - | `art/README.md` | AC-DC-02's command |



### Review size

Trunk limit: 500 counted lines per part, counted as WI-20261222-01 did; art files listed, not counted.

| Part | Tasks | Reviewers | Counted lines (estimate) |
|---|---|---|---|
| 1a Kept v1 code: entry, date rule, `openApp` pin | v1's T-FE-02, T-FE-03 (8236ab9 with `ciede2000.ts`, ff922cc) | RV-fe, RV-cr | about 450 |
| 1c Kept v1 test and harness code | the kept parts of bad62a6 and 3b195dc: contrast code, `?phasestep=`, the flash scanner and still cases, the `arena.ts` change | RV-fe, RV-cr | about 300 |
| 1b Reset, v2 entry | T-FE-18, T-FE-19 | RV-fe, RV-cr | about 250 |
| 2 Layer loader | T-FE-20 | RV-fe, RV-cr | about 350 |
| 3 Layer renderer | T-FE-21 | RV-fe, RV-cr | about 400 |
| 4 Market parts, lion dance, burst | T-FE-22, T-FE-23 | RV-fe, RV-cr | about 450 |
| 5 Fireworks, still, toggle, contrast | T-FE-24 to T-FE-26 | RV-fe, RV-ux, RV-cr | about 350 |
| 6 Perf harness (kept v1 T-FE-10) and cost, trace | T-FE-27 with 54dbd5a, 2ca1d5f, be9975f | RV-fe, RV-cr | about 320 |
| 7 Baselines, version 13 shape, notices | T-FE-11 to T-FE-13 | RV-fe, RV-ux, RV-cr | about 400 |
| 8 Race UI, celebrate | T-FE-28, T-FE-29 | RV-fe, RV-ux, RV-cr | about 400 |
| 9a Gate pack, checks, records, M1 | T-FE-14 to T-FE-16 | RV-fe, RV-cr | about 220 |
| 9b M2 records and runs | T-FE-17 | RV-cr | about 50 |
| 10a1 Kept sheet tools: `check_sheets.py` | v1's T-FE-31 (76a1168 and later commits), split by file | RV-cr | about 330 |
| 10a2 Kept sheet tools: `sheet_prompt.py`, `sheet_board.py` | the same commits | RV-cr | about 260 |
| 10b1 Kept set tools: `theme_gates.py`, `theme_contact.py` | v1's T-FE-33 (78efad3, a4eacdf's tool changes), split by file | RV-cr | about 280 |
| 10b2 Kept set tools: `hat_rig.py`, `code_pack.py` | the same commits | RV-cr | about 250 |
| 10c v2 art tools | T-FE-45 to T-FE-47 | RV-cr | about 500 |
| 11 Manifests and gate rows | T-FE-38 | RV-cr | about 100 |

A part over 500 is split at its task commits, or by file where one commit exceeds it.

### Schedule and Virgo's gates

Every gate is Virgo's own message, quoted in `handoff.md`.

| When | FE/code | FE/art | Gate |
|---|---|---|---|
| 23 to 24 Dec, after G0 v2 | T-FE-18 to T-FE-21 | T-FE-45, T-FE-47; T-FE-32 (4 sheets); T-FE-48 S1 drafts and sheets | **Sheet pilot gate** (4 Tết sheets), 24 Dec |
| 25 to 26 Dec | T-FE-22 to T-FE-27; T-FE-11 once version 13 merges; review parts 1a, 1b, 1c, 2, 3, 10a1 to 10b2 as they close | T-FE-46, T-FE-34; T-FE-36 batch 1 (36 sheets) | **Sprite gate 1 and the character cap** (8 sets with `celebrate`, frame rate, cost, projection); cut steps 6 to 12 only with his approval; **sheet gate 2** (batch 1), 26 Dec |
| 26 to 28 Dec | T-FE-12, T-FE-13, T-FE-28, T-FE-29, T-FE-14; review parts 4 to 6 (26 to 27 Dec) | T-FE-35 (116 kits); T-FE-37 on sheet gate 2's approved sheets (27 to 28 Dec) | **Background gate 1** (S1 layers, the animations, the fireworks capture, the 99% tag share, the image cap); then, after sheet gate 2, **sprite gate 2** on 28 Dec (kits and the outfits drawn from approved sheets, with `celebrate`) |
| 29 to 30 Dec | T-FE-15, T-FE-16; review parts 7, 8, 9a (29 Dec); QA executes on 29 Dec evening and 30 Dec morning | T-FE-38 after each gate; review parts 10c, 11 | G3; **G4a: Virgo approves M1** by 30 Dec 23:59; L10 on the M1 build; **deploy to `gh-pages` on 30 Dec evening** (Virgo, G0 choice) |
| Jan 2027 | - | T-FE-36 batch 2, T-FE-37, T-FE-49 | **Sheet gate 3**; **background gate 2** (S2 to S5); **sprite gate 3**, by 1 Feb |
| by 4 Feb | T-FE-17 | T-FE-38 | G3; **G4b: M2**; deploy on 4 or 5 Feb, before Tết on 6 Feb |

| Rule | Text |
|---|---|
| Version 13 late | per Q-194: (a) M1 keeps 30 Dec with the reduced scope, (b) M1 moves day for day; Virgo is told at the next gate (RK-91) |
| Rejection | a sheet: 3 more takes, then a kit role (FR-213); a set: one redraw (FR-220); a layer: 2 more takes, then FR-267's fallback (FR-267) |
| Change after approval | shown again before the merge |

## 6. Data delta

**Migration intent:** none stored; static data, art files and in-memory state (R-016).

```dbml
// Static data and in-memory state only; no table is stored.
Table Theme {
  id varchar [pk, note: 'normal | christmas | newyear']
  windows varchar [note: 'christmas 12-01..12-26, newyear 12-27..the season tetEnd (2027-02-20); SEASONS keeps tetEnd only (FR-212 changed)']
  parts varchar [note: 'version 13 booleans plus crowd, lanterns, petals, sparkles, branches, awnings, sunClouds, lionDance, uiIn, finishBurst, fireworks; false in normal and christmas']
  cut_step int [note: 'FR-283 step applied, 0 to 12; 1 to 5 set from a report, 6 to 12 only with a quoted approval (A-805)']
  track_colors varchar [note: 'newyear: #C8704F, #C06A4A, speck #B5603F, lane #FFF2D5']
  loc_names varchar [note: 'A-744, EN and VI; null in normal and christmas']
  ui_colors varchar [note: 'gold, peach, mai, plate; set as CSS variables by the shell']
}

Table BgManifest {
  theme_id varchar [ref: > Theme.id, note: 'public/art/themes/newyear/bg/index.json']
  settings varchar [note: 'approved settings, e.g. ["s1"] at M1']
}

Table Anchors {
  setting varchar [pk, note: 'bg/<s>/anchors.json']
  kinds varchar [note: 'sun, cloud, lantern, branch, awning, crowd, lion lane: stage positions within the tile']
}

Table AnimSheet {
  name varchar [pk, note: 'anim/<name>.webp: crowd 6, lion 8, awning 4 frames; lantern, branches, sun, clouds, petal, lixi single images (A-801)']
  provenance varchar [note: 'model, prompt sha256, date, plate note (BR-52)']
}

Table RoleSet {
  role_id varchar [pk]
  celebrate varchar [note: 'new fifth clip, celebrate.webp, at most 4,000 B; shipped only after its gate']
}

Table SessionState {
  still boolean [note: 'the still toggle, in memory, New Year only (A-790)']
}
```

## 7. API sketch

Module interfaces, harness parameters and static files; no HTTP API.

| Method | Path | Request | Response | Errors |
|---|---|---|---|---|
| `pickDefault` | `src/styles/themes.ts` | `(today)` | `Theme` | none; pure |
| `loadLayers` | `src/arena/layers.ts` | `(theme)` | per-setting state `listed \| ready \| fallback \| failed`; failed files | retried once after 2 s; then reported, never thrown |
| `layerSet` | `src/arena/layers.ts` | `(setting)` | the textures to draw, or the fallback | - |
| `lionAt` | `src/arena/market.ts` | `(elapsedMs, clockSeconds, still)` | `{ x, frame } \| null` | - |
| `burstAt` | `src/arena/market.ts` | `(msSinceFirstFinish, still)` | pieces | - |
| `fireworks` | `src/arena/market.ts` | `(view, phaseMs, still, cutStep)` | bursts | - |
| `ArenaHandle.setStill` | `src/arena/arena.ts` | `(on: boolean)` | void; next frame | - |
| harness | `arena.html` | `?theme=newyear&phasestep=1&still=1` | test only | - |
| GET | `art/themes/newyear/bg/index.json`, `bg/<s>/anchors.json`, `bg/<s>/*.webp`, `anim/*.webp` | - | manifest, anchors, images | retry once; then FR-267 fallback and the scenery notice |
| GET | `art/themes/newyear/<id>/celebrate.webp` | podium only | strip | `victory` kept |

## 8. UI states

**Design:** `docs/delivery/WI-20261223-02/design/design-spec.md` (revision 2; binding; RV-ux checks it). Overrides: colours from the entry as CSS variables (A-796); the still toggle (A-790) from P3's answer.

| Screen or component | Loading | Empty | Error | Success |
|---|---|---|---|---|
| Setup | greeting from first paint; layers and sheets fetch behind it, no spinner | Deal disabled with its reason, as shipped | CR-02 notice; scenery notice; both, CR-02 first; names box 110 / 130 / 85 px | no notice |
| Arena scenery | a setting not decoded shows S1, else Normal scenery with the New Year track; 300 ms cross-fade when ready | - | failed layer: fallback; failed sheet: that animation off | the mockup's market; dusk and fireworks at the last setting |
| Race UI | - | Top 10 with fewer runners, as today | as Normal | panel, banner, Top 10 dressed; animate-in 300 ms |
| Still toggle | - | - | - | pressed: every part still; unpressed: moving; absent under Normal and Christmas |
| Podium | `victory` until `celebrate` is ready | 1 or 2 places | a failed strip keeps `victory` | `celebrate` |

## 9. Test cases

TC-01 covers: AC-FE-02, AC-FE-03, AC-FE-40

```gherkin
Scenario: The date picks New Year and the theme is data
  Given E2E_TODAY is 2027-01-10
  When the app loads
  Then "Happy New Year" is picked and no season, year sign or direction A part exists
```

TC-02 covers: AC-FE-41, AC-FE-42

```gherkin
Scenario: Each setting draws its layers, or the Chợ Tết layers
  Given bg/index.json lists s1 only
  When the camera crosses S1 to S5
  Then every setting shows the Chợ Tết layers with parallax and its own header name
```

TC-03 covers: AC-FE-43, AC-FE-44, AC-FE-45

```gherkin
Scenario: The market moves, the lion dance keeps race time
  Given a 60 s clock and two seeds
  When each race is at elapsed 12 s
  Then the lion dance is at the same stage position in both, and the burst fires once at the first finish
```

TC-04 covers: AC-FE-46

```gherkin
Scenario: Fireworks at a dusk finish, no flash hazard
  Given the camera is in the last setting
  Then at most 4 bursts show between sky and roofs, and no window holds more than 3 flashes a second
```

TC-05 covers: AC-FE-09, AC-FE-47

```gherkin
Scenario: The still toggle and reduced motion stop the scenery
  Given New Year in RACING with every part on
  When the still toggle is pressed
  Then two frames 1 s apart are identical and the race goes on
```

TC-06 covers: AC-FE-48

```gherkin
Scenario: The race UI is dressed only under New Year
  When a lead change happens under New Year in Vietnamese with a 40-letter name
  Then the banner shows at top 192 with a gold border, fits, and animates in within 400 ms
```

TC-07 covers: AC-FE-49

```gherkin
Scenario: Podium runners celebrate
  When the podium shows under New Year
  Then each podium runner plays celebrate, at most 3 strips load, and a failed one keeps victory
```

TC-08 covers: AC-FE-14

```gherkin
Scenario: Failures are visible
  Given the role index fails twice and S1's mid layer answers 500 twice
  Then Setup shows the CR-02 notice and the scenery notice, and the race starts with the fallback scenery
```

TC-09 covers: AC-FE-13

```gherkin
Scenario: The greeting follows the language
  When the race reaches the finish in Vietnamese
  Then "Chúc Mừng Năm Mới" shows on the banners and the arch without clipped marks
```

TC-10 covers: AC-FE-15, AC-FE-37

```gherkin
Scenario: Normal and Christmas are untouched
  When Normal, then Christmas, races at the merge candidate
  Then every arena, screen and race UI hash matches, no still toggle shows, and no New Year image loads
```

TC-11 covers: AC-FE-16

```gherkin
Scenario: Neither theme nor animation changes the result
  Given seeds 1, 2 and 3 and 200 names
  When each race runs under Normal, Christmas and New Year with every animation on
  Then calls, places and step hashes are identical
```

TC-12 covers: AC-FE-01, AC-FE-17, AC-FE-18

```gherkin
Scenario: Budgets and loads
  When the merge candidate loads New Year at 50 Mbps
  Then JS and CSS stay within their allowances and every listed image is fetched within 10 s
```

TC-13 covers: AC-FE-11, AC-FE-19, AC-FE-51

```gherkin
Scenario: The market holds the frame floor
  Given 200 runners in New Year sets, every kept part on, a lion pass in view
  Then each seed holds 55 fps median and 45 fps 1% low, and the animation total stays within 3.8 ms
```

TC-14 covers: AC-FE-30, AC-FE-31, AC-FE-32, AC-FE-33, AC-FE-34, AC-FE-35, AC-FE-36, AC-FE-38, AC-FE-39

```gherkin
Scenario: Art tools and staged art
  When every art tool's self-test and checker runs over staging, sheets, layers and sheets placed
  Then every one exits 0, each placed set is in index.json with a quoted gate row, and each layer setting reaches a 99% tag-band share
```

TC-17 covers: AC-FE-50

```gherkin
Scenario: New Year colours keep tags readable
  When the contrast test runs over every New Year code colour
  Then each plate or rim reaches 3:1, UI text 4.5:1, and no colour is within ΔE 10 of the signal yellow
```

TC-15 covers: AC-FE-12, AC-FE-20

```gherkin
Scenario: Gate pack and gate record agree
  When the background gate pack is taken and the gate record test runs
  Then every approved row quotes handoff.md and no unapproved switch or setting is on
```

TC-16 covers: AC-FE-21, AC-DC-01, AC-DC-02

```gherkin
Scenario: The whole suite and the documents
  When install, typecheck, unit tests, build, e2e at two dates and doc_audit run
  Then every one exits 0
```

## 10. Risks and irreversible steps

| Risk | Likelihood | Impact | Mitigation | Owner |
|---|---|---|---|---|
| Layers, parallax and animations miss 55 fps (RK-80) | medium | high | pilot split runs; uncapped cost per part; FR-283 cut order | FE/code, Virgo |
| JS over 10,240 B (CH-15) | high | medium | per-task record; Virgo told at background gate 1 | FE/code |
| Forge stalls 368 calls (RK-117) or style drifts (RK-110) | medium | medium | S1 first; plate as style reference; per-setting gate | FE/art |
| Decode hitches or memory on the event machine (RK-113) | medium | high | off-thread decode, three settings resident, trace check | FE/code |
| Tag-band share under 99% on real layers (A-778) | medium | medium | guidance keeps the band dark or light; `check_layers.py` measures; retake | FE/art, Virgo |
| Garbled painted text (RK-111) | high | low | FR-266 letter check at the gate | FE/art, Virgo |
| Version 13 slips (RK-91) | medium | high | pre-version-13 tasks wait for nothing | orchestrator |
| Version 15 merges before or after version 13 and shares options, strings, setup, app helpers and arena files | high | medium: stale bases or hashes, conflicts | merge-order rule: T-FE-11 re-records on the latest merge; T-FE-12 merges `main` after version 13 (M1 does not wait for version 15); ADR-014's course length is read, not pinned (A-795) | orchestrator, FE/code |
| Merge conflicts with version 13 in shared files (the pre-version-13 tasks named in the "Waits for version 13" rule) | high | low | additive edits; one reviewed merge at T-FE-12 | FE/code |
| Reviews, QA and G4a squeezed into 29 and 30 Dec | high | medium: M1 slips or ships parts off | review parts as tasks close from 25 Dec; switches let late parts ship off | orchestrator |
| Shared class changes Normal's race UI (RK-115) | medium | high | ornaments under an attribute set only for New Year; NFR-136 hashes | FE/code, RV |

**Irreversible steps needing human approval** (each is Virgo's own message, quoted in `handoff.md`):

| Approval point | What it releases |
|---|---|
| Q-190 at G0 | whether the 4 superseded gala sheets (1.3 MB, b6d2e34) enter `main`'s history for good at G4a, or the art branch is rebuilt without them first |
| Sheet pilot gate, sheet gates 2 and 3 | Tết sheets approved and committed for good (Q-167) |
| Sprite gate 1 and **the character art cap** | the cap row from the pilot projection; no set under `public/` before it (NFR-103) |
| Background gate 1 (S1, animations, fireworks capture) and **the image cap** | S1 layers and sheets under `public/`; switches on; NFR-130's 3,500,000 B or his figure |
| Background gate 2 (S2 to S5) | those settings in `bg/index.json` |
| Sprite gates 2 and 3, with `celebrate` | sets and clips under `public/` |
| Cut steps 6 to 12 (FR-283) | that cut; past step 12 his choice |
| G4a and the 30 Dec evening deploy; G4b and its deploy | the merges and deploys (R-006, README) |

**Trunk paths:** `src/styles/themes.ts`, `src/app/options.ts`, `src/app/shell.ts`, `src/app/screens/setup.ts`, `src/app/screens/arena.ts`, `src/app/screens/podium.ts`, `src/arena/assets.ts`, `src/arena/scenery-draw.ts`, `src/arena/arena.ts`, `src/arena/overlay.ts`, `src/arena/layers.ts`, `src/arena/layer-draw.ts`, `src/arena/market.ts`, `src/styles/arena.css`, `src/styles/app.css`, `src/app/strings.ts`, `src/arena/strings.ts`, `e2e/app-helpers.ts`, `e2e/journey-budget.spec.ts`

### Rollout

**Flag:** none: no flag client; the picker, 11 switches, `cutStep`, manifests and date window are data
**Kill switch:** an animation: its switch off (AC-FE-20); frame rate: raise `cutStep`; a setting: drop it from `bg/index.json`; all layers: empty `bg/index.json`; a role: drop it from `index.json`; the date default: remove New Year's `windows`; shared code: the README rollback. Minutes plus a deploy, not measured
**Exposure steps:** Christmas stays the default until the 30 Dec evening deploy; New Year then until 20 Feb; M2 adds S2 to S5 and outfits
**Launch checks:**
- L1: Normal hashes, masked setup and race UI hashes match on each merge commit (DRV-01)
- L2: Christmas hashes and its race UI hashes match on each merge commit (DRV-01)
- L3: JS ≤ base + 10,240 B, CSS ≤ base + 4,096 B; the next bases recorded (NFR-105)
- L4: `frame-rate-m1.md`, `frame-rate-m2.md`: each seed ≥ 55 median, ≥ 45 1% low (DRV-04)
- L5: role folders ≤ Virgo's cap; `bg/` and `anim/` ≤ 3,500,000 B or his figure (NFR-103, NFR-130)
- L6: live site in the window: New Year by default; every listed file 200
- L7: live site, a layer or the role index blocked: its notice and fallback
- L8: closing report names every role, setting and animation shipped short or off (NFR-113)
- L9: forge ledger rows in the span ≤ 368, of the three kinds only (NFR-111)
- L10: Virgo races each theme on the event machine from the M1 build, before the deploy
- L11: `animation-cost.md`: total ≤ 3.8 ms; textures ≤ 64 MB; 0 decode long tasks (NFR-131, NFR-132, NFR-135)
**Flag cleanup:** n/a. After 20 Feb the date gives Normal

## 11. Traceability

| Source (BA / DRV) | AC | TC |
|---|---|---|
| FR-210, FR-268, FR-280, FR-282, NFR-112 | AC-FE-02 | TC-01 |
| FR-211, FR-212, NFR-110, BR-40 | AC-FE-03 | TC-01 |
| A-798 (revision 1 code) | AC-FE-40 | TC-01 |
| FR-264, FR-269, FR-284, NFR-131, NFR-132 | AC-FE-41, AC-FE-51 | TC-02, TC-13 |
| FR-262, FR-263, FR-267, FR-268, DRV-02 | AC-FE-42 | TC-02 |
| FR-270 to FR-276, FR-280 | AC-FE-43 | TC-03 |
| FR-277, NFR-138, BR-50 | AC-FE-44 | TC-03 |
| FR-279 | AC-FE-45 | TC-03 |
| FR-285, NFR-139 | AC-FE-46 | TC-04 |
| NFR-108, WCAG 2.2.2 (P3) | AC-FE-09, AC-FE-47 | TC-05 |
| FR-278, FR-281, FR-282, NFR-137 | AC-FE-48 | TC-06 |
| FR-286, NFR-104 | AC-FE-49, AC-FE-18 | TC-07, TC-12 |
| FR-232, FR-284 | AC-FE-14 | TC-08 |
| FR-224, A-639 | AC-FE-13 | TC-09 |
| NFR-100, NFR-101, NFR-136, NG-95, DRV-01, Task 12.a | AC-FE-01, AC-FE-15 | TC-10, TC-12 |
| BR-40, BR-42, BR-50, DRV-03 | AC-FE-16 | TC-11 |
| NFR-105, NFR-133, FR-265, DRV-05 | AC-FE-17 | TC-12 |
| FR-221, FR-283, NFR-102, NFR-135, DRV-04 | AC-FE-11, AC-FE-19, AC-FE-51 | TC-13 |
| NFR-134 | AC-FE-50, AC-FE-39 | TC-17, TC-14 |
| FR-266, FR-267, FR-283, FR-286 (gates) | AC-FE-12, AC-FE-20 | TC-15 |
| FR-213, FR-260, FR-261, NFR-111, BR-41, BR-51 | AC-FE-30, AC-FE-31 | TC-14 |
| FR-215 to FR-220, FR-286 (sets) | AC-FE-32, AC-FE-33, AC-FE-34, AC-FE-35 | TC-14 |
| NFR-103, NFR-113, DRV-06 | AC-FE-36 | TC-14 |
| NFR-111, NFR-112, FR-179, FR-265, NG-96 | AC-FE-37 | TC-10 |
| FR-264, FR-265, NFR-130, NFR-135 (bytes), BR-52 | AC-FE-38, AC-FE-39 | TC-14 |
| R-015 | AC-FE-21 | TC-16 |
| README, `art/README.md` | AC-DC-01, AC-DC-02 | TC-16 |

## 12. Open questions and assumptions

1. Accept SB-WI-20261223-02-v2 and ADR-015; no v2 task starts before it. (blocking, open; answered at G0)
2. Confirm A-789 to A-807 below. (non-blocking)
3. Q-190 (irreversible): the 4 superseded gala sheets (1.3 MB, b6d2e34) reach `main`'s history at the merge, overwritten by the Tết redraws. Accept (recommended), or rebuild the art branch without that commit (a new branch, no force-push)? (blocking, open; answered at G0, before the art branch merges at G4a)
4. Q-191: if gzipped JS passes +10,240 B (CH-15), raise the allowance to the measured figure (recommended), or cut code parts, sparkles, branches and awnings first? Asked at background gate 1. (non-blocking)
5. Q-192: (a) recommended, departing from FR-221 (pilot before any batch): sheet batch 1 is drawn while sprite gate 1 is open, protecting the 26 Dec sheet gate 2 and M1; if sprite gate 1 changes the costume rules, batch 1 sheets are redrawn within the 368-call budget; (b) batch 1 starts only after sprite gate 1, which moves sheet gate 2 to about 27 Dec and leaves fewer outfits in M1. The schedule in §5 assumes (a). (blocking, open; answered at G0)
6. Q-193: FR-283's cut order. Steps 1 to 3 (sparkles, branches, awnings) already ship off at M1, so the cuts made without asking cover only steps 4 (sun and clouds still) and 5 (petals halved); every further cut needs your quoted approval at a gate. Confirm. (blocking, open; answered at G0)
7. Q-194 (NFR-113): if version 13 has not merged by about 27 Dec: (a) recommended: M1 keeps 30 Dec with a smaller scope: no greeting chips, no race UI restyle, no CR-02 or scenery notice UI, no celebrate clip on the podium (T-FE-12, T-FE-13, T-FE-28, T-FE-29 move to a later merge, which needs a v3); T-FE-11 records the bases on `main` as it stands and the background gate pack is taken without those parts; the layers, animations, fireworks, still toggle, kits and approved outfits ship; (b) M1 moves with version 13, day for day. (blocking, open; answered at G0)

**Readiness re-check for revision 2** (RR-WI-20261223-02-r1's lenses applied to the changed and added IDs; none blocking):

| ID | Target | Lens | Challenge | Resolution |
|---|---|---|---|---|
| CH-14 | P3 still toggle | completeness | Virgo added a still-scenery toggle at P3; no requirement or design text defines it | A-790 |
| CH-15 | NFR-105 | feasibility | A loader, renderer, 10 animations, fireworks, race UI, toggle and two notices in 10,240 B gzipped JS; Christmas's 6 kinds took 2,743 B | A-791 |
| CH-16 | NFR-136 | clarity | "this item's merge base" for the race UI hashes, while version 13 is unmerged | A-792 |
| CH-17 | NFR-102, NFR-135 | nfr | The pilot run was capped at 60 Hz (62.5 / 55.6), so it shows no headroom; NFR-135 needs uncapped timing | A-793 |
| CH-18 | FR-269 | edge-case | At M1 every setting reuses S1, so residency across settings is only exercised at M2 | A-794 |
| CH-19 | FR-262, FR-277 | consistency | Version 15 (ADR-014) scales course length and blends with the clock and adds 600 s | A-795, AC-FE-44 |
| CH-20 | design spec Tokens | conflict | "UI values in CSS under the theme's data attribute" would put "newyear" in CSS selectors in `src/` | A-796 |
| CH-21 | FR-265 | security-compliance | "Never reproduce the plate's composition" needs a check, not only a gate | A-797 |
| CH-22 | built work | value | Revision 1 code and art exist; what is kept must be explicit | A-798, A-799 |

| ID | Assumption | Source |
|---|---|---|
| A-789 | Outside IDs used here: FE-art-3-01 and G-01 to G-06 are in `run-ledger.md` and `envelopes/FE-art-3.md`; R-015, R-016, R-021 in `docs/steering/constraints.md`; A-544 in WI-20261222-01's Brief; A-708 in v1 of this Brief (INC-2 is data only); L1 to L11 in §10 Rollout | this Brief |
| A-790 | The still toggle is a `<button aria-pressed>` "Cảnh tĩnh" / "Still scenery" in the arena top bar beside VI/EN, sound and fullscreen, shown only under New Year from the start line to Finishing; on, every New Year animation takes its FR-280 still state; it stays in memory across races and resets on reload; still = reduced motion or the toggle | P3 "Yes, add the toggle"; WCAG 2.2.2 |
| A-791 | Each code task records gzipped JS growth; over 9,216 B before T-FE-28, Virgo hears it at background gate 1 with the parts that could be cut | CH-15 |
| A-792 | The race UI hashes are recorded with T-FE-11's baselines on the latest of the version 13 and version 15 merges on `main` (merge-order rule) | CH-16 |
| A-793 | The floor runs use the reference Mac's display rate as the Christmas run did (A-752); the cost runs are uncapped; the pilot is re-run on the v2 pilot sets | CH-17 |
| A-794 | `bg/index.json` lists approved settings; unlisted settings reuse S1; with no S1, the Normal scenery with the New Year track; residency is tested on fixtures at M1 | CH-18; FR-267 |
| A-795 | Layers and their anchors tile within each setting at any course length; the 4% blends scale as ADR-014 says | CH-19 |
| A-796 | UI and screen colours are CSS variables set by the shell from the entry; ornament rules sit under a `data-ui-ornament` attribute, never a theme name | CH-20; NFR-112 |
| A-797 | `check_layers.py` refuses a layer whose 64-bit perceptual hash is within 10 of the plate's or the mockup's; Virgo judges the rest at the gate | CH-21; A-751 |
| A-798 | Kept: 202e1d4, 8236ab9 and ff922cc less the season row and direction A tokens, `ciede2000.ts`, the contrast harness, `?phasestep=` and the flash scanner, the perf harness. Reverted: 5639536, ac7f02b, 2b693e0, ca6dbc0 and the direction A parts of bad62a6 and 3b195dc | CH-22; delta §3 |
| A-799 | Art kept: T-FE-31 and T-FE-33 tools; revision 1's kit parts in `art/themes/newyear/kit/` (sparkler, firecrackers, top hat, paper crown, carp and the rest) and their `kits.md` rows are removed by T-FE-46 and replaced by the Tết parts; the traditional kirin as the lân base; the cloud carriage as the kiệu base; the 4 gala sheets superseded (Q-181, Q-190) | CH-22; Q-183 |
| A-800 | Ledger rows keep `kind: "image"`; `check_sheets.py --kinds` derives the kind from `jobDir`: `art/work/concept-sheets-newyear/` sheet, `art/work/layers-newyear/` layer, `art/work/anim-newyear/` anim; the span ceiling is 368 (A-749); T-FE-45 builds it | NFR-111; ledger rows since 352 |
| A-801 | Animation art: crowd (6 frames), lion dance (8), awnings (4) as forge sheets; lantern, peach, mai and kumquat branches, sun, 3 clouds, petal, sparkle and lì xì as single forge images; within §4a's 795,000 B | A-745 |
| A-802 | `celebrate.webp` sits in each set folder, outside the four strips' 15,000 B, at most 4,000 B | NFR-104 |
| A-803 | At M1 the last setting is S5 drawn with the Chợ Tết layers, whose far layer is a sky and roofs pair, so dusk and fireworks work at M1 | FR-285; design spec |
| A-804 | QA revises `qa/test-cases.md` to v2 before running: v1 cases of retired ACs are dropped, the rulings G-01 to G-06 stand | run ledger |
| A-805 | FR-283's cut order is one integer `cutStep` in the entry; the renderer applies every step up to it; steps 6 to 12 need a quoted approval (AC-FE-20) | FR-283 |
| A-807 | Mounted riders sit: each mounted role gets a seated rider clip in its Tết redo (A-544 allows keyframes), fixing FE-art-3-01; Virgo judges at sprite gate 1 | FE-art-3-01 |
| A-806 | The pilot frame run uses the staged S1 drafts before background gate 1; their approval comes at that gate | FR-221 |

### Implementation FAQ

| Q | Question | Answer | Status |
|---|---|---|---|
| Q-01 | What is deleted (deletion cascade)? | `decor-night.ts`, its test and hook, `nightParts`, `NightColors`, `CUT_STEPS`, the direction A palettes, the season row's year sign and its arena and harness plumbing (A-798). On the art side the gala sheets are overwritten. Nothing under `public/art/sprites/` or `public/art/themes/christmas/` | answered |
| Q-02 | The host picks a theme while layers decode (conflicting state)? | The pick bumps the loader's generation; late decodes of the old pick are closed and dropped; textures of the old theme are freed | answered |
| Q-03 | The camera jumps to an evicted setting? | It shows the fallback there and decodes that setting at once; it cross-fades in 300 ms when ready, at once under still | answered |
| Q-04 | Who can turn parts on (access control)? | Only the theme entry and the gated manifests on the app page. `?parts=` only removes parts; `?force=1`, `?still=` and `?phasestep=` exist on the test harness page only and are never read by the app page; the toggle is the host's, in memory | answered |
| Q-05 | Which snapshot fields may the market code read? | `clockSeconds`, `remainingMs`, `finishedCount` only (BR-50); `arena.ts` passes the elapsed time and the first-finish time, nothing else; `seam.test.ts` checks | answered |
| Q-06 | Race again after a finish burst? | The burst belongs to its race; the next race fires again at its own first finish | answered |
| Q-07 | A 600 s clock? | 15 lion passes; decode and memory are checked over a 600 s race (NFR-132) | answered |
| Q-08 | Which existing specs change? | `app-setup.spec.ts`, `theme-art.spec.ts` (its default case sets its own date), `toggles-race-only.spec.ts` (the toggle under New Year only), `app-perf.spec.ts`, `journey-budget.spec.ts`, `journey-fairness.spec.ts`; any spec that finds the race UI by class reads its data, not its ornaments | answered |
| Q-09 | How are the pilot and fill sets served? | The perf spec routes `art/themes/newyear/<id>/` to `PILOT_DIR`, the art worktree's absolute staging path; layers and sheets come from `LAYER_DIR`, FE/art's staged `bg/` and `anim/` with a staged `bg/index.json`, the same way (A-806) | answered |
| Q-10 | Where are the race UI ornaments? | CSS and inline SVG under `[data-ui-ornament]` on the arena root, set only when the entry has UI colours; Normal and Christmas never get the attribute | answered |
| Q-11 | A role, setting or animation is rejected or never approved? | FR-213, FR-220, FR-267: its fallback, and the closing report names it | answered |
| Q-12 | Who owns which file? | §5's FE row; shared: none. The contracts are the folder paths, `index.json`, `bg/index.json`, `anchors.json`'s shape, `PILOT_DIR` and `LAYER_DIR` (both absolute paths into the art worktree, git-ignored) | answered |
| Q-13 | What does `anchors.json` hold? | One array per kind (sun, cloud, lantern, branch, awning, crowd, lion lane) of stage positions within the setting's tile; `check_layers.py` validates it | answered |
| Q-14 | Is the mockup's UI (header, find bar, timeline) restyled? | No (A-750, NG-76) | answered |
| Q-15 | Disk and traces? | Playwright `--trace=off`; 2× layer sources and raw renders deleted after each gate; stop under 5 GiB | answered |
| Q-16 | Who records the merge figures? | The orchestrator at each merge, launch check L3 | answered |
| Q-17 | A cut step past 5 needs approval and he has not answered? | `cutStep` stays; no batch starts; the gate waits (FR-283) | answered |
| Q-18 | Does the still toggle change Normal's top bar? | No: it is not rendered under Normal or Christmas; `toggles-race-only.spec.ts` checks both | answered |

## G0 record, v2 (2026-12-23)

Virgo's answers, verbatim (AskUserQuestion): Brief v2, ADR-015, A-789 to A-807 and Q-193: "Accept v2 (Recommended)". Q-190: "Accept (Recommended)". Q-192: "Overlap (Recommended)". Q-194: "Keep 30 Dec, smaller (Recommended)".
