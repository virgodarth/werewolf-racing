# SB-WI-20261224-01-v1: Solution brief

## 1. Header

**Brief:** SB-WI-20261224-01-v1
**Work item:** WI-20261224-01
**Type:** feature
**Version:** 1
**Track:** full (not eligible for the fast track: the item is `trunk`)
**Status:** accepted
**G0 (Virgo, 2026-12-26):** "Accept and start (Recommended)", with two changes: "Add track décor,Night comes sooner". Recorded in `docs/discovery/werewolf-chase/handoff.md`. Not a merge or release approval
**Risk tier:** trunk (it edits the arena, shell and podium that every theme runs through; each new part has its own switch; Normal and Christmas change only on the Podium)
**Readiness:** RR-WI-20261224-01-r1 (READY-WITH-ASSUMPTIONS)
**ADR:** none new. ADR-011 (themes as data), ADR-012 (parts as switches) and ADR-015 (moving parts as pure functions) already decide the structure
**Analysis record:** AR-WI-20261224-01 (§3 of this Brief)
**Date:** 2026-12-26
**Source:** `docs/discovery/werewolf-chase/wi-20261224-01/requirements-delta.md` (version 16.1, accepted with this Brief on 2026-12-26), Epic-13. The BA is writing the two changes, D-1 and the yellow rule below into it
**Base:** `main` at 399b8c46, live
**Design:** `docs/discovery/werewolf-chase/design/wi-20261224-01/design-spec.md`, `preview.html` for the movement, `board-stand.png` and `board-stand-themes.png` for the stands

**In one line:** 16 new parts for Happy New Year, one of them a new victory stand that all three themes get, built by five agents side by side and shown to Virgo once. Expected ready to release: Wednesday 30 to Thursday 31 December, if he answers the gate the same day.

**Virgo accepted on 2026-12-26:** the plan below, requirements version 16.1, and both decisions. The merge and the release are asked separately.

| Decided with this Brief | Decision |
|---|---|
| D-1. JavaScript allowance | 15,360 B above the new base, in place of 10,240 B. The need is estimated at 9,000 to 13,500 B (§3) |
| D-2. Order with the new chibi characters (WI-20261225-03) | This item merges first |
| Change 1: "Add track décor" | Câu đối, unlit firecracker strings and more mai and đào trees stand along the track, at most 14 props a screen, behind the fence or in the near strip only |
| Change 2: "Night comes sooner" | With Đua đêm on, full night comes by 60% of the course on every clock. On short clocks the change starts earlier; it never gets faster than 0.10 a second |

**Already decided by Virgo, 2026-12-26:** three New Year stands at random; a stand in all three themes, the snowy log porch for Christmas; second and third celebrate; clearer glass with no blur; the preview's movement; drawings by the designer's code; the short test set.

**Other choices viewers will notice, kept by Virgo:**

- On the family porch, Results has no fireworks and the Podium's two middle ones are smaller; with the lacquer stand those two are left out.
- With the village đình stand, the Podium has only 2 fireworks, because its roof fills the sky.
- Under Normal and Christmas, second and third celebrate for 5 seconds and then stand still. Those themes have no Cảnh tĩnh button.
- The white Rules and Cancelled cards become dark glass with white text.

These and the smaller ones are A-937 to A-946 and A-960 to A-967 in the requirements; A-939 and A-941 are replaced by the two changes.

**Not tested before release:** the whole browser suite, speed with other seeds or with night off, other computers, races over 60 seconds, sky passes after the first minute, and a real phone. Full list in §9.

## 2. Goal

Under Happy New Year the room sees fireworks from early in the race to the podium, a Tết street and sky, and moving Tết scenes behind the screens instead of dark blue; in every theme the first three celebrate on a drawn stand. **Done when:** Virgo has approved each part at the suite gate, every check in §5 passes, the approved parts are live after his merge yes and his release yes, race results are unchanged, and Normal and Christmas change only on the Podium.

## 3. Chosen approach

Every part is one switch in the New Year theme entry. New drawing code goes into new files, and the shared files only call it. The Tết screens share one backdrop: one canvas for picture, moving parts and fireworks, then the glass, then text. One stand layout serves five drawings.

**Figure: One theme entry switches 16 parts on, and nothing reaches the race engine**

```mermaid
flowchart LR
    T["New Year entry: 16 switches"] --> A["Race: sky, night, fireworks, finale, passes, props"]
    T --> S["Tết screens: scene, moving parts, glass, décor"]
    T --> V["Podium: one of 3 stands"]
    E["Race engine (unchanged)"] -->|"clock, first finisher"| A
    P["Two random picks, app only"] --> S
    P --> V
    F["A file fails"] -->|"today's look"| V
    N["Normal, Christmas: own stand"] --> V
```

### Analysis record (AR-WI-20261224-01)

| Option | Approach | Drivers it serves | Main cost | Verdict |
|---|---|---|---|---|
| OPT-0 | Defer to 20 January or drop it | DRV-02 | Virgo's request waits | rejected |
| OPT-1 | One release; drawings by code; five agents side by side | DRV-01 to DRV-05 | one large review | **chosen** |
| OPT-2 | One release; drawings remade in Claude Design | DRV-01 to DRV-04 | about 5 hours more | rejected: Virgo, "Yes, the same way (Recommended)" |
| OPT-3 | Seven parts first, nine later | DRV-01, DRV-05 | two gates and two releases | rejected: no longer much earlier |

| Driver (weight) | OPT-0 | OPT-1 | OPT-2 | OPT-3 |
|---|---|---|---|---|
| DRV-01 look approved (0.25) | 1: nothing to see | 5: same code as the pictures | 4: redrawn, may differ | 4: two halves |
| DRV-02 other themes and results safe (0.25) | 5: untouched | 4: shared files, hash checks | 4: same | 3: two releases |
| DRV-03 no flashing (0.20) | 5: as today | 4: limits and scan | 4: same | 4: same |
| DRV-04 speed (0.15) | 5: as today | 4: preview held 60 fps | 4: same | 4: same |
| DRV-05 early date (0.15) | 1: 20 January | 4: about 30 December | 3: a day later | 4: a day earlier for half |
| **Total** | 3.40 | **4.25** | 3.85 | 3.75 |

We accept one large review because a single gate asks Virgo once instead of twice.

### JavaScript: how much it needs

| Part | Estimate, gzipped | Basis |
|---|---|---|
| Moving scenes and screen fireworks | 2,000 B | the preview's drawing loop: 1,670 B, measured |
| Scene and stand picks, loading, fallbacks | 900 B | `layers.ts`, which loads more: 1,973 B, measured |
| Stand: layout, clips, 5-second stop | 900 B | half of today's `podium.ts`: 1,799 B, measured |
| Sky, night, race fireworks, finale | 2,400 B | `market.ts`: 2,217 B, measured |
| Props, passes, petals | 1,000 B | judgment |
| Calls and textures in `arena.ts` | 1,400 B | judgment |
| Décor, switch, still button, theme data | 1,900 B | `dress.ts`: 1,634 B, measured |
| **Total** | **about 10,500 B (9,000 to 13,500)** | over 10,240 B more likely than not |

The allowance of 15,360 B is the high end plus about 14%. It adds 3% to today's 488,333 B. Drawings ship as pictures: the designer's drawing code (about 11,500 B for `art.js` and `stand.js` alone) stays out of the game. CSS keeps its 4,096 B.

### Glass and contrast

The glass is `#736E9E` in multiply mode. Even a pure white pixel behind it leaves white text at 4.72:1, so contrast is proven by calculation for every scene and moment. The Podium title and greeting have no glass, so confetti must stay out of a lane behind them (FR-416).

### Order with WI-20261225-03 (chibi characters, Normal)

| Who | Must do |
|---|---|
| This item, first | Keep the function that draws a figure (`animate` in `podium.ts`) with its name and inputs. Put the stand in its own files, with its three figure boxes as data |
| Chibi item, second | Merge `main` in; draw its figures in the stand's boxes, feet at y 352 and 412; take new pictures of Normal; count its JavaScript from the new base |
| Chibi item, one rule to change | Its FR-375 turns places 1 to 3 through six views for ever, 5.4 s a round. Second and third must stop within 5 s here (A-967), so one round at 800 ms a view or less. Its session asks Virgo |

Both change `arena.ts`, `themes.ts`, `overlay.ts` and `podium.ts`; conflicts are certain and the second to merge resolves them. Its Brief allows no merge until all 195 character sheets are approved.

### Effort and dates

| Wave | Agents side by side | Agent hours | On the clock |
|---|---|---|---|
| 0 | Baselines and shared pieces | 2 | 1.5 h |
| 1 | Drawings 5 · race 6 · scenes and glass 4 · Podium and Setup 4 · tests 3.5 | 22.5 | 6 h |
| 2 | Join, test, fix, gate pictures; code and design review alongside | 5.5 | 4 h |
| Gate | Virgo answers | - | his time |
| 3 | Fixes, short set once more, README files | 4 | 3.5 h |
| **Total** | | **34 (29 to 44)** | **15 h, plus his time** |

The two changes add about 2 agent hours: one to draw and place the track décor, which the designer's code already knows how to draw, and one to place it and move the night in the race code. The race code is on the critical path, so they add about 1 hour on the clock. The dates stay.

**Critical path:** baselines → race code → join and test → Virgo's gate answer → fixes and the last test run. Drawings, scenes, Podium and tests all fit beside the race code. More agents would not help: the race code sits in one set of files, and the last tests need the machine to themselves.

| Step | Date |
|---|---|
| Accepted | Saturday 26 December, evening |
| Gate pictures | Sunday evening 27 or Monday 28 December |
| Ready to release: best case | Tuesday 29 December |
| **Ready to release: expected** | **Wednesday 30 to Thursday 31 December** |
| If a part is redrawn or the flash scan fails | Monday 4 January |

These are estimates, not promises for New Year's Eve. The nearest real case, the Christmas suite, had 8 parts and took about 28 hours from start to merge, waiting included. This has twice the parts, and more agents.

## 4. Drivers

| ID | Scenario | Measure |
|---|---|---|
| DRV-01 | Virgo reviews the suite | each of 16 parts and 5 stands approved in his own words, or shipped off |
| DRV-02 | A host picks Normal or Christmas, or any race runs | 0 changed pixels outside the Podium; same winner and order; 0 lines in `src/engine/` |
| DRV-03 | The brightest moments play | 0 windows with more than 3 flashes in 1 s |
| DRV-04 | 200 runners, 60 s, all parts and night on; then Podium and Results, on this Mac | median ≥ 55 fps, 1% low ≥ 45 fps (NFR-163, NFR-208) |
| DRV-05 | Release date | about 30 December 2026; 20 January 2027 at the latest |

## 5. Lane split

| Lane | Skill | Scope in this WI | Acceptance criteria | Depends on | Artifacts expected |
|---|---|---|---|---|---|
| DB | dba-agent | not applicable: no database | - | - | - |
| WF | camunda-senior-agent | not applicable: no process engine | - | - | - |
| BE | backend-principal-agent | not applicable: static site | - | - | - |
| FE | nextjs-principal-agent, as code and art lane | `src/arena/`, `src/app/`, `src/styles/`, New Year's pictures, one stand each for Normal and Christmas, `tools/art/`, `e2e/`. Five groups with separate files: drawings, race, scenes, Podium and Setup, tests | AC-FE-01 to AC-FE-21 | accepted Brief | code, drawings, tests, gate pictures |
| MO | mobile-principal-agent | not applicable: no native app | - | - | - |
| RV | engineering:code-review + ui-ux-designer-agent | the diff with a break-it pass; the running build against the design spec | each PASS; no open S1 or S2 | FE | two review envelopes |
| QA | playwright-qa-agent | TC-01 to TC-12 on the final production build; T-FE-20's run on the same commit counts, so nothing runs twice. On this Mac, with nothing else building | all TC pass | RV | run report |
| DC | technical-writer-agent | `README.md` (Night race, `?parts=`), `art/README.md` (how the pictures are made) | AC-DC-01 | RV | doc diff |

**Acceptance criteria:**

| AC | Statement | Check |
|---|---|---|
| AC-FE-01 | Before any code change, pictures of Normal, Christmas and New Year are recorded at the merge base: setup, podium, results, race panels and 7 race views, VI and EN. At the end Normal and Christmas match everywhere but the Podium, their Podiums match with `victoryStand` off, and New Year matches with every new part off. No existing picture file changes (NFR-160, NFR-161) | `theme-records.spec.ts` |
| AC-FE-02 | 16 switches. Normal and Christmas gain only `victoryStand`. A new switch may be on only if `suite-gate.md` quotes Virgo's approval, once that file is closed. `?parts=-name` turns any part off (FR-346) | `themes.test.ts` |
| AC-FE-03 | Dusk, night, the darker track and the lighter tag rim follow the spec. Full night is reached by 60% of the course on all seven clocks, 30 s included, with the camera on the lead. The tint moves at most 0.10 a second. Tags hold 3:1 at every 0.05 step (FR-310, FR-311, FR-318, NFR-169) | `sky.test.ts`, `journey-contrast.test.ts` |
| AC-FE-04 | Race fireworks start at 5% of the course, at most 3 on screen, 4 in the last setting, radius 20 to 24, clear of the panels; the limits of NFR-174 hold (FR-312, FR-314) | `sky-show.test.ts` |
| AC-FE-05 | The finale plays once, 4 s from the first finisher. The race waits 1.5 s after FINISHED, longer only until the finale ends, never after "Xem kết quả" (FR-313, FR-319, NFR-175) | `sky-show.test.ts`, `animation.test.ts` |
| AC-FE-06 | Sky passes start at the times of §4d on all seven clocks, and the 30 s dragon flies from 0 to 8 s. None meets the lion dance or the NƯỚC RÚT panel (FR-317, NFR-172) | `passes.test.ts`, TC-12 |
| AC-FE-07 | 6 to 14 props in every 1,920 px, with a flower and a cake always in view. Câu đối, unlit firecracker strings and extra mai and đào trees are among them, each slot naming its prop. None stands on the track or covers a tag, chip or panel, and tags keep their contrast in front of them (NFR-169). Up to 160 petals (FR-320, FR-321, FR-325) | `props.test.ts`, `market.test.ts`, TC-12 |
| AC-FE-08 | Podium and Results fireworks loop, with the places and radii of each scene and stand. Under New Year the still switch shows on Rules, Podium, Results and Cancelled, on the Podium also when only `victoryStand` is on, and stops everything there, confetti and poses included (FR-315, FR-316, NFR-166) | `backdrop.test.ts`, TC-05 |
| AC-FE-09 | Setup, Podium and Results wear their décor and five new labels. "Đua đêm" is on Setup only under New Year, off at first, locked during a race, never stored. Nothing covers text or a control; each control is the element hit at its centre (FR-311, FR-330 to FR-334, NFR-170) | TC-06 |
| AC-FE-10 | A scene and, separately, a New Year stand are picked at random at opening and at each new race, never the same twice running. All screens of one race share the scene. The picks never touch the race seed; over 3,000 test picks each gets 33.3 ± 3 points and each pair 11.1 ± 2. Only the needed files load, and no uncovered bar shows on wide or tall screens (FR-412, FR-413, NFR-162) | `scene.test.ts`, TC-07 |
| AC-FE-11 | Each scene moves as in `preview.html`, on one canvas behind the panels. It stands still under reduced motion and Cảnh tĩnh, no glow takes under 3 s, and nothing runs while the race shows (FR-415) | `backdrop.test.ts`, TC-05 |
| AC-FE-12 | The Results list, the Rules card, the Cancelled panels and the outline buttons are clear glass with white text, no blur anywhere. Text on them holds 4.5:1 against a pure white pixel. They are solid under reduced transparency, higher contrast, forced colours or no blend support. Race panels do not change (FR-414, NFR-205, NFR-207) | `glass.test.ts`, TC-06 |
| AC-FE-13 | Every theme shows its stand, with the same places, names, roles and times as today plus "Người thắng". It works with three, two and one places, all 9 New Year pairs and 40-character names, with text at 4.5:1. All three play celebrate under New Year and victory under Normal and Christmas, and stand still until the clip loads; under Normal and Christmas second and third stop within 5 s. Dark runners stand out from the dark blue, as the design spec shows. Confetti never passes behind the title or greeting. If the picture fails, today's blocks show (FR-413, FR-416, NFR-206, A-967) | `stand.test.ts`, TC-06, TC-07, TC-11 |
| AC-FE-14 | Every picture is exported by the project's own tool with a `provenance.json`. Limits: props 215,000 B, passes 150,000 B, décor 80,000 B, each stand 30,000 B with its record, moving parts 60,000 B. The six scene files (120,000 B each) and the stalls and boats of Rules and Cancelled share 400,000 B. Christmas's folder stays under 7,100,000 B: 46,276 B are left, at least 16,276 B after its stand. The source colours of fireworks, petals, props, passes and décor keep ΔE 10 or more from `#FFD23F`; stands, scenes, the winner's plaque and the yellow buttons are outside that rule. The two câu đối phrases match their approved text letter by letter (NFR-167, NFR-169, FR-323) | `tet_suite_check.py`, `themes.test.ts` |
| AC-FE-15 | JS at most 15,360 B (D-1) and CSS at most 4,096 B above the new base (NFR-168) | `journey-budget.spec.ts` |
| AC-FE-16 | No line changes in `src/engine/`. For 10 seeds, a New Year race with every part, night and any scene or stand asks the engine the same and gets the same as a Normal race (BR-65, NFR-162) | TC-02 |
| AC-FE-17 | The flash scan finds 0 windows over the limit (NFR-165) | TC-03 |
| AC-FE-18 | Speed meets DRV-04, and the new parts together add at most 1.6 ms to the median frame. In the same 60 s race, scenery textures stay at 64 MB or less and no picture decode blocks for 50 ms (NFR-131, NFR-132, NFR-163, NFR-164, NFR-167, NFR-208) | TC-04 |
| AC-FE-19 | With any one new file blocked, the race and screens still work: that part is left out, no error shows and no control moves | TC-07 |
| AC-FE-20 | Virgo sees all 16 parts and all 5 stands at one gate, at full size and in a running preview. What he does not approve ships off, a stand in its own theme only, and is named in the report (FR-345) | `suite-gate.md`, `themes.test.ts` |
| AC-FE-21 | Typecheck, unit tests and build pass (R-015); no console error in a race from Setup to Results | TC-08 |
| AC-DC-01 | Both README files are current and call no role official | `python3 <technical-writer-agent>/scripts/doc_audit.py README.md art/README.md` |

**Tasks:** `V` stands for `pnpm exec vitest run`, `P` for `pnpm exec playwright test`. Wave 1's five groups share no file, and each works in its own worktree. The race speed run and the last test run have the machine to themselves.

| Task | Lane | AC | Files or area | Proving command |
|---|---|---|---|---|
| T-FE-01 | FE | AC-FE-01, AC-FE-15 | **Wave 0.** Branch `feat/WI-20261224-01`. Record from a separate clean worktree at 399b8c46 that gets only the changed `e2e/` files, so no change of T-FE-02 can reach the baselines. `e2e/theme-records.spec.ts` gains New Year with the 16 names in `?parts=-…`, and `victoryStand` off for the other two (unknown names are ignored, so one address works before and after). Records and `budget-base.md` go to `docs/delivery/WI-20261224-01/records/`. `journey-budget.spec.ts` reads that base, takes D-1's allowance and allows the new picture folders | `RECORDS_WRITE=1 P e2e/theme-records.spec.ts && P e2e/theme-records.spec.ts e2e/journey-budget.spec.ts` |
| T-FE-02 | FE | AC-FE-02 | **Wave 0, beside T-FE-01, in the branch's own worktree.** `src/styles/themes.ts` (switches, scenes, stands, labels, colours), `themes.test.ts` (with the signal-yellow check on the new colours), `suite-gate.md` with pending rows, `src/arena/burst.ts` (one burst shape for race and screens), an empty `setNight` on the arena handle, the chosen scene and stand in `context.ts`, a `nightRace` option in `options.ts` (off, session only, locked with the others), `skyLine` and prop slots in `anchors.json`, stand-in pictures from the designer's code | `V src/styles src/arena/burst.test.ts && pnpm typecheck` |
| T-FE-03 | FE | AC-FE-14 | **Wave 1, drawings.** `tools/art/tet_suite/` from the designer's code: draws in the installed Chrome, packs WebP. Props and drum, câu đối, unlit firecracker strings, mai and đào trees. Cake colours closer than ΔE 10 to the signal yellow, such as `#E9B84E`, are changed. New `tools/art/tet_suite_check.py`: sizes, provenance, no stand-in left, and that distance on the source colours of props, passes and décor, with `theme_gates.py`'s own function. Teach `check_layers.py`, `check_sprites.py` and `theme_gates.py` the new files: today they refuse unknown folders or read them as roles | `.venv-art/bin/python tools/art/tet_suite_check.py props && .venv-art/bin/python tools/art/theme_gates.py --self-test && .venv-art/bin/python tools/art/check_layers.py --self-test` |
| T-FE-04 | FE | AC-FE-14 | Dragon (8 frames), paper lanterns, kites into `anim/`, with their lines in `parts.json`; décor of Setup, Podium and Results into `ui/` | `.venv-art/bin/python tools/art/tet_suite_check.py anim && .venv-art/bin/python tools/art/tet_suite_check.py ui` |
| T-FE-05 | FE | AC-FE-14 | Three scenes, wide and tall, into `bg/screens/`, with the side strips that are not drawn yet; the stalls and boats of Rules and Cancelled; the moving parts | `.venv-art/bin/python tools/art/tet_suite_check.py scenes` |
| T-FE-06 | FE | AC-FE-14 | Five stands with separate steps: three for New Year, the plain one for Normal, the snowy log porch for Christmas | `.venv-art/bin/python tools/art/tet_suite_check.py stands` |
| T-FE-07 | FE | AC-FE-03 | **Wave 1, race.** New `src/arena/sky.ts`, with the start of night set by the clock (FAQ Q-16); calls from `arena.ts`, `scenery-draw.ts`, `draw.ts`, `overlay.ts`; `arena.css` | `V src/arena/sky.test.ts src/arena/journey-contrast.test.ts` |
| T-FE-08 | FE | AC-FE-04, AC-FE-05 | New `src/arena/sky-show.ts` (race fireworks, finale, still forms); `animation.ts` (the wait) | `V src/arena/sky-show.test.ts src/arena/animation.test.ts` |
| T-FE-09 | FE | AC-FE-06, AC-FE-07 | New `src/arena/passes.ts` and `props.ts`; petals in `market.ts`; `layers.ts`; the slots for the track décor in `anchors.json`, taken over from T-FE-02 | `V src/arena/passes.test.ts src/arena/props.test.ts src/arena/market.test.ts src/arena/layers.test.ts` |
| T-FE-10 | FE | AC-FE-03, AC-FE-10 | **Wave 1, scenes.** New `src/app/scene.ts` (both picks, loading, fallback; `?scene=` and `?stand=` pin them for tests). `shell.ts` also passes the `nightRace` option to `arena.setNight` on each change, theme pick and new race | `V src/app/scene.test.ts src/app/shell.test.ts` |
| T-FE-11 | FE | AC-FE-08, AC-FE-11 | New `src/app/screens/backdrop.ts`, one canvas a screen for picture, moving parts and fireworks; the still switch, shared from `screens/arena.ts` | `V src/app/screens/backdrop.test.ts` |
| T-FE-12 | FE | AC-FE-12 | New `src/styles/glass.css` and `glass.test.ts`, which reads the real CSS; `rules.ts`, `results.ts`, `cancelled.ts` | `V src/styles/glass.test.ts && pnpm typecheck` |
| T-FE-13 | FE | AC-FE-13 | **Wave 1, Podium and Setup.** New `src/app/screens/stand.ts` and `src/styles/stand.css`; `podium.ts` with today's blocks as the fallback, `animate` unchanged in name and inputs, confetti lane, the designer's light behind second and third | `V src/app/screens/stand.test.ts && pnpm typecheck` |
| T-FE-14 | FE | AC-FE-09 | `dress.ts`, `setup.ts` (the Đua đêm switch sets the `nightRace` option), `strings.ts`, `app.css` | `V src/app && pnpm typecheck` |
| T-FE-15 | FE | AC-FE-06 to AC-FE-13, AC-FE-16 to AC-FE-19 | **Wave 1, tests, written against the stand-ins.** New `e2e/tet-suite.spec.ts` (TC-05 to TC-08, TC-11, TC-12), `e2e/tet-flash.spec.ts` (TC-03), `e2e/tet-speed.spec.ts` (TC-04); one more case (TC-02) in `journey-fairness.spec.ts` | `P --list e2e/tet-suite.spec.ts e2e/tet-flash.spec.ts e2e/tet-speed.spec.ts && pnpm typecheck` |
| T-FE-16 | FE | AC-FE-06 to AC-FE-13, AC-FE-16, AC-FE-19, AC-FE-21 | **Wave 2.** Join the five groups; bring up to date the cases that this item changes on purpose | `P e2e/tet-suite.spec.ts && P e2e/journey-fairness.spec.ts -g tet && git diff --quiet $(git merge-base main HEAD) -- src/engine` |
| T-FE-17 | FE | AC-FE-17 | The flash scan; if it fails, the podium radius shrinks first | `P e2e/tet-flash.spec.ts` |
| T-FE-18 | FE | AC-FE-18 | The speed run, headed, with texture memory and decode times read in the same 60 s race, using the measuring code of `app-perf.spec.ts`; report in `perf/speed.md` | `PERF=1 P e2e/tet-speed.spec.ts --headed` |
| T-FE-19 | FE | AC-FE-20 | Gate pictures into `evidence/gate/`, 10 s captures, and a running preview for Virgo | `P e2e/tet-suite.spec.ts -g gate` |
| T-FE-20 | FE | AC-FE-01, AC-FE-02, AC-FE-14 to AC-FE-18, AC-FE-20, AC-FE-21 | **Wave 3, after the gate.** Fixes; his words into `handoff.md` and `suite-gate.md`; unapproved parts off; `main` merged in, and new records if it changed the game; then the whole short set on that commit, the speed run last and alone | `.venv-art/bin/python tools/art/tet_suite_check.py all && pnpm typecheck && pnpm test && pnpm build && P e2e/theme-records.spec.ts e2e/journey-budget.spec.ts e2e/tet-suite.spec.ts e2e/tet-flash.spec.ts && P e2e/journey-fairness.spec.ts -g tet && PERF=1 P e2e/tet-speed.spec.ts --headed` |
| T-DC-01 | DC | AC-DC-01 | `README.md`, `art/README.md` | `python3 <technical-writer-agent>/scripts/doc_audit.py README.md art/README.md` |

**Review focus:**

| Lane | Focus | Scope |
|---|---|---|
| FE | A race that ends during the finale: a skip, a second finisher 0.1 s later, a clock-decided race, and Race again must each start clean. Leaving the Podium must stop its canvas loop, and returning must not start a second one | T-FE-08, T-FE-11 |
| RV | A clip that arrives after Race again was pressed, or after the 5 s have passed; one or two finishers on each stand | T-FE-13 |
| QA | Changing theme on Setup while pictures are still loading: nothing from Tết may appear under Normal, not even its stand | TC-07 |

## 6. Data delta

**Migration intent:** additive

Not applicable: nothing is stored. `anchors.json` gains `skyLine`, `stall`, `nearProp` and `drum`; `parts.json` gains three lines.

### Process delta

not applicable

## 7. API sketch

Not applicable: no API. One new call inside the app: `arena.setNight(on)`. Second and third add at most two file requests on the Podium, for clips that already ship.

## 8. UI states

**Design:** `docs/discovery/werewolf-chase/design/wi-20261224-01/design-spec.md`, binding, with `preview.html` for movement and `board-stand-themes.png` for the stands of Normal and Christmas. As read at 19:27 on 26 December, every look is settled in it. It still says "no track décor" (D-4) and "about 70%" for night: the two changes above win until the designer adds the new slots.

| Screen or component | Loading | Empty | Error | Success |
|---|---|---|---|---|
| Rules, Cancelled | today's dark blue | n/a | today's dark blue, no message | scene, moving parts, see-through panel |
| Podium, New Year | names, blocks and buttons at once on dark blue | 1 or 2 places: only those steps | today's blocks; dark blue if the scene fails | drawn stand, fireworks, moving scene |
| Podium, Normal and Christmas | today's blocks | only those steps | today's blocks | own stand on today's background |
| Results | list and buttons at once | 1 to 3 runners: top cards only | today's list on dark blue | glass list over the scene |
| Setup | controls at once; décor follows without moving them | deal button off with its reason | no décor | décor, new labels, Đua đêm |
| Race | never waits for a picture | n/a | that part is left out | as the design pictures |

## 9. Test cases

TC-01 covers: AC-FE-01, AC-FE-02, AC-FE-15
TC-02 covers: AC-FE-16
TC-03 covers: AC-FE-04, AC-FE-05, AC-FE-17
TC-04 covers: AC-FE-18
TC-05 covers: AC-FE-08, AC-FE-11
TC-06 covers: AC-FE-03, AC-FE-09, AC-FE-12, AC-FE-13
TC-07 covers: AC-FE-10, AC-FE-13, AC-FE-14, AC-FE-19
TC-08 covers: AC-FE-03, AC-FE-21
TC-09 covers: AC-FE-20
TC-10 covers: AC-DC-01
TC-11 covers: AC-FE-13
TC-12 covers: AC-FE-06, AC-FE-07

```gherkin
Scenario: TC-01 Normal and Christmas are untouched
  Given the pictures recorded before any code change
  When the finished build shows Normal and Christmas, their Podiums with the stand off, and New Year with every new part off
  Then every picture is identical and the files are within budget

Scenario: TC-02 The show never decides the race
  Given 10 seeds, 200 runners, a 30 s clock, and the 9 scene and stand pairs shared among the seeds
  When each race runs under Normal and under New Year with every part and night on
  Then the winner, the order and every call to the engine are the same

Scenario: TC-03 Nothing flashes
  Given a sweep of the course as in a 60 s race with night off and on, the finale with 3 seeds, one flock pass and one kite pass; 10 s of the Podium in all 9 pairs and under Normal and Christmas; and 10 s of Results, Rules and Cancelled in each of the 3 scenes
  When each frame is scanned, and again under reduced motion with a runner found and left
  Then no window has more than 3 flashes in any second

Scenario: TC-04 It stays fast
  Given 200 runners, a 60 s clock, seed 1, every part and night on
  When the race plays, and then Podium and Results for 30 s in each of the 3 scenes with a different stand, and the Normal and Christmas Podiums, on this Mac
  Then the median is at least 55 fps and the 1% low at least 45 fps
  And in the race scenery textures stay at 64 MB or less, with no decode of 50 ms or more

Scenario: TC-05 Still means still
  Given reduced motion, and then Cảnh tĩnh instead
  When the race, the finale, Rules, Podium, Results and Cancelled show
  Then two frames 1 s apart are identical

Scenario: TC-06 Everything can be read and pressed
  Given Rules, Setup, Podium, Results and Cancelled in VI and EN, at 1920 x 1080 and 375 x 812
  When axe runs and each control is pressed at its centre
  Then there is no violation and every control answers

Scenario: TC-07 A missing file
  Given one new picture is blocked, for each kind of picture in turn
  When a race runs or a screen opens
  Then that part is absent, today's look shows in its place and no error appears

Scenario: TC-08 One race from start to end
  Given the production build, 200 names and a 30 s clock
  When the host goes from Rules to Results with Đua đêm on
  Then the console shows no error and no file fails
  And the arena is at full night by 60% of the course

Scenario: TC-12 The street and the sky are filled as planned
  Given the test page with 200 runners and a 30 s clock
  When the race runs
  Then the dragon crosses from 0 to 8 s and nothing else passes
  And each sampled view holds 6 to 14 props per 1,920 px, a flower and a cake among them, and at most 160 petals
  And câu đối, firecracker strings and extra trees show along the course, never over a tag
  And the unit tests passes.test.ts, props.test.ts and market.test.ts prove the other clocks and every camera place

Scenario: TC-09 Virgo sees every part
  Given the running preview and the pictures
  When Virgo answers
  Then each approved part is on with his words beside it and every other part is off

Scenario: TC-10 The documents match the game
  Given the two README files
  When the document check runs
  Then it passes

Scenario: TC-11 All three celebrate
  Given the Podium under each theme
  When the clips have loaded
  Then all three play celebrate under New Year, and victory under Normal and Christmas
  And under Normal and Christmas second and third stand still within 5 s
```

**The short set** is TC-01 to TC-12, plus typecheck, unit tests and build: about 2 hours of machine time (an estimate), half of it side by side, no race over 60 s. Virgo chose it over R-022's full browser run on 2026-12-26: "Short set (Recommended)".

**Not tested, and listed as such in the merge question (NFR-209):**

- The whole browser suite, which cannot pass today: its saved pictures show the old track.
- Race speed with seeds 2 and 3 and with night off (NFR-163), and the cost of each part alone (NFR-164). Only the total is measured; if it misses, the parts are measured one by one.
- Speed on other computers, phones or projectors, or in races over 60 s.
- Sky passes after the first minute. Their times are proven by calculation only.
- Contrast of text on glass and plaques in every frame: it is calculated for the worst pixel instead of stepped every 100 ms (NFR-205).
- A real phone. The phone size is tested in a desktop browser.

## 10. Risks and irreversible steps

| Risk | Likelihood | Impact | Mitigation | Owner |
|---|---|---|---|---|
| Virgo finds a drawing too rough at full size | medium | about half a day | that part or stand ships off, or is redrawn | Virgo |
| The gate answer comes a day late | medium | release slips by a day | nothing else waits; review runs meanwhile | Virgo |
| Podium fireworks, confetti and moving scenes together fail the flash scan | medium | smaller bursts | podium radius shrinks first, then confetti | FE |
| The stand breaks Normal's Podium, which everyone sees again from 21 February | low | high | own switch in Normal's entry; today's blocks stay in the code | FE |
| New characters of WI-20261225-03 do not stand on the steps | medium | a fix in that item | §3's table; its session is told when this Brief is accepted | delivery lead |
| More requests arrive during the build | high | dates slip | new ideas go to a new item after wave 0 | Virgo |

**Irreversible steps needing human approval:** none is irreversible. The gate, the merge and the push each need Virgo's own yes.

**Trunk paths:** `src/arena/arena.ts`, `src/arena/animation.ts`, `src/arena/scenery-draw.ts`, `src/app/shell.ts`, `src/app/screens/podium.ts`, `src/styles/themes.ts`

### Rollout

**Flag:** none: the project has no flag client. The 16 switches in the New Year entry do that job, but changing one needs a release
**Kill switch:** for one part or one theme's stand, set its switch to `false` in `src/styles/themes.ts` and its row in `suite-gate.md`, run the checks, and push `main`; about 15 minutes (an estimate). For everything, revert the merge and push. A host can also pick another theme at once
**Exposure steps:** the merge into local `main` shows nothing; the push of `main` releases to everyone
**Launch checks:** DRV-04's figures on the merged build; one 30 s New Year race on the live site with no failed file; one look at Normal
**Flag cleanup:** n/a: the switches are part of the theme

All approved parts ship on, and Đua đêm starts off for each host. The three New Year stands are a list in the entry, so one can be taken out alone. Some switches depend on another: `nightRace` and `fireworksAll` need `skyTint`; `glassPanels` and `sceneMotion` need `screenBackground`, which also carries the stalls and boats of Rules and Cancelled.

## 11. Traceability

| Source (BA / DRV) | AC | TC |
|---|---|---|
| FR-310, FR-311, FR-318, NFR-169 | AC-FE-03 | TC-06, TC-08 |
| FR-312 to FR-314, FR-319, NFR-174, NFR-175 | AC-FE-04, AC-FE-05 | TC-03 |
| FR-317, NFR-172, FR-320, FR-321, FR-325 | AC-FE-06, AC-FE-07 | TC-12 |
| FR-315, FR-316, NFR-166 | AC-FE-08 | TC-05 |
| FR-330 to FR-334, NFR-170, BR-66 | AC-FE-09 | TC-06 |
| FR-412, NFR-205 | AC-FE-10, AC-FE-12 | TC-06, TC-07 |
| FR-413 to FR-416, NFR-206 to NFR-208 | AC-FE-11 to AC-FE-13, AC-FE-18 | TC-04 to TC-07, TC-11 |
| FR-322, FR-323, NFR-167, NFR-169, BR-67 | AC-FE-14, AC-FE-18 | TC-04, TC-07 |
| BR-65, NFR-160 to NFR-162, NFR-168, DRV-02 | AC-FE-01, AC-FE-15, AC-FE-16 | TC-01, TC-02 |
| NFR-163 to NFR-165, DRV-03, DRV-04 | AC-FE-17, AC-FE-18 | TC-03, TC-04 |
| FR-345, FR-346, NFR-173, NFR-209, DRV-01, DRV-05 | AC-FE-02, AC-FE-19 to AC-FE-21 | TC-01, TC-07 to TC-09 |

## 12. Open questions and assumptions

1. Requirements 16.1 and its rulings (answered: accepted by Virgo with this Brief, 2026-12-26).
2. A-952, JavaScript within 15,360 B (answered: D-1 accepted).
3. A-953, this item merges before WI-20261225-03 (answered: D-2 accepted).
4. A-967, second and third stop after 5 s under Normal and Christmas (answered: accepted with this Brief).

### Implementation FAQ

| Q | Question | Answer | Status |
|---|---|---|---|
| Q-01 | What is deleted? | Nothing. The old finish burst and last-setting fireworks stay for when `finale` or `fireworksAll` is off | answered |
| Q-02 | The host picks Normal while Tết pictures are still loading? | The pick wins. Late files are dropped, as `layers.ts` does today | answered |
| Q-03 | Who may use the new controls? | Anyone at the host screen, as today. `?scene=`, `?stand=` and `?parts=` only pin or switch off looks and store nothing | answered |
| Q-04 | Where do the random picks come from? | Two separate calls to `crypto.getRandomValues` in `src/app/scene.ts`, passed in so tests can replace it. Never `Math.random`, the race seed or the engine | answered |
| Q-05 | Do the moving parts use CSS animation? | No. One canvas and one clock per screen, so the still switch and the flash scan control every frame. The scan also steps the confetti, which is CSS | answered |
| Q-06 | May new code name the New Year theme? | No (R-026). It reads the theme entry's data | answered |
| Q-07 | The window changes shape after the scene has loaded? | Load the other shape once, and keep the current one until it is ready | answered |
| Q-08 | A stopped race? | Cancelled shows the scene picked for that race; the next new race picks another | answered |
| Q-09 | What do the groups draw with before the pictures are ready? | The stand-ins of T-FE-02, with the final names and sizes. The gate refuses a stand-in: `provenance.json` marks it | answered |
| Q-10 | Do S2 to S5 need slots now? | No. They reuse S1's until M2 | answered |
| Q-11 | Where must the backdrop canvas sit? | Inside the stage, wider and taller than it, clipped by the screen. The stage is scaled, so glass outside it could not blend with the scene. Nothing between glass and canvas may start its own stacking layer | answered |
| Q-12 | In what order does scene 1 draw? | Sky, clouds, fireworks, street, lanterns, petals, all in one canvas each frame. Its file holds sky and street as two pictures | answered |
| Q-13 | Which clip plays? | New Year: `celebrate` for all three places. Normal and Christmas: `victory`. A role that `celebrate.json` does not list plays `victory`. If a clip fails, second and third stand in idle and the winner does as today | answered |
| Q-14 | Which fireworks show with which stand? | The preview's lists: stand 3 has two bursts of radius 30; stand 1 on scene 2 leaves out the two middle ones | answered |
| Q-15 | Where do the stands of Normal and Christmas live? | One file and one record each in `public/art/sprites/` and `public/art/themes/christmas/`, both allowed by name in the art checks and in `journey-budget.spec.ts` | answered |
| Q-16 | When does night start on a short clock? | Early enough to be full at 60%. The far layer needs 6.5 s at 0.10 a second, so on 30 s the change starts at about a third of the course; on 60 s and longer it starts at 40%, as designed. The start comes from `clockSeconds` alone, once per race; the tint still follows the camera's place. The unit test runs all seven clocks with the game's own pacing | answered |
| Q-17 | Where does the track décor go if a screen already has 14 props? | It replaces a stall or pot in that stretch, never the last flower or cake in view | answered |
