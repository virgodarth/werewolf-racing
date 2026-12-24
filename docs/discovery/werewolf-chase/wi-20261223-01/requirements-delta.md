# Requirements version 13 delta for WI-20261223-01: the Christmas full suite

2026-12-23 · Requirements delta, proposed for Virgo at P2 · Stage reached: 5 · A delta on version 12 (WI-20261222-01, merged on `main` at 965105f, not launched). Written against `main` at 8f6256a.

## 1. Summary

**The ask.** Virgo, 2026-12-23 (`handoff.md`, section "WI-20261223-01 shape"): "update with full suite, missing santa, reindeer, christmas eve, christmas ửods, etc" ("ửods" is "words" typed in Telex, A-568). His answers the same day, verbatim:
- Scope: all four of "Santa sleigh + reindeer", "Christmas Eve sky", "Greeting words" and "Track-side props".
- Full suite: "All three screen changes" (setup décor, podium and results décor, Christmas button words), asked again after he also ticked "Arena only".
- Art method: "Code-drawn (Recommended)".
- Sleigh timing: "A few passes per race (Recommended)".

**Goal.** This delta adds **G-18: under the Christmas theme the race reads as Christmas Eve from setup to results (Santa's sleigh, a moonlit sky, greetings, track-side props, dressed screens and festive wording), with Normal unchanged and the result untouched.** Measure: parts approved at Virgo's gate, out of 8, each with its own switch (§2, FR-204): sleigh, sky, greeting, props, setup décor, podium décor, results décor, wording. Target: 8 of 8 merged by 2026-12-24 (Q-134); 5 of 8 is the likely outcome, see Cost.

**What changes, all under the Christmas theme only.**
- Santa on a sleigh pulled by reindeer crosses the sky 2 to 12 times a race, depending on the clock, timed from the race clock alone (FR-189, FR-190).
- The sky gains a full moon, one bright star and lit village windows (FR-191, FR-192).
- "Merry Christmas" / "Giáng Sinh an lành" hangs on two banners over the track and on the finish arch (FR-193, FR-194).
- Reindeer, snowmen, presents, candy canes and bells stand along the course, and a big tree stands by the finish (FR-195).
- Setup, podium and results get code-drawn décor and a greeting line; five strings get Christmas wording in EN and VI: the setup and podium titles and the Deal the roles, Race again and New race buttons. The results title and the podium's Final results button share key `final` and keep their words (FR-198 to FR-201, Q-132).
- Every new part is a theme switch, so a part not approved ships switched off (FR-204, FR-205).
- Nothing reaches the engine. The sleigh reads only the elapsed race time from the snapshot (BR-31).

**Targets.**
- Normal identical: the 7 arena hashes of WI-20261222-01 and new Normal screen hashes match (NFR-87).
- NFR-01 still passes under Christmas with every part drawn and a sleigh pass in view (NFR-89).
- At most 10,240 B gzipped JS and 4,096 B gzipped CSS added; 0 image files (NFR-90, NFR-91).
- Tags, chips and marks keep 3:1 against every new colour; screen text keeps 4.5:1 (NFR-92).

**Cost.** About 1,000 to 1,300 changed lines (draw code, theme fields, screen décor, wording, tests), 1.5 to 2 days of build, one design check (§6), one gate covering arena and screens. $0, no image model. **This does not fit the one working day left.** Build order: sleigh, sky, greeting (track banners, arch greeting and the three screens' greeting lines), props and wording first, about one day; then the setup, podium and results décor. The three screen décor parts are the ones expected to ship switched off on 2026-12-24 (Q-134); they can follow in a short item after Christmas only if you want them for later events.

**Decisions for Virgo** (§8; each has a recommended answer):
- Q-132: the Christmas wording of each button and label. Recommended: the table in Q-132, which keeps every Normal action word.
- Q-133: the greeting in the interface language only, or in both? Recommended: interface language only.
- Q-134: merge by 2026-12-24 with any part not ready or not approved switched off, the screen décor most likely? Recommended: yes.

**Also accepted at P2 unless you correct them:** the sleigh timing of A-569 (8 s passes from 6 s, every 24 s, every 12 s on a 30 s clock; a pass that cannot finish before the clock is not started); the sleigh stands still beside the moon under reduced motion (A-570); BR-16 relaxed for the sleigh only (BR-31); the JS and CSS allowances (NFR-90, A-579); **décor and wording only on setup, podium and results**, so "Start the race", "To the start line" and the countdown buttons keep their Normal words (A-575); field labels (clock, music, theme, names) keep their Normal words (Q-132).

**Biggest risk.** One working day to the deadline on top of an item that is merged but not launched (RK-70). Every part is a switch, so a late part ships off, not broken.

## 2. Terms

IDs not defined here (AG-, UC-, option B, MV-07, AC-FE-05 d) are defined in `docs/discovery/werewolf-chase/discovery-package.md`, `models/requirements-validation.md` and the WI-20261211-01 Brief (AC-FE-05 d, panels over chips); CR-02 and QA-03 in `docs/delivery/WI-20261222-01/delivery-report.md`.

| Term | Meaning |
|---|---|
| Sleigh | The code-drawn group of Santa, his sleigh and its reindeer team, drawn in the sky band |
| Pass | One crossing of the sleigh from one stage edge to the other |
| Elapsed race time | `clockSeconds × 1000 − remainingMs`, read from the engine snapshot the arena already gets each frame |
| Christmas Eve sky | The night sky of version 12 (FR-183) plus a full moon, one bright star and lit windows |
| Greeting | "Merry Christmas" (EN) / "Giáng Sinh an lành" (VI) |
| Track banner | A code-drawn board on two posts over the far side of the track, like the arches, carrying the greeting chip |
| Prop | A code-drawn track-side figure: reindeer, snowman, present, candy cane, bell, or the big tree by the finish |
| Screen décor | Code-drawn shapes (CSS or inline SVG, no image file) on setup, podium and results, decorative only |
| Wording override | A theme entry's replacement EN and VI text for a named string key, used while that theme is picked |
| Part | One switchable piece of this delta, approved or switched off on its own at the gate. The 8 parts and their switches: sleigh `sleigh`; sky (moon, bright star, lit windows) `eveSky`; greeting (track banners, arch greeting, screen greeting lines) `greeting`; props (figures and the big tree) `props`; setup décor `setupDecor`; podium décor `podiumDecor`; results décor `resultsDecor`; wording `wording` |

## 3. As-is (8f6256a)

Read from the repository on 2026-12-23.

| Fact | Where |
|---|---|
| Themes are one list, Normal and Christmas, Christmas the default. An entry holds labels, sprite folder, 5 palettes, scenery colours, 6 decoration switches (`snowCaps`, `stars`, `trees`, `lights`, `arch`, `snow`), decoration colours and `tagRim`. It is the only file in `src/` (tests aside) that names Christmas (NFR-80) | `src/styles/themes.ts` |
| Decorations are pure functions of world position, the theme and, for snow, a wall-clock phase; no engine import, no randomness | `src/arena/decor.ts` |
| `drawScenery` draws sky, stars, upper layers, details, trees, fence, lights, track, foreground, markers, bridge, arches (finish dressed), then flakes last, all on one graphics object below the sprites and HTML tags | `src/arena/scenery-draw.ts:507-628` |
| The arena gets a snapshot each frame from `loop.tick()`; the snapshot carries `state`, `clockSeconds` and `remainingMs` | `src/arena/arena.ts:367`; `src/engine/types.ts:105-127` |
| BR-15: presentation reads the snapshot only. BR-16: scenery position follows the camera's course position, never elapsed race time or wall time; wall time sets only a moving detail's phase | `wi-20261211-01/requirements-delta.md` |
| The arch labels "XUẤT PHÁT" / "START" and "ĐÍCH" / "FINISH" are HTML chips placed over the code-drawn boards | `src/arena/overlay.ts:155`; `src/arena/strings.ts:45-99` |
| S1 has a communal house and houses with awnings; no setting draws a window light | `scenery-draw.ts` `drawS1` |
| Screens bind strings by key through `Texts`; setup buttons: presets, Deal the roles, issue links; podium: Final results, Race again, New race; results: Race again, New race. The start-line and countdown buttons are on other screens | `src/app/screens/setup.ts:138`; `podium.ts:65-67`; `results.ts:27-28`; `src/app/strings.ts` |
| Setup reads the theme only for its picker, and the podium shows the picked theme's strips through `spriteUrl` (FR-173); no screen's décor or wording depends on the theme (A-555, NG-54 of version 12) | `src/app/screens/setup.ts:104-116`, `:310`; `podium.ts` imports `spriteUrl` |
| The podium has CSS confetti, static under reduced motion | `podium.ts:47`, `:111` |
| Clock presets 30, 60, 90, 120, 180 and 300 s, default 60 | `src/app/options.ts:8-9` |
| Normal is proven by 7 arena view hashes (S1 to S5, bridge, finish); no screen hash exists | `docs/delivery/WI-20261222-01/normal-scene-hashes.json`; `e2e/theme-landscape.spec.ts` |
| JS base for the next item: 473,936 B gzipped at 965105f (version 12 used +2,743 of 10,240 B); no CSS budget exists | `merge-js-965105f.json`; `e2e/journey-budget.spec.ts` |
| Frame rate under Christmas at 3142dbc: median 120.5 fps, 1% low 106.4, 3 seeds | `docs/delivery/WI-20261222-01/perf/frame-rate-christmas.md` |
| Open on WI-20261222-01: launch rows L1, L2, L6, L8 to L10; CR-02 (a failed Christmas index silently shows Normal sprites), QA-03 (find text typed before the first frame is ignored) | `launch.md`; `delivery-report.md` |

## 4. Requirements register

| ID | Requirement | Type | Source | Goal |
|---|---|---|---|---|
| FR-189 | WHILE the Christmas theme is picked and the race is in RACING, THE SYSTEM SHALL draw the sleigh (Santa, a sleigh and a team of reindeer) crossing the sky band in passes of 8 s from one stage edge to the other, the first starting at elapsed race time 6 s and the next every 24 s after (every 12 s on a 30 s clock), and SHALL NOT start a pass that would end after the clock (A-569: 2 passes on 30 and 60 s, 4 on 90 s, 12 on 300 s). Its position SHALL be a pure function of elapsed race time and the clock; it is not drawn in any other state, so a race that leaves RACING early cuts the current pass | FR | Virgo: "Santa sleigh + reindeer", "A few passes per race (Recommended)" | G-18 |
| FR-190 | THE SYSTEM SHALL derive the sleigh's timing only from the snapshot's `clockSeconds` and `remainingMs`; it SHALL NOT read the seed, a random source, wall time, role, name, lane or any runner's position | FR | Virgo: "fixed pattern from the race clock, using no race randomness"; BR-15 | G-18 |
| FR-191 | WHILE the Christmas theme is picked, THE SYSTEM SHALL draw in every setting's sky a full moon and one bright star, fixed on the stage and not scrolling (A-571), steady and never blinking, alongside the version 12 stars | FR | Virgo: "Christmas Eve sky" | G-18 |
| FR-192 | WHILE the Christmas theme is picked, THE SYSTEM SHALL draw lit windows on the houses and the communal house of the settings that draw buildings, in a warm colour that is not the signal yellow #FFD23F, steady under every motion setting | FR | Virgo: "glowing village windows"; FR-184's signal rule | G-18 |
| FR-193 | WHILE the Christmas theme is picked, THE SYSTEM SHALL draw a track banner over the far side of the track at course positions 25% and 75% (A-572) and SHALL show the greeting on each as an HTML chip, in the interface language (Q-133), like the arch chips. The track banners' greeting chips SHALL sit on the arch chips' row (`ARCH_TOP`, in the sky band above the fence), clear of the runner band. Every greeting chip (here and FR-194) SHALL hide wherever they would overlap a runner's figure, a runner's tag, a chip, a mark or a panel, as the arch chips yield to panels (AC-FE-05 d) | FR | Virgo: "a banner over the track" | G-18 |
| FR-194 | WHILE the Christmas theme is picked, THE SYSTEM SHALL show the greeting on the finish arch on its own line directly below the "ĐÍCH" / "FINISH" chip, not overlapping it and above the fence; the FINISH chip SHALL stay as it is, and the hide rule of FR-193 applies | FR | Virgo: "and the finish arch"; FR-94 | G-18 |
| FR-195 | WHILE the Christmas theme is picked, THE SYSTEM SHALL draw reindeer, snowmen, presents, candy canes and bells along the course at positions fixed by world position (a hash of their cell, as the stars do), and one big decorated tree beside the finish arch that covers neither the arch board nor its chips. Props SHALL stand only behind the fence line or in the foreground strip below the last row, never on the track rows, and SHALL not use the signal yellow #FFD23F | FR | Virgo: "Track-side props" | G-18 |
| FR-196 | THE SYSTEM SHALL draw the sleigh, moon, star, windows, banners and props on the scenery graphics, below the sprites, tags, chips and panels, so no new part covers a runner, a tag or a chip | FR | Fairness rule: runner visibility; FR-185's layering | G-18 |
| FR-197 | WHILE reduced motion is set, THE SYSTEM SHALL make no pass: the sleigh SHALL stand still beside the moon for the whole of RACING (A-570), and no new part SHALL move or blink | FR | FR-97; NFR-86 | G-18 |
| FR-198 | WHILE the Christmas theme is picked, THE SYSTEM SHALL show screen décor and the greeting line on the setup screen; WHEN the host picks Normal there, THE SYSTEM SHALL remove both at once and show setup as it is today | FR | Virgo: "Setup screen décor" | G-18 |
| FR-199 | WHILE the Christmas theme is picked, THE SYSTEM SHALL show screen décor and the greeting line on the podium screen, keeping the winner's signal block, poses and confetti as they are | FR | Virgo: "Podium + results décor" | G-18 |
| FR-200 | WHILE the Christmas theme is picked, THE SYSTEM SHALL show screen décor and the greeting line on the results screen | FR | Virgo: "Podium + results décor" | G-18 |
| FR-201 | WHILE a theme with wording overrides is picked, THE SYSTEM SHALL show each overridden key's text in the interface language on setup, podium and results, and the Normal text for every other key. The Christmas entry SHALL override exactly `setup_title`, `deal`, `podium`, `race_again` and `new_race` (Q-132); `final` (the results title and the podium button) and every field label keep their Normal text. The overrides SHALL live in the theme entry, with the same keys in EN and VI; the strings table is not changed | FR | Virgo: "Christmas button words", EN and VI; NFR-80 | G-18 |
| FR-202 | THE SYSTEM SHALL mark screen décor `aria-hidden` and non-interactive, SHALL place it where it covers no control and no text, and SHALL give the greeting line as text a screen reader reads once per screen | FR | WCAG 2.2 SC 1.1.1, 2.5.3 | G-18 |
| FR-203 | WHILE reduced motion is set, THE SYSTEM SHALL show screen décor still | FR | FR-97 | G-18 |
| FR-204 | THE SYSTEM SHALL take every new part from the theme entry: one switch per part (§2: `sleigh`, `eveSky`, `greeting`, `props`, `setupDecor`, `podiumDecor`, `resultsDecor`, `wording`), their colours, the greeting text in EN and VI and the wording overrides. The Normal entry SHALL have every new switch off and no greeting or override, so picking Normal draws and words everything exactly as at 8f6256a. Each switch SHALL turn its part off alone | FR | FR-186 pattern; NG-60 | G-18 |
| FR-205 | THE SYSTEM SHALL show Virgo, at one gate, 1920 × 1080 screenshots of: each setting with moon, star and props; the bridge; the finish with the big tree and arch greeting; a track banner; a sleigh mid-pass; setup, podium and results in EN and VI; and the same views under reduced motion. A part SHALL go into the merge switched on only after his approval is quoted in `handoff.md`. WHEN he rejects a part with a stated change, THE SYSTEM SHALL redraw it once; IF it is rejected again or not approved by the merge (Q-134), THEN it SHALL ship switched off and be named in the closing report | FR | FR-187 practice; Q-134 | G-18 |
| BR-31 | The sleigh, sky, windows, banners, props, screen décor and wording decide appearance only. None reaches the engine or changes speed, odds, seed, lane, places or the winner. The sleigh is the one scenery part whose position follows elapsed race time, read from the snapshot (FR-190); BR-16 holds for every other part | BR | Fairness rule (CLAUDE.md); BR-15, BR-16, BR-29 | G-18 |
| BR-32 | A Christmas label names the same action and object as its Normal label and may only add festive words; no two controls on one screen share a label in either language (MV-07); a control's accessible name contains its visible label | BR | MV-07; SC 2.5.3 | G-18 |
| BR-33 | Santa, the sleigh, the reindeer and every prop are original code-drawn shapes. None copies, traces or recreates publisher art, the 16 reference-sheet characters or a named trademarked character; no greeting or label calls a role official, and the setup credit (FR-38) stays | BR | CLAUDE.md art rules; BR-30; FR-38 | G-18 |
| NFR-87 | Normal stays pixel-identical: at the merge commit, the 7 arena hashes in `docs/delivery/WI-20261222-01/normal-scene-hashes.json` match, and the Normal screen hashes (setup empty and with 12 names, podium and results for a fixed seed, EN and VI, 1920 × 1080; captured with reduced motion set, the 60 s clock, fonts loaded, and the podium after its pose settles) recorded at this item's merge base before the first code change in `docs/delivery/WI-20261223-01/normal-screen-hashes.json` match | NFR | Fairness and "Normal theme screens stay as they are" | G-18 |
| NFR-88 | 0 lines change under `src/engine/`; the seeded-race tests give the same winners and order under Normal and Christmas in 100% of cases; the sleigh function returns the same position for the same elapsed time on 1,000 calls; the new arena and screen modules contain 0 calls to `Math.random`, `performance.now` or `Date` | NFR | BR-31; NFR-82 | G-18 |
| NFR-89 | Under Christmas with every version 12 and 13 part on, NFR-01 passes on the reference desktop: 200 runners, 60 s race (passes at 6 and 30 s), median ≥ 55 fps and 1% low ≥ 45 fps on each of 3 seeds | NFR | NFR-01; NFR-79 | G-18 |
| NFR-90 | Gzipped JS of `dist/assets/*.js` at most 10,240 B above 473,936 B (`merge-js-965105f.json`), and gzipped CSS of `dist/assets/*.css` at most 4,096 B above its figure at this item's merge base, recorded before the first code change in `docs/delivery/WI-20261223-01/merge-base-css-<sha>.json`; `e2e/journey-budget.spec.ts` enforces both. After the merge the lane records `merge-js-<sha>.json` and `merge-css-<sha>.json` as the next base | NFR | NFR-65, NFR-83 method | G-18 |
| NFR-91 | 0 image files added under `public/` or `src/`, theme folder included, and 0 raster `data:image/` URIs in `src/` | NFR | Virgo: "Code-drawn"; NFR-84 | G-18 |
| NFR-92 | `journey-contrast.test.ts` extended to every new arena colour (moon, star, windows, sleigh, reindeer, props, banner board): every tag, chip and mark plate or its rim is ≥ 3:1 against each; the greeting chips keep white text on the plate ≥ 4.5:1. On setup, podium and results under Christmas, EN and VI, axe reports 0 colour-contrast violations | NFR | NFR-85; SC 1.4.3, 1.4.11 | G-18 |
| NFR-93 | Under reduced motion: the sleigh's stage position is the same for every elapsed time from 0 to the clock (unit test, every 100 ms of a 300 s clock); in RACING with the camera held, two arena frames 1 s apart are identical pixel for pixel; two frames 1 s apart of setup, podium and results under Christmas are identical. NFR-86 still passes | NFR | FR-197, FR-203; NFR-86 | G-18 |
| NFR-94 | Under Christmas, in EN and VI, on setup, podium and results: 0 pairs of buttons with the same accessible name, and every button's accessible name contains its visible text; a missing override key in either language fails `pnpm typecheck`. NFR-80 holds: 0 lines outside the theme list name "christmas" in `src/` (tests excepted) | NFR | BR-32; NFR-80 | G-18 |
| NFR-95 | Under Christmas at 1920 × 1080 and 375 × 812, on setup, podium and results, every control is the element hit at its own centre (`elementFromPoint`), and no screen scrolls sideways | NFR | FR-202 | G-18 |
| NFR-96 | In the frame-rate run of NFR-89 (3 seeds, 200 runners, sampled every 100 ms): (a) 0 frames show a greeting chip's box overlapping a runner figure box (found runners at their enlarged size included), a tag, chip, mark or panel box; (b) each greeting chip (both banners and the finish arch) is visible in at least 90% of the sampled frames in which its board is fully on screen and its box is clear of every HTML panel (the ranked list at x 1053 to 1269 from y 56, `src/styles/arena.css:415-422`, and the other overlays). The ranked list spans about 17% of the stage width, so a scrolling banner is expected to show for roughly 80% of its on-screen time; the floor counts the frames not covered by a panel, so (a) and (b) can both pass | NFR | FR-193 | G-18 |
| NFR-97 | Parts approved at Virgo's gate are merged to `main` by 2026-12-24 23:59 local time; any part not approved ships switched off and is named in the closing report (FR-205) | NFR | Christmas 2026-12-25; Q-134 | G-18 |

**Kept unchanged:** FR-94 (arch labels), FR-97, FR-170 to FR-188, BR-15, BR-29, BR-30, NFR-01, NFR-44, NFR-76 to NFR-82, NFR-84 to NFR-86 and every engine requirement. **Changed:** BR-16 gains BR-31's sleigh exception. **Superseded:** version 12's A-555 and NG-54, for the setup, podium and results screens' décor and wording only; card portraits, interface colours and music keep NG-54. NFR-90 replaces NFR-83's bound and base, and NFR-65's JS clause, for this item; the audio bound stays.

## 5. Non-goals

| ID | Not in this item | Why |
|---|---|---|
| NG-61 | New audio: sleigh bells, jingles or a theme-driven music change | Not asked; the race music already has Christmas tracks (WI-20261216-01) |
| NG-62 | The New Year theme or its decorations | NG-53, NG-60; a later item |
| NG-63 | Any change to runner sprites, theme sets or `public/art/` | Not asked; WI-20261222-01 shipped 195 sets |
| NG-64 | Décor or wording on the reveal, rules, start-line, countdown, stop, verification and cancelled screens and the race HUD | A-575: Virgo named setup, podium and results |
| NG-65 | Anything the host can click or follow on the sleigh or props | Decoration only (BR-31) |
| NG-66 | Fixing CR-02 and QA-03 of WI-20261222-01 | Their own follow-up; this item stays on the ask |
| NG-67 | An image model, image files or bitmap textures | Virgo: "Code-drawn (Recommended)"; NFR-91 |

## 6. Stories (Epic-11) and the design check

New Epic-11 "Christmas full suite": FR-189 to FR-205, BR-31 to BR-33, NFR-87 to NFR-97.

**Story 11.1: Santa's sleigh.** As the host, I want Santa's sleigh to fly over a few times a race, so the room sees Santa (FR-189, FR-190, FR-196, FR-197, BR-31, NFR-88, NFR-93).

**Story 11.2: Christmas Eve sky.** As the host, I want a moon, a bright star and lit windows, so the course reads as Christmas Eve (FR-191, FR-192, NFR-92).

**Story 11.3: Greetings in the race.** As the host, I want "Merry Christmas" over the track and on the finish arch, so the greeting is seen during the race (FR-193, FR-194, NFR-96).

**Story 11.4: Track-side props.** As the host, I want reindeer, snowmen, presents, candy canes, bells and a big tree by the finish (FR-195, FR-196, BR-33, NFR-92).

**Story 11.5: Dressed screens and words.** As the host, I want setup, podium and results dressed and worded for Christmas in EN and VI, with Normal untouched (FR-198 to FR-203, BR-32, NFR-87, NFR-94, NFR-95).

**Across all stories:** FR-204, FR-205, NFR-89, NFR-90, NFR-91, NFR-97.

**Task 11.a: Normal baselines first.** Record the Normal screen hashes and the CSS base at the merge base before any code change (NFR-87, NFR-90).

**Size.** Medium: about 1,000 to 1,300 changed lines, half of them tests; 1.5 to 2 days. Trunk files touched again: `scenery-draw.ts`, `themes.ts`, `arena.ts` (passing elapsed time), the three screens and `Texts`.

**Design check needed: yes.** Setup, podium and results change. The design step decides:
1. Screen décor composition for each of the three screens at 1920 × 1080 and 375 × 812, clear of every control (NFR-95), and how it sits with the podium's signal block and confetti.
2. Where the greeting line goes on each screen, and its type size.
3. The final EN and VI wording table (Q-132), checked against BR-32.
4. Sleigh size, altitude, direction and team size; moon and bright-star placement; how both sit under the top panels.
5. Track banner look and height; the prop set's spacing so props never read as runners or winner marks.
6. The reduced-motion stills for the sleigh and screen décor.

```gherkin
Feature: Christmas full suite

  Scenario: The sleigh follows the race clock only
    Given the Christmas theme, a 60 s clock and reduced motion off
    When the race is at elapsed 10 s under two different seeds
    Then the sleigh is at the same stage position in both races

  Scenario: The sleigh passes a few times a race
    Given the Christmas theme and a 60 s clock
    When the race runs to the clock
    Then the sleigh starts passes at 6 s and 30 s only, since a pass from 54 s would end after the clock
    And it is drawn only in RACING

  Scenario: The sleigh stands still under reduced motion
    Given reduced motion is set and the Christmas theme is picked
    When the race is at elapsed 5 s and at 40 s
    Then the sleigh is beside the moon at the same position both times

  Scenario: Decorations never change the winner
    Given a seed and 200 names
    When the race runs once under Normal and once under Christmas
    Then the finishing order is the same

  Scenario: Normal screens are unchanged
    Given the Normal theme is picked
    When setup, podium and results are captured for the fixed seed in EN and VI
    Then each hash matches normal-screen-hashes.json

  Scenario: Picking Normal undresses setup at once
    Given setup shows the Christmas décor and greeting
    When the host picks Normal
    Then setup shows no décor and no greeting and its buttons read as under Normal

  Scenario: Christmas words keep the action
    Given the Christmas theme and the interface in Vietnamese
    When the podium shows
    Then no two buttons share a name and each names the same action as under Normal

  Scenario: The greeting is on the track and the finish arch
    Given the Christmas theme and the interface in English
    When the camera reaches 25% of the course and later the finish
    Then a banner reads "Merry Christmas" and the finish arch shows "FINISH" with "Merry Christmas" below it
    And each greeting chip shows in at least 90% of the frames its board is fully on screen and clear of every panel
    And it hides while it passes under the ranked list
```

## 7. Assumptions

| ID | Assumption | Source |
|---|---|---|
| A-568 | Virgo's "christmas ửods" means "christmas words" (Telex typing), read as the greeting words and the button wording | `handoff.md`, WI-20261223-01 section |
| A-569 | Sleigh passes of 8 s start at elapsed 6 s and every 24 s after (12 s on the 30 s clock); a pass that would end after the clock is not started: 2 passes on 30 and 60 s, 4 on 90 s, 5 on 120 s, 12 on 300 s. This follows "every 20 to 30 s or so" from 60 s up. Two departures for Virgo to accept: every 12 s on the 30 s clock (else 1 pass), and 12 passes on 300 s, more than "a few" | Virgo: "A few passes per race"; `options.ts` presets |
| A-570 | Under reduced motion the sleigh stands still beside the moon for the whole race rather than vanishing, so Santa is still seen | FR-97; version 12 snow stays visible still |
| A-571 | The moon and the bright star are fixed on the stage, like a very far layer, so they never scroll with the camera | Standard parallax practice |
| A-572 | Two track banners, at 25% and 75% of the course, one in each half and clear of the 10% markers and the bridge at 50% | FR-94 layout; design check may move them |
| A-573 | The greeting chips are HTML like the arch chips, so Vietnamese diacritics use the interface fonts, not canvas text | `overlay.ts` arch chips |
| A-574 | Screen décor is CSS or inline SVG drawn in code, and it counts against NFR-90's budgets | Virgo: "Code-drawn"; NFR-91 |
| A-575 | Décor and wording reach only setup, podium and results; "Start the race", "To the start line" and the countdown buttons on other screens keep their Normal words | Virgo: "All three screen changes"; §3 button list |
| A-576 | The theme entry gains the new switches, colours, greeting and overrides; Normal has them all off, so NFR-80 and FR-186 keep holding | `themes.ts`; FR-204 |
| A-577 | Props are spread every few hundred px of a near layer by a hash of their cell, a mix of the five kinds; the big tree is one figure at the finish | FR-195; `decor.ts` cell pattern |
| A-578 | If Christmas sprites fall back to Normal (CR-02), the décor, sleigh and words still show, since they follow the pick, not the sprite load | `shell.ts` `applyTheme` |
| A-579 | 10,240 B gzipped JS and 4,096 B gzipped CSS are enough; version 12 used 2,743 B of JS for six decorations | `merge-js-965105f.json` |
| A-580 | One gate covers all 8 parts, shown once the parts are drawn, since only one working day remains | FR-205; Q-134 |
| A-581 | The setup screen's credit line (FR-38) and the fairness line stay as they are under Christmas; no override touches them | FR-38; BR-33 |

## 8. Open questions for Virgo

| ID | Question | Recommended answer | Gate impact | Owner | Answer |
|---|---|---|---|---|---|
| Q-132 | What should the buttons and labels say under Christmas? | **Titles and buttons only; field labels (clock, music, theme, names) and help text keep their words**, since they name inputs a host must find fast. **Keep each Normal action word and add a festive one** (BR-32): setup title "Christmas race setup" / "Thiết lập cuộc đua Giáng Sinh"; "Deal the roles" → "Deal the Christmas roles" / "Chia vai Giáng Sinh"; podium title "Christmas podium" / "Bục trao giải Giáng Sinh"; "Race again" → "Race again for Christmas" / "Đua lại mừng Giáng Sinh"; "New race" → "New Christmas race" / "Cuộc đua Giáng Sinh mới"; "Final results" (key `final`, both the results title and the podium button) keeps its words, so the results screen gets décor and the greeting line but no reworded title. Exactly these 5 keys change: `setup_title`, `deal`, `podium`, `race_again` and `new_race`. The design step polishes this table | FR-201, BR-32, NFR-94 | Virgo | |
| Q-133 | Should the greeting show in the interface language only, or in both languages at once? | **Interface language only**, like every other string: "Merry Christmas" in EN, "Giáng Sinh an lành" in VI. Both at once doubles the banner width and the chip text | FR-193, FR-194, FR-198 to FR-200 | Virgo | |
| Q-134 | May the one merge go in by 2026-12-24 with any part not approved by then switched off? | **Yes**, as Q-130 did for version 12: each part is a switch (FR-204), so a late part ships off, not half-drawn, and is named in the closing report. Expect the setup, podium and results décor to ship off: the arena parts and wording are built first (§1 Cost). The alternative is holding the whole suite past Christmas | FR-205, NFR-97 | Virgo | |

## 9. Risks

| ID | Risk | Mitigation |
|---|---|---|
| RK-70 | One working day; and WI-20261222-01 is merged but not launched (L1, L2, L6, L8 to L10 open), so this item stacks on unlaunched trunk changes | Per-part switches (FR-204); one gate (A-580); Q-134 |
| RK-71 | The sleigh reads elapsed race time and so crosses BR-16's line; a later change could let it read more of the snapshot | BR-31 narrows it to `clockSeconds` and `remainingMs`; NFR-88's tests |
| RK-72 | A moving sleigh draws the eye away from the leader | Sky band only, below panels (FR-196); 8 s passes 24 s apart (12 s on the 30 s clock); still under reduced motion |
| RK-73 | Christmas words make a button unclear, or two buttons read alike (MV-07) | BR-32; NFR-94; design check item 3 |
| RK-74 | Screen décor covers a control or pushes the Deal button off a phone screen | FR-202; NFR-95 at 375 × 812 |
| RK-75 | A prop or the big tree reads as a runner or a winner mark | Props behind the fence line or in the foreground, no signal yellow; design check item 5 |
| RK-76 | A Normal screen changes by a stray class or wrapper | NFR-87's screen hashes recorded before the first change |

## 10. Traceability

| Goal | Impact | AG | UC | Context | Option | Epic/Story |
|---|---|---|---|---|---|---|
| G-18 | Santa flies over the race | AG-03 | UC-03 | Race Spectacle | B | Epic-11 / Story 11.1: FR-189, FR-190, FR-196, FR-197, NFR-88, NFR-93 |
| G-18 | the course reads as Christmas Eve | AG-03 | UC-03 | Race Spectacle | B | Epic-11 / Story 11.2, 11.4: FR-191, FR-192, FR-195, NFR-89, NFR-92 |
| G-18 | the greeting is seen in the race | AG-03 | UC-03 | Race Spectacle | B | Epic-11 / Story 11.3: FR-193, FR-194, NFR-96 |
| G-18 | the screens are dressed and worded | AG-01 | UC-01 | Race Setup | B | Epic-11 / Story 11.5: FR-198 to FR-203, NFR-94, NFR-95 |
| G-18 | Normal and the result stay as they are | AG-03 | UC-03 | Race | B | Epic-11 / all: FR-204, BR-31, NFR-87, NFR-88 |
| G-18 | budgets and the deadline hold | AG-03 | UC-03 | Race Spectacle | B | Epic-11 / all: FR-205, NFR-89 to NFR-91, NFR-97 |
| G-18 | words stay clear | AG-01 | UC-01 | Race Setup | B | Epic-11 / Story 11.5: BR-32 |
| G-18 | rights held | AG-09 | none | Role Catalog | B | Epic-11 / Story 11.1, 11.4: BR-33 |

## 11. Discovery items in this delta

Changed: D1 (frame and G-18, §1; non-goals, §5), D5 (terms, §2), D6 (§4), D17 (§8's recommended answers) and D18 (Epic-11, §6). The P2 check needs a line for each other item:

- D2: not applicable - no new actor.
- D3: not applicable - sources are Virgo's answers of 2026-12-23 and the repository.
- D4: not applicable - AG-01 and AG-03 keep their goals.
- D7: not applicable - no subdomain change.
- D8: not applicable - G-18 is in §1.
- D9: not applicable - no new game event; the sleigh reads the existing snapshot.
- D10: not applicable - Virgo picked the parts, the art method and the timing on 2026-12-23.
- D11, D12: not applicable - UC-01 and UC-03 flows are unchanged.
- D13, D14: not applicable - no context change.
- D15: not applicable - no stored data; the theme entry is code.
- D16: not applicable - one option, Virgo's.
- D19, D20: not applicable - no flow or decision table change.
