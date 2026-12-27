# SB-WI-20261225-03-v2: Solution brief

## 1. Header

**Brief:** SB-WI-20261225-03-v2
**Work item:** WI-20261225-03
**Type:** feature
**Version:** 2 (running poses instead of a hop; tags for the Top 10; a found runner in front; new size and memory limits)
**Status:** superseded by version 3; never accepted (Virgo: "Not yet")
**Risk tier:** trunk (it edits the arena every race runs through, the art loader and the podium; undone by two fields in Normal's theme entry)
**Readiness:** RR-WI-20261225-03-r1 (READY-WITH-ASSUMPTIONS)
**ADR:** ADR-016 (`docs/architecture/adr/ADR-016-one-still-per-role-moved-by-code-on-a-slanted-road.md`)
**Analysis record:** AR-WI-20261225-03 (§3 of this Brief)
**Date:** 2026-12-25
**Source:** `docs/discovery/werewolf-chase/wi-20261225-03/requirements-delta.md` (version 17, accepted 2026-12-26; its revision 1 is accepted together with this version), Epic-14, Stories 14.1 to 14.5. Version 17 changes older accepted rules under Normal; its §11 lists them
**Base:** `main` at `40eb35d5`, in a worktree of its own on `feat/WI-20261225-03`

## 2. Goal

Under Normal, the race looks like Virgo's pictures, with 175 roles as the characters he drew, I141 to I160 in the same style, and his village as the first of five places, and results do not change. **Done when:** Virgo has approved all 195 stills, all scene pieces and the game beside his picture, every check in §5 passes, and the branch is ready to merge on his word after 30 December 2026.

## 3. Chosen approach

Each role becomes a still and a strip of 8 running poses, drawn together in one picture. The poses show the run; a pure function moves the still for breath, jump and slump. The theme entry gains two fields, `stills` and `road`. When they are set, as under Normal, the arena draws sharp pictures on a slanted road with Virgo's scene and dark HUD. When they are null, as under Christmas and New Year, today's code runs unchanged.

**Figure: Two theme fields switch the new drawing on for Normal only**

```mermaid
flowchart LR
    E["Race engine (unchanged)"] -->|"positions, order"| A["Arena"]
    T["Normal's theme entry: stills, road"] -->|"switches on"| A
    S["195 stills and run strips"] -->|"legs run"| A
    P["Five places: Virgo's village and four to match"] --> A
    A --> R["Race under Normal"]
    X["Christmas, New Year: both fields null"] -->|"today's path"| A
```

### Analysis record (AR-WI-20261225-03)

| Option | Approach | Drivers it serves | Main cost | Verdict |
|---|---|---|---|---|
| OPT-0 | Defer | - | the design is not used; crowding stays at 72 to 86% | rejected |
| OPT-1 | A still and 8 running poses a role; road and HUD switched by the theme | DRV-01 to DRV-05 | podium and find list learn the same movement | **chosen** |
| OPT-2 | Four drawn strips a role | DRV-01, DRV-04 | 32 drawn poses a role instead of 9; about 28 MB at the size measured for one painted strip | rejected: DRV-02, and over three times the drawing |
| OPT-3 | A second arena for Normal | DRV-01, DRV-04 | tags, find, finish and progress built twice | rejected: cost |

| Driver (weight) | OPT-0 | OPT-1 | OPT-2 | OPT-3 |
|---|---|---|---|---|
| DRV-01 frame rate (0.20) | 5: as today | 5: 59.9 fps at a 60 cap in the copy | 5: same copy used strips | 5: same drawing |
| DRV-02 size and memory (0.20) | 5: as today | 4: about 8.1 MB, 162 MB with scenes | 1: about 28 MB, over the cap | 4: as OPT-1 |
| DRV-03 match to the picture (0.30) | 1: no match | 5: sharp at both sizes | 3: found runner blurred | 5: as OPT-1 |
| DRV-04 other looks safe (0.20) | 5: untouched | 4: shared file, hash checks | 4: shared file | 5: separate |
| DRV-05 build cost (0.10) | 5: none | 3: several files | 4: art tools only | 1: everything twice |
| **Total** | 3.80 | **4.40** | 3.30 | 4.40 |

OPT-1 and OPT-3 tie. OPT-1 wins because every later fix to tags, find or finish would otherwise be made twice, for as long as both arenas live. We accept a change to shared trunk files because the hash checks prove the other looks unchanged and two fields turn the new look off.

## 4. Drivers

| ID | Scenario | Measure |
|---|---|---|
| DRV-01 | 200 runners, 60 s race, full HD, this Mac (NFR-180) | median ≥ 55 fps, 1% low ≥ 45 fps, 1 race |
| DRV-02 | A viewer loads the game (NFR-183, NFR-184, NFR-187) | characters ≤ 10,000,000 B; scenes ≤ 3,500,000 B; first download ≤ 15 MB, because only the first place loads before a race (R-011); textures ≤ 192 MB on this Mac, ≤ 64 MB in a phone-size window (R-011); JS ≤ +10,240 B; CSS ≤ +4,096 B |
| DRV-03 | Virgo puts the game beside his pictures | he approves 195 of 195 stills, the scene and the race view |
| DRV-04 | A host picks Christmas or New Year (NFR-186) | 0 changed pixels in the existing hash checks |
| DRV-05 | The build | one work item, one FE lane and one art lane |
| DRV-06 | The room looks for a runner (NFR-181, NFR-182) | crowding ≤ 65% on average, none above 75%; ≥ 190 of 200 in view |

### Honest estimates

| Item | Estimate | Basis |
|---|---|---|
| Pictures to make | 195 pictures, one a role with its still and 8 running poses; 16 scene pieces (behind and in front for five places, road, bridge, two arches, two fogs); plus retakes | nine poses a picture; design spec, "The scene" |
| Download | about 8.1 MB for the characters (6.8 MB of running poses); today's Normal strips are 1.03 MB | `samples/README.md`, "Sizes": a still 6.7 KB, a strip of eight poses 34.8 KB on average. His turning views stood in for running poses; real ones hold more detail and may be larger |
| Texture memory | this Mac: 68 MB of running poses at 104 px, 29 MB of stills, 65 MB of scenes, about 162 MB in all; a phone-size window: about 62 MB; 121 MB was the peak in the test copy, which still used strips | calculated; measured |
| Frame rate, 200 runners | median 59.9, 1% low 59.5 fps, capped at 60, one 30 s race in a throwaway copy with Virgo's background. The race was headless; fog, moving scene pieces and the new HUD were not in it | `samples/game-copy-test.png` |
| Phones | unknown, never measured | "This Mac only" |
| Dates | code can start on acceptance; the first 8 characters from 27 December, when the image quota resets; no date for the rest until the first batch shows the real pace | quota record |
| When people see it | hosts who pick Normal, once it is released; everyone from 21 February 2027, when Normal is the default again | `themes.ts` |

## 5. Lane split

| Lane | Skill | Scope in this WI | Acceptance criteria | Depends on | Artifacts expected |
|---|---|---|---|---|---|
| DB | dba-agent | not applicable: nothing is stored | - | - | - |
| WF | camunda-senior-agent | not applicable: no process engine | - | - | - |
| BE | backend-principal-agent | not applicable: no server | - | - | - |
| FE | nextjs-principal-agent as the TypeScript lane (A-46), two agents that share no file. FE/code owns `src`, `e2e`, `vite.config.ts`, the look gate and `$D/perf` (T-FE-02 to T-FE-10, T-FE-16, T-FE-17). FE/art, with agent-sprite-forge, owns `tools/art`, `art/themes/normal`, `public/art/themes/normal` and `$D/art-gates.md` (T-FE-01, T-FE-11 to T-FE-15, T-FE-18) | stills, movement, road, scene, HUD, artwork, manifest | AC-FE-01 to AC-FE-15 | G0; FE/art also the image quota | code, tests, stills, contact sheets, gate packs |
| MO | mobile-principal-agent | not applicable: no native app | - | - | - |
| RV | nextjs-reviewer-agent (RV-fe) + engineering:code-review (RV-cr) | the code diff in five parts (Tasks) | each reviewer PASS; no open S1 or S2 | FE | one envelope a reviewer a part |
| QA | playwright-qa-agent | TC-01 to TC-10 in Chrome on the built app; races of 60 s at most | all TC pass | G3 | run report |
| DC | technical-writer-agent | `README.md` (Normal's look, the two switches, how a still is replaced) and `art/README.md` (the still route) | AC-DC-01 | G3 | doc diff, doc_audit report |

**Acceptance criteria:**

`D=docs/delivery/WI-20261225-03`.

| AC | Statement | Check |
|---|---|---|
| AC-FE-01 | Movement (FR-354): the running pose is chosen by a pure function from the runner's own cycle, all 8 in order, faster for a faster runner; `pose(anim, phase, reduced)` moves the still for idle, victory and defeat by the design spec's values; under reduced motion a runner keeps one running pose and the still rests | `pnpm exec vitest run src/arena/pose.test.ts` |
| AC-FE-02 | Stills (FR-350, FR-353, FR-355, NFR-184): a theme with `stills` loads a still and a run strip a role and shows the strip while the character runs and the still otherwise, in the race, find list and podium; a role missing from its approved list, or whose still or run strip fails, shows the stand-in for both, then the placeholder; a missing Christmas or New Year file gives today's sprite from `art/sprites`, never a still or stand-in; the shadow stays on the road when a character leaves the ground; peak textures meet NFR-184 with 200 runners at 1920 x 1080 and at 812 x 375 | `pnpm exec vitest run src/arena/assets.test.ts src/arena/residency.test.ts && pnpm build && pnpm exec playwright test e2e/normal-look.spec.ts -g stills` |
| AC-FE-03 | Sharp drawing (DRV-03): with `stills` the race canvas is 1920 x 1080 with smooth sampling, or 1280 x 720 when the window is narrower than 900 px; without `stills` it is 1280 x 720 with hard edges as today; changing the look on Setup changes it both ways | `pnpm build && pnpm exec playwright test e2e/normal-look.spec.ts -g canvas` |
| AC-FE-04 | Road rule (FR-360 to FR-362, NFR-181, NFR-182): one pure module turns a place along the road and a lane into stage px on the slanted road; 5 rows, 16 depths; gap factor 1 to 2 that keeps 95% of the field in view, or 1 where even that is too much, and back to 1 for a found runner; with the real engine at 60 s, 200 runners, seeds 1 to 3, and the real camera with its final stretch at the 90% point (RK-162), crowding and runners in view meet the limits; the lowest count of the whole race is printed | `pnpm exec vitest run src/arena/road.test.ts src/arena/road-crowding.test.ts` |
| AC-FE-05 | Camera and finish (FR-363, FR-364): leader at 60 to 70% until 85% of the course, then easing to 50% at the line; found runner at 40 to 60%, along the road; the camera holds when the followed runner finishes and stays with a found runner until then, also after the leader has finished; every runner is on the line within one frame of its crossing time, then runs on and stops within 15% of the width; for every row and depth, no HUD plate of the design spec covers a followed leader, a followed found runner, a finisher in view while the leader is followed, or their figures; tags move clear of the Top 10 as today | `pnpm exec vitest run src/arena/road-camera.test.ts` |
| AC-FE-06 | Race on the road (FR-361, FR-367, FR-372, BR-70): order in front by foot height; tags, rings, find and progress follow the runners; tags for the Top 10 and the followed runner only; a found runner, its ring and tag in front of all others; names only on tags, except crown and role on the leader's and triangle and role on the followed runner's; golden ring for the leader, white for a followed runner; places and winner equal Christmas on the same seed | `pnpm build && pnpm exec playwright test e2e/normal-look.spec.ts -g race` |
| AC-FE-07 | Scenes (FR-365, FR-366, FR-368, FR-369, FR-373): five places at today's shares of the course with today's blends; pieces repeat along the slope with no visible seam (mean colour step across a join ≤ 1.5 times the step inside a piece); start arch, bridge and finish arch at 0, 50 and 100%; a distance sign every 10%; nothing in front covers a runner; light varies ≤ 10%; still under reduced motion; a missing or late piece leaves the plain road until it arrives; before a race only the shared pieces (road, bridge, arches, fogs) and the first place are requested, and each next place at the latest when the leader is 10% of the course before it | `pnpm exec vitest run src/arena/road-scene.test.ts && pnpm build && pnpm exec playwright test e2e/normal-look.spec.ts -g scene` |
| AC-FE-08 | HUD (FR-370, FR-371, FR-373, NFR-185): Normal's race HUD follows the design spec's table and positions; every control of today is reachable by its name in both languages; no text is clipped at 1920 x 1080 and 1280 x 720; text ≥ 4.5:1 and rings ≥ 3:1 | `pnpm build && pnpm exec playwright test e2e/normal-look.spec.ts -g hud` |
| AC-FE-09 | Look off (kill switch, R-026): `?parts=-look` sets `stills` and `road` to null for that page through `withoutParts` in `themes.ts`; the arena test page keeps the look off unless `look=1`; with the look off, Normal matches the records of `main` at `40eb35d5` (the five stale ones taken again on Virgo's word, 2026-12-26); no file under `src` except `themes.ts` names Normal for this look | `pnpm exec vitest run src/styles/themes.test.ts && pnpm build && pnpm exec playwright test e2e/normal-look.spec.ts -g off && pnpm exec playwright test e2e/theme-landscape.spec.ts -g normal` |
| AC-FE-10 | Other looks (NFR-186): the four theme specs pass against those records, without `lion-fallback`, which fails on `main` too and belongs to New Year's own work item. Their Normal cases open the app with the look off, so no record changes. The two cases that say Normal loads only `art/sprites` (`theme-art.spec.ts:54`, `theme-newyear.spec.ts:1253`) do the same; `normal-look.spec.ts -g stills` covers what Normal loads now | `pnpm build && pnpm exec playwright test e2e/theme-landscape.spec.ts e2e/theme-records.spec.ts e2e/theme-newyear.spec.ts e2e/theme-art.spec.ts --grep-invert lion-fallback && git diff --quiet $(git merge-base main HEAD) -- public/art/sprites public/art/themes/christmas public/art/themes/newyear` |
| AC-FE-11 | Budgets (NFR-180, NFR-187): one headed 60 s race with 200 runners under Normal meets DRV-01, in a report headed WI-20261225-03; the first download, measured in the browser from opening the page to a ready start line, is ≤ 15,000,000 B with every character loaded (R-011); compressed JS and CSS stay inside the allowance, counted from a base recorded at this branch's start; the image check allows `public/art/themes/normal/` and nothing else new | `pnpm build && PERF=1 PERF_THEME=normal PERF_SEEDS=1 PERF_CLOCK=60 PERF_REPORT=docs/delivery/WI-20261225-03/perf/frame-rate.md pnpm exec playwright test e2e/app-perf.spec.ts && pnpm exec playwright test e2e/journey-budget.spec.ts` |
| AC-FE-12 | Stand-ins and manifest (FR-353, FR-356): 195 stand-in stills and 195 stand-in run strips in `public/art/themes/normal/stand-in/`, made by one repeatable tool with the same bytes on a second run; `art/themes/normal/manifest.json`, counted from the repository root and not shipped, has 195 rows that match the files | `.venv-art/bin/python tools/art/chibi_stills.py --check-stand-ins` |
| AC-FE-13 | The characters (FR-351, FR-352, FR-357, NFR-183): first 8 roles (V001, V018, V050, W076, W082, I131, I144, N180), then batches of 47, 47, 47 and 46; each still and running pose meets the design spec's file rule; the 8 poses of a role keep its height within 4% and the mean colour of its upper body within ΔE 10, and at least 5% of the pixels in the lowest 30% of the figure differ between neighbouring poses; total ≤ 10,000,000 B, no role above 75,000 B; each contact sheet shows the picture's figure beside the still and the 8 poses, with a clip of each batch running; a role counts as approved only when `$D/art-gates.md` quotes Virgo's words for its batch | `.venv-art/bin/python tools/art/chibi_stills.py --check --approved all` |
| AC-FE-14 | Scene pieces (FR-365, FR-368, FR-369, NFR-183): 16 pieces, the first place made from `race-background.webp` and the others painted to match; no generator mark; ≤ 3,500,000 B in total; Virgo's approval of each place quoted in `$D/art-gates.md` | `.venv-art/bin/python tools/art/chibi_stills.py --check-scene all` |
| AC-FE-15 | Look gate: `$D/look-gate.md` shows the game beside `race-view.webp` at the same moment of a race, each of the five places, the start, the finish, a found runner, the podium and a 10 s capture; `$D/normal-look-hashes.json` records Normal with the look on, and `e2e/normal-look.spec.ts -g records` compares it; the whole suite passes, without `lion-fallback` as in AC-FE-10 | `test -s docs/delivery/WI-20261225-03/look-gate.md && test -s docs/delivery/WI-20261225-03/normal-look-hashes.json && pnpm typecheck && pnpm test && pnpm build && pnpm exec playwright test --grep-invert lion-fallback` |
| AC-DC-01 | The two READMEs say how the look is switched and how a still is replaced, and link ADR-016 | `grep -q ADR-016 README.md && grep -q chibi_stills art/README.md` |

**Tasks:**

| Task | Lane | AC | Files or area | Proving command |
|---|---|---|---|---|
| T-FE-01 | FE | AC-FE-12 | FE/art, lands first: commits this item's documents, `reference/` and `samples/upgrade/` to the branch (they are untracked on `main` today); makes `.venv-art` as `art/README.md` says; `tools/art/chibi_stills.py` from `upgrade2.py`, which calls agent-sprite-forge 0.6.0 and stops with a clear message if it is missing; the 195 stand-ins; the manifest | AC-FE-12's command |
| T-FE-02 | FE | AC-FE-09, AC-FE-10, AC-FE-11 | part 1, groundwork: `themes.ts` (`stills`, `road`, both null for now; `look` in `withoutParts`), `harness.ts` (`look=1`); one helper that opens the app with the look off, used by every spec that expects today's Normal (`theme-art`, `theme-newyear`, `theme-records`, `theme-screens`, `theme-landscape`, `journey-*`, `race-layout`, `qa-*`, `app-*` as a search for them shows); `journey-budget.spec.ts` (allowed folder, new base record), `app-perf.spec.ts` (report heading) | `pnpm exec vitest run src/styles/themes.test.ts && pnpm build && pnpm exec playwright test e2e/theme-art.spec.ts e2e/theme-records.spec.ts e2e/journey-budget.spec.ts` |
| T-FE-03 | FE | AC-FE-01 | part 1: `src/arena/pose.ts`, `pose.test.ts` | AC-FE-01's command |
| T-FE-04 | FE | AC-FE-02, AC-FE-03 | part 2: `assets.ts`, `residency.ts`, `arena.ts`, `index.ts` and `loop.test.ts` (exports), `overlay.ts` (find list), `podium.ts`, `e2e/normal-look.spec.ts`; Normal's `stills` field set | the commands of AC-FE-02 and AC-FE-03 |
| T-FE-05 | FE | AC-FE-04 | part 3: `src/arena/road.ts`, `road.test.ts`, `road-crowding.test.ts` | AC-FE-04's command |
| T-FE-06 | FE | AC-FE-05 | part 3: camera rule in `road.ts`, `road-camera.test.ts` | AC-FE-05's command |
| T-FE-07 | FE | AC-FE-06 | part 3: `arena.ts` (positions, tags, rings, finish), `tags.ts`; Normal's `road` field set | AC-FE-06's command |
| T-FE-08 | FE | AC-FE-07 | part 4: `src/arena/road-scene.ts` and its test, on plain test pieces until T-FE-12 lands | AC-FE-07's command |
| T-FE-09 | FE | AC-FE-08 | part 4: `src/styles/arena.css`, `overlay.ts` classes, theme tokens | AC-FE-08's command |
| T-FE-10 | FE | AC-FE-09, AC-FE-10 | part 4: the look off and the other looks, after all code is in | the commands of AC-FE-09 and AC-FE-10 |
| T-FE-11 | FE | AC-FE-13 | FE/art, from 27 December: the first 8 roles, still and running, shown in the race; **stop for Virgo** | `.venv-art/bin/python tools/art/chibi_stills.py --check --approved first-8` |
| T-FE-12 | FE | AC-FE-14 | FE/art: road, kerbs, fog and the first place from his background; **stop for Virgo** | `.venv-art/bin/python tools/art/chibi_stills.py --check-scene s1` |
| T-FE-13 | FE | AC-FE-14 | FE/art: the other four places, bridge and arches; **stop for Virgo after each place** | AC-FE-14's command |
| T-FE-17 | FE | AC-FE-01, AC-FE-02, AC-FE-06, AC-FE-07 | part 5: running poses in `assets.ts`, `residency.ts`, `arena.ts`, `pose.ts`; tags for the Top 10; found runner in front; `road-scene.ts` loads the places one after another | the commands of AC-FE-01, AC-FE-02, AC-FE-06 and AC-FE-07 |
| T-FE-18 | FE | AC-FE-12 | FE/art, before T-FE-17: run strips for the 195 stand-ins from today's run animation | AC-FE-12's command |
| T-FE-14 | FE | AC-FE-13 | FE/art: batches 1 and 2; **stop for Virgo after each** | `.venv-art/bin/python tools/art/chibi_stills.py --check --approved first-8,1,2` |
| T-FE-15 | FE | AC-FE-13 | FE/art: batches 3 and 4, with I141 to I160; **stop for Virgo after each** | AC-FE-13's command |
| T-FE-16 | FE | AC-FE-11, AC-FE-15 | the measured race, the look gate, Normal's new records | the commands of AC-FE-11 and AC-FE-15 |
| T-DC-01 | DC | AC-DC-01 | `README.md`, `art/README.md` | AC-DC-01's command |

**Review focus:**

| For lane | Focus |
|---|---|
| FE | Switching the look between races: the canvas size, the sampling and cached pictures must all change together. The finish with wider gaps: nobody may seem to cross early. Any changed line that also runs when `stills` and `road` are null. A spec that passes only because it now runs with the look off, where it should have tested the new look |

## 6. Data delta

**Migration intent:** additive; nothing is stored. Art files and theme fields only.

```dbml
Table still_manifest {
  role_id varchar [pk, note: 'V001 to N195']
  source varchar [note: 'place in style-catalogue.webp, or today\'s design for I141 to I160']
  status varchar [note: 'stand-in | drawn | approved']
  sha256 varchar
  open_points varchar
}
```

The table is `art/themes/normal/manifest.json` from the repository root; it is a work record and is not shipped. The `manifest.json` in the discovery folder is the audit of 2026-12-25 and stays as it is.

Theme entry: `stills: string | null` (art folder) and `road: { scene, hud } | null`. Both are null for Christmas and New Year.

### Process delta

not applicable

## 7. API sketch

Paths in this table are site addresses; the files are under `public/`.

| Method | Path | Request | Response | Errors |
|---|---|---|---|---|
| file | `art/themes/normal/index.json` | - | the approved role ids | missing: every role shows its stand-in |
| file | `art/themes/normal/<role id>.webp` | role id | the role's still | missing: stand-in |
| file | `art/themes/normal/<role id>-run.webp` | role id | the 8 running poses, 2048 x 256 px | missing: the role shows its stand-in for both files |
| file | `art/themes/normal/stand-in/<role id>.webp`, `<role id>-run.webp` | role id | the stand-in | missing: placeholder |
| function | `pose(anim, phase, reduced)` | state, phase 0 to 1, reduced motion | lift, lean, stretch, squash | none: every input has a value |
| test switch | `?parts=-look` in the app, `look=1` on the arena test page | - | Normal without, or with, this look | - |

## 8. UI states

**Design:** `docs/delivery/WI-20261225-03/design/design-spec.md` (copied from discovery at G0)

| Screen or component | Loading | Empty | Error | Success |
|---|---|---|---|---|
| Race under Normal | the start line stays empty until every dealt still is ready | not reachable | a failed still shows the stand-in, then the placeholder; a failed scene piece leaves the plain road | the race, the hold at the line, victory and defeat movements |
| Find list, podium | as today | as today | stand-in, then placeholder | the new stills |

## 9. Test cases

TC-01 covers: AC-FE-02, AC-FE-12

```gherkin
Scenario: Every role has its own picture
  Given Normal is picked
  When all 195 roles are loaded
  Then each shows its own still or stand-in and none shows the placeholder
```

TC-02 covers: AC-FE-04, AC-FE-06

```gherkin
Scenario: The pack is easier to see and the order is true
  Given a 60 s race with 200 runners under Normal
  When the leader is at half of the course
  Then at least 190 runners are in view
  And their order along the road is the engine's order
```

TC-03 covers: AC-FE-05

```gherkin
Scenario: The finish is true
  Given the leader has reached the line
  When another runner crosses
  Then it is on the line at that moment
  And it runs on a short way and stops
```

TC-04 covers: AC-FE-01, AC-FE-07

```gherkin
Scenario: Reduced motion
  Given the viewer asks for reduced motion
  When the race runs under Normal
  Then runners glide in one pose and fog and light stay still
```

TC-05 covers: AC-FE-08

```gherkin
Scenario: The host keeps every control
  Given a race under Normal in Vietnamese
  When the host finds a runner, follows the leader, mutes the sound and stops the race
  Then each control works and no text is clipped
```

TC-06 covers: AC-FE-03, AC-FE-09, AC-FE-10

```gherkin
Scenario: Changing the look between races
  Given a finished race under Normal
  When the host picks Christmas and races again
  Then Christmas looks exactly as before this work
  And picking Normal again brings the new look back
```

TC-07 covers: AC-FE-11, AC-FE-15

```gherkin
Scenario: The game beside the design
  Given a 60 s race with 200 runners under Normal
  When it is placed beside Virgo's race picture
  Then Virgo approves it
  And the measured frame rate meets the limit
```

TC-08 covers: AC-FE-13, AC-FE-14

```gherkin
Scenario: Only approved artwork is used
  Given a batch of stills or the scene pieces
  When Virgo has not approved it
  Then the merge check fails
```

TC-09 covers: AC-FE-06, AC-FE-07

```gherkin
Scenario: Five places and clear name tags
  Given a race with 200 runners under Normal
  When the camera travels from the start to the finish
  Then the five places appear in today's order, each with its name in the top bar
  And the start arch, the bridge, the finish arch and a sign every 10% are in their places
  And only the leader's and the followed runner's tags carry a sign and a role name
```

TC-10 covers: AC-FE-01, AC-FE-02, AC-FE-06

```gherkin
Scenario: Characters run, and the one you follow is easy to see
  Given a race with 200 runners under Normal
  When the host finds a runner inside the pack
  Then every running character goes through its 8 poses in order
  And only the Top 10 and the followed runner have a name tag
  And the followed runner, its ring and its tag are in front of all others
```

## 10. Risks and irreversible steps

| Risk | Likelihood | Impact | Mitigation | Owner |
|---|---|---|---|---|
| A redrawn character drifts from the picture (RK-155) | medium | high | the figure goes with every request; 8 first; side-by-side contact sheets | FE/art, Virgo |
| Image quota runs out (RK-156) | high | medium | code and stand-ins go on; batches wait | FE/art |
| The poses of a role differ, so it flickers while running (RK-157) | high | high | nine poses in one picture; a check between poses; 8 roles first | FE/art, Virgo |
| Another item changes the arena first (A-897) | high | medium | the later merge takes in the earlier and reruns the hash checks | orchestrator |
| The four new places do not match his village (RK-161) | medium | medium | his background goes with every request; one approval a place | FE/art, Virgo |
| Seams or a bare edge where the scene repeats (RK-158) | medium | medium | AC-FE-07's seam check; 10 s capture | FE |

**Irreversible steps needing human approval:** merge to `main` (only after 30 December 2026, on Virgo's own word); push of `main`, which releases to the public site (asked separately)

**Trunk paths:** `src/arena/arena.ts`, `src/arena/assets.ts`, `src/arena/residency.ts`, `src/arena/road.ts`, `src/arena/overlay.ts`, `src/styles/themes.ts`, `src/styles/arena.css`, `src/app/screens/podium.ts`

### Rollout

**Flag:** none: the repository has no flag client; the two theme fields are the switch, and Normal alone sets them
**Kill switch:** set `stills` and `road` to null in Normal's entry, rebuild and redeploy; the time was not measured for this change
**Exposure steps:** Virgo on this Mac; then hosts who pick Normal; everyone from 21 February 2027, when Normal is the default again
**Launch checks:** DRV-01 on the merged commit; DRV-04's hash checks on the merged commit
**Flag cleanup:** n/a

## 11. Traceability

| Source (BA / DRV) | AC | TC |
|---|---|---|
| FR-350, FR-353, FR-355, NFR-184 | AC-FE-02 | TC-01 |
| FR-354, FR-358, FR-359 | AC-FE-01, AC-FE-02, AC-FE-06, AC-FE-13 | TC-02, TC-04, TC-08, TC-10 |
| FR-351, FR-352, FR-357, NFR-183 | AC-FE-13 | TC-08 |
| FR-356 | AC-FE-12 | TC-01 |
| FR-360 to FR-362, NFR-181, NFR-182, DRV-06 | AC-FE-04 | TC-02 |
| FR-363, FR-364, FR-374 | AC-FE-05 | TC-03 |
| FR-367, FR-372, BR-70 | AC-FE-06 | TC-02, TC-09 |
| FR-365, FR-366, FR-368, FR-369, FR-373 | AC-FE-07, AC-FE-14 | TC-04, TC-08, TC-09 |
| FR-370, FR-371, NFR-185 | AC-FE-08 | TC-05 |
| NFR-186, DRV-04 | AC-FE-09, AC-FE-10 | TC-06 |
| NFR-180, NFR-187, DRV-01, DRV-02, DRV-03 | AC-FE-03, AC-FE-11, AC-FE-15 | TC-06, TC-07 |

## 12. Open questions and assumptions

Assumptions A-890 to A-898 of the requirements delta apply.

1. Q-230 is answered (2026-12-25). Accepting this Brief also accepts requirements version 17 and the design spec. (non-blocking)

### Implementation FAQ

| Q | Question | Answer | Status |
|---|---|---|---|
| Q-01 | What is deleted? | Nothing. `public/art/sprites` stays: it feeds the stand-ins, Christmas and New Year | answered |
| Q-02 | Which figure in the catalogue picture belongs to a role? | Read it row by row, 20 to a row, 15 in the last; skip I141 to I160 in the role list. Ignore the printed numbers | answered |
| Q-03 | What is given to the image tool? | The role's figure cut out and enlarged, a crop of `style-rotation.webp` for finish, the design spec's rules, and a flat key colour as background. Never the 16-character reference sheet, a publisher's card or a participant's name | answered |
| Q-04 | What about the generator mark at the lower right of the scene pictures? | The scene pieces are painted without it | answered |
| Q-05 | What if the host changes the look during a race? | As today: the picker is on Setup only, so it applies to the next race | answered |
| Q-06 | Who may approve a batch? | Only Virgo, in his own message (R-007) | answered |
| Q-07 | Do places on screen use the gap factor when a runner is found? | No. The gap factor eases to 1 while a runner other than the leader is followed | answered |
| Q-08 | Where do the converted drawings that failed the trial's loop check stand (17 of 195)? | It matters for the stand-ins' run strips (T-FE-18): FE/art looks at each of the 17 in motion and smooths the jump, or lists the role as weak. They are replaced by Virgo's characters anyway | answered |
| Q-09 | How do FE/code and FE/art avoid each other? | By folder, as the lane table says. T-FE-01 lands first. T-FE-11 shows the first 8 running in the race, so it needs T-FE-17, which needs T-FE-18. T-FE-08 is built on plain test pieces and is checked again when T-FE-12's pieces land. T-FE-16 needs everything | answered |
| Q-10 | How long may a test race be? | 60 s at most | answered |
| Q-11 | What do Christmas and New Year fall back to? | Today's sprites. `NORMAL_FOLDER` stays `art/sprites`; a still is loaded only by a theme whose `stills` is set | answered |
| Q-12 | May `public/art/sprites` change? | No. The Tết outfits are cut from it; AC-FE-10 checks that it has no diff | answered |
| Q-13 | Which `main` is the base? | The local one, `40eb35d5`, which holds New Year. `origin/main` is older. Never push it | answered |
| Q-14 | Which size of a still goes to the graphics card? | Running poses: 104 px in the race (an adult is then 81 px tall, as drawn at full HD), 256 px for a found runner, 64 px in a window narrower than 900 px. The still: 192, 256 and 96 px | answered |
