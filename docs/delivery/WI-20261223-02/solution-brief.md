# SB-WI-20261223-02-v5: Solution brief

## 1. Header

**Brief:** SB-WI-20261223-02-v5
**Work item:** WI-20261223-02
**Type:** feature
**Version:** 5 (replaces v4, accepted on 2026-12-25; a narrow amendment, limited to the rows in "Changes in v5")
**Track:** full (not eligible for the fast track: the item is `trunk`)
**Status:** accepted
**Risk tier:** trunk (the default rule every load runs, the sprite loader, the scenery draw and a new image-layer path beside it, the arena overlay and race UI, setup, podium, the shell and the shared e2e `openApp`; no flag client and Normal runs through it, so only a revert removes it; trunk paths in §10)
**Readiness:** RR-WI-20261223-02-r1 (READY-WITH-ASSUMPTIONS), re-checked for revisions 2 and 3 in §12 (CH-14 to CH-27; none blocks the requirements; CH-23 leads to the blocking G0 question Q-202)
**ADR:** ADR-015 (`docs/architecture/adr/ADR-015-new-year-painted-layers-decoded-ahead-animations-as-pure-parts.md`), extending ADR-013; ADR-013 stands
**Analysis record:** AR-WI-20261223-02-v2 (§3 of this Brief; revision 3 changes no option, see the Revision 3 note)
**Date:** 2026-12-25
**Source:** `docs/discovery/werewolf-chase/wi-20261223-02/requirements-delta.md` (version 14 revision 3, accepted at P2 on 2026-12-23; revisions 3.1 (scene route) and 3.2 (preview bugs, lowered horizon) accepted at P2 on 2026-12-24, "Accept (Recommended)")
**Base:** `main` at `8f6256a`; after version 13 (unmerged; late: Q-212's rule). Version 15 builds in parallel; bases come from the later of the two merges before M1 (T-FE-11)
**Design:** `docs/delivery/WI-20261223-02/design/design-spec.md`, revision 2.1 (Chợ Tết, lowered horizon), approved at P3 on 2026-12-24 ("Approve (Recommended)"); binding, §8, except the positions v5 replaces

**In one line:** "Happy New Year", by date from 27 Dec to 20 Feb: an animated Tết market at sunset, a lion dance, fireworks at a dusk finish, a dressed race UI, a podium celebration; all 195 characters keep their look and gain a Tết kit, 15 leaders ride seated, 21 roles get an aura.

| First screen | Text |
|---|---|
| Frame floor | median ≥ 55 fps, 1% low ≥ 45 fps at 200 runners with every kept layer and animation, at the pilot, M1 and M2 (NFR-102) |
| Image cap | background layers and animation sheets ≤ 3,500,000 B (NFR-130); texture memory ≤ 64 MB, 0 decode long tasks at 60 s (NFR-131, NFR-132) |
| Character cap | 10,000,000 B, set by Virgo at the kit pilot gate, 2026-12-24: "10 MB (Recommended)" (NFR-103) |
| Code budget | JS ≤ base + 10,240 B, CSS ≤ base + 4,096 B gzipped (NFR-105) |
| **INC-1** | merge **M1** (G4a) by 2026-12-30 23:59, released on 30 Dec evening (the Release row): all code, the Chợ Tết layers in all five settings with their own header names, seven animations on and three built off, the finish fireworks, the new track in all three themes (AC-FE-63), the race UI, the still toggle, and every kit, mount, aura and celebrate clip approved at its gate before M1 (195, 15, 21, 195; Q-201 (a)) |
| **INC-2** | merge **M2** (G4b) by 2027-02-04: the S2 to S5 layers (and, under Q-202 (a), the S1 layers and scene animation art), as files, manifests and gate rows, plus switch and `cutStep` data in the entry (A-708); any other `src/` change makes a new Brief version |
| **Release** | the merge goes to local `main` only. A push of `main` to GitHub is the public release (https://werewolf-racing.vercel.app); it is asked for separately, after the merge, and planned for the evening of 30 December (run-ledger ruling, 2026-12-25T09:00Z). Once this item is on local `main`, any push of `main` releases it. `gh-pages` in A-831 and FAQ Q-23 is the README's separate manual route |
| **Scene route** | the Chợ Tết layers and scene animation art are drawn in Claude Design through ui-ux-designer-agent and exported as WebP (revision 3.1, A-840, A-841), 0 image-model calls (NFR-140). History: agent-sprite-forge failed on 23 Dec (Codex CLI 0.180.0 vs plugin 0.6.0, 19 of 19 calls); Virgo first answered "Update agent-sprite-forge", then "Replace sprite-forge for the scene". Decision point 28 Dec 12:00 (Q-202) |

**Decision and accepted cost:** OPT-1 (ADR-015), unchanged by revision 3. We accept the first image scenery, a new loader with its own failure path, a tight JS budget and about 7,800 counted lines in twenty-five review parts, because only OPT-1 gives the mockup's look within the image, memory and decode caps and lets M2 add settings as files.

**Decided by Virgo at G0 v3, 2026-12-24** (§12, answered; see the G0 record v3): accept v3; confirm A-821 to A-832 and the renumbered A-860 to A-865 (A-861 changed by design spec 2.1); Q-202, the scene fallback; Q-212, the late-version-13 rule under the lowered horizon; Q-191 .

### Changes in v5

Accepted by Virgo on 2026-12-25 ("Accept version 5 (Recommended)"). His words are quoted from `docs/discovery/werewolf-chase/handoff.md`, all of 2026-12-25; everything not listed stands as in v4. The code and art are at 2ec79931 on `feat/WI-20261223-02-lanes`. He approved that look: "I approve this look for all three themes. Start the tests." That is not a merge or release approval.

| Change | Rows | Virgo's words, or the ruling |
|---|---|---|
| New Year's track is five painted lanes of 119 px on the feet bands, y 325 to 920 at 1080p, with an earth edge to 928 | AC-FE-56, TC-18, T-FE-58, FAQ Q-22 | "you can reduce it to 119 px each, add more Surrounding landscape" |
| S1: the street 53 px lower, a taller and warmer sunset sky; arches and banners at their old height; larger fireworks above the roofs only; a lighter dusk | AC-FE-38, 39, 42 to 46 and 56, TC-04, T-FE-58, T-FE-59, §8 | the same words, then "I approve this look for all three themes. Start the tests." |
| Virgo's own track code in all three themes: white dashes on six lane edges, a runner alone in its row centred; Normal and Christmas also get five equal lanes and a dark strip by the fence | new AC-FE-63, TC-21, T-FE-58, INC-1 | "Add to the new version (Recommended)", "Change all three now" |
| Normal and Christmas are no longer unchanged: only the track rows and the runners' feet may differ from `main` 250d4496 | AC-FE-01, AC-FE-15, DRV-01, §2, TC-10, T-FE-60, L1, L2, risks, Rollout, known gaps | "Change all three now", his decision under R-025; ruling 2026-12-25T14:50Z |
| Testing of the final version is a 10-minute smoke test before the merge, and no full tests between the merge and the release | §2, QA lane, T-FE-16, schedule, test rule in §5, L1 to L11, risks, known gaps | "just smoke test, you have 10 mins to test before merge"; on the full tests before the release: "No, skip them"; ruling 2026-12-25T15:16Z |
| Size of the item: two more review parts | §1, §5 "Review size", schedule | follows from the rows above |
| Pack overlap: results within 1 point of the accepted figures are covered | AC-FE-56, known gaps | "Yes, within 1 point (Recommended)" |

### Changes in v4

Accepted by Virgo on 2026-12-25 ("Accept version 4"). His words are quoted from `docs/discovery/werewolf-chase/handoff.md`; everything not listed stands as in v3. An amended AC passes when it meets its v4 text; a target it misses, or a test left out, stays in the known gaps (§12).

| Change | Rows | Virgo's words, or the ruling |
|---|---|---|
| Pack overlap: the 90% target is missed and accepted for M1 | AC-FE-56, TC-18, RK-140, Q-210, known gaps | "Accept for 30 Dec" (2026-12-25) |
| No test race over 60 s; the animation cost run stays, once, in its short form (seed 1; new in v4, accepted with it) | AC-FE-21, AC-FE-51, T-FE-27, TC-13, TC-16, DRV-04, DRV-05, L11, image cap row, FAQ Q-07, known gaps | "just test on 1 mins, no need test over 60s" (2026-12-25) |
| Kit pilot met at 893cfab, then superseded; checks move from the old pilot folder to the placed sets | AC-FE-52 to AC-FE-55, AC-FE-61, T-FE-34 | Kit gate 3: "Approve all 95"; ruling 2026-12-25T09:38Z |
| Ears always show | new AC-FE-62, T-FE-37, TC-14 | "don't hide ears", "Every character's ears (Recommended)", "Approve all 31" |
| Kit redraws, and the overlaps Virgo kept | AC-FE-61, T-FE-37, TC-14 | "Approve all 13 (Recommended)", "Keep the current ones (Recommended)", "Fine as they are (Recommended)", "Approve all three" |
| Market street at its painted size | AC-FE-38, AC-FE-39, AC-FE-56 | "Approve the street" |
| Character cap, pending in v3, now set | first screen | "10 MB (Recommended)" (2026-12-24) |
| Release is a push of `main`, asked separately | Release row, INC-1, DRV-06, schedule, irreversible steps, Rollout | ruling 2026-12-25T09:00Z |

| Version | Date | State |
|---|---|---|
| v1 | 2026-12-23 | accepted, replaced by v2 |
| v2 | 2026-12-23 | accepted at G0 v2, replaced by v3 |
| v3 | 2026-12-24 | accepted at G0 v3, replaced by v4 |
| v4 | 2026-12-25 | accepted, in force until v5 is accepted |
| v5 | 2026-12-25 | accepted |

## 2. Goal

An animated Tết market race with every character in its own look plus Tết equipment, picked on Setup or by date; the result untouched, and Normal and Christmas changed only in their track rows and the runners' feet (G-20). **Done when:** every AC passes at its increment, or, at M1, is named as not tested under Virgo's exception (the test rule in §5); anything not approved by the last merge is named in the closing report and falls back (FR-174, FR-267) or ships off.

## 3. Chosen approach

**Analysis record AR-WI-20261223-02-v2.** Problem: the scenery is code-drawn by course position (ADR-007); there is no image-layer path, no animated decoration beyond Christmas's snow and sleigh, no theme-dressed race UI, and no fifth clip (delta §3). Mode: feature in Race Setup and Race Spectacle; no engine change (BR-40, BR-50).

| Option | Approach | Main cost |
|---|---|---|
| OPT-0 | Defer: no New Year theme this season (revision 1's night cannot ship: Virgo replaced it) | Christmas stays the default through Tết |
| OPT-1 | 4 layers per setting (far, mid, fence, near; far as a sky and roofs pair in S1 and S5) as tile sprites with A-740's parallax; `bg/index.json` lists approved settings, others reuse S1; `createImageBitmap` decode, S1 + current + next resident; animations as pure functions on each setting's anchors; race UI ornaments by CSS variables from the entry; a still path shared by reduced motion and the toggle | first image scenery; about 7,350 counted lines |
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
| Increments, not a split | INC-2 holds layer files, manifests and the entry's switch and `cutStep` data only (A-708); any other `src/` change after M1 makes a new Brief version |
| Revision 3 | characters keep their look (FR-290): no sheets, no outfits; kits, mounts and auras stay in the strips (ADR-013), so no option changes; the analysis stands |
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
| DRV-01 | The host picks Normal or Christmas (NFR-100, NFR-101, NFR-136) | outside the track rows the arena matches `main` 250d4496 pixel for pixel; screen and race UI hashes match; no still toggle; 0 bytes change under `public/art/sprites/` and `public/art/themes/christmas/` |
| DRV-02 | A setting or sheet fails or is not approved (FR-267, FR-284) | the S1 layers, else the Normal scenery fallback, never a blank; the scenery notice after one retry |
| DRV-03 | The same seed under 3 themes, animations on (BR-40, BR-50) | identical calls, places and step hashes; lion dance and burst read only `clockSeconds`, `remainingMs`, `finishedCount` |
| DRV-04 | 200 runners under New Year, every kept part, a lion pass in view (NFR-102, NFR-135) | median ≥ 55, 1% low ≥ 45 on 3 seeds; all animations on minus off ≤ 3.8 ms uncapped, on seed 1 only (AC-FE-51's short run) |
| DRV-05 | A host loads New Year (NFR-103, NFR-104, NFR-105, NFR-130 to NFR-133) | images ≤ 3,500,000 B; textures ≤ 64 MB; 0 decode long tasks at 60 s on seed 1 (longer races not tested, by Virgo's limit); JS +10,240, CSS +4,096 B |
| DRV-06 | Event dates (NFR-113) | M1 merged to local `main` by 30 Dec 23:59 and released that evening by a push asked for separately; M2 by 4 Feb |
| DRV-07 | The room watches (NFR-108, NFR-134, NFR-137, NFR-139, WCAG 2.2.2) | still frames identical 1 s apart; 99% of tag-band layer pixels at 3:1; banner fits; 0 flash windows; a still toggle |

## 5. Lane split

| Lane | Skill | Scope in this WI | Acceptance criteria | Depends on | Artifacts expected |
|---|---|---|---|---|---|
| DB | dba-agent | not applicable: no database; nothing is stored (R-016) | - | - | - |
| WF | camunda-senior-agent | not applicable: no process engine | - | - | - |
| BE | backend-principal-agent | not applicable: no server; a static site | - | - | - |
| FE | nextjs-principal-agent as the TypeScript lane (A-46), as **FE/code** and **FE/art** on disjoint files (FAQ Q-12). **FE/code** on `feat/WI-20261223-02-code` (80f531c; per FE's envelope AC-FE-02, 03, 09, 40 to 47 and 50 met): `src/styles/themes.ts`, `ciede2000.ts`, `arena.css`, `app.css`; `src/app/options.ts`, `shell.ts`, `strings.ts`, `screens/setup.ts`, `screens/arena.ts`, `screens/podium.ts`; `src/arena/assets.ts`, `layers.ts` (new), `layer-draw.ts` (new), `market.ts` (new), `draw.ts`, `arena.ts`, `scenery-draw.ts`, `overlay.ts`, `strings.ts`, `harness.ts`, their tests; `src/app/seam.test.ts`, `records.test.ts`; `e2e/app-helpers.ts`, `app-setup.spec.ts`, `app-perf.spec.ts`, `scene-hash.ts`, `screen-hash.ts`, `theme-newyear.spec.ts`, `theme-art.spec.ts`, `toggles-race-only.spec.ts`, `journey-*.spec.ts`, `theme-landscape.spec.ts`, `theme-records.spec.ts`, `theme-track.spec.ts` (new); this item's records, and the Normal arena records of WI-20261222-01 and WI-20261223-03 (AC-FE-01). **FE/art** on `feat/WI-20261223-02-art` (7f884fe: T-FE-47 built, T-FE-46 partly built): `tools/art/`, `art/themes/newyear/`, `public/art/themes/newyear/` (`<id>/`, `bg/`, `anim/`), git-ignored `art/work/` | AC-FE-01 to AC-FE-03, AC-FE-09, AC-FE-11 to AC-FE-21, AC-FE-40 to AC-FE-51, AC-FE-56 to AC-FE-60, AC-FE-63 (code); AC-FE-32, AC-FE-34, AC-FE-36 to AC-FE-39, AC-FE-52 to AC-FE-55, AC-FE-61, AC-FE-62 (art) | G0 v3; T-FE-11 to T-FE-17, T-FE-28, T-FE-29 after the version 13 merge; placement after each gate | code, tests, baselines, budget, frame-rate, cost and trace reports, gate packs and records; tools with self-tests, sets, layers, animation sheets, contact sheets, pilot report |
| MO | mobile-principal-agent | not applicable: no native app | - | - | - |
| RV | nextjs-reviewer-agent (RV-fe, code parts) + ui-ux-designer-agent (RV-ux, the race UI, toggle and notices against the design spec) + engineering:code-review (RV-cr, all parts; the only reviewer of the Python tools) | each review part (§5 "Review size") with break-it passes (trunk): a layer answering 404, a corrupt WebP, a 5 MB layer; `bg/index.json` listing S3 with no files; the camera jumping back to an evicted setting; a 600 s clock and a 30 s clock for the lion dance; `finishedCount` jumping from 0 to 3; reduced motion and the toggle flipped mid-burst; Normal after New Year with the Top 10 showing; a 40-code-point name in the banner at 375 × 812; Christmas podium after New Year; `?parts=-crowd`; `cutStep` 12; a role missing from `celebrate.json`; a leader in `celebrate`; an aura pixel in rows 0 to 7; a kit row that hides a crown | each reviewer PASS per part; no open S1 or S2; at least three `break-it:` rows per code reviewer per code part | FE | one review envelope per reviewer per part |
| QA | qa-manual-agent (revises `qa/test-cases.md` to v3 first: retires the sheet and outfit cases, V2-N09; A-804), then playwright-qa-agent (execution) | Chrome on the production build by `vite preview` at 127.0.0.1:4173, 1920×1080 and 375×812, `--trace=off`, `E2E_TODAY` 2026-12-20 and 2027-01-10: TC-01 to TC-15 and TC-17 to TC-21 at INC-1; TC-02 (five settings), TC-04, TC-05, TC-11, TC-12, TC-14, TC-15 at INC-2; TC-16 the whole suite at each. Reference-Mac runs (AC-FE-11, AC-FE-19, AC-FE-51) and live-site rows stay launch evidence (ruling G-06) | all TC pass at INC-2; at INC-1 the QA run is skipped by Virgo's exception, and each TC not run on the final commit is "not tested" (§5) | G3 of INC-2 | revised test cases, run report, JUnit |
| DC | technical-writer-agent | `README.md` "Themes": New Year's layers and manifests, the animation switches and `cutStep`, the still toggle, both Setup notices, how a setting is added at M2; `art/README.md` "Theme sets": Tết kits, seated mounts, auras, the celebrate clip and `celebrate.json`, layers and animation sheets with provenance; ADR-015 status line after G0 | AC-DC-01, AC-DC-02 | before G4a (M1) | doc diffs, doc_audit report |

**Art inputs (FE/art):** rigs unchanged (FR-290); kit parts of delta §2 (FR-216); 15 leaders (11 lân, 4 kiệu); 21 auras (Q-200 (a)); no back pieces (FR-292); the design spec's layer guidance drawn in Claude Design (A-840), plate as style reference only (A-751).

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
| AC-FE-01 | Records (Task 12.a, NFR-100, NFR-101, NFR-105, NFR-136, NFR-140, A-863): the ledger count (done, 352); on the latest of the version 13 and version 15 merges on `main` (merge-order rule, T-FE-11), in a scratch worktree, before this item merges onto it: masked Normal setup hashes, Christmas arena and screen hashes, and `race-ui-hashes.json` (FinalStretch panel, lead-change banner, Top 10 under Normal and Christmas; fixed seed, reduced motion, EN and VI); each taken twice and equal; `budget-base.md` names the JS and CSS records of the commit the hashes came from. v5: the arena records of Normal and Christmas (`normal-arena-hashes.json`, `christmas-arena-hashes.json`, `christmas-arena-180-hashes.json`, and the Normal ones `theme-landscape.spec.ts` reads, `WI-20261222-01/normal-scene-hashes.json` and `WI-20261223-03/scene-hashes-180.json`) are taken again, twice and equal, from the approved commit 2ec79931 or a later one with the same drawing code, and `budget-base.md` names that commit for these records only: the JS and CSS base stays a commit of `main` without this item's code; "the same drawing code" means `git diff --quiet 2ec79931 <commit> -- src/arena src/styles public/art` exits 0, otherwise the changed pictures go back to Virgo first; the setup, podium, results and race UI records are kept | T-FE-01, T-FE-11, T-FE-60 | `pnpm exec vitest run src/app/records.test.ts -t AC-FE-01` (each record exists, every entry's two takes equal, both base files exist) |
| AC-FE-02 | Entry (FR-210, FR-280, FR-268, FR-282, NFR-112, A-796, A-805): `newyear` third, labels "Happy New Year" / "Chúc Mừng Năm Mới", folder `art/themes/newyear`; track `#C8704F` / `#C06A4A`, speck `#B5603F`, lane lines `#FFF2D5`; the 11 switches `crowd`, `lanterns`, `petals`, `sparkles`, `branches`, `awnings`, `sunClouds`, `lionDance`, `uiIn`, `finishBurst`, `fireworks` with values and `cutStep` equal to what `background-gate.md` records (before any gate: `crowd`, `lanterns`, `petals`, `sunClouds`, `lionDance`, `uiIn`, `finishBurst` and `fireworks` on, `sparkles`, `branches`, `awnings` off, `cutStep` 0), so gate edits change the record and the entry together, never the test; location names of A-744; UI ornament colours; all switches off and no names or ornaments under Normal and Christmas; every version 12 switch off, version 13's off except `greeting`; no line in `src/` outside `themes.ts` and tests names "newyear" | T-FE-19 | `pnpm typecheck && pnpm exec vitest run src/styles/themes.test.ts -t AC-FE-02 && test -z "$(git grep -il newyear -- src ':!*.test.ts' ':!src/styles/themes.ts')"` |
| AC-FE-03 | Date default (FR-211, FR-212 changed, NFR-110, BR-40): as built at ff922cc, with no season row: `pickDefault(today)` returns a theme only; `SEASONS` keeps only `tetEnd` per season; no `season` in `RuleOptions`, the arena or the harness; `Date` read only in `options.ts` (tests and `src/engine/test-support` excepted) | T-FE-19 | `pnpm exec vitest run src/styles/themes.test.ts src/app/options.test.ts -t AC-FE-03 && test -z "$(git grep -lw Date -- src ':!*.test.ts' ':!src/engine/test-support' ':!src/app/options.ts')" && ! git grep -nE "yearSign\|seasonById\|season=" -- src && pnpm build && pnpm exec playwright test e2e/theme-newyear.spec.ts -g date` |
| AC-FE-09 | Still (NFR-108, FR-280): in the harness under New Year with `?force=1`, reduced motion set, in READY and in RACING with the camera held, two canvas hashes 1 s apart are equal (overlay hidden, ≥ 8 colours), a lion pass and a firework cell in view (with `LAYER_DIR` staged; under Q-202 (a) this clause moves to INC-2); the same with reduced motion off and the still toggle on; NFR-86 and NFR-93 cases pass | T-FE-25 | `pnpm build && LAYER_DIR="$LAYER_DIR" pnpm exec playwright test e2e/theme-newyear.spec.ts -g still && pnpm exec playwright test e2e/theme-landscape.spec.ts -g reduced` |
| AC-FE-11 | Pilot (FR-221, FR-283, NFR-102, A-864): with `PERF=1` headed on the reference Mac at its display rate, the harness page (`arena.html?n=200&theme=newyear&force=1`) with the staged S1 layers, or the FR-267 fallback scenery until they are staged (A-824), and every animation on, the 8 kit pilot sets (AC-FE-52) routed round-robin: full run, New Year strips over Normal scenery, Normal strips over New Year layers, 3 seeds each; `$D/perf/frame-rate-pilot-v2.md` gives median and 1% low per run and seed, the display rate, and any cut step applied; if the strips-only run misses NFR-102, nothing is cut and the pilot stops at the gate (FR-283) | T-FE-27 | `PERF=1 PERF_THEME=newyear PERF_FORCE=1 PILOT_DIR="$ART_WT/art/work/staging/newyear-pilot" LAYER_DIR="$LAYER_DIR" PERF_REPORT=$D/perf/frame-rate-pilot-v2.md pnpm exec playwright test e2e/app-perf.spec.ts && test -s $D/perf/frame-rate-pilot-v2.md` |
| AC-FE-12 | Background gate pack (FR-267, FR-285, FR-286): per setting, 1920 × 1080 with 200 runners, tags and race UI, EN and VI, and the same under reduced motion; a 10 s capture (600 frames) of each of the 10 animations and of the finish fireworks (11) in the harness with `?force=1`, from the staged layers and sheets before the gate with the dusk tint; the celebrate clip on the podium; in git-ignored `art/work/newyear-bg-gate/` | T-FE-14 | `pnpm build && LAYER_DIR="$LAYER_DIR" pnpm exec playwright test e2e/theme-newyear.spec.ts -g gate && test "$(ls art/work/newyear-bg-gate/*.png \| wc -l)" -ge 20 && test "$(ls -d art/work/newyear-bg-gate/capture-*/ \| wc -l)" -ge 11` ; under Q-202 (a) at M1: `pnpm build && FALLBACK=1 pnpm exec playwright test e2e/theme-newyear.spec.ts -g gate && test "$(ls art/work/newyear-bg-gate/*.png \| wc -l)" -ge 10 && test "$(ls -d art/work/newyear-bg-gate/capture-*/ \| wc -l)" -ge 3` |
| AC-FE-13 | On version 13's shape (A-639, FR-224): `main` with version 13 merged in; the entry fills every version 13 field; `greeting` on with "Happy New Year" / "Chúc Mừng Năm Mới", chips on `ny.chip`; `wording` null; the setup greeting line `#FFF2D5` at x 1248; a New Year `visibility` case samples version 13's greeting trace (0 chips over an obstacle, each ≥ 90% of clear samples) into `$D/perf/greeting-visibility.md`; `theme-suite.spec.ts` passes as before | T-FE-12 | `pnpm typecheck && pnpm exec vitest run src/styles src/arena && pnpm build && pnpm exec playwright test e2e/theme-newyear.spec.ts -g "greeting\|visibility" && pnpm exec playwright test e2e/theme-suite.spec.ts` |
| AC-FE-14 | CR-02 and the scenery notice (FR-232, FR-284, A-656, A-657, A-776; rulings G-01 to G-04): the role index retries once after 2 s, then the notice under the Theme row with Try again (one attempt per press), "Trying again…" with `aria-disabled`, focus to `#setup-theme` on success; any layer, anchor list or animation sheet that fails its retry shows the one-line scenery notice (no button) under it, names box 170 / 110 / 130 / 85 px; both `role="alert"`; test ids `theme-notice`, `theme-notice-retry`, `scenery-notice`; never under Normal | T-FE-13 | `pnpm exec vitest run src/arena/assets.test.ts src/arena/layers.test.ts -t AC-FE-14 && pnpm build && pnpm exec playwright test e2e/theme-newyear.spec.ts -g "cr02\|scenery-notice"` |
| AC-FE-15 | Normal and Christmas change in the track only (NFR-100, NFR-101 and R-025 as changed by Virgo's "Change all three now", 2026-12-25; NFR-112, NFR-136, NG-95): against `main` 250d4496, only the track rows (y 392 to 928 at 1080p) and the runners' feet differ. Checked on the arena canvas in the 7 views, at 60 s and 180 s, with 40 runners, reduced motion and the HTML overlay hidden: everything above and below the track rows has the same hash as at 250d4496, under both themes, with no pixel tolerance. The panel, banner and Top 10 are compared by their own records; the tags and distance chips are not compared. Feet move only for a runner alone in its row (races of up to 9 runners); its figure, shadow, marks and tag move with them, checked by AC-FE-63's unit tests, not by this comparison. The new arena records of AC-FE-01 match; the masked setup, podium, results and race UI records match as before; no still toggle and no `bg/` or `anim/` request under either; 0 bytes differ under `public/art/sprites/`, `public/art/themes/christmas/`, `art/concept-sheets/` | T-FE-15, T-FE-60 | `B=$(git merge-base HEAD main) && test -z "$(git diff --stat "$B" HEAD -- public/art/sprites public/art/themes/christmas art/concept-sheets)" && pnpm build && pnpm exec playwright test e2e/theme-newyear.spec.ts -g unchanged && pnpm exec playwright test e2e/theme-track.spec.ts e2e/theme-records.spec.ts e2e/theme-landscape.spec.ts e2e/theme-screens.spec.ts` |
| AC-FE-16 | Fairness (BR-40, BR-42, BR-50, NFR-110): `journey-fairness.spec.ts` gets one log for seeds 1 to 3 under Normal, Christmas and New Year, New Year in the harness with `?force=1`; `seam.test.ts` finds no import of `themes.ts`, `options.ts`, `layers.ts`, `layer-draw.ts` or `market.ts` in `src/engine/`, and finds that `market.ts` receives from the snapshot only `clockSeconds`, `remainingMs` and `finishedCount`; 0 lines differ under `src/engine/` | T-FE-15 | `B=$(git merge-base HEAD main) && git diff --exit-code "$B" -- src/engine && pnpm exec vitest run src/app/seam.test.ts && pnpm build && pnpm exec playwright test e2e/journey-fairness.spec.ts` |
| AC-FE-17 | Budgets (NFR-105, NFR-133): gzipped JS ≤ base + 10,240 B and CSS ≤ base + 4,096 B over `budget-base.md`'s files; an image added under `public/` or `src/` outside `$NY/<id>/`, `$NY/bg/`, `$NY/anim/` fails; no `data:image/` in `src/`; no plate or mockup file under `public/`, `src/` or `dist/` (FR-265) | T-FE-15 | `pnpm build && pnpm exec playwright test e2e/journey-budget.spec.ts e2e/audio-budget.spec.ts && ! git grep -n "data:image/" -- src && test -z "$(find public src dist -iname '*virgo-tet*')"` |
| AC-FE-18 | Loads (NFR-104, NFR-17, NFR-132 fetch half): a fresh New Year load requests ≤ 780 strips plus 4 per fallback role; every `bg/` and `anim/` file of the listed settings is fetched, and the animation sheets and S1, S2 layers decoded, within 10 s of the pick at 50 Mbps; the podium requests at most 3 `celebrate` strips, only for roles listed in `celebrate.json`; after a pick of Normal only `art/sprites/` strips load | T-FE-15 | `pnpm build && pnpm exec playwright test e2e/theme-art.spec.ts e2e/theme-newyear.spec.ts -g loads` |
| AC-FE-19 | Merge frame rate (NFR-102): AC-FE-11's full run on the merge candidate with the shipped manifests and only gate-approved switches on; on the app page with the shipped switches and every placed kit and mount set, normal sprites for the rest (run-ledger ruling: `PILOT_FILL` dropped); each seed median ≥ 55, 1% low ≥ 45 | T-FE-16, T-FE-17 | `PERF=1 PERF_THEME=newyear PERF_REPORT=$D/perf/frame-rate-m1.md pnpm exec playwright test e2e/app-perf.spec.ts` (M2: report `frame-rate-m2.md`) |
| AC-FE-20 | Gate records (FR-266, FR-267, FR-283, FR-286): `$D/background-gate.md` lists per setting its layers, the painted text Virgo checked letter by letter (FR-266) with his quote, and per animation and fireworks approved with Virgo's quote, or not; a test fails if an approved row's quote is not verbatim in `handoff.md`, if a switch not approved is on, if `cutStep` applies a step other than 4 and 5 to a switched-on part without a quoted approval of that step (Q-193: only steps 4 and 5 without asking; steps 1 to 3 cut parts that ship off, so they apply only once a gate has turned that part on and approved its cut), or if `bg/index.json` lists a setting without an approved row | T-FE-16 | `pnpm exec vitest run src/styles/themes.test.ts -t AC-FE-20` |
| AC-FE-21 | Frozen files and the whole suite (R-015): `src/engine/`, `package.json`, `pnpm-lock.yaml` unchanged; install, typecheck, unit, build and e2e pass, the app specs again at `E2E_TODAY` 2027-01-10; no test that plays a race over 60 s is required, by Virgo's limit; each one left out is named as not tested (§12) | T-FE-16, T-FE-17 | `B=$(git merge-base HEAD main) && git diff --exit-code "$B" -- src/engine package.json pnpm-lock.yaml && pnpm install --frozen-lockfile && pnpm typecheck && pnpm test && pnpm build && pnpm exec playwright test --trace=off --grep-invert "seeded (leader\|found) seed" && E2E_TODAY=2027-01-10 pnpm exec playwright test e2e/app-*.spec.ts --trace=off` |
| AC-FE-40 | Direction A removed, the rest kept (A-798): `decor-night.ts` and its test gone; no `nightParts`, `NightColors`, `CUT_STEPS` or direction A palette in `src/`; the date rule, `openApp` pin, `ciede2000.ts`, contrast harness, `?phasestep=`, flash scanner and perf harness still pass | T-FE-18 | `test ! -e src/arena/decor-night.ts && ! git grep -nE "nightParts\|NightColors\|CUT_STEPS\|fireworksSparse" -- src e2e && pnpm typecheck && pnpm test && pnpm exec playwright test e2e/app-perf.spec.ts --list` |
| AC-FE-41 | Layer loading (FR-264, FR-269, FR-284, NFR-131, NFR-132, A-865): `layers.ts` reads `bg/index.json`, then each listed setting's `anchors.json` and layer files and the `anim/` sheets; a failure (network, non-OK, decode) is retried once after 2 s, then logged and reported for the scenery notice; decode by `createImageBitmap` off the main thread; S1 and S2 and the sheets decoded at the pick; at most S1 + current + next resident; an evicted setting shows the fallback until decoded; a trace field gives resident texture bytes; a unit test with fixtures covers listed, unlisted, failed, late and evicted settings | T-FE-20 | `pnpm exec vitest run src/arena/layers.test.ts` |
| AC-FE-42 | Renderer (FR-262, FR-263, FR-267, FR-268, A-740, A-755, A-795): on a recording stub, each setting draws its own layers in FR-262's order with parallax far 0.25, mid 0.6, fence and near 1.0, the 4% blends cross-fading; the fence layer's bottom on the track's top; no layer in a track row; the track, lane lines, arches, bridge and markers code-drawn in the entry's colours; the arches and track banners at their old height on longer posts, the distance chips 53 px lower; an unlisted setting draws S1's layers and its own header name; with S1 missing, the Normal scenery with the New Year track and only the code-drawn parts: petals, sparkles (as their switch says), UI animate-in and finish burst; the lion dance shows only if its sheet is placed (a departure from FR-267, which assumed the sheet, A-830); tiling holds at every course length (ADR-014) | T-FE-21, T-FE-58 | `pnpm exec vitest run src/arena/layer-draw.test.ts` |
| AC-FE-43 | Market parts (FR-270 to FR-276, FR-280, §4a, design spec 2.1 A-770 to A-773, A-777, A-794): pure functions of anchor, index and wall-clock phase, no `Math.random`, `Date` or `performance.now`; positions in stage px, the street 53 px (1080p) lower than design spec 2.1: crowd groups 48 × 36 with feet at y 201.3, ≤ 23 on screen at 3 phases; lantern pivots y 113.3 to 145.3, ≤ 30 at ±6°; petals ≤ 120 from y 48 to 610; sparkles ≤ 40 in y 52 to 143, never blinking; branches ≤ 12 at ±3°; awnings ≤ 8 at y 135.3 to 147.3; sun at (920, 104) r 18, alpha 0.85 to 1.0; clouds ≤ 6 at y 52 to 100, ≤ 8 px/s; each switch off alone leaves the others' calls unchanged; parts switched off draw at rest (sparkles not at all); drawn below sprites, tags, chips and panels | T-FE-22, T-FE-56, T-FE-58 | `pnpm exec vitest run src/arena/market.test.ts -t AC-FE-43 && ! grep -nE "Math\.random\|Date\|performance\.now" src/arena/market.ts` |
| AC-FE-44 | Lion dance (FR-277, NFR-138, BR-50, A-746, A-774): `lionAt(elapsedMs, clockSeconds, still)` gives the same stage position on 1,000 calls; passes start only at 8 + 40k s and end within the clock (1, 2, 5, 15 passes on 30, 60, 180, 600 s); ignores the camera; troupe 80 × 40 with feet at y 205.3 behind the fence, in front of the crowd, x = −80 + 1,360 · (e − s) / 10 s; under still at world x finish − 520 on frame 0 | T-FE-23, T-FE-56, T-FE-58 | `pnpm exec vitest run src/arena/market.test.ts -t AC-FE-44` |
| AC-FE-45 | Finish burst (FR-279, A-747, A-775): fires once per race at the first frame with `finishedCount` ≥ 1, ≤ 60 pieces for 1.5 s from the arch x at y 210.3, below sprites and tags; under still a fixed scatter for 1.5 s; not again on Race again until a new race's first finish | T-FE-23, T-FE-56, T-FE-58 | `pnpm exec vitest run src/arena/market.test.ts -t AC-FE-45` |
| AC-FE-46 | Finish fireworks and flash (FR-285, NFR-139, A-755, A-763, A-764): only in the last setting with `fireworks` on, between the far sky and far roofs, ≤ 4 bursts in view, r 20 to 28, a cell bursting only if its circle stays in the open sky, within y 50 to the street's roofs (106), and at least 8 px clear of the panel box and the Top 10 box (design spec 2.1 A-763, A-788), so bursts sit left and right of the panel; the dusk a rose tint, 35% at the far sky's top (y 48) to 8% at its bottom (y 175.3); off on the Normal-scenery fallback; open and still under still; with `?phasestep=1`, 3,600 frames at the finish, with bursts drawn in them (the spec fails if none is), show no window over 3 general or red flashes in any 1 s (`$D/perf/flash-v2.md`) | T-FE-24, T-FE-56, T-FE-58 | `pnpm exec vitest run src/arena/market.test.ts -t AC-FE-46 && pnpm build && LAYER_DIR="$LAYER_DIR" pnpm exec playwright test e2e/theme-newyear.spec.ts -g flash && grep -q "windows over 3: 0" $D/perf/flash-v2.md` |
| AC-FE-47 | Still toggle (WCAG 2.2.2, FR-293, design spec 2.1 A-793): under New Year only, the arena top bar shows "Cảnh tĩnh" / "Still scenery" between Stop race and VI/EN, a `role="switch"` button in the top bar's style with `aria-checked`, 44 px high; on, every market part, the lion dance, the burst and the fireworks take their FR-280 still state at the next frame while the race runs on; under reduced motion it shows `aria-checked="true"` and `aria-disabled="true"` with a note that reduced motion is on (ruling V2-N04, carried to the switch); it holds for the session only; absent under Normal and Christmas | T-FE-25, T-FE-55 | `pnpm build && pnpm exec playwright test e2e/theme-newyear.spec.ts -g toggle && pnpm exec playwright test e2e/toggles-race-only.spec.ts` |
| AC-FE-48 | Race UI (FR-278, FR-281, FR-282, NFR-137, A-765 to A-767): under New Year the FinalStretch panel reads "NƯỚC RÚT" / "FINAL STRETCH" with the gold border, blossom and fret corners; the lead-change banner centred under the panel's place with the gold border, its position set by T-FE-57; panel and banner end above stage y 160 (FR-300), with positions, sizes and the clock size from design spec revision 2.1, which replaces A-765's top 192; the Top 10 with border, corners and 26 px bottom padding; corners `aria-hidden`; same data, text and timing as Normal; panel and banner animate in within 400 ms (300 ms), at rest under still; a 40-code-point name fits the banner in EN and VI at 1920 × 1080 and 375 × 812; ornaments from CSS variables set from the entry; `uiIn` off appears at rest | T-FE-28, T-FE-57 | `pnpm build && pnpm exec playwright test e2e/theme-newyear.spec.ts -g "race-ui\|banner-place"` |
| AC-FE-49 | Celebrate on the podium (FR-286 runtime, NFR-104, A-783, A-821): the theme folder's `celebrate.json`, a JSON array of role ids whose clip passed its gate, is read with `index.json` at the pick; under New Year the podium plays `celebrate` where `victory` plays today for listed roles (podium sprites carry `data-clip`, ruling V2-N02); `victory` plays until the strip is ready and stays if it fails or the role is not listed; a missing or bad `celebrate.json` lists none and shows no notice; at most 3 requests, each ≤ 4,000 B; Normal and Christmas podiums unchanged | T-FE-29 | `pnpm exec vitest run src/arena/assets.test.ts -t AC-FE-49 && pnpm build && pnpm exec playwright test e2e/theme-newyear.spec.ts -g celebrate` |
| AC-FE-50 | Contrast and colour (NFR-134, A-778): `journey-contrast.test.ts` covers every New Year code colour (track, lane lines, ornaments, fireworks, burst, dusk): plate or rim ≥ 3:1, UI text ≥ 4.5:1, each ΔE ≥ 10 from `#FFD23F` | T-FE-26 | `pnpm exec vitest run src/arena/journey-contrast.test.ts` |
| AC-FE-51 | Animation cost and cut order (NFR-135, FR-283, NFR-131, NFR-132, A-805): with `PERF_UNCAPPED=1` (`--disable-gpu-vsync --disable-frame-rate-limit`), each part's median frame time on minus off, its active window for lion dance, burst and fireworks, in the short run: seed 1, three 30 s races each for those three and one 60 s race for each other part (v3 asked for at least 10 races per seed on three seeds, about 1 h 40 min; the short run is new in v4, which Virgo accepted on 2026-12-25: "Accept version 4"); total all on minus all off ≤ 3.8 ms; lines over budget by > 0.3 ms flagged; resident layer texture bytes at the bridge and the finish ≤ 64 MB, and the total of strips and layers reported for Virgo at background gate 1 (run-ledger ruling; no total limit is set); 0 long tasks ≥ 50 ms from decode or upload in a 60 s race (trace); 300 s and 600 s races are **not tested, by Virgo's limit** ("just test on 1 mins, no need test over 60s", 2026-12-25), a known gap (§12) and never reported as passed; the decode, memory and cost runs are headed; the cost run is required once, on the final build with the shipped files, and if its frame times were held to the display rate or it is otherwise not credible, FE/code writes **inconclusive** and the reason into the report by hand (the command cannot judge this), the 3.8 ms line is reported as not proven, and Virgo decides in the merge question whether to merge without it; cut steps applied named in `$D/perf/animation-cost.md`; until the S1 layers are staged, the parts that exist are measured on the fallback and the layer, memory and decode lines run when layers exist (A-824) | T-FE-27, T-FE-17 | `export PERF=1 PERF_UNCAPPED=1 PERF_THEME=newyear PERF_FORCE=1 PERF_DECODE_CLOCKS=60 PERF_REPORT=$D/perf/animation-cost.md; pnpm exec playwright test e2e/app-perf.spec.ts -g "decode\|memory" && { PERF_SEEDS=1 PERF_REPS=3 pnpm exec playwright test e2e/app-perf.spec.ts -g cost \|\| grep -q "HELD to a display rate" $D/perf/animation-cost.md; } && grep -q "total on minus off" $D/perf/animation-cost.md` (a HELD report is an inconclusive run, not a pass of the 3.8 ms line) |
| AC-FE-32 | Set tools (FR-216, FR-218, FR-219, FR-286, FR-290 to FR-292, A-802): as built at 78efad3, plus the 16 Tết kit parts of FR-216 in `art/themes/newyear/kit/` and `kits.md` rows for all 195 with FR-216's leave-out rule and the at-least-one-part rule; the lân and kiệu mounts with seated `idle`, `run`, `victory`, `celebrate` (the mount moves, the rider does not, A-811); one shared aura swirl recoloured per faction (A-814); `code_anims.py` writes the `celebrate` clip (A-768 rise, rows 0 to 7 empty, ≥ 0.90 scale); `code_pack.py` packs `celebrate.webp`; `theme_gates.py` adds `--check-unchanged` (the New Year rig minus kit, mount and aura groups and the scale wrapper equals the normal rig, except a leader's seated pose; FR-290), `--check-auras` (FR-291: front pixels ≤ 12 px above y = 120, none over the face, rows 0 to 7 empty), `--check-mounts` (seated rule), a ban on back pieces (FR-292), `--celebrate-list` (writes `celebrate.json` from the celebrate gate rows; with `--verify`, fails when the file differs), kit roles = all 195 with no outfit paths, `--check-kits` rebuilding mounted and aura sets, and `--pilot-report` with the revision 3 projection; Christmas self-tests unchanged | T-FE-33, T-FE-46 | `$P/code_anims.py --self-test && $P/code_pack.py --self-test && $P/hat_rig.py --self-test && $P/theme_contact.py --self-test && $P/theme_gates.py --self-test && .venv-art/bin/python tools/art/check_sprites.py --self-test` |
| AC-FE-34 | Kit sets (FR-216, FR-231, FR-290, BR-42): every one of the 195 roles has one `kits.md` row from the Tết parts with at least one visible part; two renders are byte-identical; `--check-kits` and `--check-unchanged` pass over each batch | T-FE-35, T-FE-37 | `S=art/work/staging/newyear && $P/theme_gates.py --theme newyear --check-kits $S && $P/theme_gates.py --theme newyear --check-unchanged $S` (per batch; the full count is AC-FE-36's `--expect`) |
| AC-FE-36 | Gated placement (FR-219, FR-220, FR-286, NFR-103, NFR-113): every set under `$NY/<id>/` passes AC-FE-34's checks and, where it has one, AC-FE-53's or AC-FE-54's; is in `index.json` and a gate row quoting `handoff.md`; provenance holds the kit part ids and any mount or aura id; `celebrate.json` lists exactly the roles with an approved celebrate row; the role folders ≤ the cap row; four strips ≤ 15,000 B unless that gate raises it, `celebrate` ≤ 4,000 B | T-FE-38 | `.venv-art/bin/python tools/art/check_sprites.py $NY && $P/theme_gates.py --theme newyear --check $NY art/themes/newyear/gates.md && $P/theme_gates.py --theme newyear --check-kits $NY && $P/theme_gates.py --theme newyear --check-unchanged $NY && $P/theme_gates.py --theme newyear --check-mounts $NY && $P/theme_gates.py --theme newyear --check-auras $NY && $P/theme_gates.py --theme newyear --celebrate-list --verify $NY && { test "$FINAL" != 1 \|\| for K in kits mounts auras celebrate; do $P/theme_gates.py --theme newyear --expect $K $NY \|\| exit 1; done; }` (`FINAL=1` only at the placement after kit gate 3; `--expect` exempts roles `gates.md` names as dropped, FR-220) |
| AC-FE-37 | Hands off (NFR-140, NFR-112, FR-179, FR-265, NG-96, NG-100): 0 changed bytes under `public/art/sprites/`; no new `.forge/ledger.jsonl` rows after the count recorded at G0 v3 in `forge-ledger-lines-v3.txt` (398); no concept sheet, plate or mockup under `public/` or `src/` | T-FE-38 | `B=$(git merge-base HEAD main) && test -z "$(git diff --stat "$B" HEAD -- public/art/sprites)" && L="$(git rev-parse --path-format=absolute --git-common-dir)/../.forge/ledger.jsonl" && test "$(wc -l < "$L")" -eq "$(cat $D/forge-ledger-lines-v3.txt)" && test -z "$(git ls-files public src \| grep -i 'sheet.webp\|virgo-tet')"` |
| AC-FE-38 | Layer and animation tools (FR-264 to FR-266, NFR-130, NFR-131, BR-52, A-797, A-840, A-841): `layer_prompt.py` builds each layer's or sheet's Claude Design brief from A-744, the band, the 2× size, the anchors to leave free and the guidance; `layer_export.py` converts the exported 2× PNG to WebP at NFR-131's size within the caps (A-840); `check_layers.py` fails on a layer over 4,096 px wide or its band height, over 250,000 B, layers over 2,500,000 B, sheets over 1,000,000 B, all over 3,500,000 B (or the gate's figures); an animation part over its §4a byte line (crowd 300,000, lanterns 40,000, branches 150,000, awnings 60,000, sun and clouds 60,000, lion dance 150,000 B), each part's files named in `anim/parts.json` under the keys `crowd`, `lanterns`, `branches`, `awnings`, `sun`, `clouds`, `lion` (run-ledger contract; petals, sparkles and lì xì are code-drawn, A-822); a fence whose bottom edge is off the track line; a mid layer whose band from y 305 to the track top at 325 is not opaque (run-ledger ruling, 2026-12-24T05:07Z, 53 px lower); a left and right edge that do not tile; a far roofs image with less than 60% clear sky in stage y 48 to 148 (S1, S5); an `anchors.json` missing a kind or out of band; provenance without FR-264's fields: the Claude Design route (ui-ux-designer-agent), the artboard id, the export's sha256 (checked against the exported file), the date and that the plate was a style reference only and not traced; a perceptual hash within 10 of the plate's or mockup's; it reports the tag-band share (99% target), now over the far layers, the mid layer and the fence | T-FE-47, T-FE-59 | `$P/layer_prompt.py --self-test && $P/layer_export.py --self-test && $P/check_layers.py --self-test` |
| AC-FE-39 | Layers and sheets placed (FR-264, FR-267, NFR-130, NFR-134, NFR-113): after the background gate, `$NY/bg/<s>/` and `$NY/anim/` hold only approved files with provenance; `bg/index.json` lists approved settings (S1 at M1; S2 to S5 at M2 as approved); `check_layers.py` exits 0 with tag-band share ≥ 99% per setting; S1's street is drawn at the size it was painted (commit 5598aaea; Virgo, 2026-12-25: "Approve the street") and now stands 53 px lower; its far-sky and far-roofs are 191 px high (y 72 to 263), the sky a warmer sunset (5e41729c; "I approve this look for all three themes. Start the tests.") | T-FE-48, T-FE-49, T-FE-59 | `$P/check_layers.py $NY/bg $NY/anim --tag-band 0.99` |
| AC-FE-52 | Kit pilot and projection (FR-221, A-823): **met at 893cfab, then superseded.** The 8 pilot sets (V001, W080 auras, I149 lân, N178 kiệu, V020 and W095 Goat pet, W076, I156), each with `celebrate`, passed their checks there, and `pilot-report.md` gave their bytes and FR-221's revision 3 projection; Virgo approved them at the kit pilot gate. Kit gate 3 ("Approve all 95") then replaced the unseated `defeat` of I149 and N178 with a seated one, so `--check-mounts` exits 1 on the old pilot folder. v3's command is not repeated on that folder; the pilot copies never ship, and the placed I149 and N178 are proved by AC-FE-53 | T-FE-34 | `git merge-base --is-ancestor 893cfab HEAD && test -s $D/pilot-report.md` (the record only) |
| AC-FE-53 | Leaders (FR-218, FR-261, A-811): the 15 leaders of delta §2 sit on a lân (11) or a kiệu (4) in their own body and clothes, at ≥ 0.75 of normal height, mount base on y = 120, rows 0 to 7 empty, seated in all five clips, face readable at 1× on the contact sheet | T-FE-34, T-FE-37 | `$P/theme_gates.py --theme newyear --check-mounts $NY` |
| AC-FE-54 | Auras (FR-291, Q-200 (a), A-814): exactly the 21 roles of Q-200 (a) carry the aura, behind the body except front pixels ≤ 12 px above y = 120, never over the face, rows 0 to 7 empty; no other role has one | T-FE-34, T-FE-37 | `$P/theme_gates.py --theme newyear --check-auras $NY` |
| AC-FE-55 | Celebrate art (FR-286, NFR-104, A-821): every set has an 8-frame `celebrate.webp` ≤ 4,000 B with rows 0 to 7 empty and its kit, mount or aura as in its other clips; the contact sheet shows it beside `victory`; after each gate `celebrate.json` is regenerated from the gate rows | T-FE-34, T-FE-35, T-FE-37, T-FE-38 | `.venv-art/bin/python tools/art/check_sprites.py $NY` |
| AC-FE-56 | Lowered horizon (FR-300, FR-262, FR-263, BR-60, NFR-150, Q-210 answered, A-850, A-851): under New Year the track top moves from y 392 to 325 at 1080p (stage 261.3 to 216.7) and the fence rail to 305; the track is five painted lanes of 119 px on the feet bands, y 325 to 920, with an earth edge to 928 and no dark strip; runner feet span y 325 to 920 in 5 bands of 119 px (edges 325, 444, 563, 682, 801, 920), each lane at one of 16 fixed depths, edge + 119 × (k + 0.5) / 16, chosen from the lane index alone, except a runner alone in its row, which is centred (AC-FE-63); lane lines at all six band edges; the layer bands are far 72 to 263, mid 161 to 325 (the street at its painted size, AC-FE-39), fence 261 to 325, near unchanged; the Normal fallback scenery is scaled vertically to end at the new track top, and the dev stand-in plate is scaled to stage width and cropped so its fence line sits on it; the FinalStretch panel and lead-change banner end above stage y 160, sized per design spec revision 2.1; fireworks sit left and right of the panel; the Top 10 is unchanged; nothing changes during a race or is written back to the engine; under Normal and Christmas the horizon and the row positions stay (their track rows change, AC-FE-15, AC-FE-63); at 10% progress, 1920 × 1080, camera on the leader, seeds 1 to 3, 200 runners, 60 s, the share of drawn runners whose body box overlaps another's by more than 50% is measured under both themes at the same commit, with the pack's span, into `$D/perf/pack-overlap.md`; **for M1 this AC asks for the measurement, its record and Virgo's acceptance of the figures.** The Q-210 target of at most 90% of Normal on each seed is **not met**: on the course whose length follows the clock (run speed, PR 3 and PR 4) New Year measures 91.8, 91.9 and 99.6% on seeds 1 to 3 (commit 7b39991c). Virgo, shown these figures and stills on 2026-12-25: "Accept for 30 Dec"; it replaces his acceptance of 81.3, 85.9 and 91.7% on the old course and covers the crowding, not the merge or the release. The record holds the figures, the missed target and his words; results within 1 point of these are covered ("Yes, within 1 point (Recommended)", 2026-12-25); anything more than 1 point worse goes back to him. Follow-up: a crowding fix for every theme, proposed, not started (§12); fairness logs equal with the horizon on or off | T-FE-50, T-FE-58 | `pnpm exec vitest run src/arena/draw.test.ts src/arena/scenery-draw.test.ts src/arena/layer-draw.test.ts -t AC-FE-56 && pnpm build && pnpm exec playwright test e2e/theme-newyear.spec.ts -g pack && grep -q "New Year / Normal" $D/perf/pack-overlap.md && grep -q "Accept for 30 Dec" $D/perf/pack-overlap.md` |
| AC-FE-57 | Tag rule (FR-301, FR-52, NFR-20, NFR-151, BR-60; run-ledger tag ruling of 2026-12-24): under New Year a tag that would overlap a higher-ranked visible tag is nudged up or down by up to 12 px at 1080p within its row band if that clears the overlap, else hidden at once; a nudge holds at least 500 ms unless holding it would overlap, then the tag hides at once; a hidden tag re-shows only after its spot has been clear for 500 ms; the leader's and the followed runner's tags never hide; sampled every frame in the AC-FE-56 runs: 0 frames with two visible tags overlapping, except a leader and followed runner at the same spot, whose tags both stay visible; every re-show had 500 ms clear; every nudge lasted 500 ms or ended in a hide; the share of drawn runners with a visible tag at 10% is at least Normal's; under Normal and Christmas tags are as today (NFR-136 hashes) | T-FE-51 | `pnpm exec vitest run src/arena/overlay-tags.test.ts && pnpm build && pnpm exec playwright test e2e/theme-newyear.spec.ts -g tags` |
| AC-FE-58 | Preview stand-in (FR-302, FR-265 changed, A-853): only when `import.meta.env.DEV` is true (the Vite dev server, the harness page included) and no S1 layer is placed, the New Year background shows the plate from its `docs/` path with the label "Stand-in: Virgo's reference plate, not shipped" / "Ảnh tạm: ảnh tham khảo của Virgo, không phát hành"; a production build, `arena.html` included, has no code path that loads or shows it; a test that needs the plate in a built page supplies it through its own request routing (A-853) | T-FE-52 | `pnpm exec vitest run src/arena/standin.test.ts && pnpm build && ! grep -rl "virgo-tet" dist` |
| AC-FE-59 | No plate in the build (NFR-153): after `pnpm build`, no file under `dist/` or `public/` has the sha256 of the plate or the mockup or a name containing theirs, and no file under `dist/` contains the plate's `docs/` path or either stand-in label string; a build test asserts all four | T-FE-52 | `pnpm build && pnpm exec vitest run src/app/dist-plate.test.ts` |
| AC-FE-60 | Distinct roles (NFR-154, Q-211 closed): in a plain New Year race on the app page (no routing) on seeds 1 to 3 with 200 runners: at least 195 distinct roles dealt, no role on more than 2 runners, 195 distinct run strips drawn | T-FE-53 | `pnpm build && pnpm exec playwright test e2e/theme-newyear.spec.ts -g distinct` |
| AC-FE-61 | Kit occlusion (NFR-152, FR-216, A-852, A-854): `theme_gates.py --check-occlusion` renders each Tết kit set with and without its kit at the same rig scale and finds, in every frame of idle, run, victory, defeat and celebrate, 0 kit pixels over the face (the `head` group below the eye line `kits.md` names) or the signature-prop group, and no two kit parts covering more than 10% of the smaller part's pixels; kit over clothes is allowed (A-854); a failing role is named and redrawn before its gate, except the overlaps Virgo kept on the redraw board (2026-12-25), each held to the pixel limit in `theme_gates.py`'s `ACCEPTED`: W099, W105, W111 ("Keep the current ones (Recommended)") and V028, V063, W077, W083, W089, W107, W113, W123 ("Fine as they are (Recommended)"); the same answer keeps I144, V017 and W079's fangs, which need no limit. The redraws placed are the 13 held-item sets V072, N181, V071, N182, V043, V058, W076, W079, W081, W103, W109, W115, I164 ("Approve all 13 (Recommended)") and the new headwear of N177, N192 and I142, which had covered the role's own head piece ("Approve all three"); a role also in the ears row of `gates.md` ships its later ear redraw (AC-FE-62) | T-FE-54, T-FE-37 | `$P/theme_gates.py --self-test && $P/theme_gates.py --theme newyear --check-occlusion $NY` |
| AC-FE-62 | Ears always show (FR-290; Virgo, 2026-12-25: "don't hide ears", "Every character's ears (Recommended)", "Ears through the hat (Recommended)"): Tết headwear never hides a character's animal or pointed ears; the hat stays, lower or smaller, with both ears in front of it, and goes where that looks bad. `art/themes/newyear/ears.md` has one row per eared role; `--check-ears` fails an ear that shows under 90% of its own pixels, a hat behind an ear's top half in idle or run, or a wolf or eared role with no row. The 31 redrawn sets in the ears row of `gates.md` are placed ("Approve all 31"); W100 follows "Bring the hat back,No lantern,Keep the original size"; I131 stays, because its ear never shows. Two exceptions, accepted by the coordinator and not put to Virgo: 1 px of the hat's line between the ears, and V012's hanging ear is outside the top-half rule | T-FE-37, T-FE-38 | `$P/hat_rig.py --self-test && $P/theme_gates.py --self-test && $P/theme_gates.py --theme newyear --check-ears $NY` |
| AC-FE-63 | Virgo's track in all three themes (his own code of 2026-12-25; "Add to the new version (Recommended)", "Change all three now"): five equal lanes, alternate ones darker, in each theme's own colours; a lane line with white dashes on all six lane edges, the dashes moving with the track and aligned at every camera position; a runner alone in its row stands on the row's baseline, and rows with two or more runners keep their stagger. Under Normal and Christmas the lanes are 101 px each, y 423 to 928 at 1080p, with a dark strip from the fence at 392; under New Year they are AC-FE-56's, with no strip. Drawing only: positions, ranks and results are untouched (BR-60, AC-FE-16) | T-FE-58 | `pnpm exec vitest run src/arena/scenery-draw.test.ts src/arena/draw.test.ts src/arena/decor.test.ts` |
| AC-DC-01 | `README.md` "Themes" covers the layers and manifests, animation switches and `cutStep`, the still toggle, both Setup notices, adding a setting at M2; links ADR-015 | T-DC-01 | `python3 <technical-writer-agent>/scripts/doc_audit.py README.md && grep -q 'ADR-015' README.md && grep -q 'bg/index.json' README.md` |
| AC-DC-02 | `art/README.md` "Theme sets" covers Tết kits, seated mounts, auras, `celebrate` and `celebrate.json`, layers and animation sheets, provenance and the plate rule; keeps "code-drawn, no image model" for sets | T-DC-02 | `python3 <technical-writer-agent>/scripts/doc_audit.py art/README.md && grep -q 'celebrate.json' art/README.md && grep -q 'code-drawn, no image model' art/README.md` |

**Retired:** v1's ACs 04 to 08 and 10 (direction A; T-FE-18 reverted their code); v2's ACs 30, 31, 33 and 35 and its tasks 32 and 36 (sheets and outfits, NG-100); T-FE-45's sheet prompts.

**Tasks:**

| Task rule | Text |
|---|---|
| Order | one commit per task (R-021); FE/code and FE/art side by side; both merged into `feat/WI-20261223-02-int` for QA |
| Waits for version 13 | T-FE-12, T-FE-13, T-FE-17, T-FE-28's overlay part, T-FE-29, T-FE-51 (version 13's overlay, shell, setup and podium). T-FE-11, T-FE-14, T-FE-15 and T-FE-16 run after version 13 when it merges in time; under Q-212 (a) they run on `main` as it stands (or the latest version 15 merge), without the moved parts. T-FE-28's panel part and T-FE-57 never wait. Shared files take additive edits only (`themes.ts`, `themes.test.ts`, `arena.ts`, `scenery-draw.ts` by T-FE-50, `harness.ts`, `journey-contrast.test.ts`, `app-perf.spec.ts`); T-FE-12 resolves them in one reviewed merge commit |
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
| T-FE-27 | FE/code | AC-FE-11, AC-FE-51 | 1 | 6 | `app-perf.spec.ts` (`PERF_UNCAPPED`; `PERF_FORCE` drives the harness page with `?force=1`; cost, decode trace, memory; split runs); runs start once T-FE-34 has staged the pilot sets, on the S1 layers if T-FE-48 has staged them, else on the fallback (A-824); no race over 60 s; the cost run once, headed, on the final build, in its short form (`PERF_SEEDS=1 PERF_REPS=3`, for the cost run only; AC-FE-51): ten 60 s races (all on, all off, eight parts off one at a time) and twelve 30 s races (three rounds of all on and each windowed part off), 16 minutes of race clock; reports | AC-FE-11's, then AC-FE-51's command |
| T-FE-11 | FE/code | AC-FE-01 | 1 | 7 | after version 13 merges: scratch worktree at the latest merge on `main` of version 13 and version 15; hash helpers with mask; the four records and `budget-base.md`; `src/app/records.test.ts`. Merge-order rule: if version 15 (or 13) merges after the records are taken and before M1, T-FE-11 runs again on that merge and replaces them; `budget-base.md` names the commit they came from, and T-FE-16 fails if it is not the latest of the two merges on `main` | AC-FE-01's command |
| T-FE-12 | FE/code | AC-FE-13 | 1 | 7 | merge `main`; `themes.ts` (version 13 fields), `shell.ts` (greeting colour variable), `app.css`, `theme-newyear.spec.ts` (`greeting`, `visibility`) | AC-FE-13's command |
| T-FE-13 | FE/code | AC-FE-14 | 1 | 7 | `assets.ts` (index retry, `retryArtTheme`), `layers.ts` (failure report), `shell.ts`, `screens/setup.ts` (two notices), `strings.ts`, `app.css`, `theme-newyear.spec.ts` (`cr02`, `scenery-notice`) | AC-FE-14's command |
| T-FE-28 | FE/code | AC-FE-48 | 1 | 8 | `screens/arena.ts` (panel), `overlay.ts` (banner, Top 10), `arena.css` (ornaments under an attribute set from the entry), `theme-newyear.spec.ts` (`race-ui`) | AC-FE-48's command |
| T-FE-29 | FE/code | AC-FE-49 | 1 | 8 | `screens/podium.ts`, `assets.ts` (celebrate fetch), `theme-newyear.spec.ts` (`celebrate`) | AC-FE-49's command |
| T-FE-14 | FE/code | AC-FE-12 | 1 | 9a | `theme-newyear.spec.ts` (`gate`) | AC-FE-12's command |
| T-FE-15 | FE/code | AC-FE-15, AC-FE-16, AC-FE-17, AC-FE-18 | 1 | 9a | `unchanged`, `loads` cases; `journey-fairness.spec.ts`, `seam.test.ts`, `journey-budget.spec.ts`, `theme-art.spec.ts` | AC-FE-15's to AC-FE-18's commands |
| T-FE-16 | FE/code | AC-FE-19, AC-FE-20, AC-FE-21 | 1 | 9a | on the integration branch: `background-gate.md` and its test, switches and `cutStep` from the gates, the M1 frame run, the whole suite; for the final version at M1 the frame run and the whole suite are skipped, not tested (§5) | AC-FE-20's, AC-FE-21's, then AC-FE-19's |
| T-FE-17 | FE/code | AC-FE-12, AC-FE-19, AC-FE-20, AC-FE-21, AC-FE-51 | 2 | 9b | M2: the background gate 2 pack for S2 to S5 (and gate 1's for S1 under Q-202 (a)); the gate record and its test; re-run AC-FE-15 to AC-FE-18, AC-FE-51's memory and decode runs with five real settings, the M2 frame run, the suite; only switch and `cutStep` data in `src/` | AC-FE-19's (M2), then AC-FE-21's |
| T-FE-31 | FE/art | AC-FE-37 | 1 | 10a1, 10a2 | done at 76a1168 and later: the sheet tools with WI-20261221-02's 12 findings fixed; kept for Christmas's sheets and the ledger check, not for new sheets | AC-FE-37's command |
| T-FE-33 | FE/art | AC-FE-32 | 1 | 10b1, 10b2 | done at 78efad3: the set tools, base of T-FE-46 | AC-FE-32's command |
| T-FE-45 | FE/art | AC-FE-37 | 1 | 10c3a | built part only (2de1606: ledger kinds from `jobDir`); its Tết sheet prompts retired | AC-FE-37's command |
| T-FE-46 | FE/art | AC-FE-32 | 1 | 10c3a, 10c3b | Tết kit parts and `kits.md` (revision 1 parts removed); lân and kiệu with seated clips; the aura swirl; `code_anims.py` (celebrate), `code_pack.py`, `check_sprites.py`, `theme_gates.py` (`--check-unchanged`, `--check-auras`, `--check-mounts`, back-piece ban, `--celebrate-list`, `--expect mounts\|auras\|celebrate`), `theme_contact.py`; kit roles are all 195 (the outfit-role subtraction and outfit paths removed); `--check-kits` rebuilds mounted and aura sets too; `--pilot-report` uses FR-221's revision 3 projection; `--verify` checks `celebrate.json` against the celebrate gate rows | AC-FE-32's command |
| T-FE-47 | FE/art | AC-FE-38 | 1 | 10c1, 10c2 | `tools/art/layer_prompt.py` (built for forge prompts at 5ba35b7; now writes Claude Design briefs), new `layer_export.py`, `check_layers.py` (provenance rule of revision 3.1) | AC-FE-38's command |
| T-FE-48 | FE/art, with ui-ux-designer-agent (Claude Design) | AC-FE-39 | 1 | - (art, background gate 1) | S1 layers (5 files), `anchors.json` and the scene animation art (A-841) drawn in Claude Design, exported, converted by `layer_export.py`, checked; staged in `$LAYER_DIR` for the gate; T-FE-38 places them; about 1 day of the 1.5 to 2 days of A-749 | AC-FE-39's command |
| T-FE-34 | FE/art | AC-FE-52, AC-FE-53, AC-FE-54, AC-FE-55 | 1 | - (art, kit pilot gate and the character cap) | done at 893cfab, its I149 and N178 replaced at kit gate 3: the 8 kit pilot sets in `art/work/staging/newyear-pilot/`, contact sheet, pilot report | AC-FE-52's command |
| T-FE-35 | FE/art | AC-FE-34, AC-FE-55 | 1 | - (art, kit gate 2) | about 94 kit rows and sets with `celebrate`, no mounts or auras; contact sheets | AC-FE-34's command |
| T-FE-37 | FE/art | AC-FE-34, AC-FE-53, AC-FE-54, AC-FE-55, AC-FE-61, AC-FE-62 | 1 | - (art, kit gate 3) | the other about 93 roles with `celebrate`, including the 13 leaders and 19 aura roles not in the pilot; redraws from earlier gates; the 13 held-item, 3 headwear and 31 ear redraws of 25 Dec, `ears.md` and `--check-ears` | AC-FE-34's, AC-FE-53's, AC-FE-54's, AC-FE-61's, then AC-FE-62's command |
| T-FE-49 | FE/art, with ui-ux-designer-agent (Claude Design) | AC-FE-39 | 2 | - (art, background gate 2) | S2 to S5 layers and anchors (17 files), as T-FE-48; under Q-202 (a) also T-FE-48's S1 layers and animation art | AC-FE-39's command |
| T-FE-38 | FE/art | AC-FE-36, AC-FE-37, AC-FE-55, AC-FE-62 | 1 and 2 | 11 (manifest and gate-row diffs) | the only placing task: ships `index.json` and `bg/index.json` as `[]` first (A-831); after each gate, sets, layers and sheets to `$NY`, `index.json`, `celebrate.json`, `bg/index.json`, gate rows; cap rows; `forge-ledger-lines-v3.txt` holding the ledger count at G0 v3 (398) at its first run | AC-FE-36's, AC-FE-37's, then AC-FE-62's command |
| T-FE-50 | FE/code | AC-FE-56 | 1 | 12 | the overlap share of both themes at the same commit (harness body boxes per frame, A-851) into `$D/perf/pack-overlap.md`; `draw.ts` (`laneOffset`, `baselineY`: 5 × 119 px bands, 16 depths under New Year), `scenery-draw.ts` (the track top and lane lines under New Year, replaced by T-FE-58), `layer-draw.ts` (the new layer bands, the fallback squash, the stand-in scale and crop), panel and banner sizes per design spec revision 2.1 (with T-FE-28); tests and `theme-newyear.spec.ts` (`pack`) measuring both themes | AC-FE-56's command |
| T-FE-51 | FE/code | AC-FE-57 | 1 | 12 | `overlay.ts` (the New Year tag rule: nudge, hide, 500 ms holds), new `overlay-tags.test.ts`, `theme-newyear.spec.ts` (`tags`); after version 13 merges (its overlay) | AC-FE-57's command |
| T-FE-52 | FE/code | AC-FE-58, AC-FE-59 | 1 | 12 | `layers.ts` or `layer-draw.ts` (stand-in behind `import.meta.env.DEV`), `strings.ts` (2 strings × 2 languages), new `standin.test.ts`, new `src/app/dist-plate.test.ts` | AC-FE-58's, then AC-FE-59's command |
| T-FE-53 | FE/code | AC-FE-60 | 1 | 12 | `theme-newyear.spec.ts` (`distinct`) | AC-FE-60's command |
| T-FE-54 | FE/art | AC-FE-61 | 1 | 10c3b | `theme_gates.py --check-occlusion`; eye line and signature-prop group per role in `kits.md` | AC-FE-61's command |
| T-FE-55 | FE/code | AC-FE-47 | 1 | 13 | rework the built toggle (4bd6030) to design spec 2.1: `role="switch"`, `aria-checked`, between Stop race and VI/EN; `screens/arena.ts`, `theme-newyear.spec.ts` (`toggle`), `toggles-race-only.spec.ts` | AC-FE-47's command |
| T-FE-56 | FE/code | AC-FE-43, AC-FE-44, AC-FE-45, AC-FE-46 | 1 | 13 | done, its positions replaced by T-FE-58: move the built market parts (91a2738 to 4015fd5) to design spec 2.1's positions under the lowered horizon: crowd, lanterns, sparkles, awnings, sun and clouds, the lion lane and size, the burst origin, the fireworks cells, roofline and keep-outs; `market.ts`, `market.test.ts` | AC-FE-43's to AC-FE-46's commands |
| T-FE-57 | FE/code | AC-FE-48 | 1 | 13 | the lead-change banner's position only, under New Year: one rule in `src/styles/arena.css` under the New Year attribute puts `.ar-banner` at stage y 122 to 155 (design spec 2.1 A-786), replacing today's FinalStretch `top: 188px` there; no restyle; `theme-newyear.spec.ts` (`banner-place`). Version 13 does not edit `arena.css` (its branches change only `overlay.ts` among the arena files), so it does not collide | `pnpm build && pnpm exec playwright test e2e/theme-newyear.spec.ts -g banner-place` |
| T-FE-58 | FE/code | AC-FE-42, AC-FE-43, AC-FE-44, AC-FE-45, AC-FE-46, AC-FE-56, AC-FE-63 | 1 | 14a | built at 48c849a4, 5be4de33 and 2ec79931, to be tested: `scenery-draw.ts`, `draw.ts`, `arena.ts`, `layer-draw.ts`, `market.ts`, `overlay.ts`, `themes.ts` (dusk colour), their tests; `track-scenery.fixture.json` replaces `v12-scenery.fixture.json` | AC-FE-63's, AC-FE-42's to AC-FE-46's, then AC-FE-56's command |
| T-FE-59 | FE/art | AC-FE-38, AC-FE-39 | 1 | 14b | built at 5e41729c: far-sky and far-roofs at 191 px, `anchors.json`, provenance; `s1_art.py`, `s1_artboards.py`, `layer_prompt.py`, `check_layers.py` | AC-FE-38's, then AC-FE-39's command |
| T-FE-60 | FE/code | AC-FE-01, AC-FE-15 | 1 | 14a | new `e2e/theme-track.spec.ts`: hashes of each arena view above and below the track rows, recorded in a scratch worktree at 250d4496 into `$D/records/outside-track-hashes.json`, then compared here; after it passes, the five arena records of AC-FE-01 taken again; `budget-base.md` | AC-FE-15's, then AC-FE-01's command |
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
| 10c1 `layer_prompt.py` | T-FE-47 (5ba35b7), split by file | RV-cr | about 390 |
| 10c2 `check_layers.py` | T-FE-47 (5ba35b7), split by file | RV-cr | about 360 |
| 10c3a Set tools for v3, built | T-FE-45's built part, 7f884fe | RV-cr | about 440 |
| 10c3b Set tools for v3, rest | the rest of T-FE-46, T-FE-54 | RV-cr | about 450 |
| 11 Manifests and gate rows | T-FE-38 | RV-cr | about 100 |
| 12 Lowered horizon, tag rule, stand-in, regression | T-FE-50 to T-FE-53 | RV-fe, RV-ux, RV-cr | about 350 |
| 13 Toggle, market and banner place to 2.1 | T-FE-55 to T-FE-57 | RV-fe, RV-ux, RV-cr | about 200 |
| 14a New lanes and track, outside-track check | T-FE-58, T-FE-60 | RV-fe, RV-ux, RV-cr | about 200 |
| 14b Taller sky: art tools | T-FE-59 | RV-cr | about 240 |

A part over 500 is split at its task commits, or by file where one commit exceeds it.

### Schedule and Virgo's gates

Every gate is Virgo's own message, quoted in `handoff.md`.

| When | FE/code | FE/art | Gate |
|---|---|---|---|
| 23 to 24 Dec, after G0 v3 | T-FE-18 to T-FE-26 built, T-FE-27 in part (80f531c); T-FE-50, T-FE-52, T-FE-53; T-FE-27's pilot run on the fallback (A-824) once T-FE-34 stages | T-FE-46, T-FE-54; T-FE-34 (8 kit pilot sets); T-FE-47's Claude Design update; T-FE-48 starts (S1 in Claude Design) | - |
| 25 Dec | T-FE-55, T-FE-56, T-FE-57, T-FE-58, T-FE-60; review parts 1a, 1b, 1c, 2, 3, 14a | pilot report with the frame figures; T-FE-59; review part 14b | **Kit pilot gate and the character cap** (8 sets, frame rate, bytes, projection); no batch before it (FR-221) |
| 25 to 26 Dec | T-FE-11 once version 13 merges; review parts 10a1 to 10b2 | T-FE-35 (about 94 kits, about 5 h) after the gate | **Kit gate 2**, 26 Dec evening; cut steps 1 to 3 and 6 to 12 only with his approval |
| 28 Dec 12:00 | - | - | **Scene decision point** (Q-202): S1 layers and animation art staged and passing `check_layers.py`, then background gate 1; else Q-202's answer applies |
| 27 to 28 Dec | T-FE-12, T-FE-13, T-FE-28, T-FE-29, T-FE-51, T-FE-14; review parts 4 to 6, 12 and 13 | T-FE-37 (about 93 roles with the 13 leaders and 19 auras not in the pilot); T-FE-48 finishes | **Kit gate 3** (with mounts and auras), 28 Dec; **background gate 1** (S1 layers, animations, fireworks capture, 99% tag share, image cap) on 28 Dec afternoon if S1 is ready by 12:00, else the **fallback scene gate** (Q-202 (a)) |
| 29 to 30 Dec | T-FE-15, T-FE-16; review parts 7, 8, 9a (29 Dec); the 10-minute smoke test before the merge; the QA run is skipped at M1, not tested | T-FE-38 after each gate; review parts 10c1 to 10c3b, 11 | no G3 at M1 (the test rule below); **G4a: Virgo approves M1** by 30 Dec 23:59, shown what is not tested; merge to local `main`; L10 on the M1 build; **release: Virgo is asked separately, then `main` is pushed to GitHub, planned for 30 Dec evening** |
| Jan 2027 | - | T-FE-49 (and T-FE-48 under Q-202 (a)) | **Background gate 2** (S2 to S5) and, under Q-202 (a), **background gate 1** (S1, scene animations), by 1 Feb |
| by 4 Feb | T-FE-17 | T-FE-38 | G3; **G4b: M2**, merged to local `main`; release by a push asked for separately, on 4 or 5 Feb, before Tết on 6 Feb |

| Rule | Text |
|---|---|
| Testing at M1 | Virgo's exception to R-022, for this item's merge and release (2026-12-25): "just smoke test, you have 10 mins to test before merge", and "No, skip them" to the full tests before the release. The final version gets a 10-minute smoke test. Every AC command, test case and launch run not run on the final commit is "not tested", never passed; earlier results are quoted with the commit they belong to; G2 to G4 are not claimed as passed. The merge question, the delivery report and the launch checklist list what was skipped. It is not a merge or release approval |
| Version 13 late | Q-212's rule (recommended (a)): M1 keeps 30 Dec; it ships everything except the parts that need version 13's code: greeting chips (T-FE-12), the CR-02 and scenery notices (T-FE-13), the banner and Top 10 restyle and the tag rule in `overlay.ts` (T-FE-28's overlay part, T-FE-51) and the podium celebrate (T-FE-29), which move to a later merge; the banner's position moves anyway (T-FE-57, `arena.css`); T-FE-11 and T-FE-14 to T-FE-16 run on `main` as it stands; Virgo is told at the next gate (RK-91) |
| Rejection | a set: one redraw, then its normal set (FR-220); a layer: 2 more takes, then FR-267's fallback (FR-267) |
| Change after approval | shown again before the merge |

## 6. Data delta

**Migration intent:** none stored; static data, art files and in-memory state (R-016).

```dbml
// Static data and in-memory state only; no table is stored.
Table Theme {
  id varchar [pk, note: 'normal | christmas | newyear']
  windows varchar [note: 'christmas 12-01..12-26, newyear 12-27..the season tetEnd (2027-02-20); SEASONS keeps tetEnd only (FR-212 changed)']
  parts varchar [note: 'version 13 booleans plus crowd, lanterns, petals, sparkles, branches, awnings, sunClouds, lionDance, uiIn, finishBurst, fireworks; false in normal and christmas']
  cut_step int [note: 'FR-283 step applied, 0 to 12; steps 4 and 5 from a report; any other step acting on a switched-on part only with a quoted approval (A-805, Q-193)']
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
  provenance varchar [note: 'FR-264: Claude Design route (ui-ux-designer-agent), artboard id, export sha256, date, plate reference-only note (BR-52)']
}

Table RoleSet {
  role_id varchar [pk]
  kit_parts varchar [note: 'kits.md row: headwear, neck, held, pet (any may be left out, at least one shown)']
  mount varchar [note: 'lan | kieu | null; the 15 leaders']
  aura boolean [note: 'the 21 roles of Q-200 (a)']
  celebrate varchar [note: 'fifth clip, celebrate.webp, at most 4,000 B']
}

Table CelebrateList {
  theme_id varchar [ref: > Theme.id, note: 'public/art/themes/newyear/celebrate.json: role ids whose celebrate passed its gate (V2-N03)']
}

Table SessionState {
  still boolean [note: 'the still toggle, in memory, New Year only (A-861)']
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
| GET | `art/themes/newyear/celebrate.json` | at the pick, with `index.json` | `["V001", …]` | missing or bad: none listed, no notice |
| GET | `art/themes/newyear/<id>/celebrate.webp` | podium only, listed roles | strip | `victory` kept |

## 8. UI states

**Design:** `docs/delivery/WI-20261223-02/design/design-spec.md`, revision 2.1 (binding; RV-ux checks it). Overrides: v5's positions of the track, layers, street parts, sun, clouds, fireworks and dusk (AC-FE-38, 39, 42 to 46, 56) and the track in all three themes (AC-FE-63); A-830 (no lion dance on the fallback without its sheet); colours from the entry as CSS variables (A-796). The still toggle follows the spec's A-793: a `role="switch"` between Stop race and VI/EN (AC-FE-47).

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
  Then at most 4 bursts show in the open sky above the roofs, and no window holds more than 3 flashes a second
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
  Then the banner shows with a gold border, ends above stage y 160, fits, and animates in within 400 ms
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
Scenario: Normal and Christmas change in the track only
  When Normal, then Christmas, races at the merge candidate
  Then everything outside the track rows matches main 250d4496 pixel for pixel, every new arena record and every kept screen and race UI record matches, no still toggle shows, and no New Year image loads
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
  Then each seed holds 55 fps median and 45 fps 1% low at a 60 s clock, no race runs over 60 s, and the one headed cost run, on seed 1, reports a total within 3.8 ms or says it is inconclusive
```

TC-14 covers: AC-FE-32, AC-FE-34, AC-FE-36, AC-FE-38, AC-FE-39, AC-FE-52, AC-FE-53, AC-FE-54, AC-FE-55, AC-FE-61, AC-FE-62

```gherkin
Scenario: Art tools and staged art
  When every art tool's self-test and checker runs over the placed sets, layers and sheets
  Then every one exits 0, every set is its normal rig plus kit, mount or aura only, each placed set is in index.json with a quoted gate row, celebrate.json matches the gate rows, each layer setting reaches a 99% tag-band share, no overlap passes its accepted limit, and no Tết headwear hides an ear
```

TC-17 covers: AC-FE-50

```gherkin
Scenario: New Year colours keep tags readable
  When the contrast test runs over every New Year code colour
  Then each plate or rim reaches 3:1, UI text 4.5:1, and no colour is within ΔE 10 of the signal yellow
```

TC-18 covers: AC-FE-56, AC-FE-57

```gherkin
Scenario: The lowered horizon and the tag rule under New Year
  Given seeds 1 to 3, 200 runners, a 60 s clock
  When the leader is at 10% of the course
  Then the track top is at y 325, the five painted lanes are 119 px each down to y 920, feet lie between y 325 and 920 in 16 depths per band, the overlap shares of both themes, the missed 90% target and Virgo's "Accept for 30 Dec" are in the record, no two visible tags overlap, at least as many tags show as under Normal, and every hidden tag re-shows only after 500 ms clear
```

TC-19 covers: AC-FE-58, AC-FE-59

```gherkin
Scenario: The plate is a dev-only stand-in
  When the dev server shows New Year with no layers placed
  Then the plate shows with its stand-in label, and a production build holds no plate bytes and never requests it
```

TC-20 covers: AC-FE-60

```gherkin
Scenario: Runners do not repeat roles
  When a plain New Year race deals 200 runners on seeds 1 to 3
  Then at least 195 distinct roles race and no role has more than 2 runners
```

TC-21 covers: AC-FE-63

```gherkin
Scenario: Five equal lanes in every theme
  Given 200 runners, then 5 runners, on a 60 s clock
  When a race runs under Normal, Christmas and New Year
  Then five equal lanes show with white dashes on all six edges, the dashes keep their place on the track while the camera moves, a dark strip shows by the fence under Normal and Christmas only, and each of the 5 runners stands on its row's baseline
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
  Then every one exits 0, and each test left out because it plays a race over 60 s is named as not tested
```

## 10. Risks and irreversible steps

| Risk | Likelihood | Impact | Mitigation | Owner |
|---|---|---|---|---|
| Layers, parallax and animations miss 55 fps (RK-80) | medium | high | pilot split runs; uncapped cost per part; FR-283 cut order | FE/code, Virgo |
| JS over 10,240 B (CH-15) | high | medium | per-task record; Virgo told at background gate 1 | FE/code |
| History: agent-sprite-forge failed on 23 Dec (Codex CLI 0.180.0, plugin 0.6.0, 19 of 19 calls); Virgo answered "Update agent-sprite-forge", then "Replace sprite-forge for the scene", which supersedes it | - | - | the forge route is off the path; NFR-140 forbids new ledger rows | - |
| S1 layers and animation art not ready in Claude Design by 28 Dec 12:00 | medium | high: M1 without the market | T-FE-48 starts at G0 v3; Q-202's rule; code-drawn fallbacks for petals, sparkles and burst (A-822) | FE/art, Virgo |
| The scene looks flatter and more illustrated than the painted plate (RK-130) | high | medium | Virgo sees S1 at background gate 1 before any other setting is drawn; FR-267 fallback | FE/art, Virgo |
| Style drifts between settings (RK-110) | medium | medium | S1 first; the plate as style reference; per-setting gate | FE/art |
| 195 kits, 15 mounts, 21 auras and 195 clips with three kit gates in 6 days (RK-120) | high | medium | code-drawn, no sheets; per-role fallback (FR-220) | FE/art |
| A kit part reads as a changed character (RK-122) | medium | medium | `--check-unchanged`; Virgo at the kit gates | FE/art, Virgo |
| Decode hitches or memory on the event machine (RK-113) | medium | high | off-thread decode, three settings resident, trace check | FE/code |
| Tag-band share under 99% on real layers (A-778) | medium | medium | guidance keeps the band dark or light; `check_layers.py` measures; retake | FE/art, Virgo |
| Garbled painted text (RK-111) | high | low | FR-266 letter check at the gate | FE/art, Virgo |
| Version 13 slips (RK-91) | medium | high | pre-version-13 tasks wait for nothing | orchestrator |
| Version 15 merges before or after version 13 and shares options, strings, setup, app helpers and arena files | high | medium: stale bases or hashes, conflicts | merge-order rule: T-FE-11 re-records on the latest merge; T-FE-12 merges `main` after version 13 (M1 does not wait for version 15); ADR-014's course length is read, not pinned (A-795) | orchestrator, FE/code |
| Merge conflicts with version 13 in shared files (the pre-version-13 tasks named in the "Waits for version 13" rule) | high | low | additive edits; one reviewed merge at T-FE-12 | FE/code |
| Reviews, QA and G4a squeezed into 29 and 30 Dec | high | medium: M1 slips or ships parts off | review parts as tasks close from 25 Dec; switches let late parts ship off | orchestrator |
| Shared class changes Normal's race UI (RK-115) | medium | high | ornaments under an attribute set only for New Year; NFR-136 hashes | FE/code, RV |
| The lowered horizon gains only about 6 to 11 points of overlap (A-850, estimated); the shorter scene shows less market; the compact panel and banner read smaller (RK-140) | high | medium | measured at 91.8, 91.9 and 99.6% of Normal on the new course, over the 90% target; Virgo: "Accept for 30 Dec"; a crowding fix for every theme is proposed, not started | FE/code, Virgo |
| Normal and Christmas are live, and both change their track with this release; the track has no switch of its own | certain | medium: a defect shows in every theme, on event days too | Virgo saw all three and approved the look; AC-FE-15 is the check that the rest of the canvas is unchanged, and it is "not tested" unless it is run on the final commit; L10 before the push; only a revert and a new release removes it | FE/code, Virgo |
| Hidden tags lose a friend's runner (RK-141) | medium | low | leader and followed tags never hide; find runner works | FE/code |

**Irreversible steps needing human approval** (each is Virgo's own message, quoted in `handoff.md`):

| Approval point | What it releases |
|---|---|
| Q-202 at G0 | what M1 ships if S1's layers are not ready for background gate 1 by 28 Dec 12:00 |
| Kit pilot gate and **the character art cap** | the cap row from the revision 3 projection; no set under `public/` before it (NFR-103) |
| Background gate 1 (S1, animations, fireworks capture) and **the image cap** | S1 layers and sheets under `public/`; switches on; NFR-130's 3,500,000 B or his figure |
| Background gate 2 (S2 to S5) | those settings in `bg/index.json` |
| Kit gates 2 and 3 (gate 3 with the mounts and auras), with `celebrate` | sets, clips and `celebrate.json` under `public/` |
| Cut steps 1 to 3 and 6 to 12 (FR-283, Q-193) | that cut; past step 12 his choice |
| G4a; G4b | the merge to local `main` only (R-006) |
| The push of `main` to GitHub, asked separately after each merge; for M1 planned for 30 Dec evening | the public release (README, "Release to the live site"): New Year, and the new track under Normal and Christmas |

**Trunk paths:** `src/styles/themes.ts`, `src/app/options.ts`, `src/app/shell.ts`, `src/app/screens/setup.ts`, `src/app/screens/arena.ts`, `src/app/screens/podium.ts`, `src/arena/assets.ts`, `src/arena/scenery-draw.ts`, `src/arena/arena.ts`, `src/arena/overlay.ts`, `src/arena/layers.ts`, `src/arena/layer-draw.ts`, `src/arena/market.ts`, `src/arena/draw.ts`, `src/styles/arena.css`, `src/styles/app.css`, `src/app/strings.ts`, `src/arena/strings.ts`, `e2e/app-helpers.ts`, `e2e/journey-budget.spec.ts`

### Rollout

**Flag:** none: no flag client; the picker, 11 switches, `cutStep`, manifests and date window are data
**Kill switch:** an animation: its switch off (AC-FE-20); frame rate: raise `cutStep`; a setting: drop it from `bg/index.json`; all layers: empty `bg/index.json`; a role: drop it from `index.json`; the date default: remove New Year's `windows`; shared code, the new track in all three themes included: the README rollback. Minutes plus a release (a push of `main`), not measured
**Exposure steps:** the merge to local `main` exposes nothing; Christmas stays the live default until `main` is pushed to GitHub, asked separately and planned for 30 Dec evening. That push changes both live themes too: Normal and Christmas show the new track at once, for every host, with no step in between; New Year then until 20 Feb; M2 adds the S2 to S5 layers (and, under Q-202 (a), S1 and the scene animation art)
**Launch checks** (at M1 a check that is skipped stays "not tested", §5):
- L1: Normal: outside the track rows equal to 250d4496; the new arena records, masked setup and race UI hashes match on each merge commit (DRV-01)
- L2: Christmas: the same, with its screen and race UI hashes (DRV-01)
- L3: JS ≤ base + 10,240 B, CSS ≤ base + 4,096 B; the next bases recorded (NFR-105)
- L4: `frame-rate-m1.md`, `frame-rate-m2.md`: each seed ≥ 55 median, ≥ 45 1% low (DRV-04)
- L5: role folders ≤ Virgo's cap; `bg/` and `anim/` ≤ 3,500,000 B or his figure (NFR-103, NFR-130)
- L6: live site in the window: New Year by default; every listed file 200; the new track under Normal and Christmas
- L7: live site, a layer or the role index blocked: its notice and fallback
- L8: closing report names every role, setting and animation shipped short or off, and the scene-route outcome (NFR-113)
- L9: no new `.forge` ledger rows since `forge-ledger-lines-v3.txt` (NFR-140)
- L10: Virgo races each theme on the event machine from the M1 build, before the push
- L11: `animation-cost.md`: total ≤ 3.8 ms in the short run on seed 1, or the run reported as inconclusive; textures ≤ 64 MB; 0 decode long tasks at 60 s (NFR-131, NFR-132, NFR-135)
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
| NFR-108, FR-293, WCAG 2.2.2 (P3) | AC-FE-09, AC-FE-47 | TC-05 |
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
| FR-216, FR-231, FR-290, BR-41, BR-51 | AC-FE-32, AC-FE-34 | TC-14 |
| FR-218, FR-219, FR-220, FR-221, FR-261, FR-291, FR-292, FR-286 (sets), Q-200 | AC-FE-52, AC-FE-53, AC-FE-54, AC-FE-55 | TC-14 |
| NFR-103, NFR-113, DRV-06 | AC-FE-36 | TC-14 |
| NFR-140, NFR-112, FR-179, FR-265, NG-96, NG-100 | AC-FE-37 | TC-10 |
| FR-264, FR-265, NFR-130, NFR-135 (bytes), BR-52 | AC-FE-38, AC-FE-39 | TC-14 |
| R-015 | AC-FE-21 | TC-16 |
| FR-300, NFR-150, BR-60, Q-210 | AC-FE-56 | TC-18 |
| FR-301, NFR-151 | AC-FE-57 | TC-18 |
| FR-302, NFR-153, FR-265 | AC-FE-58, AC-FE-59 | TC-19 |
| NFR-154, Q-211 | AC-FE-60 | TC-20 |
| NFR-152 | AC-FE-61 | TC-14 |
| Virgo "Change all three now", FR-300, BR-60 | AC-FE-63 | TC-21 |
| FR-290, Virgo "don't hide ears" | AC-FE-62 | TC-14 |
| README, `art/README.md` | AC-DC-01, AC-DC-02 | TC-16 |

## 12. Open questions and assumptions

1. Accept SB-WI-20261223-02-v3; the v3-only art tasks (T-FE-34, T-FE-35, T-FE-37) wait for it. (answered at G0 v3, 2026-12-24; see the G0 record v3)
2. Confirm A-821 to A-832 and A-860 to A-865 below. (non-blocking)
3. Q-202 (scene fallback, departs from NFR-113's Chợ Tết layers at M1 under option (a)): the S1 layers and scene animation art come from Claude Design (A-840). If they are not staged and passing `check_layers.py` by 28 Dec 12:00, the single decision time: (a) recommended: M1 keeps 30 Dec with the fallback scene and `bg/index.json` = `[]` (table below), and the layers and scene animations move to INC-2; (b) M1 moves day for day until background gate 1 passes, which may miss 31 Dec. (answered at G0 v3, 2026-12-24; see the G0 record v3)
4. Q-212 (Q-194 refined for FR-300; NFR-113): if version 13 has not merged by about 27 Dec, (a) recommended: M1 keeps 30 Dec and ships everything except the parts that need version 13's code; it includes the lowered horizon (T-FE-50, an additive edit to the shared `scenery-draw.ts`), the compact panel (`screens/arena.ts`, `arena.css`) and the banner moved to end above y 160 (T-FE-57, `arena.css`), both of which FR-300 needs; the greeting chips, both Setup notices, the banner and Top 10 restyle, the tag rule and the podium celebrate move to a later merge before 4 Feb; T-FE-11 and T-FE-14 to T-FE-16 run on `main` as it stands; (b) as Q-194 was answered, the whole race UI restyle moves too, and M1 would show today's panel and banner (top 188) over the lowered track. (answered at G0 v3, 2026-12-24; see the G0 record v3)
5. Q-191: if gzipped JS passes +10,240 B (CH-15), raise the allowance to the measured figure (recommended), or cut code parts? Asked at background gate 1. (non-blocking)

**Known gaps at M1** (named in the merge question and the closing report, never as passed):

| Gap | Requirement | Basis |
|---|---|---|
| Races over 60 s under New Year are not tested: decode and upload at 300 s and 600 s, and memory growth in a long race. A freeze that shows only after 60 s would not be caught | NFR-132 | "just test on 1 mins, no need test over 60s" |
| Suite tests that play a race over 60 s, under every theme: those behind `SLOW`, `SPEED` and `GATE`, and the six seeded 180 s races in `journey-tags.spec.ts` (tags, followed runner), which AC-FE-21's command leaves out by name | R-015, R-022 | the same words; run-ledger ruling, 2026-12-25T09:35Z |
| New Year's pack is more crowded than the target | NFR-150 | "Accept for 30 Dec", and "Yes, within 1 point (Recommended)"; follow-up: a crowding fix for every theme, proposed, not started |
| Normal and Christmas are not pixel-identical to `main`: their track rows and the runners' feet change | NFR-100, NFR-101, R-025 | "Change all three now"; the rest of the arena canvas must still match pixel for pixel (AC-FE-15), a check that does not exist before T-FE-60 |
| The final version is not fully tested: only the 10-minute smoke test runs on it. The whole suite, the headed frame-rate, decode, memory and cost runs, and any AC command not run on the final commit are not tested; earlier results belong to 0989c005 and eca25284, before the new lanes and track. Faults only those tests would find can reach the live site, in all three themes | R-022, NFR-100 to NFR-102, NFR-132, NFR-135 | "just smoke test, you have 10 mins to test before merge", "No, skip them"; ruling 2026-12-25T15:16Z |
| Animation cost is not proven yet: the first headed run was inconclusive (`animation-cost.md`, d4918c21) | NFR-135 | the run on the final build (AC-FE-51) would close it; it is skipped before the merge and the release, so it stays not tested |
| The animation cost, even if the short run passes, rests on one seed: weaker evidence than v3's three, and the total comes from one pair of 60 s races | NFR-135 | the short run, accepted with v4 ("Accept version 4") |

| Under Q-202 (a) | M1 | Moves to INC-2 |
|---|---|---|
| Scene | Normal scenery with the New Year track; petals and sparkles (switch) in their code-drawn form (A-822), finish burst, UI animate-in; race UI, still toggle; `bg/index.json` = `[]` (an empty manifest is success, so no scenery notice) | S1 layers, crowd, lanterns, sun and clouds, lion dance, fireworks, T-FE-48's art and background gate 1 |
| Characters | every approved kit, mount, aura and celebrate clip | - |
| Gate | **fallback scene gate**, 28 Dec: Virgo approves the code-drawn parts (petals, sparkles if wanted, finish burst, UI animate-in) and the race UI on the fallback pack; `background-gate.md` records it and the switch values M1 ships (crowd, lanterns, sun and clouds, lion dance, fireworks off) | background gate 1 approves the layers and scene animations and turns their switches on |
| ACs | AC-FE-11 and AC-FE-51 run on the fallback (A-824); AC-FE-12 with `FALLBACK=1`: at least 10 stills (S1 view, finish, race UI, EN and VI, reduced motion) and 3 captures (petals, finish burst, UI animate-in); AC-FE-09 without its lion and firework clause; AC-FE-39 and AC-FE-46 waived at M1 | AC-FE-39, AC-FE-46, AC-FE-09's lion and firework clause, AC-FE-12's full counts, AC-FE-51's layer memory and decode lines |
| Answered at G0 v2, still binding | Answer |
|---|---|
| Q-190 | "Accept (Recommended)": the gala sheets stay in history |
| Q-193 | "Accept v2": FR-283 revision 3, steps 4 and 5 without asking, 1 to 3 and 6 to 12 at a gate |
| Q-194 | "Keep 30 Dec, smaller (Recommended)": NFR-113's reduced M1 |
| Q-192 | lapsed with the sheets |
| Q-210 | "Horizon only (Recommended)", 2026-12-24: the lowered horizon, at most 90% of Normal; missed at 91.8, 91.9 and 99.6% on the new course, and accepted by him on 2026-12-25: "Accept for 30 Dec" (AC-FE-56) |
| Q-211 | closed in revision 3.2: "many runners look identical" came from the perf smoke run's routing to 8 pilot sets; AC-FE-60 guards it |

**Readiness re-check for revisions 2 and 3** (RR-WI-20261223-02-r1's lenses applied to the changed and added IDs; none blocking):

| ID | Target | Lens | Challenge | Resolution |
|---|---|---|---|---|
| CH-14 | P3 still toggle | completeness | Virgo added a still-scenery toggle at P3; no requirement or design text defines it | A-861 |
| CH-15 | NFR-105 | feasibility | A loader, renderer, 10 animations, fireworks, race UI, toggle and two notices in 10,240 B gzipped JS; Christmas's 6 kinds took 2,743 B | A-862 |
| CH-16 | NFR-136 | clarity | "this item's merge base" for the race UI hashes, while version 13 is unmerged | A-863 |
| CH-17 | NFR-102, NFR-135 | nfr | The pilot run was capped at 60 Hz (62.5 / 55.6), so it shows no headroom; NFR-135 needs uncapped timing | A-864 |
| CH-18 | FR-269 | edge-case | At M1 every setting reuses S1, so residency across settings is only exercised at M2 | A-865 |
| CH-19 | FR-262, FR-277 | consistency | Version 15 (ADR-014) scales course length and blends with the clock and adds 600 s | A-795, AC-FE-44 |
| CH-20 | design spec Tokens | conflict | "UI values in CSS under the theme's data attribute" would put "newyear" in CSS selectors in `src/` | A-796 |
| CH-21 | FR-265 | security-compliance | "Never reproduce the plate's composition" needs a check, not only a gate | A-797 |
| CH-22 | built work | value | Revision 1 code and art exist; what is kept must be explicit | A-798, A-799 |
| CH-23 | FR-262, FR-270 to FR-277 | feasibility | The forge route broke (19 of 19 S1 calls); revision 3.1 moves the scene art to Claude Design, which has its own time and look risk (RK-130) | Q-202, A-824 |
| CH-24 | FR-286, AC-FE-49 | completeness | QA V2-N03: how a set declares its celebrate clip | A-821 |
| CH-25 | FR-290 | clarity | "exactly as in its normal rig" needs a mechanical check | `--check-unchanged` (AC-FE-32) |
| CH-26 | NFR-140 | clarity | What "0 image-model calls" is checked against | AC-FE-37: no new ledger rows after the G0 v3 count |
| CH-27 | FR-221 | feasibility | The pilot frame run needs the Chợ Tết layers, which the broken route cannot make | A-824 |

| ID | Assumption | Source |
|---|---|---|
| A-860 | Outside IDs used here: FE-art-3-01 and G-01 to G-06 are in `run-ledger.md` and `envelopes/FE-art-3.md`; R-015, R-016, R-021 in `docs/steering/constraints.md`; A-544 in WI-20261222-01's Brief; A-708 in v1 of this Brief (INC-2 is data only); L1 to L11 in §10 Rollout | this Brief |
| A-861 | Superseded by design spec 2.1's A-793: the still toggle is a `role="switch"` between Stop race and VI/EN; still = reduced motion or the toggle | P3 2.1 |
| A-862 | Each code task records gzipped JS growth; over 9,216 B before T-FE-28, Virgo hears it at background gate 1 with the parts that could be cut | CH-15 |
| A-863 | The race UI hashes are recorded with T-FE-11's baselines on the latest of the version 13 and version 15 merges on `main` (merge-order rule) | CH-16 |
| A-864 | The floor runs use the reference Mac's display rate as the Christmas run did (A-752); the cost runs are uncapped; the pilot is re-run on the v2 pilot sets | CH-17 |
| A-865 | `bg/index.json` lists approved settings; unlisted settings reuse S1; with no S1, the Normal scenery with the New Year track; residency is tested on fixtures at M1 | CH-18; FR-267 |
| A-795 | Layers and their anchors tile within each setting at any course length; the 4% blends scale as ADR-014 says | CH-19 |
| A-796 | UI and screen colours are CSS variables set by the shell from the entry; ornament rules sit under a `data-ui-ornament` attribute, never a theme name | CH-20; NFR-112 |
| A-797 | `check_layers.py` refuses a layer whose 64-bit perceptual hash is within 10 of the plate's or the mockup's; Virgo judges the rest at the gate | CH-21; A-751 |
| A-798 | Kept: 202e1d4, 8236ab9 and ff922cc less the season row and direction A tokens, `ciede2000.ts`, the contrast harness, `?phasestep=` and the flash scanner, the perf harness. Reverted: 5639536, ac7f02b, 2b693e0, ca6dbc0 and the direction A parts of bad62a6 and 3b195dc | CH-22; delta §3 |
| A-799 | Art kept: T-FE-31 and T-FE-33 tools; revision 1's kit parts in `art/themes/newyear/kit/` (sparkler, firecrackers, top hat, paper crown, carp and the rest) and their `kits.md` rows are removed by T-FE-46 and replaced by the Tết parts; the traditional kirin as the lân base; the cloud carriage as the kiệu base; the 4 gala sheets superseded (Q-181, Q-190) | CH-22; Q-183 |
| A-800 | Ledger rows keep `kind: "image"`; `check_sheets.py --kinds` derives the kind from `jobDir`; kept for history; revision 3.1 allows no new rows (NFR-140) | NFR-140 |
| A-801 | Superseded by the delta's A-841: the scene animation art comes from Claude Design within §4a's 795,000 B | A-841 |
| A-802 | `celebrate.webp` sits in each set folder, outside the four strips' 15,000 B, at most 4,000 B | NFR-104 |
| A-803 | At M1 the last setting is S5 drawn with the Chợ Tết layers, whose far layer is a sky and roofs pair, so dusk and fireworks work at M1 | FR-285; design spec |
| A-804 | QA revised `qa/test-cases.md` to v2; A-829 revises it to v3; the rulings G-01 to G-06 and V2-G01 to V2-N07 stand | run ledger |
| A-805 | FR-283's cut order is one integer `cutStep` in the entry; the renderer applies every step up to it to the parts that are on; steps 4 and 5 may be set from a report; any other step that acts on a switched-on part needs Virgo's quoted approval (Q-193, AC-FE-20) | FR-283; Q-193 |
| A-806 | The pilot frame run uses the staged S1 drafts before background gate 1; their approval comes at that gate | FR-221 |
| A-807 | Mounted riders sit in every clip (now FR-218 and A-811), fixing FE-art-3-01 | FE-art-3-01 |
| A-830 | Without its sheet the lion dance cannot be drawn, so the FR-267 fallback shows petals, sparkles (switch), UI animate-in and the finish burst; the lion dance joins when its sheet is placed | CH-23 |
| A-831 | Run-ledger rulings: `public/art/themes/newyear/index.json` and `bg/index.json` ship as `[]` until a gate adds ids, shipped by FE/art in its folder (FAQ Q-12), so `vite preview` and `gh-pages` answer the same; a non-JSON answer counts as a load failure (the CR-02 path) | run ledger, 2026-12-23 and 2026-12-24 |
| A-832 | Brief assumptions A-789 to A-794 were renumbered A-860 to A-865 because design spec 2.1 uses A-785 to A-794 (its A-790 is the stand-in, A-793 the toggle); the G0 v2 record keeps the old numbers | design spec 2.1 |
| A-821 | A set declares its celebrate clip through the theme folder's `celebrate.json`, generated by `theme_gates.py --celebrate-list` from the celebrate gate rows; the loader reads it once with `index.json`; `index.json` keeps its array-of-strings shape (FR-232) | CH-24; QA V2-N03 |
| A-822 | Petals, sparkles and the lì xì are code-drawn (2 to 8 px dots and rectangles), not in `anim/parts.json` (run-ledger keys contract), so they work on the fallback | CH-23; run ledger |
| A-823 | Kit pilot roles: V001 and W080 (auras), I149 (lân), N178 (kiệu), V020 and W095 (Goat pet), W076 and I156 (kit only) | FR-221; A-813 |
| A-824 | Until the S1 layers are staged, the pilot and merge frame runs use FR-267's fallback scenery; the full layer run is repeated at background gate 1 when layers exist | CH-27 |
| A-825 | Kit gates: kit pilot (8), kit gate 2 (about 94, kits only), kit gate 3 (about 93, with the 13 leaders not in the pilot and the remaining auras), as A-813 | A-813 |
| A-826 | The 4 Tết pilot sheets never drawn and the 4 gala sheets stay unused; no sheet is approved or placed again (NG-100, A-812) | NG-100 |
| A-827 | Revision 1 and 2 outfit sets in `art/work/` are not shipped; the 8 pilot sets are redrawn as kit sets | delta §3 |
| A-828 | The still toggle follows FR-293 and the run-ledger ruling V2-N04: under reduced motion it shows pressed and disabled | FR-293 |
| A-829 | QA revises its cases to v3: the sheet and outfit cases retire, kit, mount, aura and `celebrate.json` cases are added | V2-N09 |

### Implementation FAQ

| Q | Question | Answer | Status |
|---|---|---|---|
| Q-01 | What is deleted (deletion cascade)? | Revision 3: the sheet and outfit tasks and ACs, the Tết sheet prompts, revision 1's kit parts and the outfit pilot sets; no sheet is approved or placed again; the 4 approved gala sheets stay committed under `art/concept-sheets-newyear/` as unused reference, never shipped (A-826, Q-190). Earlier (v2): `decor-night.ts`, its test and hook, `nightParts`, `NightColors`, `CUT_STEPS`, the direction A palettes, the season row's year sign and its arena and harness plumbing (A-798). On the art side the gala sheets stay as unused reference. Nothing under `public/art/sprites/` or `public/art/themes/christmas/` | answered |
| Q-02 | The host picks a theme while layers decode (conflicting state)? | The pick bumps the loader's generation; late decodes of the old pick are closed and dropped; textures of the old theme are freed | answered |
| Q-03 | The camera jumps to an evicted setting? | It shows the fallback there and decodes that setting at once; it cross-fades in 300 ms when ready, at once under still | answered |
| Q-04 | Who can turn parts on (access control)? | Only the theme entry and the gated manifests on the app page. `?parts=` only removes parts; `?force=1`, `?still=` and `?phasestep=` exist on the test harness page only and are never read by the app page; the toggle is the host's, in memory | answered |
| Q-05 | Which snapshot fields may the market code read? | `clockSeconds`, `remainingMs`, `finishedCount` only (BR-50); `arena.ts` passes the elapsed time and the first-finish time, nothing else; `seam.test.ts` checks | answered |
| Q-06 | Race again after a finish burst? | The burst belongs to its race; the next race fires again at its own first finish | answered |
| Q-07 | A 600 s clock? | 15 lion passes, checked by unit test (AC-FE-44); decode and memory are checked in a 60 s race only, and longer races are not tested, by Virgo's limit (§12, known gaps); the short cost run plays 30 s and 60 s races only | answered |
| Q-08 | Which existing specs change? | `app-setup.spec.ts`, `theme-art.spec.ts` (its default case sets its own date), `toggles-race-only.spec.ts` (the toggle under New Year only), `app-perf.spec.ts`, `journey-budget.spec.ts`, `journey-fairness.spec.ts`; any spec that finds the race UI by class reads its data, not its ornaments | answered |
| Q-09 | How are the pilot and fill sets served? | The perf spec routes `art/themes/newyear/<id>/` to `PILOT_DIR`, the art worktree's absolute staging path; layers and sheets come from `LAYER_DIR`, FE/art's staged `bg/` and `anim/` with a staged `bg/index.json`, the same way (A-806) | answered |
| Q-10 | Where are the race UI ornaments? | CSS and inline SVG under `[data-ui-ornament]` on the arena root, set only when the entry has UI colours; Normal and Christmas never get the attribute | answered |
| Q-11 | A role, setting or animation is rejected or never approved? | FR-220 (one redraw, then the normal set), FR-267: its fallback, and the closing report names it | answered |
| Q-12 | Who owns which file? | §5's FE row; shared: none. The contracts are the folder paths, `index.json`, `bg/index.json`, `anchors.json`'s shape, `PILOT_DIR` and `LAYER_DIR` (both absolute paths into the art worktree, git-ignored) | answered |
| Q-13 | What does `anchors.json` hold? | One array per kind (sun, cloud, lantern, branch, awning, crowd, lion lane) of stage positions within the setting's tile; `check_layers.py` validates it | answered |
| Q-14 | Is the mockup's UI (header, find bar, timeline) restyled? | No (A-750, NG-76) | answered |
| Q-15 | Disk and traces? | Playwright `--trace=off`; 2× layer sources and raw renders deleted after each gate; stop under 5 GiB | answered |
| Q-16 | Who records the merge figures? | The orchestrator at each merge, launch check L3 | answered |
| Q-17 | A cut step other than 4 or 5 needs approval and he has not answered? | `cutStep` stays below it; no batch starts; the gate waits (FR-283, Q-193) | answered |
| Q-19 | How does the podium know a role has `celebrate`? | `celebrate.json` (A-821); a role not listed plays `victory` with no request | answered |
| Q-20 | S1's layers are not ready at 28 Dec 12:00? | Q-202's answer applies; the closing report says so | answered |
| Q-22 | Does the lowered horizon move a runner into the next row? | No: each lane stays in its own 119 px band, now also the painted lane, with lane lines at all six edges; the depth is fixed per lane, and a runner alone in its row is centred; positions, ranks and results are untouched (BR-60); top-row heads stay above the fence top | answered |
| Q-23 | Which build shows the plate? | Only the Vite dev server (`import.meta.env.DEV`); `vite preview`, the harness on a production build and `gh-pages` never request it (A-853) | answered |
| Q-21 | How is "characters unchanged" proved? | `theme_gates.py --check-unchanged` per set, then Virgo at each kit gate | answered |
| Q-24 | Can the old track come back under Normal or Christmas alone? | No: the track has no switch. A revert of 2ec79931 brings back the old track in those two themes, takes the dashes and the centred single runner out of New Year too, and needs the old arena records and a new release | answered |
| Q-18 | Does the still toggle change Normal's top bar? | No: it is not rendered under Normal or Christmas; `toggles-race-only.spec.ts` checks both | answered |

## G0 record, v2 (2026-12-23)

Virgo's answers, verbatim (AskUserQuestion): Brief v2, ADR-015, A-789 to A-807 and Q-193: "Accept v2 (Recommended)". Q-190: "Accept (Recommended)". Q-192: "Overlap (Recommended)". Q-194: "Keep 30 Dec, smaller (Recommended)".

## G0 record, v3 (2026-12-24)

Virgo's answers, verbatim (AskUserQuestion): Brief v3 with A-821 to A-832 and A-860 to A-865: "Accept v3 (Recommended)". Q-202: "Keep 30 Dec, fallback scene (Recommended)". Q-212: "Agree (Recommended)". Q-191 stays open, asked at background gate 1.

## G0 record, v4 (2026-12-25)

Virgo's answer, verbatim: "Accept version 4". Not a merge or release approval.

## 13. As built

Written by `run_ledger.py report` for RUN-WI-20261223-02-20261223T1239; don't edit by hand.

**Rulings** (decided by the orchestrator during the build):

- M1 deploy is 30 Dec evening; where §1, DRV-06, the schedule and Exposure steps still say 31 Dec morning (observer n-05), the G0 record governs / why: Virgo chose '30 Dec evening' at G0 / cost if wrong: none: wording only
- FE runs as two agents, FE/code (FE-1.md, the combined envelope at the end) and FE/art (FE-art-n.md progress records), on disjoint files per FAQ Q-12; FE/code stops before T-FE-11 until version 13 merges / why: the Brief splits FE across two branches; same ruling as WI-20261222-01; Virgo said start now on main / cost if wrong: none to the product; one manual merge of envelope rows
- QA G-01: FE/code adds data-testid ny-greeting, theme-notice, theme-notice-retry to the greeting line, the CR-02 notice and its button / why: Brief §8 names no IDs; stable locators / cost if wrong: a rename in newyear-helpers.ts
- QA G-02: openApp(page, {today}) takes an optional ISO date overriding E2E_TODAY; QA's openAt becomes a call to it / why: A-692 leaves the override shape open / cost if wrong: one helper signature
- QA G-04: Try again makes exactly one attempt (no extra 2 s retry); on failure the button returns and the notice is re-inserted / why: design spec Setup error state / cost if wrong: small UX difference, reversible
- QA G-03: the re-announcement is a re-inserted role=alert node / why: design spec wording / cost if wrong: none
- QA G-05: QA runs against vite preview at http://127.0.0.1:4173 (repo Playwright config) / why: the repo's config is the source; 5173 was a prompt default / cost if wrong: none
- QA G-06, G-08: NFR-113, L6, L7, L10, AC-FE-11 and AC-FE-19 are launch or reference-Mac evidence, not QA cases / why: they run on the live site or the headed reference Mac / cost if wrong: none; they stay as launch rows
- W095 Siege Wolf stands in for A-703's four-legged kit role (no rig in the repo is four-legged) / why: FE-art-2-01 / cost if wrong: none
- Kit parts weak at 1x (W095 scarf, I156 sparkler, V020/V028 coins) are strengthened before sprite gate 1 rather than shown as they are / why: a part Virgo can't see at 1x is wasted bytes; cheaper than a rejected gate / cost if wrong: a few hours of FE/art
- Kirin: the shared kirin part used in sets follows Virgo's 'More traditional kirin' (scales, lion-like head, hoof flames), not I149's sheet unicorn; later sheet prompts ask for it / why: Virgo's sheet gate 1 answer / cost if wrong: I149's set departs from its approved sheet in the mount only
- QA V2-G01: harness trace exposes trace().market = { lion: {x, frame} / null, burstFiredAtMs, still } and trace().layers (per setting: approved / fallback / normal, decoded) / why: tests need to observe decoration state; harness-only / cost if wrong: a trace field rename
- QA V2-N02: podium sprites carry data-clip="celebrate/victory" / why: the clip in play must be observable / cost if wrong: one attribute
- QA V2-N04: under reduced motion the still toggle shows aria-pressed=true and aria-disabled=true with a tooltip saying reduced motion is on / why: the button must not claim motion the page won't play / cost if wrong: small UX difference, reversible
- QA V2-N06: the scenery notice alone sits under the Theme row, as the CR-02 notice does / why: design spec placement / cost if wrong: none
- QA V2-N07: QA execution sets LAYER_DIR to FE/art's staged layers until the background gate places them under public/ / why: no layer art is placed before its gate / cost if wrong: none
- FE/code side finding: public/art/themes/newyear/index.json and bg/index.json ship as [] until a gate adds ids, so vite preview (HTML fallback) and gh-pages (404) behave the same; a non-JSON answer counts as a load failure (CR-02 path) / why: today the two servers differ for the same missing file / cost if wrong: two small JSON files
- Tag stability (observer r16 C): a tag hides at once when it would overlap and re-shows only after 500 ms clear; a nudge holds 500 ms; zero visible overlap always holds / why: keeps FR-52/NFR-20 and stops flicker / cost if wrong: none
- Texture memory (FE-code-2-03): NFR-131's 64 MB stays the layer cap; total GPU textures (strips + layers) are measured and reported at background gate 1 for Virgo / why: no total limit was ever set / cost if wrong: a gate line
- public/art/themes/newyear/index.json and bg/index.json are shipped as [] by FE/art (its folder) / why: file ownership per FAQ Q-12 / cost if wrong: none
- PILOT_FILL dropped: with kit-only scope the M1 frame run uses all placed kit and mount sets and normal sprites for the rest / why: no outfit roles remain / cost if wrong: none
- Fence gap y 248-261 (FE-code-2-06): the mid layer art extends to y 261 behind the fence; FE/art specifies it in the Claude Design brief and check_layers.py checks the band is opaque / why: the gap is art, not code / cost if wrong: one export check
- anim/parts.json keys contract: crowd, lanterns, branches, awnings, sun, clouds, lion (FE/code's renderer) / why: fix the interface between lanes / cost if wrong: a rename
- Design OQ-1: the New Year fence layer stays 64 px tall at 1080p (y 208 to 272), within NFR-131's cap; FR-262's 207 top reads as 208 / why: a 1 px difference against a byte and texture cap / cost if wrong: none visible
- Observer N-16: T-FE-57 sets the New Year banner top so its bottom is at or above stage y 160 (top 121 for the 1-row 18 px banner, or less), checked by banner-place / why: position-only rule ended 1 px low / cost if wrong: none
- QA V3-G05: openApp today also takes YYYY-MM-DDTHH:MM:SS; the init script fakes Date from that instant and advances it with real elapsed time (no page.clock, which broke heapAfterGc) / why: date edges and midnight crossing need a time of day / cost if wrong: one helper option
- QA V3-G01: overlay tags carry data-leader and data-followed when they apply / why: the tag rule's exempt pair must be observable / cost if wrong: two attributes
- QA V3-G02: harness race().positions are course fractions 0..1 / why: tests need a stated scale / cost if wrong: none
- QA V3-G03: the still switch is at least 44 x 44 px (AC-FE-47 governs over the spec's 24 px floor) / why: the AC is the stricter target size / cost if wrong: a few px of top bar
- QA V3-G04: reduced-motion note wording: EN 'Reduced motion is on in your device settings' / VI 'Thiết bị đang bật giảm chuyển động' / why: the note needs fixed words to test / cost if wrong: a string edit
- Visible item (Virgo: 'Yes, add a visible item'): FR-216's 'at least one visible part' means one clearly visible Tết item; when the leave-out rule leaves fewer than 2 parts or only a small one, the rig adds one non-covering item (lì xì or lantern in the back hand, a Goat or lantern pet, or a small blossom pin behind the head), still passing --check-occlusion / why: Virgo's kit pilot answer / cost if wrong: a few hundred bytes per role
- Kit pilot: all 8 sets approved as drawn; V020, W095, W076 and I156 get the added visible item and are shown again at kit gate 2 before placement / why: his approval and his visible-item answer together / cost if wrong: one re-show
- Mid layer band: mid runs 1080p y 108 to 272 and is opaque from y 252 to the track top (FE/art's reading of the earlier ruling under the lowered horizon) / why: the earlier ruling predated the horizon change / cost if wrong: none
- Claude Design export: a local render of the artboard's own SVG at 2x counts as the export when provenance records the artboard id, the render tool and the sha256; Virgo judges the result at background gate 1 / why: PNG export from the app is a manual step that would block the 28 Dec time / cost if wrong: a re-export if he prefers app exports
- FE/code puts the stand-in labels in standin.ts (dev-only), not strings.ts, so AC-FE-59's no-label check holds for the build / why: strings.ts ships / cost if wrong: none
- Scene sprite anchors are bottom-centre as arena.ts draws them; design spec 2.1's centre/top-centre wording is corrected in the delivery report's as-built section / why: code and staged art agree; the spec text lags / cost if wrong: a doc line
- theme_gates.py --check for newyear is judged on the integration branch (art-kits + art-scene + code merged), where the cap row and the bg/anim skip both exist / why: the two art branches each hold half of the fix / cost if wrong: none
- AC-FE-11 pilot run uses PILOT_DIR = the art-kits worktree's public/art/themes/newyear (102 approved sets, each role its own set, the rest normal strips), not 8 sets round-robin / why: the 8 pilots are not in one folder; 102 approved sets are closer to M1 / cost if wrong: the run is not the Brief's exact 8-set round-robin
- AC-FE-51 decode uses the longest clock preset on the branch (300 s) until version 15 adds 600 s; re-run at 600 s after that merge / why: 600 s is not a preset before v15 / cost if wrong: a 600 s decode gap until then
- check_layers.py's plate path is main's committed docs/discovery/werewolf-chase/design/wi-20261223-02/reference/virgo-tet-market-plate.webp (383bac2), not the untracked delivery design copy / why: the self-test must pass on a clean checkout / cost if wrong: a path edit
- Version 13 merged into main (4ed2742) before 27 Dec, so Q-212's late fallback does not apply; T-FE-11 to T-FE-17, T-FE-28 overlay, T-FE-29 and T-FE-51 run now / why: main at 1d43270 holds v13 / cost if wrong: none
- T-FE-11 records bases and hashes in a scratch worktree at 4ed2742 (the version 13 merge), re-run when version 15 merges; drawBanner's type-only narrowing in decor.ts and the decor.test.ts source-check rewrite are accepted for review / why: FE/code's merge report / cost if wrong: reviewers look at two v13 files
- NFR-100: the Normal Setup comparison hides #setup-theme (screenshot style, layout kept) instead of masking its box, and asserts its left, top and height; version 13's record is compared for podium and results only, setup by theme-records / why: pixel diff 4ed2742 vs 8db0d0eb: the only changed pixels are inside the select, which widened for 'Happy New Year' (187.5 to 294 px); the cover mask painted unreliably / cost if wrong: a change inside the select itself on Normal is not seen by this test
- Test races are at most 60 s (Virgo, relayed 2026-12-25: "just test on 1 mins, no need test over 60s"). The 300 s and 600 s parts of AC-FE-51's decode check (NFR-132), and any other AC part needing a longer race, are recorded as NOT TESTED with his words and listed in the G4 merge question, never as passed / why: Virgo's scope decision / cost if wrong: a freeze or memory growth that only shows after 60 s would not be caught before the merge
- Review runs as three code reviews on the merged branch (RV-fe arena; RV-fe app and styles; RV-cr art tools, e2e and data) plus RV-ux, instead of 23 parts read by two reviewers each / why: Virgo asked to save usage; every changed code file still gets one independent Opus reviewer and the Brief's break-it cases / cost if wrong: larger reading units and one reviewer per file instead of two
- Correction to the review grouping: two code reviews, not three: RV-fe (all of src/) and RV-cr (tools/art, e2e, JSON data), plus RV-ux / why: about 2,000 non-test lines in src/ fit one reviewer / cost if wrong: one independent reviewer per file
- RV-fe-1 question: the still switch covers the race arena only in this item; the podium's celebrate clip and confetti stay governed by reduced motion, and the podium gets its own switch with WI-20261224-01 (Virgo's Q-217 'Loop, with still toggle') / why: FR-280 lists race parts; the follow-up item already adds a podium switch / cost if wrong: until 20 Jan the podium cannot be stilled in the page
- engineering:code-review added to the run's reviewer list in the ledger header (the Brief names it for RV-cr; init cannot add it to an existing run) / why: RV-cr's envelope was refused only for this / cost if wrong: none
- RV-cr S3 findings are fixed before the merge where they make our evidence untrustworthy (03 to 08, 10 to 18, 20); 09 (a strip cropped from the plate) gets a sliding-crop check if it is cheap, else stays a stated limit, since Virgo compared the S1 art with the plate at the gate / why: a green check that cannot fail is not evidence / cost if wrong: about half a day of tool and test work
- Sparkles, branches and awnings stay off at M1; listed in the G4 question / why: Virgo's Q-180 'Seven (Recommended)' sets the first merge's animations; 'Approve all' approved the captures / cost if wrong: three switches in one entry
- AC-FE-21's whole suite, the 2027-01-10 run and the headed AC-FE-19/51 repeats run once, on the final merge candidate after the kit redraws are placed / why: a run before the art changes would have to be repeated / cost if wrong: a late failure costs one more suite run
- pnpm 12.10.0 lands on local main in its own commit (Virgo: 'Update pnpm') and reaches this branch by merging main, so AC-FE-21's frozen-file check still compares equal against the merge base / why: critical GHSA-jg5c-8mvg-5wph made audit_project.py exit 1 on main and here / cost if wrong: one commit to revert
- RV-ux-1: 01 and 02 are fixed before the merge, 04 too if it is a small CSS change; 03 (fireworks behind roofs) goes to WI-20261224-01's 'Bigger finish show'; 05 and 06 (older than this item) become a follow-up; the Top 10 keeps AC-FE-48's padding / why: 01 and 02 block G3; the rest cannot harm a race on the event screen / cost if wrong: one CSS or art tweak each
- A push of main to GitHub is the public release (it deploys to the live site). The G4 question covers the local merge only and says this plainly; the push is asked separately and planned for the evening of 30 Dec. Once New Year is on local main, any session's push of main releases it, so the sibling sessions are told at the merge / why: relayed by MaSoi Racing 2026-12-25; origin/main checked / cost if wrong: an early public release
- Kit redraws: 13 placed; W099, W105, W111, V028, W123 and the 6 by-eye overlaps go in ACCEPTED with per-role pixel limits; N177, N192, I142 headwear redrawn and shown before placement / why: Virgo's answers of 2026-12-25 (handoff.md) / cost if wrong: none
- origin/main d994fbf3 (run speed, PR 3) is merged into this item before the final review, full suite and speed runs. T-FE-11's Normal and Christmas records are re-taken at d994fbf3; failures that also happen at d994fbf3 are reported separately as run-speed's / why: New Year ships on top of it, and course length now follows the clock / cost if wrong: one more record and review pass
- Background gate 1's look is re-confirmed on the corrected street (5598aaea); background-gate.md cites Virgo's 'Approve the street' at the next FE/code commit / why: the motion captures he approved were probably made on the shrunken street / cost if wrong: none
- R-022 (active 2026-12-25): the gate needs one full e2e run exiting 0 on the final head in an exclusive slot; order proposed: run speed's gate run, then New Year's, then the headed speed check. Races over 60 s are left out and listed NOT TESTED (Virgo's limit) / why: docs/steering/conventions.md / cost if wrong: a later merge question
- AC-FE-52 (pilot kit gate) stands as met at 893cfab; its command now exits 1 on the old pilot folder because I149 and N178 there have the unseated defeat that kit gate 3 replaced. The placed I149 and N178 pass. Listed in the G4 question / why: the pilot copies are superseded and never ship / cost if wrong: none for the game
- RV-cr attempt 2 is held, not recorded: its AC-FE-15 and AC-FE-19 rows stay cannot-verify until the merge check and the headed run exist on the final head; then the same reviewer completes it. No rows are moved to make it pass / why: record --check refuses a PASS with those rows, and it is right to / cost if wrong: RV-cr's PASS comes later
- RV-cr-2's S4 findings: the gates.md note and the flash report's comma are corrected; the Eye-line trust and ACCEPTED limits without a clip or item are stated as known limits / why: today's values are right and every entry was checked by the reviewer / cost if wrong: a later kit change could need a stricter check
- Order after run speed's slot: merge df024454 once it is on main, merge the art branch, re-take records and budget base, then run each remaining New Year case once on that commit. New pack overlap figures go to Virgo if they differ from the ones he accepted. The firework fix 793985e0 (not asked for) goes to RV-fe with the merge / why: each run happens once, on the version that ships / cost if wrong: New Year waits for run speed's merge
- R-026 is read literally: outside themes.ts and tests, no src file names a specific theme, comments included. The scenery notice's text moves into the theme's entry and the comments are reworded. RV-fe-4-02 (bursts hop under the still switch) and 03 are fixed before the merge too / why: main names no theme outside themes.ts, and the still switch must stop decoration / cost if wrong: a few bytes of JS and a small re-review
- Tết headwear never hides a character's animal or pointed ears: 30 W roles, I135 and any other found. Ears are drawn in front of the hat, bodies keep their size, and a new ears check with a self-test covers it. Placed only after Virgo sees the board / why: Virgo: 'don't hide ears', 'Every character's ears' / cost if wrong: about 31 or more sets re-packed; checks and distinct counts again
- New Year builds on df024454 before it is on main: it is one commit on d994fbf3, passed its full run (303 passed, 0 failed), and its merge waits for Virgo. When main has it, the merge must leave our tree unchanged (git diff --exit-code); otherwise the checks repeat. If Virgo declines it, it is reverted here / why: the remaining checks can run tonight on the version that is expected to ship / cost if wrong: one repeat of the checks
- AC-FE-56 stays 'not met' and is accepted by Virgo for M1: 91.8, 91.9 and 99.6% of Normal on the new course ('Accept for 30 Dec', 2026-12-25). A fix for all themes is a separate item / why: the camera is shared by every theme and already live / cost if wrong: a crowded pack at 60 s until then
- origin/main 52569e68 (PR 4) has the same tree as df024454, checked with git diff --exit-code, so no New Year check repeats. FE/code merges it to move the merge base; a later docs-only change (README, ADR-014, CHANGELOG) is merged when it is on main / why: verified after git fetch / cost if wrong: none
- FE attempt 11 (FE-art-11.md) is the art side's own report, recorded by the coordinator by mistake: it is not a lane return and not a failed fix loop. FE's lane return is one combined envelope (art and code) on the final head / why: two agents share the FE lane; the ledger takes one envelope per attempt / cost if wrong: one wrong row in the ledger
- RV-cr-4-01: before the cost run the old cost section is removed from animation-cost.md, and the result counts only if the report names the final commit; the Brief's command stays as written / why: an old HELD line could otherwise pass a crashed run / cost if wrong: none
- New Year's painted lanes become five equal ones from the track top to the track end; runner feet stay. The whole suite waits for this commit. The headed decode, memory and cost runs in progress stay valid evidence, because the fix moves rectangles and adds no drawing; the frame rate is repeated on the final commit. AC-FE-56's lane-line clause needs Virgo's acceptance / why: Virgo's bug report of 2026-12-25; geometry checked in scenery-draw.ts and draw.ts / cost if wrong: a repeat of the cost run if a reviewer disagrees
- Replaces the equal-lanes ruling: New Year's track is 325 to 920 at 1080p, five lanes of 119 px on the feet bands; the street moves down 53 px and the sky grows from 138 to 191 px. All headed runs repeat on the final build. Fallback if time runs short: the lines-only fix. AC-FE-39, 42, 56 and design spec 2.1 change, so a Brief v5 needs Virgo's acceptance / why: Virgo: 'you can reduce it to 119 px each, add more Surrounding landscape' / cost if wrong: one more round of art, code, review and test runs
- Virgo's track update joins this item: dashes and centred single runners in all themes; Normal and Christmas also get five equal lanes and the strip by the fence. NFR-100 and AC-FE-15 (Normal and Christmas unchanged) now allow the track rows only; everything outside the track must still match pixel for pixel, and new records need Virgo's approval of pictures. Goes into Brief v5 / why: Virgo: 'Change all three now' / cost if wrong: Normal and Christmas, which are live, change with this release
- The new look is approved (background gate). feat/WI-20261223-02-lanes merges into the code branch; tests and reviews start; headed runs and the whole suite wait for Virgo's go. Virgo's uncommitted edits in the main checkout and the int worktree stay untouched; before the merge to main he is asked about them / why: Virgo's words of 2026-12-25, confirmed in the MaSoi Racing transcript / cost if wrong: none
- Virgo's exception to R-022 and to the run's test plan: a 10-minute smoke test is the testing for the final version. G2, G3 and G4 are not claimed as passed by the scripts; every skipped check is listed as not tested in the merge question, delivery report and launch checklist, with earlier results marked as belonging to 0989c005 and eca25284 / why: 'just smoke test, you have 10 mins to test before merge'; 'No, skip them' / cost if wrong: faults only the full tests would find can reach the live site, in all three themes
- Merged into local main as 40eb35d5 (tree equal to dd6bded9) by Virgo's exception, NOT by a passed gate: G2, G3 and G4 stay PENDING in this ledger, and the tool refused the G4 approval. Virgo: 'Merge it'; core files 'No, not read'. No QA lane ran / why: Virgo skipped the full tests in his own words / cost if wrong: 19 of 46 ACs not proven on the merged version

**Assumptions the lanes made:**

- DC-1: The design spec meant is design/wi-20261223-02/design-spec.md, untracked in the main checkout, so it was copied into the branch like the two ADRs.
- DC-1: "Accepted" for ADR-013 and ADR-015 rests on "Accept v3 (Recommended)" in handoff.md, G0 v3. Each status line also names what later revisions changed.
- DC-1: "A push of main releases to the live site" comes from your facts and the run ledger (2026-12-25T09:00Z). The repo has no workflow file and `gh api` found no Pages site or deployments, so the mechanism was not verified. README's older gh-pages steps remain, with one sentence added.
- DC-1: CHANGELOG got an entry (skill step 1); no release note file and no API reference, per your facts.
- DC-1: Art rules, ears and the ears check were read from c6bb3c18, not from this branch. No count of redrawn ears is stated (after the ear redraws are placed).
- DC-1: art/README names art/themes/newyear/ears.md and `--check-ears`, which exist only on feat/WI-20261223-02-art-kits until that branch is merged (after the ear redraws are placed).
- DC-1: Kit, layer and check commands were written from the tools' docstrings and argument parsers. None was run (the Mac is reserved).
- DC-1: Read the Brief slice only; opened source, gate records and review envelopes for facts. No other skill reference file was opened.
- DC-2: The design spec meant is design/wi-20261223-02/design-spec.md, untracked in the main checkout, so it was copied into the branch like the two ADRs.
- DC-2: "Accepted" for ADR-013 and ADR-015 rests on "Accept v3 (Recommended)" in handoff.md, G0 v3. Each status line also names what later revisions changed.
- DC-2: The live URL and "a push of main releases" are reported by the coordinating session, not verified in the repository.
- DC-2: CHANGELOG got an entry (skill step 1); no release note file and no API reference, per your facts.
- DC-2: Art rules, ears and the ears check were read from c6bb3c18, not from this branch. No count of redrawn ears is stated (after the ear redraws are placed).
- DC-2: art/README names art/themes/newyear/ears.md and `--check-ears`, which exist only on feat/WI-20261223-02-art-kits until that branch is merged (after the ear redraws are placed).
- DC-2: Kit, layer and check commands were written from the tools' docstrings and argument parsers. None was run (the Mac is reserved).
- DC-2: Read the Brief slice only; opened source, gate records and review envelopes for facts. No other skill reference file was opened.
- FE-1: "Its spot" in the tag rule means the tag's own place or a nudge of it within 8 stage px. With the place alone, seed 3's tag share fell 0.1 point under Normal's.
- FE-1: A Try again that succeeds after the deal waits for New race; Race again keeps the strips the race had. This is true from ecd90591. The last envelope said it of addb110a, where it was not.
- FE-1: The finish greeting sits 2 px under the FINISH chip (y 94.7). The spec's 86.7 would overlap that chip.
- FE-1: FR-301's "within its row band" is read as the 8 px limit; there is no separate band check.
- FE-12: "Its spot" in the tag rule means the tag's own place or a nudge of it within 8 stage px.
- FE-12: A Try again that succeeds after the deal waits for New race; Race again keeps the strips the race had.
- FE-12: The finish greeting sits 2 px under the FINISH chip (y 94.7). The spec's 86.7 would overlap that chip.
- FE-12: A zoom adds no camera travel, so layers and fireworks hold still while the track zooms.
- FE-12: "Normal" in comments, and three uses of 'normal' plus the plate's file name, are allowed under R-026 (coordinator's ruling).
- FE-13: "Its spot" in the tag rule means the tag's own place or a nudge of it within 8 stage px.
- FE-13: A Try again that succeeds after the deal waits for New race; Race again keeps the strips the race had.
- FE-13: The finish greeting sits 2 px under the FINISH chip (y 94.7). The spec's 86.7 would overlap that chip.
- FE-13: A zoom adds no camera travel, so layers and fireworks hold still while the track zooms.
- FE-13: "Normal" in comments, and three uses of 'normal' plus the plate's file name, are allowed under R-026 (coordinator's ruling).
- FE-14: "Its spot" in the tag rule means the tag's own place or a nudge of it within 8 stage px.
- FE-14: A Try again that succeeds after the deal waits for New race; Race again keeps the strips the race had.
- FE-14: A zoom adds no camera travel, so layers and fireworks hold still while the track zooms.
- FE-14: Virgo's track code is kept as he wrote it, with three small points reported: a lone runner stands 2.5 px below the lane's centre under Normal and Christmas, the bottom line there is half as thick, and the dashes are faint under Christmas.
- FE-art-3: The coordinator wrote the gate-1 decision into handoff.md; I wrote `gates.json` from those verbatim words and ran `--approve` on that basis (its instruction), not on an agent report.
- FE-art-3: Outfit rigs were made by editing copies of the normal rigs from the approved sheets, as Christmas did; the edits were applied by a one-off script in the session scratchpad, and the resulting rig and anim files are in each staged set (and in `<main>/art/work/rigs-newyear-outfits/`).
- FE-art-3: Mounted roles: the rider is the normal rig scaled to 0.75 about (32, 29), so its feet stand at y 53 (`data-ground` 53, `data-rider-scale` 0.75); the mount is drawn into the root bone with its feet on y 61, so the strip's bottom edge is y = 120 like every normal set. The mounted roles get their own anim file: the normal anim plus run and idle keyframes for the mount's bones (A-544). Without that motion, `check_sprites.py` (g) failed the run cells as near-duplicates.
- FE-art-3: `--check-mounts` had an off-by-one: the normal sets' lowest opaque row is 119 (bottom edge 120). Fixed and its self-test corrected.
- FE-art-3: Projection: every file of a set counts, as it would ship. The mounted outfits are smaller than the unmounted ones (−4,006 B), so the mount term lowers the projection. 9,135,842 B is under the 10,000,000 B warning, so the report carries no warning.
- FE-art-3: W095 as the four-legged stand-in and the kit-part strengthening are coordinator rulings.
- FE-art-4: Scope is the coordinator's of 2026-12-23: every role keeps its body and clothes; Tết equipment (kit), lân and kiệu for leaders with seated riders, and auras (not yet assigned); wings and banners dropped; celebrate for all. Brief v3 will restate the ACs; I marked the outfit and sheet ACs n/a on that basis.
- FE-art-4: `anchors.json` and `anim/parts.json` shapes are set in `check_layers.py`'s docstring (FAQ Q-13 named only the kinds). FE/code should read them from there; any change is one edit on each side.
- FE-art-4: Layer files are at 1080p (1.5 × stage px): far 222, mid 228, fence 64, near 56 px tall, as NFR-131. The tag band is stage y 196 to 261 across mid and fence; a pixel fails when its luminance is 0.157 to 0.175.
- FE-art-4: The 4 kit pilot roles stay V020, W095, I156, V028 (W095 the four-legged stand-in, a ruling). The 2 mounted pilots are I149 on the lân and N178 in the kiệu, seat heights 41 and 44 in rig units.
- FE-art-4: celebrate: rise 4 px (FR-286's floor) on V028; its jump is the hips and foot targets rising together on idle's IK, and the crouch is the hips sinking 1.5 units (about the 0.94 squash). The mounted riders' celebrate moves the arms only.
- FE-art-4: Red runs for code_pack's mount and celebrate cases and theme_contact's kind and strip cases were not taken separately (test and code written in one step); each case passes now and is in the self-test.
- FE-art-5: The 15 leaders are delta §2's list and the 21 aura roles are Q-200 (a)'s, hard-coded in theme_gates.py (LEADERS, AURA_ROLES), as the Brief names them.
- FE-art-5: celebrate: rise from min(12, headroom − 8) px down to 4 px, chosen per role by rendering. Where 4 px does not fit, the kits.md row's rig scale comes down; the clip cannot shrink alone. The cheer raises the back arm overhead and waves the front arm forward, since the front hand often holds the prop.
- FE-art-5: --check-occlusion counts a pixel as covered when the full render shows the kit part's own colour over the face (head shapes below the eye line) or the prop, with those masks eroded by 2 px. The pixel route redraws outlines wherever shapes meet, which made 1 to 2 px of false hits per frame at a chin; a hat over the eyes still counts 92 to 187 px in the self-test.
- FE-art-5: Neck pieces now draw under the head (z 38), so a tilting chin covers the collar instead of the collar covering the chin; the front arm hides part of it.
- FE-art-5: The pilot sets are staged in the art worktree (`/Users/devvirgo/Workspace/primetech/werewolf-racing/.claude/worktrees/agent-ad5b7dbcfee95bebc/art/work/staging/newyear-pilot`), as the Brief's PILOT_DIR names; the superseded v1 and v2 sets stay in the main checkout's art/work.
- FE-art-5: The fence stays 64 px (run-ledger ruling on OQ-1); mid as in FE-art-5-03.
- FE-art-6: **Clearly visible** means at least 30 px of the item's own pixels show in the 64 px render, median of the 8 idle frames. That is 120 px in the 128 px strip cell. The line was set from the pilot measurements: lì xì 13 to 17 px and collars 14 to 25 px are small; headwear 34 to 45, pets 42 to 53, the aura 97 to 100 and the mounts 628 to 986 are not. A mount or the aura counts as a part.
- FE-art-6: **Gate 2 membership.** The 94 roles are the first 94 in roster order of the 155 roles that are not pilot, leader or aura roles. That leaves exactly 93 for gate 3, as A-825 sets out.
- FE-art-6: **Animation.** The anim comes from the normal rig, with mount and aura tracks from the kit rig. This reproduces the pilot's sets byte for byte.
- FE-art-6: **Byte projection.** Placed sets (188,092 B) + gate 2 (4,140,219 B) + an estimate for gate 3 from the pilot's mounted and aura means (4,102,010 B) = 8,430,321 B, or 9,694,869 B with the 1.15 margin, against the 10,000,000 B cap.
- FE-art-7: **Leader seats:** lân seat y is 41 and kiệu seat y is 44, as in the pilot's I149 and N178. The rider is at 0.75, and the rider's `celebrate` is arms only (A-811).
- FE-art-7: **Gate 3 as A-825 sets it:** the 61 remaining kit roles, the 13 leaders and the 19 aura roles (93 roles). I149 and N178 are re-shown for FE-art-7-01.
- FE-art-7: **Byte projection:** after gate 3 is placed, the folder will hold 195 sets plus the JSON files: **8,411,221 B**, or 9,672,904 B with the 1.15 margin, against the 10,000,000 B cap. All of it is measured; nothing is estimated now.
- FE-art-8: **The lantern companion.** It counts as the "lantern pet" of the ruling's list. As a second item beside the Goat, it is the "one more clearly visible Tết item" Virgo asked for.
- FE-art-8: **The 30 px line.** V004 and W084 reach it exactly. Their riders are drawn at 0.75 size, so everything they carry is small.
- FE-art-9: **Visible item measure.** "Clearly visible" means at least 30 px at 64 px, the median of the 8 idle frames (FE-art-6). The 14 light-kit roles also carry the lantern companion, which Virgo approved.
- FE-art-9: **Scene measurements.** The AC-FE-38 and AC-FE-39 results were measured on an extract of 7b00912 (`git archive`), not in that branch's worktree.
- FE-art-scene-2: The export follows the 05:07Z ruling. rsvg-convert 2.63.4 renders each artboard's `<svg>` at the artboard's 1x size (2x of 1080p). A layer's two 4,096 px tiles are joined into one 8,192 px PNG, which is the export. `layer_export.py` halves it exactly.
- FE-art-scene-2: Each canopy kind (peach, mai, kumquat) gets the same number of anchors: 6 each per tile. The anchor list is interleaved so that anchor k has kind `(peach, mai, kumquat)[k % 3]`, matching the `parts.json` order, because arena.ts picks `files[k % 3]`.
- FE-art-scene-2: There are 40 crowd groups per tile, every 68.3 stage px (the spec allows 56 to 72), so pots and stall goods show between groups. Lantern anchors sit under each eave between the windows, at stage y 100.7: 54 per tile, about 25 on screen.
- FE-art-scene-2: In the mid layer, the ground floor behind the crowd is lit plaster with dark doorways. The spec allows "clearly light (plaster)" as well as dark there. Rows 144 to 163 are opaque.
- FE-art-scene-2: No painted text: the banners and câu đối scrolls are blank red. The plate was viewed only as a reference and is never read by the tools, except for `check_layers.py`'s hash check.
- FE-art-scene-2: This envelope is numbered attempt 6, after FE-art-5. FE-art-scene-1 was never recorded.
- RV-cr-1: A prop named in the rig's description counts as the signature prop even when it hangs from the torso or hips.
- RV-cr-3: "Every character's ears" means animal or pointed ears, as ears.md and the coordinator read it. The human ears I found are not hidden either.
- RV-fe-1: Accepted by run-ledger rulings and not reported: bottom-centre anchors, stand-in labels in standin.ts, the 60 s test cap, the wider Theme select on Normal.
- RV-fe-1: A 5 MB layer is not refused at run time; the loader relies on check_layers.py, which belongs to RV-cr.
- RV-fe-2: Settled by the coordinator and not reported: the podium outside the still switch, the three parts that ship off, pnpm, and the M2 blend between different sets.
- RV-fe-2: The Top 10's end is calculated from the CSS, not measured in a browser; the implementer reports 331.
- RV-fe-3: The rest of src/ is byte for byte what RV-fe-2 reviewed; the diff shows only shell.ts.
- RV-fe-4: FE-1.md's results (766 unit tests, audit exit 0 at 3008717e) are the implementer's claims; I did not repeat them.
- RV-fe-4: Rulings already made are not reported again: small fireworks, phone-size stage, the banner's motion, the M2 blend between two sets.
- RV-fe-5: Coordinator's rulings applied: R-026 covers comments; "Normal" in comments and the fixture's "normal" key are allowed.
- RV-fe-5: Short design-token names such as ny.ivory in app.css are read as token names, not theme names.
- RV-fe-6: The plate check on a real build (AC-FE-59) rests on FE-12.md; I confirmed that no plate file is tracked outside docs/.
- RV-fe-6: The hold on confetti and fallback scenery under the still switch is covered by browser cases only: with that line undone, all unit tests in src/arena still pass. FE-12.md reports those browser cases green, so they must be part of the final whole-suite run.
- RV-fe-6: The referee still at 300 and 600 s under New Year has not been seen on a page: races over 60 s are a known gap in Brief v4.
- RV-fe-7: Unit results at 7b8f9aed are not claimed here.
- RV-ux-1: RV-ux-1-01 is S2 because the main screen differs from the picture Virgo approved and breaks A-794, which AC-FE-43 cites. RV-ux-1-02 is S2 because a required state in the binding spec cannot be told apart by eye.
- RV-ux-1: Direction fidelity:
- RV-ux-1: Craft: no T1 to T12 tell that the spec didn't ask for. Vietnamese marks render without clipping in the panel, banner, tags, Top 10 and greeting.
