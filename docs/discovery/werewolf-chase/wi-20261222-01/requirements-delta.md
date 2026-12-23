# Requirements version 12 delta for WI-20261222-01: Christmas outfits and landscape in the race

2026-12-22 · Requirements delta, proposed for Virgo at P2 · Stage reached: 5 · A delta on version 11 (WI-20261221-02, closed: 75 approved Christmas concept sheets, which its NG-47 kept out of the game). Written against `main` at ffc6dc5.

## 1. Summary

**The ask.** Virgo, 2026-12-22 (`handoff.md`, section "WI-20261222-01 shape"): "apply the outfit for chars when racing". His answers the same day, verbatim:
- Art route: "Outfit in rig (Recommended)".
- The 120 roles with no sheet: "Shared Santa hat (Recommended)".
- How it shows: "select as theme, I will has more style list, the next is new year concept".

His second request the same day: "enhance the landscape with Christmas concept". His answers: all four of "Snowy settings (Recommended)", "Trees, lights, arch (Recommended)", "Falling snow (Recommended)" and "Night sky with stars"; "One theme, both (Recommended)"; "One work item (Recommended)".

**Goal.** This delta adds **G-17: the host can race the characters through a Christmas landscape in a Christmas look, both picked as one theme on the setup screen, and a later theme (New Year) reuses this as data.** Measures: roles whose Christmas set Virgo approved, out of 195, counted from gate quotes in `handoff.md`; and the four landscape parts approved at the landscape gate. Target: 195 roles and 4 of 4 parts by 2026-12-24.

**What changes.**
- A theme selector on the setup screen with two entries now: Normal and Christmas (FR-170, FR-171).
- Themes are a data list. Adding New Year means one list entry and one art folder when it reuses the existing decorations; a new decoration kind (fireworks, say) needs new code (FR-172, NFR-80, NG-60).
- The 75 roles with an approved concept sheet get a copy of their code-drawn rig edited to wear that sheet's outfit, re-rendered on the code-drawn route (FR-176).
- The other 120 get a copy of their rig with one shared code-drawn Santa hat on the head bone, re-rendered the same way (FR-177).
- The normal sprite sets stay byte for byte as they are (FR-179).
- Picking Christmas also dresses the landscape, all code-drawn with no image file: snow on the ground, roofs and trees of all 5 settings (FR-182); a night sky with stars (FR-183); Christmas trees and string lights along the track and fence, and a dressed finish arch (FR-184); about 200 falling snowflakes, still under reduced motion (FR-185). Normal restores both (FR-186).
- A theme changes appearance only. The engine, the seed and the winner are untouched (BR-29).

**Targets.**
- Christmas art for all 195 roles approved and merged by 2026-12-24, the day before Christmas (NFR-76).
- The Christmas folder adds at most 7.1 MB to the build (the normal sets take 6.4 MB), and the app holds only the picked theme's strips in memory (NFR-77, NFR-78).
- 200-runner frame rate on the reference desktop: NFR-01 (median ≥ 55 fps) still passes under Christmas with snow falling. The phone target NFR-02 has never been measured and is checked only if the reference phone is available (NFR-79).
- At most 10,240 bytes of gzipped JavaScript added for the theme and the landscape together, and 0 image files for the landscape (NFR-83, NFR-84).
- Name tags, chips and marks stay set apart from the night sky, snow, stars and lights at 3:1 or more (NFR-85).
- 0 image-model calls (NFR-81).

**Cost.** About 6 to 12.5 hours of drawing for the 75 outfits (5 to 10 minutes a role), about 4 hours for the 120 hats, Virgo's review at 3 sprite gates, a small app change (a theme list, one selector row, a theme-aware sprite URL and both strip caches keyed by theme), a small `code_pack.py` change for the provenance fields, and the landscape: 5 Christmas palettes, new draw code for snow caps, trees, lights, the arch dressing, stars and falling snow (about a day of build), plus one landscape gate. $0.

**Decisions for Virgo** (§8; each has a recommended answer):
- Q-125: default theme, and is the pick remembered? Recommended: Christmas by default for this release, not remembered.
- Q-128: batch size for your art gates? Recommended: 3 gates (pilot 8, then 71 outfits, then 116 hats).
- Q-129: the hat on a role with an odd head or no room above it? Recommended: on the head bone, sized per role; a rig may be lowered or shrunk to 90% to make room.
- Q-130: may the one merge go in on or before 2026-12-24 with whatever is not approved by then in its Normal look? Recommended: yes; outfits and landscape stay one Brief, one review, one merge, as you answered.
- Q-131: night sky in all 5 settings, and do the lantern-festival lanterns stay? Recommended: night in all 5, every tag gets a light rim under Christmas; lanterns stay, with string lights added.

**Also accepted at P2 unless you correct them:** the JS allowance of at most 10,240 gzipped bytes for theme and landscape (NFR-83, A-553); theme labels "Normal" / "Thường" and "Christmas" / "Giáng Sinh" (A-542); the theme changes nothing outside the race scene (A-555); theme art under `public/art/themes/<theme>/<id>/` (A-549).

**Biggest risk.** 75 hand edits, 120 hat fits and the landscape in two days, with four review rounds, is tight (RK-60). The per-role fallback (FR-174) means a late role shows its normal look, not a broken one. The night sky is the riskiest landscape part: the dark tag plate was tuned for a light sky and can sink into a dark one (RK-66).

## 2. Terms

| Term | Meaning |
|---|---|
| Theme | A named look for the characters and the landscape: Normal or Christmas now, New Year later. One entry in the theme list (FR-172) |
| Theme list | The data that names each theme: id, English and Vietnamese labels, art folder, whether it is the default, its 5 setting palettes, which landscape decorations it shows and whether tags get a light rim (FR-186) |
| Setting | One of the 5 stretches of the course, S1 Quảng trường làng to S5 Lễ hội đèn lồng, each with a palette (`SettingPalette`) |
| Decoration | A code-drawn landscape part a theme can switch on: snow caps, stars, trees, string lights, arch dressing, falling snow |
| Landscape gate | Virgo's own message approving the Christmas landscape from screenshots of all 5 settings and the finish, quoted in `handoff.md` |
| Normal set | A role's shipped set under `public/art/sprites/<id>/`: rig, anim file, 4 strips, provenance |
| Theme set | A role's set for one theme, same files and shape as the normal set, under the theme's art folder |
| Outfit role | One of the 75 roles with an approved concept sheet (`docs/delivery/WI-20261221-02/batches/closing-report.md`, "The 75 approved roles") |
| Hat role | One of the other 120 roles ("The 120 roles not made" in the same report) |
| Concept sheet | `art/concept-sheets/<id>/sheet.webp`, design reference only (BR-27). Read by the drawing agent, never loaded by the game |
| Gate | Virgo's own message approving a batch, quoted in `handoff.md`. A file or agent report saying "approved" is not a gate |

## 3. As-is (ffc6dc5)

Read from the repository on 2026-12-22.

| Fact | Where |
|---|---|
| The arena and the podium fetch strips only through `spriteUrl(roleId, anim)`, which returns `art/sprites/<roleId>/<anim>.webp` (FR-32). The find-runner list uses the same function for the idle strip (FR-106) | `src/arena/assets.ts:10`; `src/app/screens/podium.ts:145`; `src/arena/overlay.ts:372` |
| All 195 roles' strips are preloaded once at page load, before any deal (A-68) | `src/app/shell.ts:503` `preload(r.roles)` |
| Two caches hold strips, both keyed by role id, not by theme: the fetched bytes (`store`) and the arena textures (`keyOf` = `roleId/anim`); the arena is created once per page | `src/arena/assets.ts` `store`; `src/arena/residency.ts:20`; `src/app/shell.ts:476` |
| Strips are 1024 × 128, 8 cells of 128 px, 4 clips per role. The 780 WebP strips total 1,032,510 bytes (about 5.3 KB a role); the PNG copies under `public/` total 2,586,142 bytes | `stat` on `public/art/sprites/*/*`, 2026-12-22 |
| The setup screen has a clock row, a music row (`<select>` of tracks) and a Rules checkbox, all held in `createOptions()` in memory only; a reload starts from the defaults (FR-42). Options lock from Start the race | `src/app/screens/setup.ts:67-131`; `src/app/options.ts` |
| The toggles (VI/EN, sound, fullscreen) sit in the race screen's controls slot, not in the setup form | `src/app/toggles.ts` |
| Every one of the 195 rigs has a `head` group, and every anim file drives a `head` bone | `grep id="head"` on `public/art/sprites/*/*.rig.svg`, 195 of 195 |
| Headroom is small: cell rows 0 to 7 must stay empty (`check_sprites.py` clause c); 11 roles already reach row 8 and 171 of 195 reach row 16 or higher (8 px of spare room or less in a 128 px cell) | alpha row scan of `public/art/sprites/*/*.png`, 2026-12-22 |
| All files under `public/art/sprites/` total 6,362,181 bytes: PNG 2.59 MB, anim files 1.81 MB, WebP 1.03 MB, rigs 0.66 MB, provenance 0.28 MB | `stat`, 2026-12-22 |
| Code-drawn route: hand-written rig, `rig_animate.py --route pixel`, `tools/art/code_pack.py`, `tools/art/check_sprites.py`. Non-biped roles (quadruped, floating, winged) carry a hand-written anim file | `art/README.md` lines 12-23, 50-67 |
| `check_sprites.py <root>` checks every role folder directly under the root | `tools/art/check_sprites.py` `role_folders` |
| 75 approved concept sheets, 26.2 MB, committed in 052418f; 120 roles have none | closing report of WI-20261221-02 |
| The data volume has 15 GiB free (97% used) | `df -h`, 2026-12-22 |
| The landscape is code-drawn Phaser graphics, no image files: 5 settings by course share (20% each, 4% blends), landmarks start, bridge (50%) and finish; start and finish arches; S5 has lantern poles with red and orange lanterns; finish confetti | `src/arena/journey.ts`; `src/arena/scenery-draw.ts` (`drawArch`, `drawScenery`) |
| Palettes are one `SettingPalette` per setting (`sky` 3 bands, `far`, `ground`, `props`, `fence`) in `SCENE.s1` to `SCENE.s5`; of the reads of `SCENE` in `src/arena/`, one takes the setting palettes and the others take shirts, skin, landmarks, bridge and details. The track, lane lines, specks, foreground grass, rail, bushes and flowers use fixed `COLOR` entries in `scenery-draw.ts` (`treeDark`, `tree`, `flower`, `fence`, `field`, `road`, `roadDark`, `speck`, `laneLine`); `COLOR.flower` also draws the signal finish line in Verification. All 5 skies are light (S5 is a sunset orange) | `src/styles/scene.ts`; `src/arena/scenery-draw.ts` `COLOR` |
| Ambient details move by wall-clock phase and a hash of world position, read no race state, time source or randomness, and stand still under reduced motion (BR-15, BR-16, FR-97) | `src/arena/ambient.ts`; `src/arena/scenery.ts` |
| The contrast test computes, over every scene colour: white text on the 92% plate (#241B5E) ≥ 4.5:1, role text ≥ 4.5:1, marks ≥ 3:1 by their better side (NFR-44, AC-FE-14 a). These hold by construction over any background (worst cases 12.0:1, 7.18:1, 3.88:1, 3.23:1), so a night sky cannot fail them; nothing yet measures whether the dark plate stands apart from a dark scene. The header label sits on a solid plate band above the scene | `src/arena/journey-contrast.test.ts`; `drawScenery`; observer r3 sweep |
| Gzipped JS of `dist/assets/*.js` was 475,708 bytes at d06c358; NFR-65 bounds it to no larger than the recorded merge base. `e2e/journey-budget.spec.ts` enforces that and fails on any image file added under `public/` since the merge base (NFR-42) | `docs/delivery/WI-20261221-01/merge-base-js-d06c358.json`; `e2e/journey-budget.spec.ts:15-19` |

## 4. Requirements register

| ID | Requirement | Type | Source | Goal |
|---|---|---|---|---|
| FR-170 | THE SYSTEM SHALL show on the setup screen a theme picker listing every theme in the theme list by its label in the interface language, with exactly one theme picked, and SHALL lock it with the other options from Start the race until the result or the standings | FR | Virgo: "select as theme"; `options.ts` lock | G-17 |
| FR-171 | WHEN the page loads, THE SYSTEM SHALL pick the theme marked default in the theme list (Christmas for this release, Q-125) and SHALL hold the host's pick in memory only, as FR-42 holds the other options | FR | Q-125; FR-42 | G-17 |
| FR-172 | THE SYSTEM SHALL read themes only from one theme list whose entries hold an id, an English label, a Vietnamese label, an art folder, a default flag, 5 setting palettes, the scenery colours, the decoration switches and the tag-rim switch (`tagRim`) as FR-186 lists them, and SHALL treat the normal sprite folder as the art folder of the Normal theme. A theme that reuses the existing decorations SHALL need only a new entry and its art folder; a new decoration kind needs new code (NG-60) | FR | Virgo: "I will has more style list, the next is new year concept" | G-17 |
| FR-173 | WHEN the page loads, THE SYSTEM SHALL preload the four strips of every role from the picked theme's art folder, and WHEN the host picks another theme on the setup screen, THE SYSTEM SHALL preload that theme's strips behind the setup screen. The arena, find-runner list and podium SHALL show the picked theme's strips for every runner throughout a race and its results | FR | Virgo's request; A-555; A-68 | G-17 |
| FR-174 | IF a role's theme set is missing or fails FR-49's checks, THEN THE SYSTEM SHALL show that role's normal set, and only if that also fails, the FR-31 placeholder; it SHALL log the role id and theme | FR | FR-31, FR-49; Q-130 | G-17 |
| FR-175 | WHEN the host picks another theme between races, THE SYSTEM SHALL show the newly picked theme's strips in the next race and SHALL NOT show a strip or texture cached for another theme, in either the fetched-strip cache or the arena texture cache | FR | `assets.ts` `store`; `residency.ts` `keyOf` | G-17 |
| FR-176 | THE SYSTEM SHALL make each outfit role's Christmas set from a copy of its normal rig edited to wear the outfit of its approved concept sheet, keeping the role's face, build, species, identity colours and signature prop, and rendered with `rig_animate.py --route pixel`, `code_pack.py` and `check_sprites.py` as `art/README.md` states | FR | Virgo: "Outfit in rig (Recommended)"; Q-120 of version 11 | G-17 |
| FR-177 | THE SYSTEM SHALL make each hat role's Christmas set from a copy of its normal rig with one shared code-drawn Santa hat attached to its `head` bone, moved and scaled per role so it sits on the head in every frame of the four clips with cell rows 0 to 7 still empty. WHERE the hat does not fit, THE SYSTEM SHALL lower or scale the whole rig down to no less than 90% of its normal height, feet on y = 120 (FR-49), and shall note it on the contact sheet. It is rendered on the same route | FR | Virgo: "Shared Santa hat (Recommended)"; Q-129 | G-17 |
| FR-178 | THE SYSTEM SHALL write each theme set to the theme's art folder (`public/art/themes/christmas/<id>/`, A-549) with a `provenance.json` holding the disclosure "code-drawn, no image model", the theme id, the source rig's sha256 and, for outfit roles, the sha256 of the concept sheet it followed; `code_pack.py` gains these fields | FR | A-98; A-549 | G-17 |
| FR-179 | THE SYSTEM SHALL NOT change any file under `public/art/sprites/`, SHALL NOT place a concept sheet under `public/` or `src/`, and the game SHALL NOT load any file under `art/concept-sheets/` | FR | BR-27; Virgo's route | G-17 |
| FR-180 | THE SYSTEM SHALL show each batch to Virgo on a contact sheet that places every role's Christmas idle and run frames beside its normal idle frame at 4×, and for outfit roles beside its concept sheet, and SHALL keep a batch's sets in `art/work/staging/christmas/` (git-ignored) until its gate is quoted in `handoff.md`, then move them under `public/` | FR | WI-20261204-04 gate practice | G-17 |
| FR-181 | WHEN Virgo rejects a role at a gate with a stated change, THE SYSTEM SHALL redraw it once and show it at the next gate; IF it is rejected again or no gate is left before 2026-12-24, THEN it SHALL stay on its normal set through FR-174 and be listed in the closing report | FR | Q-130 | G-17 |
| FR-182 | WHILE the Christmas theme is picked, THE SYSTEM SHALL draw all 5 settings from the theme's own 5 palettes with a snow-covered ground and snow caps on roofs, trees, hills and the fence, keeping each setting's layers, props and landmarks in place | FR | Virgo: "Snowy settings (Recommended)"; "One theme, both" | G-17 |
| FR-183 | WHILE the Christmas theme is picked, THE SYSTEM SHALL draw a night sky with stars in every setting (Q-131), the stars still under reduced motion | FR | Virgo: "Night sky with stars"; Q-131 | G-17 |
| FR-184 | WHILE the Christmas theme is picked, THE SYSTEM SHALL draw Christmas trees and string lights along the track's far side and the fence, and SHALL dress the finish arch with a garland, lights and a wreath; the S5 lanterns stay (Q-131). Lights SHALL NOT use the signal yellow #FFD23F reserved for the leader, and SHALL stay lit and still under reduced motion | FR | Virgo: "Trees, lights, arch (Recommended)"; `scene.ts` "none signal yellow" | G-17 |
| FR-185 | WHILE the Christmas theme is picked, THE SYSTEM SHALL draw about 200 falling snowflakes over the scenery and behind the runners and tags, placed and moved only from their index, world position and wall-clock phase, and WHILE reduced motion is set, SHALL draw them still in fixed places | FR | Virgo: "Falling snow (Recommended)"; BR-15, BR-16, FR-97 | G-17 |
| FR-186 | THE SYSTEM SHALL take from a theme's list entry its 5 setting palettes, its scenery colours (the drawn `COLOR` entries `treeDark`, `tree`, `flower`, `fence`, `field`, `road`, `roadDark`, `speck`, `laneLine`; the Verification finish line stays signal yellow under every theme) its decoration switches (snow caps, stars, trees, lights, arch dressing, falling snow) and its tag-rim switch (`tagRim`, FR-188); the Normal entry SHALL carry today's values, no decorations and `tagRim` off, so picking Normal draws the landscape exactly as before. Mark colours (`plate`, `plate2`, `density`, `muted`, `signal`, `white`) and the other `SCENE` entries SHALL stay the same under every theme (A-554) | FR | Virgo: "One theme, both"; "the next is new year concept" | G-17 |
| FR-187 | THE SYSTEM SHALL show Virgo the Christmas landscape at a landscape gate, with a 1920 × 1080 screenshot of each setting, the bridge and the finish under Christmas, and the same views under reduced motion, and SHALL include a landscape part in the item's one merge in its Christmas form only after the gate is quoted in `handoff.md`. WHEN Virgo rejects a landscape part with a stated change, THE SYSTEM SHALL redraw it once; IF it is rejected again or not approved by the merge on or before 2026-12-24, THEN that part SHALL ship in its Normal form inside the same merge and be listed in the closing report (Q-130): trees, lights or arch dressing by switching that decoration off; falling snow by switching it off; the night sky by using each setting's Normal `sky` bands and switching the stars off; the snowy settings by using each setting's Normal `SettingPalette` (`far`, `ground`, `props`, `fence`) and Normal scenery `COLOR` entries and switching the snow caps off. A fallen-back part's Normal colours are exempt from NFR-85 (b), are held to the existing Normal contrast tests and are not changed | FR | WI-20261204-04 gate practice; Q-130 | G-17 |
| FR-188 | WHILE the picked theme's entry has `tagRim` on (on for Christmas), THE SYSTEM SHALL draw every tag, chip and mark plate with a 1 px light rim (the muted #C9C3EE), always, not only over colours where the plate alone falls short (simpler to draw and to test); IF neither the plate nor the rim reaches 3:1 against a Christmas scene colour (for example mid greens such as #3F7F56, 2.96:1 and 2.86:1), THEN that Christmas colour SHALL be changed until one does | FR | RK-66; Q-131; SC 1.4.11 | G-17 |
| BR-29 | A theme decides appearance only. It never reaches the engine, never changes speed, odds, seed, lane or the winner, and the same seed and names give the same finishing order under every theme | BR | Fairness rule (CLAUDE.md); BR-20 for music | G-17 |
| BR-30 | Theme art copies, traces or recreates no publisher illustration and none of the 16 reference-sheet characters, and no theme label or provenance calls a role official | BR | CLAUDE.md art rules; BR-28; FR-38 | G-17 |
| NFR-76 | Every shipped Christmas set passes `check_sprites.py public/art/themes/christmas` with exit 0; when all 195 are present, `--totals` also exits 0. Sets for 195 of 195 roles are approved at Virgo's gates and are merged to `main` by 2026-12-24 23:59 local time; any role short of that is named in the closing report and uses FR-174 | NFR | Christmas 2026-12-25 | G-17 |
| NFR-77 | `public/art/themes/christmas/` holds at most 7,100,000 bytes (raised from 7,000,000 by Virgo on 2026-12-23, "Raise cap to 7.1 MB (Recommended)") (the normal sets' same files total 6,362,181), and each role's four WebP strips at most 15,000 bytes | NFR | `stat`, 2026-12-22 | G-17 |
| NFR-78 | Each theme load (page load or a theme pick) requests at most 780 strips (4 per role) plus at most 4 normal-set strips per role that falls back (FR-174); the strip caches hold 1 theme at a time; NFR-17 holds after a page load (10 s from Deal the roles after 30 s on Setup) and after a theme pick (strips ready within 10 s of the pick on a 50 Mbps connection) | NFR | NFR-17 | G-17 |
| NFR-79 | Under the Christmas theme, with all decorations and 200 falling snowflakes drawn, NFR-01 passes on the reference desktop: median ≥ 55 fps, 1% low ≥ 45 fps, 200 runners, 60 s race. NFR-02 v2 (≥ 30 fps on the reference iPhone in Safari, phone layout, sound on; WI-20261204-05 delta) is measured only on an iPhone Virgo names, as its Task 5.a states; it has not been proven under Normal either | NFR | NFR-01; NFR-02 v2 | G-17 |
| NFR-80 | A test that adds a third theme entry to the theme list, with no other source change, shows it in the picker and resolves its strip URLs; 0 lines outside the theme list name "christmas" in `src/` (tests excepted) | NFR | FR-172 | G-17 |
| NFR-81 | 0 image-model calls in the item: no new rows in `.forge/ledger.jsonl` dated in the item's span | NFR | Virgo: "Outfit in rig"; no Codex quota | G-17 |
| NFR-82 | 0 bytes change under `public/art/sprites/` (`git diff --stat <start>..HEAD -- public/art/sprites` prints 0 lines), and the engine's seeded-race tests give the same winners and order under both themes in 100% of cases | NFR | FR-179; BR-29 | G-17 |
| NFR-83 | The gzipped JavaScript of `dist/assets/*.js`, measured as `e2e/journey-budget.spec.ts` does, is at most 10,240 bytes larger than at this item's merge base, recorded in `docs/delivery/WI-20261222-01/merge-base-js-<sha>.json` before the first code change; this bound replaces NFR-65's JavaScript clause only for this item; NFR-65's audio payload bound (`e2e/audio-budget.spec.ts`) stays in force. After the merge, NFR-65 applies again: the lane that merges records the merge commit's figure as `docs/delivery/WI-20261222-01/merge-js-<sha>.json` the same day, and the next item's budget test reads it as its base | NFR | NFR-65; Virgo to accept at P2 | G-17 |
| NFR-84 | 0 image files added for the landscape: every file added under `public/` or `src/` with an image extension lies under `public/art/themes/<theme>/<id>/`. `e2e/journey-budget.spec.ts` extends its image guard from `public/` to `src/` as well, exempts exactly that theme path, and still fails on any other added image (NFR-42); the same test reads its JS base from `docs/delivery/WI-20261222-01/` and applies NFR-83's bound in place of NFR-65's | NFR | Virgo: code-drawn scenery; NFR-42 | G-17 |
| NFR-85 | `journey-contrast.test.ts`, extended to every Christmas scene colour (palettes, scenery `COLOR` entries, stars, trees, lights, arch dressing, snow): (a) keeps today's text and mark thresholds as a regression check; (b) every tag, chip and mark plate, at 92% over each such colour, or its rim (FR-188), has ≥ 3:1 contrast against that colour (WCAG 2.2 SC 1.4.11). (b) covers Christmas colours only: a part that falls back to Normal (FR-187) uses Normal's shipped colours, which are exempt from (b) and held to the existing Normal contrast tests; no Normal colour changes | NFR | NFR-44; RK-66; SC 1.4.11 | G-17 |
| NFR-86 | Under reduced motion, in READY with every runner on the start line and the camera still, two frames drawn 1 s apart are identical pixel for pixel: 0 snowflakes, stars or lights move or blink | NFR | FR-97; FR-183 to FR-185 | G-17 |

**Kept unchanged:** FR-31, FR-32 (the theme list is part of the asset manifest), FR-42, FR-49, FR-97 (reduced motion), BR-15, BR-16 (scenery reads no race state or randomness), NFR-44, BR-27, BR-28, NG-04, NG-07 and every engine requirement. NFR-65's JavaScript clause is replaced by NFR-83 for this item; its audio payload bound is kept. NG-29 of WI-20261211-01 (no day and night, no weather) is superseded for themes: a theme may change sky and weather; the Normal look keeps NG-29.

## 5. Non-goals

| ID | Not in this item | Why |
|---|---|---|
| NG-53 | The New Year theme, or any theme but Christmas and Normal | Virgo: "the next is new year concept"; a later item adds it as data (FR-172) |
| NG-54 | A Christmas look for the setup, results or podium screens' HTML, card portraits, interface colours, or a theme-driven music change | A-555; the race music already has Christmas tracks (WI-20261216-01) |
| NG-55 | New Christmas concept sheets for the 120 hat roles | Virgo: "Shared Santa hat (Recommended)" |
| NG-56 | Any image-model or Codex call | Virgo: "Outfit in rig (Recommended)"; NFR-81 |
| NG-57 | A date-based automatic theme switch | Q-125: the host picks; the default is data |
| NG-58 | Remembering the theme across reloads | Q-125; FR-42 holds nothing between sessions |
| NG-59 | Image files, tilesets or bitmap textures for the landscape | NFR-84; the scenery is code-drawn |
| NG-60 | New Year decorations (fireworks and the like) | NG-53; a later item adds them |

## 6. Stories (Epic-10)

New Epic-10 "Themes, Christmas outfits and landscape": FR-170 to FR-188, BR-29, BR-30, NFR-76 to NFR-86.

**Story 10.1: Theme picker.** As the host, I want to pick Normal or Christmas on the setup screen, so that the race fits the event (FR-170 to FR-175, BR-29, NFR-78 to NFR-80, NFR-82).

**Story 10.2: Christmas outfits for the 75.** As Virgo, I want each role with an approved sheet to race in that outfit, so that the sheets he approved reach the game (FR-176, FR-178 to FR-181, NFR-76, NFR-77, NFR-81, BR-30).

**Story 10.3: Santa hat for the 120.** As Virgo, I want every other role to race in a Santa hat, so that the whole field looks Christmas (FR-177 to FR-181).

**Story 10.4: Snowy night settings.** As the host, I want the 5 settings snowy under a starry night when I pick Christmas, so that the race looks like Christmas Eve (FR-182, FR-183, FR-186, FR-188, NFR-85, NFR-86).

**Story 10.5: Trees, lights and the finish arch.** As the host, I want Christmas trees, string lights and a dressed finish arch along the course, so that the finish feels festive (FR-184, NFR-84, NFR-85).

**Story 10.6: Falling snow.** As the host, I want snow falling over the race, still for viewers who set reduced motion, so that the scene is alive without harming anyone (FR-185, NFR-79, NFR-83, NFR-86).

Stories 10.4 to 10.6 share the landscape gate (FR-187). Story 10.4 goes first: it settles the night-sky palettes that NFR-85's contrast test checks.

**Task 10.a: Pilot.** 4 outfit roles (one per faction) and 4 hat roles including one quadruped, one floating role and one role that already reaches row 8, on one contact sheet, before the batches (Q-128).

```gherkin
Feature: Character themes

  Scenario: Christmas is picked by default
    Given the page has just loaded
    When the setup screen shows
    Then the theme picker shows Christmas picked and Normal available

  Scenario: The theme never changes the winner
    Given a seed and 200 names
    When the race runs once under Normal and once under Christmas
    Then the finishing order is the same

  Scenario: A missing Christmas set falls back to the normal look
    Given V020 has no Christmas set
    When V020 races under Christmas
    Then V020 shows its normal strips, not the placeholder
    And the log names V020 and the theme

  Scenario: Switching theme does not reuse cached strips
    Given a race ran under Christmas
    When the host picks Normal and deals again
    Then every runner shows strips from public/art/sprites

  Scenario: A new theme is data only
    Given a theme list entry "newyear" with an art folder
    When the setup screen shows
    Then the picker lists it and its strip URLs resolve under that folder

  Scenario: Normal sets are untouched
    When the item closes
    Then git diff on public/art/sprites prints nothing

  Scenario: Christmas dresses the landscape and Normal restores it
    Given the Christmas theme is picked
    When the camera crosses S1 to S5 and reaches the finish
    Then every setting shows snow, a night sky with stars, trees and lights
    And the finish arch has its garland, lights and wreath
    When the host picks Normal and races again
    Then every setting is drawn from SCENE.s1 to SCENE.s5 with no decoration

  Scenario: Snow stands still under reduced motion
    Given reduced motion is set, the Christmas theme is picked and the race is in READY on the start line
    When two frames are drawn 1 s apart
    Then the two frames are identical pixel for pixel

  Scenario: Tags stand apart from the night sky
    When the contrast test runs over every Christmas scene colour
    Then every tag, chip and mark plate, or its light rim, is at least 3:1 against each colour
    And white tag text on the 92% plate is still at least 4.5:1
```

## 7. Assumptions

| ID | Assumption | Source |
|---|---|---|
| A-541 | The theme picker sits in the setup form beside the music row, not with the VI/EN, sound and fullscreen toggles, which live on the race screen | `setup.ts`; `toggles.ts` |
| A-542 | Theme labels: "Normal" / "Thường" and "Christmas" / "Giáng Sinh", in the interface language like the other setup labels | FR-28; Virgo to correct at P2 |
| A-543 | Theme sets keep the normal set's file shape (rig, anim file, 4 strips as WebP and PNG, provenance), so `check_sprites.py` checks them unchanged; the whole set ships under `public/`, as the normal sets do | `art/README.md`; A-549 |
| A-544 | An outfit role's anim file is reused as is; only the rig's drawn parts change. A part that moves (cape, coat tail) may need a new keyframe | `art/README.md` line 23 |
| A-545 | The Santa hat is one SVG group, reused by all 120 hat roles with a per-role transform; it carries no identity colour of a role | Virgo: "Shared Santa hat" |
| A-546 | Drawing rate: 5 to 10 agent-minutes per outfit role, about 2 per hat role, measured from rig copy to a passing `check_sprites.py` | coordinator's estimate, 2026-12-22 |
| A-547 | Christmas gates are recorded in a new file beside the theme art, not in WI-04's `art/batches/batches.json` `gates`, so WI-04's `--gates` check is unchanged | WI-20261221-02 A-536 |
| A-548 | Disk: 15 GiB free is enough; renders are small (normal sets take 10 MB of disk, 6.4 MB of bytes) and render folders under `art/work/` are git-ignored | `df -h`; `du` |
| A-549 | Theme art lives at `public/art/themes/<theme>/<id>/` with the normal set's files, so `check_sprites.py public/art/themes/christmas` works unchanged; normal sets stay at `public/art/sprites/` | `check_sprites.py` `role_folders`; FR-32 |
| A-550 | The night sky is dark blue to near black; tags sit on the dark plate (#241B5E), so their text keeps its contrast, but the plate may sink into the sky; FR-188's rim keeps it apart | `scenery-draw.ts` COLOR.plate; RK-66 |
| A-551 | "About 200 flakes" means 200 ± 20 flakes on screen at 1920 × 1080, drawn in one graphics pass | Virgo's answer; NFR-79 |
| A-552 | The landscape gate is a fourth gate beside Q-128's three, shown with gate 1 if the landscape is ready by then | FR-187; Q-128 |
| A-553 | The 10,240-byte JS allowance (NFR-83) covers the theme list, picker, Christmas palettes and all decoration code; the landscape has no image files to count | NFR-65's method; Virgo to accept at P2 |
| A-554 | Under Christmas, shirts, skin, landmark boards, the bridge, details (egret, sampan, wolf) and confetti keep their normal colours; only the setting palettes and scenery `COLOR` entries change | FR-186 |
| A-555 | The theme changes nothing outside the race scene (the canvas and the HTML tags and chips over it, which get FR-188's rim): not the music pick and not the setup, results or podium screens' HTML; runners show their theme look wherever they appear (race, find list, podium). Former question Q-126, now an assumption; Virgo to correct at P2 | Virgo: "One theme, both"; NG-54 |

## 8. Open questions for Virgo

| ID | Question | Recommended answer | Gate impact | Owner | Answer |
|---|---|---|---|---|---|
| Q-125 | Which theme is picked when the page opens, and is the host's pick remembered next visit? | **Christmas by default for this release; not remembered.** A reload starts from the default like every other setup option (FR-42). Picking Normal loads its strips again behind the setup screen, ready within 10 s of the pick (NFR-78). After the event, one data change makes Normal (or New Year) the default | FR-171 | Virgo | answered 2026-12-22: "Christmas, not remembered (Recommended)" |
| Q-128 | How many gates for your art review? | **3.** Gate 1: a pilot of 8 (4 outfits, one per faction, and 4 hats incl. a quadruped and a floating role), today. Gate 2: the other 71 outfits. Gate 3: the other 116 hats. 25-role batches would be 8 gates, too many before 2026-12-24 | FR-180, NFR-76 | Virgo | answered 2026-12-22: "3 gates, hat on head bone (Recommended)" |
| Q-129 | Where does the hat go on a role with no clear head (quadruped, floating, a mask or shadow), and may a tall role be lowered or shrunk to make room? | **On the head bone every rig has, sized and tilted per role; a rig with no room above its head may drop to 90% of its height,** and you check it on the contact sheet. A role where it still looks wrong is your call at the gate | FR-177 | Virgo | answered 2026-12-22: "3 gates, hat on head bone (Recommended)" |
| Q-130 | You answered "One work item": one Brief, one review, one merge. May that one merge go in on or before 2026-12-24 with any role or landscape part not approved by then shipped in its Normal look? | **Yes.** One merge on or before 2026-12-24, as you answered. A role not approved shows its normal sprites (FR-174); a landscape part not approved ships in its Normal form (FR-187: a decoration off, the night sky back to the Normal sky with no stars, a snowy setting back to its Normal palette); each is named in the closing report. The alternative is holding the whole theme past Christmas | FR-174, FR-181, NFR-76 | Virgo | answered 2026-12-22: "Accept delta (Recommended)", whose question named this recommendation |
| Q-131 | Does the night sky cover all 5 settings, or only the later ones (S4, S5)? And do the S5 lantern-festival lanterns stay? | **Night in all 5,** so the whole course reads as Christmas Eve. Every tag, chip and mark gets a 1 px light rim under Christmas (FR-188), so plates stay apart from the dark sky (NFR-85 b); the sky stays night. At the gate you judge the tags on the screenshots of all 5 settings. **The lanterns stay** as S5's identity, with string lights added between the poles | FR-183, FR-184, NFR-85 | Virgo | answered 2026-12-22: "Night in all 5, rim on tags (Recommended)" |

## 9. Risks

| ID | Risk | Mitigation |
|---|---|---|
| RK-60 | 75 outfit edits, 120 hat fits and the landscape, plus 3 sprite gates and 1 landscape gate, do not fit in two days | Hats are one shared part; pilot today; the landscape is built in parallel with the art; per-role fallback (FR-174); Q-130 |
| RK-61 | An outfit drawn at 64 px loses the sheet's detail, so it does not read as the same costume | Pick 2 or 3 signature pieces per sheet (hat, coat colour, trim); the contact sheet shows the sheet beside the frames (FR-180) |
| RK-62 | A moving outfit part (cape, scarf) clips or jumps in run or victory | A-544: new keyframe; `check_sprites.py` seam warnings quoted in the batch report |
| RK-63 | The hat floats off, hides the face on non-biped roles, or has no room above the head (171 of 195 have 8 px or less) | FR-177 lets the rig drop to 90%; pilot includes a quadruped, a floating role and a tall role (Task 10.a); Q-129 |
| RK-64 | A cache shows Normal strips under Christmas or the reverse after a switch | FR-175 names both caches; its scenario |
| RK-65 | A theme value reaches the engine and changes a result | BR-29; NFR-82's seeded test |
| RK-66 | The night sky makes the dark tag plate and its marks hard to tell from the sky | NFR-85 (b) measures plate separation; FR-188 rim; the landscape gate screenshots |
| RK-67 | 200 flakes, lights and trees drop the 200-runner frame rate under 55 fps | One graphics pass (A-551); NFR-79 re-measure; flake count lowered before the gate if it fails |
| RK-68 | Snow or lights read as a winner mark or leader colour | FR-184 keeps signal yellow out; FR-185 draws snow behind runners and tags |
| RK-69 | The hard-coded scenery `COLOR` entries (track, lane lines, grass, fence, flowers) miss the theme, so the foreground stays green under snow | FR-186 routes those entries through the theme entry; the landscape gate screenshots every setting |

## 10. Traceability

| Goal | Impact | AG | UC | Context | Option | Epic/Story |
|---|---|---|---|---|---|---|
| G-17 (characters race in a picked theme, new themes as data) | the host picks Christmas or Normal | AG-01 | UC-01 | Race Setup | B | Epic-10 / Story 10.1: FR-170 to FR-175, NFR-78 to NFR-80 |
| G-17 | the 75 race in their sheet's outfit | AG-09 and Virgo at the gates | none (art production) | Race Spectacle | B | Epic-10 / Story 10.2: FR-176, FR-178 to FR-181, NFR-76, NFR-77, NFR-81 |
| G-17 | the 120 race in a Santa hat | AG-09 and Virgo at the gates | none (art production) | Race Spectacle | B | Epic-10 / Story 10.3: FR-177 to FR-181 |
| G-17 | the course looks like Christmas Eve | AG-03 | UC-03 | Race Spectacle | B | Epic-10 / Story 10.4, 10.5, 10.6: FR-182 to FR-188, NFR-79, NFR-83 to NFR-86 |
| G-17 | the result stays fair | AG-03 | UC-03 | Race | B | Epic-10 / Story 10.1: BR-29, NFR-82 |
| G-17 | rights held: no publisher art, nothing official | AG-09 | none | Role Catalog | B | Epic-10 / Story 10.2, 10.3: BR-30 |

## 11. Discovery items in this delta

Changed: D1 (frame and G-17, §1; non-goals, §5), D5 (terms, §2), D6 (§4), D17 (§8's recommended answers) and D18 (Epic-10, §6). The P2 check needs a line for each other item:

- D2: not applicable - no new actor; the host and Virgo as art approver exist.
- D3: not applicable - sources are Virgo's answers of 2026-12-22 and the repository.
- D4: not applicable - AG-01 gains one option on its existing goal.
- D7: not applicable - no subdomain change.
- D8: not applicable - G-17 is in §1.
- D9: not applicable - no new game event; the theme is set before Deal, and the landscape reads no race state.
- D10: not applicable - Virgo chose the art route among three options and the landscape parts among four on 2026-12-22.
- D11: not applicable - UC-01 gains one option; no new use case.
- D12: not applicable - UC-01's flow is unchanged apart from one field.
- D13: not applicable - no context map change; the theme stays in Race Setup and Race Spectacle, the landscape in Race Spectacle.
- D14: not applicable - no context canvas change.
- D15: not applicable - no stored data; the pick is in memory.
- D16: not applicable - one option, Virgo's.
- D19, D20: not applicable - no flow or decision table change.
