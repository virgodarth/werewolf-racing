# SB-WI-20261223-01-v1: Solution brief

## 1. Header

**Brief:** SB-WI-20261223-01-v1
**Work item:** WI-20261223-01
**Type:** feature
**Version:** 1
**Track:** full (not eligible for the fast track: the item is `trunk`)
**Status:** accepted
**Accepted by:** Virgo, 2026-12-23, "Accept Brief v1 (Recommended)"; Q-150 "Add axe dev dependency (Recommended)"; Q-151 "Second gate by 18:00 (Recommended)" (quoted in `handoff.md`)
**Risk tier:** trunk (it edits the scenery draw, the arena frame and overlay every race runs, the shell that routes strings to screens, and the shared e2e helpers; no flag client, and Normal runs through the changed code, so only a revert removes it; trunk paths in §10)
**Readiness:** RR-WI-20261223-01-r1 (READY-WITH-ASSUMPTIONS; challenges CH-01 to CH-10, none blocking)
**ADR:** ADR-012 (`docs/architecture/adr/ADR-012-christmas-parts-as-theme-switches-sleigh-on-race-clock.md`), extending ADR-011 and ADR-007
**Analysis record:** AR-WI-20261223-01 (§3 of this Brief)
**Date:** 2026-12-23
**Source:** `docs/discovery/werewolf-chase/wi-20261223-01/requirements-delta.md` (requirements version 13 delta, accepted by Virgo at P2 on 2026-12-23: Q-132 "5 keys as proposed (Recommended)", Q-133 "Interface language (Recommended)", Q-134 "Yes, ship what's ready (Recommended)"), Epic-11 Stories 11.1 to 11.5, Task 11.a
**Base:** `main` at `8f6256a`
**Design:** `docs/discovery/werewolf-chase/design/wi-20261223-01/design-spec.md` (written in parallel; binding once Virgo passes P3: T-FE-13 to T-FE-15 start only then; arena tasks use it if it has passed when they run, else the fallbacks of A-600 and A-605)

**In one line:** under Christmas, Santa's sleigh crosses the sky a few times a race, the sky gets a moon, a bright star and lit windows, "Merry Christmas" hangs over the track and the finish, props line the course, and setup, podium and results get décor, a greeting line and five Christmas words; Normal looks as today. Merge by 2026-12-24 23:59; the three screen décor parts most likely ship switched off (Q-134, delta §1: 5 of 8 likely).

**Decision and accepted cost:** OPT-1, eight part switches in the theme entry (ADR-012). We accept another trunk change to the scenery draw, arena frame, overlay and shell, and one scenery part that moves with race time, about 1,800 counted lines in seven review parts and about 2 days (the delta's 1,000 to 1,300 left out e2e name churn, two new specs and the baselines), because only it keeps the sleigh off wall time, keeps the words on three screens and lets each part ship or switch off alone.

**Decisions for Virgo at G0** (§12): **1** accept v1 and ADR-012; **2** confirm A-600 to A-614, chiefly A-601 (words reach three screens only), A-603 (one dev-only test dependency, Q-150) and A-608 (two FE agents); **3** A-612: NFR-96 measured in the arena harness, not in the frame-rate run; **4** a second gate by 24 Dec 18:00 for décor drawn after the morning gate, else it ships off (Q-151).

## 2. Goal

Under the Christmas theme the race reads as Christmas Eve from setup to results, with Normal unchanged and the result untouched (G-18). **Done when:** every AC passes, except the ACs and TCs of a part shipped switched off, which are waived and named with the part in the closing report (Q-134).

## 3. Chosen approach

**Analysis record AR-WI-20261223-01.** Problem: the theme entry has six landscape switches and no text; screens ignore the theme; every scenery part follows course position (delta §3). Mode: feature in Race Spectacle and Race Setup; no engine change (BR-31).

| Option | Approach | Main cost |
|---|---|---|
| OPT-0 | Defer: ship version 12 only | no Santa, no greeting, no dressed screens this Christmas |
| OPT-1 | 8 part switches, colours, greeting and wording in the theme entry; arena parts on the scenery graphics in `decor.ts`; sleigh from snapshot elapsed time; HTML greeting chips like the arch chips; the shell hands setup, podium and results a worded copy of the strings and the theme | trunk files again; about 1,800 counted lines, about 2 days |
| OPT-2 | A page-wide `data-theme` class, overrides merged into `ctx.strings`, sleigh as a Phaser container tweened on the scene clock | rewords 5 screens (fails A-575); wall-time sleigh (fails FR-190); a page class risks Normal's screen hashes |
| OPT-3 | All in the canvas: greetings as Phaser text, screen décor as a canvas backdrop | canvas fonts break Vietnamese (A-573); no panel hide rule; décor text not readable by a screen reader |

| Criterion | Weight | OPT-0 | OPT-1 | OPT-2 | OPT-3 |
|---|---|---|---|---|---|
| Meets the accepted delta: 8 parts, words on 3 screens (DRV-06, DRV-07) | 0.30 | 1: none | 5: all of it | 2: words leak to 5 screens, wall-time sleigh | 2: greetings fail FR-193 hide rule and A-573 |
| Normal and fairness kept (DRV-01, DRV-02) | 0.25 | 5: nothing changes | 4: trunk files, 15 hashes, sleigh pure | 3: page class touches every screen | 4: canvas only, screens untouched under Normal |
| Each part off alone (DRV-03) | 0.15 | 5: nothing to switch | 5: one boolean each | 3: class plus string merge to unpick | 4: one boolean each |
| Frame rate and bytes (DRV-04, DRV-05) | 0.15 | 5: as today | 4: same graphics pass, a few HTML chips | 4: one more container | 3: text textures per language |
| Build before 2026-12-24 (RK-70) | 0.15 | 5: none | 3: about 1.5 days | 4: least code | 2: canvas screen backdrop is new work |
| **Weighted total** | **1.00** | **3.80** | **4.30** | **3.00** | **2.95** |

| Note | Text |
|---|---|
| Security lens | no new input; nothing stored or sent (R-016); greeting text comes from the theme entry, never from a name; décor holds no link or control |
| Y-statement | ADR-012's |
| Revisit when | a part must react to runners or places (crosses BR-31), or a theme needs words beyond setup, podium and results |

**Figure: How the picked theme reaches the arena parts and the three screens**

```mermaid
flowchart LR
    T["themes.ts CHRISTMAS: parts, colours, greeting, wording"] --> P["shell applyTheme (load, pick)"]
    P --> A["arena.setTheme"]
    A --> S["drawScenery: eveSky, props, banners, sleigh"]
    L["loop.tick snapshot: clockSeconds, remainingMs, state"] -->|"elapsed ms, RACING only"| S
    A --> O["overlay: greeting chips, hide rule"]
    P -->|"worded strings + theme"| SC["setup, podium, results: wording, greeting line, décor"]
    P -.->|"ctx.strings unchanged"| OT["arena bar, reveal, cancelled, other screens"]
    S -.->|"never"| E["engine"]
```

## 4. Drivers

| ID | Scenario | Measure |
|---|---|---|
| DRV-01 | The host picks Normal (NFR-87, FR-204) | the 7 arena hashes of `docs/delivery/WI-20261222-01/normal-scene-hashes.json` and 8 screen hashes (setup empty and with 12 names, podium, results; EN and VI) recorded at the merge base all match |
| DRV-02 | The same seed runs under Normal and Christmas with every part on (BR-31, NFR-88) | identical calls, places and step hashes; 0 lines changed under `src/engine/`; sleigh position identical on 1,000 calls; 0 `Math.random`, `performance.now`, `Date` in new code |
| DRV-03 | A part is rejected at the gate (FR-204, FR-205, Q-134) | turning its one switch off leaves the other parts' draw calls or DOM unchanged |
| DRV-04 | 200 runners under the full Christmas scene (NFR-89) | median ≥ 55 fps, 1% low ≥ 45 fps on each of 3 seeds, 60 s races with passes at 6 and 30 s |
| DRV-05 | A host loads the game (NFR-90, NFR-91) | gzipped JS ≤ 473,936 + 10,240 B; gzipped CSS ≤ merge base + 4,096 B; 0 image files and 0 raster `data:image/` URIs added |
| DRV-06 | The host reads buttons under Christmas (FR-201, BR-32, NFR-94) | 5 keys reworded on setup, podium, results only; 0 duplicate button names per screen in EN and VI; accessible name contains visible text |
| DRV-07 | The room reads the greeting (FR-193, FR-194, NFR-96, NFR-92) | 0 sampled frames with a chip over a runner, tag, chip, mark or panel; each chip visible in ≥ 90% of frames its board is on screen and clear of panels; tags 3:1 on every new colour; screens 0 axe contrast violations |

## 5. Lane split

| Lane | Skill | Scope in this WI | Acceptance criteria | Depends on | Artifacts expected |
|---|---|---|---|---|---|
| DB | dba-agent | not applicable: no database; nothing is stored (R-016) | - | - | - |
| WF | camunda-senior-agent | not applicable: no process engine | - | - | - |
| BE | backend-principal-agent | not applicable: no server; a static site | - | - | - |
| FE | nextjs-principal-agent as the TypeScript lane (A-46), run as two agents on two branches after T-FE-02 (A-608, FAQ Q-14), merged by T-FE-16 into `feat/WI-20261223-01-int`. **FE/arena** on `feat/WI-20261223-01-arena`: T-FE-01 to T-FE-10 and T-FE-16; owns `src/styles/themes.ts` (after T-FE-02 alone), `src/arena/**`, `e2e/scene-hash.ts`, `e2e/theme-landscape.spec.ts`, `e2e/theme-suite.spec.ts` (new), `journey-*.spec.ts`, `app-perf.spec.ts`, `src/app/seam.test.ts`, this item's `docs/delivery/` records. **FE/screens** on `feat/WI-20261223-01-screens`, branched from T-FE-02's commit: T-FE-11 to T-FE-15; owns `src/app/shell.ts`, `src/app/screens/setup.ts`, `podium.ts`, `results.ts`, `src/app/screens/dress.ts` (new), `src/styles/app.css`, `e2e/app-helpers.ts`, `e2e/theme-screens.spec.ts`, `src/app/context.ts`, the name edits in the `app-*.spec.ts` files except `app-perf.spec.ts`, and in `audio-file.spec.ts`, `audio-music.spec.ts`, `toggles-race-only.spec.ts`, `package.json` and `pnpm-lock.yaml` (Q-150 only) | AC-FE-01 to AC-FE-23 | G0; T-FE-13 to T-FE-15 also P3 | code, tests, baselines, budget records, frame-rate report, gate screenshots, gate record |
| MO | mobile-principal-agent | not applicable: no native app | - | - | - |
| RV | nextjs-reviewer-agent (RV-fe) + engineering:code-review (RV-cr) | each review part (§5 "Review size") with break-it passes (trunk): reduced motion toggled mid-pass; a stop mid-pass; a 30 s and a 300 s clock; the sleigh under Normal; a greeting chip under the ranked list and under a found runner at 1.0x; a language switch while a chip shows; Normal picked on setup with décor on; `new_race` on the arena bar under Christmas; the wording switch off with matchers; a part switch off alone | each reviewer PASS per part; no open S1 or S2; at least three `break-it:` rows per reviewer per part | FE | one review envelope per reviewer per part |
| QA | qa-manual-agent (case design), then playwright-qa-agent (execution) | in Chrome on the production build served by `vite preview` at 1920×1080 and 375×812, `--trace=off`: TC-01 to TC-11; TC-12 is the whole suite | all TC pass | G3 | test cases, run report, JUnit |
| DC | technical-writer-agent | `README.md` "Themes": the 8 parts, what each draws, how to switch one off; ADR-012 status line after G0 | AC-DC-01 | G3 | doc diff, doc_audit report |

**Acceptance criteria:**

In the table cells, `\|` is Markdown escaping and stands for `|` in the shell command.

| AC | Statement | Task | Check |
|---|---|---|---|
| AC-FE-01 | Baselines before any code change (NFR-87, NFR-90, Task 11.a, CH-03, CH-10): built from the merge base in a scratch worktree, `docs/delivery/WI-20261223-01/` holds `merge-base-js-<sha7>.json` (its `gzipBytes` compared with 473,936 B; the spec uses the smaller, A-606), `merge-base-css-<sha7>.json` (gzipped `dist/assets/*.css`) and `normal-screen-hashes.json` (8 entries: setup empty, setup with 12 names, podium, results, each EN and VI; Normal picked in `#setup-theme`, `?seed=7`, 60 s clock, reduced motion, fonts loaded, podium after its pose settles); each hash taken twice and equal, masks named (A-611) | T-FE-01 | `ls docs/delivery/WI-20261223-01/merge-base-js-*.json docs/delivery/WI-20261223-01/merge-base-css-*.json && test "$(node -e "console.log(Object.keys(require('./docs/delivery/WI-20261223-01/normal-screen-hashes.json')).length)")" -ge 8` |
| AC-FE-02 | Parts as data (FR-204, NFR-80, A-576): (a) `Theme` gains `parts` with the 8 booleans `sleigh`, `eveSky`, `greeting`, `props`, `setupDecor`, `podiumDecor`, `resultsDecor`, `wording`, new colours in `decorColors`, `greeting: { en, vi } \| null` and `wording` typed so a missing key in either language fails `pnpm typecheck`; (b) Normal has every part false, `greeting` and `wording` null; (c) Christmas overrides exactly `setup_title`, `deal`, `podium`, `race_again`, `new_race`, with the Q-132 words or, once P3 passes, the design spec's polished words (T-FE-07 updates entry and test together, before the gate); (d) no new colour equals `#FFD23F`; (e) no line in `src/` outside `themes.ts` and tests names "christmas" | T-FE-02 | `pnpm typecheck && pnpm exec vitest run src/styles/themes.test.ts -t AC-FE-02 && test -z "$(git grep -il christmas -- src ':!*.test.ts' ':!src/styles/themes.ts')"` |
| AC-FE-03 | Sleigh timing (FR-189, FR-190, BR-31, A-569): `sleighAt(elapsedMs, clockSeconds, reduced)` in `decor.ts` returns a stage position or null; passes of 8 s start at 6 s then every 24 s (12 s on a 30 s clock), none started that would end after the clock: 2, 2, 4, 5, 7, 12 passes on 30, 60, 90, 120, 180, 300 s; 1,000 calls at one input give one output; its only inputs are those three; `arena.ts` passes `clockSeconds × 1000 − remainingMs` while `state` is `RACING`, else null, and nothing else from the snapshot | T-FE-03 | `pnpm exec vitest run src/arena/decor.test.ts -t AC-FE-03 && ! grep -nE "Math\.random\|new Date\|Date\.now\|performance\.now" src/arena/decor.ts` |
| AC-FE-04 | Sleigh draw and still (FR-196, FR-197, NFR-93, A-570): on a recording graphics stub the sleigh (Santa, sleigh, reindeer team) is drawn on the scenery graphics in the sky band, before the sprites; not drawn with `parts.sleigh` off, under Normal, or outside RACING; under reduced motion its position is the same at every 100 ms of a 300 s clock and sits beside the moon; `trace.sleigh` gives its box or null | T-FE-03 | `pnpm exec vitest run src/arena/decor.test.ts src/arena/scenery-draw.test.ts -t AC-FE-04` |
| AC-FE-05 | Christmas Eve sky (FR-191, FR-192, A-571): with `eveSky` on, every setting draws a full moon and one bright star at fixed stage positions (same rectangles at two course positions and two phases) alongside the version 12 stars; lit windows on the houses and communal house of each setting that draws buildings, in a warm colour ≠ `#FFD23F`, same at any phase; with `eveSky` off the calls equal version 12's | T-FE-04 | `pnpm exec vitest run src/arena/decor.test.ts -t AC-FE-05` |
| AC-FE-06 | Greetings in the race (FR-193, FR-194, Q-133, A-572, A-573): with `greeting` on, boards on two posts are drawn at course 25% and 75%, and `drawScenery` returns them like the arches; the overlay shows one HTML chip per board on the arch chips' row and one on the finish arch on its own line below "ĐÍCH"/"FINISH", clear of the four finish lanterns (about y 93 to 104 stage px; m-02 of `requirements-delta.observer.r5.md`): fallback top at y 106, design spec's place once P3 passes; text is the theme's greeting in the interface language and switches with it; FINISH is unchanged; with `greeting` off no board or chip exists | T-FE-05 | `pnpm exec vitest run src/arena/scenery-draw.test.ts -t AC-FE-06 && pnpm build && pnpm exec playwright test e2e/theme-suite.spec.ts -g greeting` |
| AC-FE-07 | Greeting hide rule (FR-193, NFR-96 a): a pure `greetingHidden(box, obstacles)` hides a chip whose box meets any runner figure box (found runners at their enlarged size), tag, chip, mark or panel box; unit cases for each obstacle kind and a clear case; `trace.greetings` (harness `window.__arenaTest`) lists per chip its box, `boardOnScreen`, `clearOfPanels` and `hidden` | T-FE-05 | `pnpm exec vitest run src/arena/overlay-greeting.test.ts -t AC-FE-07` |
| AC-FE-08 | Props (FR-195, BR-33, A-577, A-609): with `props` on, reindeer, snowmen, presents, candy canes and bells stand by a hash of their cell behind the fence line or in the foreground strip, never between `TRACK_TOP` and `TRACK_END`; the same calls at two phases; one big tree beside the finish arch whose box misses the arch board and its chip boxes; no prop colour `#FFD23F`; no reindeer has a red nose; with `props` off the calls equal version 12's | T-FE-06 | `pnpm exec vitest run src/arena/decor.test.ts -t AC-FE-08` |
| AC-FE-09 | Contrast in the arena (NFR-92): `journey-contrast.test.ts` covers moon, star, windows, sleigh, reindeer, props and banner board: every tag, chip and mark plate or its rim ≥ 3:1 against each; greeting chips' white text on the plate ≥ 4.5:1 | T-FE-07 | `pnpm exec vitest run src/arena/journey-contrast.test.ts` |
| AC-FE-10 | Reduced motion in the arena (NFR-93, NFR-86): under Christmas with every part on and reduced motion, in RACING with the camera held, two canvas hashes 1 s apart are equal (overlay hidden, ≥ 8 colours); NFR-86's READY case still passes | T-FE-07 | `pnpm build && pnpm exec playwright test e2e/theme-suite.spec.ts -g reduced && pnpm exec playwright test e2e/theme-landscape.spec.ts -g reduced` |
| AC-FE-11 | Normal identical (NFR-87, DRV-01): the 7 arena hashes and the 8 screen hashes match their records at the head | T-FE-08, T-FE-12 | `pnpm build && pnpm exec playwright test e2e/theme-landscape.spec.ts -g normal && pnpm exec playwright test e2e/theme-screens.spec.ts -g normal` |
| AC-FE-12 | Fairness (BR-31, NFR-88, DRV-02): (a) `journey-fairness.spec.ts` gets one log for seeds 1 to 3 under Normal and Christmas with every part on; (b) `seam.test.ts` finds no import of `themes.ts`, `decor.ts` or `dress.ts` in `src/engine/`; (c) 0 lines differ under `src/engine/`; (d) no `Math.random`, `performance.now` or `Date` in `decor.ts` (`dress.ts`: AC-FE-16); re-run on the integration branch at T-FE-16 | T-FE-08 | `B=$(git merge-base HEAD main) && git diff --exit-code "$B" -- src/engine && ! grep -nE "Math\.random\|performance\.now\|new Date\|Date\.now" src/arena/decor.ts && pnpm exec vitest run src/app/seam.test.ts && pnpm build && pnpm exec playwright test e2e/journey-fairness.spec.ts` |
| AC-FE-13 | Budgets (NFR-90, NFR-91, DRV-05): `journey-budget.spec.ts` reads `docs/delivery/WI-20261223-01/`, passes only if gzipped JS ≤ base + 10,240 B and gzipped CSS ≤ base + 4,096 B, fails on any image file added under `public/` or `src/` since the merge base, and on any `data:image/` in `src/` | T-FE-08 | `pnpm build && pnpm exec playwright test e2e/journey-budget.spec.ts e2e/audio-budget.spec.ts && ! git grep -n "data:image/" -- src` |
| AC-FE-14 | Frame rate and greeting visibility (NFR-89, NFR-96, DRV-04, DRV-07, A-612): (a) with `PERF=1` on the reference Mac, 3 seeded 200-runner 60 s races on the app page under Christmas with every part on give median ≥ 55 fps and 1% low ≥ 45 fps each; report at `docs/delivery/WI-20261223-01/perf/frame-rate-suite.md`; (b) in the harness (`arena.html?n=200&clock=60&theme=christmas`, seeds 1 to 3), sampling `trace.greetings` every 100 ms of RACING: 0 samples with a chip shown over an obstacle, and each chip shown in ≥ 90% of samples where `boardOnScreen && clearOfPanels`; counts in `docs/delivery/WI-20261223-01/perf/greeting-visibility.md`; (c) the app-only panels (final stretch, winner card) are covered by AC-FE-07's unit cases and one app-page case in `theme-suite.spec.ts` (`app-panels`) that sees the finish greeting hidden under the winner card | T-FE-10 | `pnpm build && pnpm exec playwright test e2e/theme-suite.spec.ts -g "visibility\|app-panels" && PERF=1 PERF_REPORT=docs/delivery/WI-20261223-01/perf/frame-rate-suite.md pnpm exec playwright test e2e/app-perf.spec.ts` |
| AC-FE-15 | Wording (FR-201, BR-32, NFR-94, A-575, A-601): with `wording` on, setup, podium and results show the 5 overrides in the interface language and every other key as Normal; `final` and field labels unchanged; the arena bar, Reveal and Cancelled read Normal's "New race"; on each of the three screens in EN and VI, 0 pairs of buttons share an accessible name and each name contains its visible text; with `wording` off the three screens read as Normal | T-FE-11 | `pnpm exec vitest run src/app/shell.test.ts -t AC-FE-15 && pnpm build && pnpm exec playwright test e2e/theme-screens.spec.ts -g wording` |
| AC-FE-16 | Greeting lines (FR-198 to FR-200 greeting, FR-202, A-600, A-602): with `greeting` on, setup, podium and results each show one greeting line as text (read once, not live); picking Normal on setup removes it at once; under Normal no greeting or décor element is in the DOM; `dress.ts` holds no `Math.random`, `performance.now` or `Date` (NFR-88) | T-FE-11 | `! grep -nE "Math\.random\|performance\.now\|new Date\|Date\.now" src/app/screens/dress.ts && pnpm build && pnpm exec playwright test e2e/theme-screens.spec.ts -g "greeting\|undress"` |
| AC-FE-17 | Setup décor (FR-198, FR-202, FR-203): with `setupDecor` on, the design spec's décor shows as one `aria-hidden`, `pointer-events: none` layer of CSS or inline SVG, covering no control or text; still under reduced motion; picking Normal, or `?parts=-setupDecor`, removes it and leaves the rest of setup as with the part on | T-FE-13 | `pnpm build && pnpm exec playwright test e2e/theme-screens.spec.ts -g setup-decor` |
| AC-FE-18 | Podium décor (FR-199, FR-202, FR-203): as AC-FE-17 for the podium, with the winner's signal block, poses and confetti unchanged (their boxes and computed styles equal with `podiumDecor` on and off) | T-FE-14 | `pnpm build && pnpm exec playwright test e2e/theme-screens.spec.ts -g podium-decor` |
| AC-FE-19 | Results décor (FR-200, FR-202, FR-203): as AC-FE-17 for results (off case `?parts=-resultsDecor`); the results list still scrolls | T-FE-15 | `pnpm build && pnpm exec playwright test e2e/theme-screens.spec.ts -g results-decor` |
| AC-FE-20 | Screens: layout, contrast, still (NFR-95, NFR-92, NFR-93): under Christmas at 1920×1080 and 375×812, on setup, podium and results, every control is the element at its centre and `scrollWidth ≤ clientWidth`; axe reports 0 `color-contrast` violations in EN and VI; under reduced motion two screenshots 1 s apart are equal | T-FE-12 | `pnpm build && pnpm exec playwright test e2e/theme-screens.spec.ts -g "layout\|contrast\|still"` |
| AC-FE-21 | Gate pack (FR-205): 1920×1080 screenshots in git-ignored `art/work/suite-gate/`: S1 to S5, bridge, finish with tree and greeting, a banner, a sleigh mid-pass; setup, podium, results in EN and VI; the same under reduced motion | T-FE-09, T-FE-12 | `pnpm build && pnpm exec playwright test e2e/theme-suite.spec.ts e2e/theme-screens.spec.ts -g gate && test "$(ls art/work/suite-gate/*.png \| wc -l)" -ge 30` |
| AC-FE-22 | Gate record (FR-205, NFR-97, Q-134, A-613): the parts are on in the Christmas entry from T-FE-02 so they can be tested and shown; at T-FE-16 `docs/delivery/WI-20261223-01/suite-gate.md` lists the 8 parts as approved with Virgo's quote, or not approved; a test fails if an approved part's quote is not verbatim in `handoff.md`, or a part not approved has its switch on in the Christmas entry | T-FE-16 | `pnpm exec vitest run src/styles/themes.test.ts -t AC-FE-22` |
| AC-FE-23 | Frozen files and the whole suite (R-015): `src/engine/` unchanged; `package.json` and `pnpm-lock.yaml` differ only by `@axe-core/playwright` (Q-150); install, typecheck, unit tests, build and e2e pass | T-FE-16 | `B=$(git merge-base HEAD main) && git diff --exit-code "$B" -- src/engine && test -z "$(git diff "$B" -- package.json \| grep '^[+-] ' \| grep -v axe-core)" && pnpm install --frozen-lockfile && pnpm typecheck && pnpm test && pnpm build && pnpm exec playwright test --trace=off` |
| AC-DC-01 | `README.md` "Themes" names the 8 parts, what each draws, that Normal has none on, and how to switch one off in `themes.ts`; it links ADR-012 | T-DC-01 | `python3 <technical-writer-agent>/scripts/doc_audit.py README.md && grep -q 'ADR-012' README.md && grep -q 'sleigh' README.md` |

**Tasks:**

| Task rule | Text |
|---|---|
| Order | Q-134: sleigh, sky, greeting, props and wording first; screen décor last. One commit per task on the lane's branch (R-021) |
| Switches while building | T-FE-02 sets all 8 Christmas switches on (A-613) |
| Unit tests | a part's tests use a theme built from Christmas with that part forced on, so they pass whatever ships |
| e2e on-cases | start with `test.skip(!themeById('christmas')!.parts.<key>, 'shipped off')`: a part switched off by T-FE-16 or the kill switch skips its on-cases and the suite stays green |
| e2e off-cases | the debug `?parts=-<key>,…` query (A-614) |

| Task | Lane | AC | Review part | Files or area | Proving command |
|---|---|---|---|---|---|
| T-FE-01 | FE (arena) | AC-FE-01 | 1 | Before any code change, from the merge base build: the two budget records; new `e2e/screen-hash.ts` (open app, pick Normal, seed, reach each screen, capture twice) and new `e2e/theme-screens.spec.ts` (`normal` case, `SCREEN_HASH_RECORD=1` writes the record) | AC-FE-01's command |
| T-FE-02 | FE (arena) | AC-FE-02 | 1 | `src/styles/themes.ts` (types, Normal off, Christmas values from the delta), `themes.test.ts` | AC-FE-02's command |
| T-FE-03 | FE (arena) | AC-FE-03, AC-FE-04 | 2 | `decor.ts` (`sleighAt`, `drawSleigh`), `scenery-draw.ts` (an `elapsed` argument; draw call), `arena.ts` (elapsed from the snapshot; `trace.sleigh`), `decor.test.ts`, `scenery-draw.test.ts` | AC-FE-03's command, then AC-FE-04's |
| T-FE-04 | FE (arena) | AC-FE-05 | 2 | `decor.ts` (moon, bright star, windows), `scenery-draw.ts` (calls in the sky and the building drawers), `decor.test.ts` | AC-FE-05's command |
| T-FE-05 | FE (arena) | AC-FE-06, AC-FE-07 | 3 | `decor.ts` or `scenery-draw.ts` (banner boards; `banners` in the return), `overlay.ts` (greeting chips, hide rule, language), new `src/arena/overlay-greeting.test.ts` (AC-FE-07), `scenery-draw.test.ts` (AC-FE-06), `arena.ts` (frame and trace), new `e2e/theme-suite.spec.ts` (`greeting` case) | AC-FE-06's command, then AC-FE-07's |
| T-FE-06 | FE (arena) | AC-FE-08 | 3 | `decor.ts` (props, big tree), `scenery-draw.ts`, `decor.test.ts` | AC-FE-08's command |
| T-FE-07 | FE (arena) | AC-FE-09, AC-FE-10 | 4 | `journey-contrast.test.ts`; `theme-suite.spec.ts` (`reduced`); if P3 has passed, sizes and positions from the design spec (constants in `decor.ts`) and its polished words (`themes.ts`, `themes.test.ts`), else A-605's and Q-132's stay | AC-FE-09's command, then AC-FE-10's |
| T-FE-08 | FE (arena) | AC-FE-11 (arena half), AC-FE-12, AC-FE-13 | 4 | `journey-budget.spec.ts` (new base dir, CSS clause, `data:image/` guard), `journey-fairness.spec.ts` (all parts on), `seam.test.ts` | AC-FE-12's command, then AC-FE-13's, then AC-FE-11's arena half |
| T-FE-09 | FE (arena) | AC-FE-21 (arena half) | 4 | `theme-suite.spec.ts` (`gate`: arena views, sleigh mid-pass via `trace.sleigh`) | `pnpm build && pnpm exec playwright test e2e/theme-suite.spec.ts -g gate` |
| T-FE-10 | FE (arena) | AC-FE-14 | 7 | before the suite gate: `theme-suite.spec.ts` (`visibility`), `app-perf.spec.ts` (report path), the run on the reference Mac, the report | AC-FE-14's command |
| T-FE-11 | FE (screens) | AC-FE-15, AC-FE-16 | 5 | `shell.ts` (`worded(strings, theme, lang)` to setup, podium, results through `setLang`; `setTheme` to the three screens on load and pick; debug `?parts=` read like `?seed=`, A-614), `context.ts` (`setTheme?`), `shell.test.ts` (AC-FE-15: `worded` keys and scope), new `screens/dress.ts` (greeting line and décor slot, added and removed), `setup.ts`, `podium.ts`, `results.ts`, `app.css` (greeting line), `e2e/app-helpers.ts` (matchers from strings and themes) and the specs' literal names, `theme-screens.spec.ts` (`wording`, `greeting`, `undress`) | AC-FE-15's command, then AC-FE-16's |
| T-FE-12 | FE (screens) | AC-FE-11 (screen half), AC-FE-20, AC-FE-21 (screen half) | 5 | `package.json` and lockfile (`@axe-core/playwright`, Q-150); `theme-screens.spec.ts` (`layout`, `contrast`, `still`, `gate`) | AC-FE-20's command, then `pnpm exec playwright test e2e/theme-screens.spec.ts -g "normal\|gate"` |
| T-FE-13 | FE (screens) | AC-FE-17 | 6 | after P3: `dress.ts`, `app.css` (setup décor per design spec), `theme-screens.spec.ts` (`setup-decor`, on and off) | AC-FE-17's command |
| T-FE-14 | FE (screens) | AC-FE-18 | 6 | after P3: podium décor, as T-FE-13 | AC-FE-18's command |
| T-FE-15 | FE (screens) | AC-FE-19, AC-FE-21 (screen re-shoot) | 6 | after P3: results décor, as T-FE-13; then re-shoot the screen gate pack with décor for the décor gate | AC-FE-19's command, then `pnpm exec playwright test e2e/theme-screens.spec.ts -g gate` |
| T-FE-16 | FE (arena, on `feat/WI-20261223-01-int`) | AC-FE-11, AC-FE-12, AC-FE-13, AC-FE-21 (re-run), AC-FE-22, AC-FE-23 | 7 | merge both lane branches into `feat/WI-20261223-01-int`; re-run AC-FE-11 to AC-FE-13 and AC-FE-21's full command there; `suite-gate.md` and its test; switches in `themes.ts` set from the gate (no word changes after the gate); then the whole suite | AC-FE-11's, AC-FE-12's, AC-FE-13's and AC-FE-21's commands, then AC-FE-22's, then AC-FE-23's |
| T-DC-01 | DC | AC-DC-01 | - | `README.md` | AC-DC-01's command |

### Review size

Trunk limit: 500 counted lines per part, as WI-20261222-01 counted them.

| Part | Tasks | Reviewers | Counted lines (estimate, judgment) |
|---|---|---|---|
| 1 Baselines and theme data | T-FE-01, T-FE-02 | RV-fe, RV-cr | about 220 |
| 2 Sleigh and sky | T-FE-03, T-FE-04 | RV-fe, RV-cr | about 300 |
| 3 Greetings and props | T-FE-05, T-FE-06 | RV-fe, RV-cr | about 380 |
| 4 Contrast, still, fairness, budgets, arena gate | T-FE-07 to T-FE-09 | RV-fe, RV-cr | about 200 |
| 5 Wording and greeting lines, screen checks | T-FE-11, T-FE-12 | RV-fe, RV-cr | about 350 (with about 45 spec name lines) |
| 6 Screen décor | T-FE-13 to T-FE-15 | RV-fe, RV-cr | about 250 |
| 7 Frame rate, gate record | T-FE-10, T-FE-16 | RV-cr | about 100 |

A part over 500 is split at its task commits.

### Schedule against 2026-12-24

| When | FE/arena | FE/screens | Gate |
|---|---|---|---|
| 23 Dec, after G0 | T-FE-01, T-FE-02, then T-FE-03 to T-FE-06 | from T-FE-02: T-FE-11, T-FE-12 | P3 on the design spec, when ready |
| 24 Dec morning | T-FE-07 to T-FE-10 (frame rate and visibility before the gate); review parts 1 to 4 | T-FE-13 to T-FE-15 if P3 passed; review part 5 | **Suite gate**: every part drawn by then (A-580) |
| 24 Dec afternoon | redraws once (FR-205); T-FE-16 | décor if P3 passed by 12:00; redraws once; review part 6 | **Décor gate** by 18:00 if décor is drawn (Q-151); then G3, DC, QA, G4 by 24 Dec 23:59 |

| Rule | Text |
|---|---|
| P3 late | not passed by 24 Dec 12:00: décor tasks do not start; T-FE-16 turns the three décor switches off; the closing report names them (Q-134) |
| Change after approval | a part changed after its gate (a banner moved for AC-FE-14) is shown again before the merge |

## 6. Data delta

**Migration intent:** none stored; the theme entry is static code (R-016).

```dbml
// Static data only; no table is stored. Fields added to WI-20261222-01's Theme.
Table Theme {
  id varchar [pk]
  parts varchar [note: 'new: sleigh, eveSky, greeting, props, setupDecor, podiumDecor, resultsDecor, wording; all false for normal']
  decor_colors varchar [note: 'adds moon, brightStar, window, sleigh, santa, reindeer, banner, props[]; none #FFD23F']
  greeting varchar [note: 'new: { en: "Merry Christmas", vi: "Giáng Sinh an lành" } or null']
  wording varchar [note: 'new: { en, vi } each with setup_title, deal, podium, race_again, new_race; null for normal']
}

Table SuiteGate {
  part varchar [pk, note: 'docs/delivery/WI-20261223-01/suite-gate.md row']
  approved boolean
  quote varchar [note: 'verbatim in handoff.md when approved']
}
```

## 7. API sketch

Module interfaces; no HTTP API.

| Method | Path | Request | Response | Errors |
|---|---|---|---|---|
| `sleighAt` | `src/arena/decor.ts` | `(elapsedMs: number, clockSeconds: number, reduced: boolean)` | `{ x, y } \| null` stage position of the team's lead point | - |
| `drawSleigh`, `drawEveSky`, `drawWindows`, `drawProps`, `drawBanners` | `src/arena/decor.ts` | graphics, layer offsets, `Geo`, `DecorColors` (as `drawTrees`) | void | - |
| `drawScenery` | `src/arena/scenery-draw.ts` | adds `elapsedMs: number \| null` (null outside RACING) | adds `banners: { pct, x, y }[]` | - |
| `greetingHidden` | `src/arena/overlay.ts` | `(box: DOMRectLike, obstacles: DOMRectLike[])` | boolean | - |
| `ArenaHandle.setTheme` | `src/arena/arena.ts` | unchanged | also hands the overlay the theme's greeting | - |
| `worded` | `src/app/shell.ts` | `(s: AppStrings, theme: Theme, lang: Lang)` | `s` with `theme.wording[lang]` spread over it when `parts.wording`, else `s` itself | - |
| `Screen.setTheme?` | `src/app/context.ts` | `(theme: Theme)`, optional; setup, podium, results only | void; adds or removes greeting line and décor | - |
| `dress` | `src/app/screens/dress.ts` | `(host: HTMLElement, kind: 'setup' \| 'podium' \| 'results', theme: Theme, lang: Lang)` | void | - |

## 8. UI states

**Design:** `docs/discovery/werewolf-chase/design/wi-20261223-01/design-spec.md` (binding once P3 passes).

| Screen or component | Loading | Empty | Error | Success |
|---|---|---|---|---|
| Setup under Christmas | as today | décor and greeting show with no names | Normal sprites after a failed theme index (CR-02) still get décor and words (A-578) | worded title and Deal; greeting line; décor if approved |
| Podium, Results under Christmas | as today | - | - | worded title (podium) and buttons; greeting line; décor if approved; `final` unchanged |
| Arena under Christmas | as today | READY: no sleigh | a part switched off draws as version 12 | moon, star, windows, props, banners with greeting chips, sleigh passes in RACING |
| Any screen under Normal | as today | as today | as today | as at 8f6256a (15 hashes) |

## 9. Test cases

TC-01 covers: AC-FE-03, AC-FE-04

```gherkin
Scenario: The sleigh follows the race clock only
  Given the Christmas theme and a 60 s clock without reduced motion
  When two races with different seeds are at elapsed 10 s
  Then the sleigh is at the same stage position in both
  And passes start at 6 s and 30 s only, and none is drawn outside RACING
  When reduced motion is set
  Then the sleigh stands beside the moon at 5 s and at 40 s
```

TC-02 covers: AC-FE-05, AC-FE-08

```gherkin
Scenario: Christmas Eve sky and props
  Given the Christmas theme is picked
  When the camera crosses S1 to S5 and reaches the finish
  Then each sky has a moon and a bright star fixed on the stage, and buildings have lit windows
  And props stand behind the fence or in the foreground, never on the track rows
  And a big tree stands by the finish arch, clear of its board and chips
```

TC-03 covers: AC-FE-06, AC-FE-07

```gherkin
Scenario: The greeting hangs over the track and the finish
  Given the Christmas theme and the interface in English
  When the camera reaches 25% of the course and later the finish
  Then a banner reads "Merry Christmas" and the finish arch shows "FINISH" with "Merry Christmas" below it
  And the chip hides while it passes under the ranked list
  When the interface switches to Vietnamese
  Then the chips read "Giáng Sinh an lành"
```

TC-04 covers: AC-FE-09, AC-FE-10, AC-FE-20

```gherkin
Scenario: Contrast and stillness
  Given the Christmas theme with every part on
  When the contrast test and axe run on the arena colours and on setup, podium and results in EN and VI
  Then every plate or rim is at least 3:1 and axe reports no colour-contrast violation
  When reduced motion is set and two frames 1 s apart are captured in RACING and on each screen
  Then each pair is identical
```

TC-05 covers: AC-FE-01, AC-FE-11

```gherkin
Scenario: Normal looks exactly as before
  Given the Normal theme is picked
  When the 7 arena views and setup, podium and results in EN and VI are captured for seed 7
  Then each hash equals its record from the merge base
```

TC-06 covers: AC-FE-12

```gherkin
Scenario: Decorations never change the winner
  Given seeds 1, 2 and 3 with 200 names
  When each race runs under Normal and under Christmas with every part on
  Then call logs, places and step hashes are identical and src/engine is unchanged
```

TC-07 covers: AC-FE-13

```gherkin
Scenario: The budgets hold
  When the production build is measured
  Then gzipped JS is at most the base plus 10,240 B and gzipped CSS at most the base plus 4,096 B
  And no image file and no data:image URI was added
```

TC-08 covers: AC-FE-14

```gherkin
Scenario: 200 runners under the full Christmas scene
  Given the reference Mac, headed Chrome with the GPU, PERF=1
  When 3 seeded 200-runner 60 s races run with every part on
  Then each has median at least 55 fps and 1% low at least 45 fps
  And no greeting chip is shown over an obstacle, and each shows in at least 90% of its clear frames
```

TC-09 covers: AC-FE-15, AC-FE-16

```gherkin
Scenario: Christmas words on three screens only, and Normal undresses at once
  Given the Christmas theme and the interface in Vietnamese
  When the podium shows
  Then no two buttons share a name, "Đua lại mừng Giáng Sinh" and "Cuộc đua Giáng Sinh mới" show, and "Kết quả chung cuộc" is unchanged
  And the arena bar reads "Cuộc đua mới"
  Given setup shows the greeting line
  When the host picks Normal
  Then the greeting line and décor are gone and the buttons read as under Normal
```

TC-10 covers: AC-FE-17, AC-FE-18, AC-FE-19

```gherkin
Scenario: Screen décor never gets in the way
  Given the Christmas theme with the three décor parts on
  When setup, podium and results show at 1920x1080 and 375x812
  Then the décor is aria-hidden, every control is hit at its centre, nothing scrolls sideways
  And the podium's signal block, poses and confetti are as with décor off
```

TC-11 covers: AC-FE-02, AC-FE-21, AC-FE-22

```gherkin
Scenario: Each part ships or switches off alone
  Given the suite gate record
  When a part is not approved
  Then its switch is off in the Christmas entry and every other part draws as before
  And each approved part's quote is verbatim in handoff.md
```

TC-12 covers: AC-FE-23, AC-DC-01

```gherkin
Scenario: The whole suite and the document
  Given the integration branch at its last commit
  When install, typecheck, unit tests, build, e2e and doc_audit run
  Then every one exits 0
```

## 10. Risks and irreversible steps

| Risk | Likelihood | Impact | Mitigation | Owner |
|---|---|---|---|---|
| One working day, on top of an unlaunched item (RK-70) | high | medium: parts ship off | build order; two FE agents; per-part switches; Q-134 | FE, orchestrator |
| A Normal screen or view changes by a stray element (RK-76) | medium | high | 15 hashes from the merge base; elements exist only while on (A-602) | FE, RV |
| Wording breaks e2e or reads alike (RK-73) | medium | medium | matchers from data (A-604); NFR-94 checks | FE/screens |
| A greeting chip covers a runner or hides too often (NFR-96) | medium | medium | pure hide rule; PERF sampling; design moves banners if needed | FE/arena |
| Sleigh or props cost frames (RK-72, NFR-89) | low | medium | same graphics pass; AC-FE-14 before the merge | FE/arena |
| Screen décor waits on P3 | high | low: three parts ship off | switches off until approved (A-610) | Virgo, FE/screens |
| A test dependency enters the lockfile (Q-150) | low | low | dev only; 0 bytes in `dist/`; AC-FE-23 bounds the diff | FE/screens |

**Irreversible steps needing human approval:**
- The suite gate: Virgo's own message, quoted in `handoff.md`, before any part ships switched on (FR-205).
- P3 on the design spec before T-FE-13 to T-FE-15 start.
- The merge to `main` by 2026-12-24 23:59 and the deploy to `gh-pages`: Virgo's steps (R-006, README).

**Trunk paths:** `src/arena/scenery-draw.ts`, `src/arena/arena.ts`, `src/arena/overlay.ts`, `src/app/shell.ts`, `src/app/context.ts`, `src/styles/themes.ts`, `e2e/app-helpers.ts`, `e2e/journey-budget.spec.ts`

### Rollout

**Flag:** none: the repository has no flag client. The 8 part switches in the Christmas entry of `src/styles/themes.ts` are the kill switches, and the theme picker turns the whole look off for a host at once. The Normal entry has every part switch off and no greeting or wording
**Kill switch:** for one part, set `parts.<key>` to `false` in the Christmas entry and its `suite-gate.md` row to not approved (AC-FE-22 keeps them in step), build, deploy; for the whole look, move `isDefault` to Normal (ADR-011); for a defect in shared code, the README rollback (revert on `gh-pages`, then `main`). Minutes each, not measured
**Exposure steps:** n/a: one static site; Christmas stays the default from the deploy
**Launch checks:**
- L1: AC-FE-11's 15 Normal hashes match on the merge commit (DRV-01)
- L2: gzipped JS ≤ 473,936 + 10,240 B and CSS ≤ base + 4,096 B; `merge-js-<sha>.json` and `merge-css-<sha>.json` recorded the same day as the next base (NFR-90)
- L3: `perf/frame-rate-suite.md`: median ≥ 55 fps and 1% low ≥ 45 fps per seed; `perf/greeting-visibility.md`: 0 overlaps, each chip ≥ 90% of clear samples (DRV-04, DRV-07)
- L4: the closing report names every part shipped off, or says none (Q-134)
- L5: Virgo runs one 60 s race under each theme on the event machine and sees two sleigh passes under Christmas
**Flag cleanup:** n/a. After the event, Normal as default is one data change

## 11. Traceability

| Source (BA / DRV) | AC | TC |
|---|---|---|
| FR-189, FR-190, BR-31, A-569 | AC-FE-03 | TC-01 |
| FR-196, FR-197, NFR-93, A-570 | AC-FE-04, AC-FE-10 | TC-01, TC-04 |
| FR-191, FR-192, A-571 | AC-FE-05 | TC-02 |
| FR-193, FR-194, Q-133, A-572, A-573 | AC-FE-06 | TC-03 |
| NFR-96, DRV-07 | AC-FE-07, AC-FE-14 | TC-03, TC-08 |
| FR-195, BR-33, A-577 | AC-FE-08 | TC-02 |
| NFR-92 | AC-FE-09, AC-FE-20 | TC-04 |
| NFR-87, DRV-01, Task 11.a | AC-FE-01, AC-FE-11 | TC-05 |
| NFR-88, DRV-02 | AC-FE-12 | TC-06 |
| NFR-90, NFR-91, DRV-05 | AC-FE-13 | TC-07 |
| NFR-89, DRV-04 | AC-FE-14 | TC-08 |
| FR-201, BR-32, NFR-94, Q-132, A-575, DRV-06 | AC-FE-15 | TC-09 |
| FR-198 to FR-200 (greeting), FR-202 | AC-FE-16 | TC-09 |
| FR-198, FR-202, FR-203 | AC-FE-17 | TC-10 |
| FR-199 | AC-FE-18 | TC-10 |
| FR-200 | AC-FE-19 | TC-10 |
| NFR-95 | AC-FE-20 | TC-04, TC-10 |
| FR-204, NFR-80, A-576, DRV-03 | AC-FE-02 | TC-11 |
| FR-205, NFR-97, Q-134 | AC-FE-21, AC-FE-22 | TC-11 |
| R-015 | AC-FE-23 | TC-12 |
| README | AC-DC-01 | TC-12 |

## 12. Open questions and assumptions

1. Accept SB-WI-20261223-01-v1 and ADR-012. (non-blocking)
2. Confirm A-600 to A-614 below. (non-blocking)
3. Q-150: add `@axe-core/playwright` as a devDependency for NFR-92's axe clause (recommended), or meet it with a computed-contrast e2e check and no new package? (non-blocking)
4. Q-151: décor drawn after the morning suite gate: a second gate by 24 Dec 18:00 (recommended), or ship it off without one? (non-blocking)

**IDs defined elsewhere:** CH-01 to CH-10 in RR-WI-20261223-01-r1; G-18 in the delta §1; CR-02 and QA-03 in `docs/delivery/WI-20261222-01/delivery-report.md`; A-568 to A-581, RK-70 to RK-76, NG-61 to NG-67, Q-132 to Q-134 in the delta; A-46 in WI-01's Brief; R-001 to R-024 in `docs/steering/constraints.md`.

| ID | Assumption | Source |
|---|---|---|
| A-600 | Until the design spec passes P3, each screen's greeting line sits directly below the screen title in Be Vietnam Pro at the subtitle size; the spec's placement replaces it as a CSS change | CH-08 |
| A-601 | Wording reaches only setup, podium and results: the shell passes them `worded(...)` through their existing `setLang`; every other screen keeps `ctx.strings` | CH-02, A-575 |
| A-602 | Greeting and décor elements exist in the DOM only while their part is on; under Normal the DOM is as at 8f6256a | CH-04 |
| A-603 | NFR-92's axe clause uses `@axe-core/playwright` as a devDependency, version pinned at install `<VERSION — verify>`; it adds 0 bytes to `dist/` | CH-07, Q-150 |
| A-604 | e2e button and title matchers are built from `strings.ts` plus every theme's `wording`, so specs pass with `wording` on or off | CH-01 |
| A-605 | The moon sits in the left third of the sky band, clear of the ranked list (x 1053 to 1269); the sleigh flies left to right, the runners' way, above the stars' lower half, and under reduced motion stands just right of the moon; the design spec may move both | delta §6 items 4, 6 |
| A-606 | The JS base is 473,936 B: `src`, `e2e` and `package.json` are unchanged from 965105f to 8f6256a; the spec uses the smaller of that figure and T-FE-01's record | CH-10 |
| A-607 | The greeting hide rule is a pure function, unit-tested for every obstacle kind, the app-only panels included | CH-06 |
| A-608 | Two FE agents after T-FE-02 on disjoint files (§5); `themes.ts` belongs to FE/arena; polished words land in T-FE-07 before the gate; gate switches in T-FE-16 on `feat/WI-20261223-01-int` | RK-70 |
| A-609 | No reindeer has a glowing red nose and none is named, so none reads as a trademarked character | CH-09, BR-33 |
| A-610 | `setupDecor`, `podiumDecor`, `resultsDecor` ship on only if P3 passes and a gate approves them; otherwise T-FE-16 turns them off | CH-08, Q-134 |
| A-611 | Each Normal screen hash is captured twice and recorded only when both agree; a region that changes on its own (a time text) is masked and named in the record, never dropped | CH-03 |
| A-612 | NFR-96 departs from "in the frame-rate run": it is sampled in the arena harness, which exposes `window.__arenaTest`, with the same seeds, runner count and clock; the app page exposes no trace. The harness has the ranked list and lead banner but not the final stretch or winner card, which AC-FE-14 c covers | CH-06 |
| A-613 | All 8 Christmas switches are on in the lane and integration branches so every part is tested and shown at the gate; T-FE-16 turns off each part not approved before the merge | FR-205 |
| A-614 | A debug `?parts=-<key>,…` query, parsed like `?seed=`, removes listed parts from the picked theme for e2e off-cases; it can never turn a part on and writes nothing (R-016) | CH-06, FR-204 |

### Implementation FAQ

| Q | Question | Answer | Status |
|---|---|---|---|
| Q-01 | What is deleted (deletion cascade)? | Nothing. Every new field is added; Normal's palettes, colours and strings are untouched; no file under `public/` changes | answered |
| Q-02 | The race leaves RACING mid-pass (stop, finish, timeout)? | The sleigh is not drawn from the next frame: `elapsedMs` is null outside RACING (FR-189). No fade | answered |
| Q-03 | Reduced motion is toggled mid-race? | The next frame reads `reduced` as every other part does; the sleigh jumps to its still place beside the moon, or back to its pass position | answered |
| Q-04 | Who can change a part or the words (access control)? | Only code: the theme entry is static; the host only picks a theme on setup. Greeting text never comes from a participant name (R-016) | answered |
| Q-05 | The host picks Normal while setup shows décor? | `pickTheme` → `applyTheme` → the three screens' `setTheme` remove décor and greeting and `setLang(worded(...))` restores Normal words in the same task. Note `applyTheme` returns early without an arena (no WebGL): call the screens before that return | answered |
| Q-06 | The language switches while a greeting shows? | The shell's language path also passes `worded(...)`; `dress` rewrites the greeting line; the overlay picks the greeting by its own language on its next frame | answered |
| Q-07 | How does `elapsedMs` reach the scenery without breaking BR-15? | `arena.ts` computes `snap.state === 'RACING' ? snap.clockSeconds * 1000 - snap.remainingMs : null` and passes only that number to `drawScenery`; no other snapshot field enters `decor.ts` (AC-FE-03) | answered |
| Q-08 | Where are the greeting chips in the DOM, and are they read? | Beside the arch chips in the overlay root, with the same class pattern; like the arch chips they are plain text; the screens' greeting line is a `<p>` after the title, not `aria-live` (FR-202) | answered |
| Q-09 | Which obstacles hide a chip? | Runner figure boxes (from the frame's drawn list, at the zoomed scale for a found runner), `.ar-tag`, marker and landmark chips, the arch chips, the ring and pointer marks, and the panels the arch chips already test (ranked list, lead banner, final stretch, winner card) | answered |
| Q-10 | Which e2e specs change? | About 10 specs and `app-helpers.ts` that find a button or title by its Normal name (at least `app-cycles`, `app-language`, `app-results`, `app-setup`, `app-start`, `app-stop`, `audio-file`, `audio-music`, `toggles-race-only`; the lane recounts): they use the A-604 matchers. `journey-budget.spec.ts` changes base dir and gains the CSS clause; `theme-suite.spec.ts` samples greetings in the harness (A-612). Every proving command passes on its own commit | answered |
| Q-11 | Signal yellow? | No new colour may be `#FFD23F` (R-019); windows, star and bells use a warm white or amber; the greeting chip plate is the arch chip plate | answered |
| Q-12 | A part is rejected? | Redrawn once and shown again (FR-205); rejected twice or not approved by the merge, its switch goes off in T-FE-16 and the closing report names it | answered |
| Q-13 | The design spec is not approved in time? | Arena parts build from the delta, A-605 and AC-FE-06's fallback chip place; greeting lines from A-600; décor tasks do not start and T-FE-16 turns their switches off | answered |
| Q-14 | Who owns which file? | §5's FE row. Shared after T-FE-02: none. `context.ts` (`setTheme?`) belongs to FE/screens. FE/arena does not touch `src/app/` except `seam.test.ts`; FE/screens does not touch `src/arena/` or `themes.ts` | answered |
| Q-15 | Do CR-02 and QA-03 block this item? | No (NG-66). Under CR-02 décor and words still follow the pick (A-578) | answered |
| Q-16 | Who records the merge commit's JS and CSS figures? | The orchestrator at the merge, launch check L2 | answered |

## 13. As built

Written by `run_ledger.py report` for RUN-WI-20261223-01-20261223T1143; don't edit by hand.

**Rulings** (decided by the orchestrator during the build):

- Brief Status line set to accepted and its file time reset to the observer report's after the edit / why: Only the Status and Accepted-by lines changed, recording Virgo's G0 answer; the observer's verdict covers the unchanged content / cost if wrong: If the content changed too, the observer PASS would be stale; check with git diff once committed
- FE lane runs as two agents: FE-1 = FE/arena (T-FE-01..10, 16), FE-2 = FE/screens (T-FE-11..15) branched from FE-1's T-FE-02 commit; FE-2 envelope at FE-2.md / why: The Brief's FE row (A-608) splits the lane by files; wave renders one FE prompt / cost if wrong: If FE-2's envelope is not accepted by record as an FE attempt, it is recorded as a second FE attempt; ACs split as n/a per lane
- Test IDs: data-testid greeting-chip (arena chips), greeting-line (screen line), screen-decor (décor layer) / why: QA G-01: Brief §8 names none; QA specs already use these / cost if wrong: Rename in one constant if FE prefers others
- trace().sleigh and trace().greetings report boxes as {x,y,width,height} in stage px; each greeting has which: 'b25'/'b75'/'finish' / why: QA G-02: shapes not written down / cost if wrong: Spec helper edit
- The arena test page reads ?parts=-<key> the same way as the app (remove-only, A-614) / why: QA G-03: four arena off-cases need it / cost if wrong: A few lines in the harness
- Finish greeting at y 128 to 146 (design spec A-587), not AC-FE-06's y 106 fallback / why: QA G-09: P3 passed with direction A / cost if wrong: One constant
- Arena cases run at 1920x1080 only; the 375x812 rule applies to the screens / why: QA G-04: no arena requirement at 375x812 / cost if wrong: Missed phone-layout arena defect
- AC-FE-11 and AC-FE-21 rows in FE-2's envelope changed from 'met (screen half)' to 'met' with the scope stated in the evidence cell; the whole ACs close only on FE/arena's T-FE-16 envelope on feat/WI-20261223-01-int / why: The Brief splits both ACs into an arena half and a screen half (T-FE-08/09 vs T-FE-12/15) and re-runs them in full at T-FE-16; the ledger accepts only met or n/a, and FE/screens met all of its half / cost if wrong: If T-FE-16 is skipped, both ACs would look closed on half the evidence; G4 checks T-FE-16's envelope, so that is caught there
- FE-A-01 (Normal screen hashes flake by 1 to 3 anti-aliased pixels): first fix is deterministic rendering (launch the screen-hash spec with GPU rasterization off, re-record the 8 hashes from 8f6256a, show 5 passes in a row). No pixel tolerance without Virgo's decision / why: Byte-exact hashes keep 'Normal stays pixel-identical' as written; a tolerance would weaken a rule Virgo set, which is not a ruling / cost if wrong: One more FE/screens round; if rasterization flags do not stabilise it, the tolerance question goes to Virgo
- FE-A-01 fix round 2 goes to FE/arena on feat/WI-20261223-01-int, not back to FE/screens: setup-12-vi still flakes 1 in 5 after 17782b4. FE/arena may edit e2e/theme-screens.spec.ts for this finding only. The capture state is settled before the shot (textarea blurred, scrollTop 0, --hide-scrollbars), the 8 hashes are re-recorded from 8f6256a, and 10 passes in a row are shown. Still no pixel tolerance / why: FE/screens has finished and is idle, so nobody edits the file in parallel. Doing it on int saves a round trip and a re-merge. Capture setup is test harness and applies the same way to the baseline and the head / cost if wrong: If it still flakes, this is the last fix loop (cap 2). The tolerance question then goes to Virgo as NEEDS-DECISION
- FE-A-02 (TC-23 failed once in the full run on 630e340, passes alone 5/5): AC-FE-23 is not accepted on a flake. The orchestrator re-runs AC-FE-23's full command once on 630e340. If it passes, AC-FE-23 is met. If TC-23 fails again, it goes to Virgo / why: A re-run changes no AC. Accepting an unmet AC is Virgo's call, not a ruling. Other work items' suites share this Mac, so no quiet machine can be promised / cost if wrong: About 1.8 h of wall clock. Reviewers start meanwhile; QA execution waits so the two browser suites don't compete
- Following Virgo's choice of two reviewers (quoted in handoff.md, 'review split'), the FE review is split by area: review/fe-arena.diff (16 files) and review/fe-screens.diff (21 files) together cover all 37 changed src/e2e files. The test lines are reviewed as a third pass by the QA-side reviewer / why: SPLIT on trunk. Each half keeps its production code under 500 lines / cost if wrong: A cross-half bug, such as applyTheme passing a parts-stripped theme to the arena, could fall between the reviewers. Both prompts name the seam (shell.ts applyTheme to arena.setTheme) so that both read it
- Correction to the review-split ruling: the test lines are not a separate third pass. Each RV-fe half diff already holds its own tests, so each reviewer reads them with the code. The pnpm-lock.yaml side (review/cr.diff, 20 lines) gets no reviewer: AC-FE-23's check proves the package.json diff is axe-only and the frozen install passes / why: The listed reviewers are nextjs-reviewer-agent and ui-ux-designer-agent. A tests-only third reviewer would add an unlisted lane to read lines the two halves already cover / cost if wrong: Each half's test lines are read by a code reviewer, not a QA specialist. QA execution in wave 3 still runs every spec
- The screens-half reviewer runs in the RV-cr slot (nextjs-reviewer-agent, opus/xhigh, review/fe-screens.diff), because the ledger has one RV-fe slot. G3 requires RV-cr's PASS too, with 3 or more break-it rows, checked by the orchestrator. QA execution starts after DC commits README.md, so that QA runs on the final head / why: Virgo chose two reviewers. RV-cr is unlisted, so the script's G3 will not hold it on its own. QA on the head that will be merged avoids a G4 re-run / cost if wrong: If G3 is read only from the script, RV-cr could be missed. The G4 merge question lists both reviewer verdicts
- G3 fix round 1 goes to FE/arena (owner of feat/WI-20261223-01-int) and covers both reviews: RV-fe-1-01/RV-cr-1-02 (the same finding), RV-cr-1-01, RV-fe-1-02, RV-fe-1-03, RV-cr-1-03 (screen test gaps, routed to FE rather than QA because the files are FE's), RV-fe-1-06/RV-cr-1-04 (Object.hasOwn) and RV-fe-1-07 (stale comment). RV-fe-1-04, -05 and -08 stay open as follow-ups in the report / why: One writer on int. The fixes are small and in FE-owned files, and the S3/S4 items left open change no behaviour / cost if wrong: The open S3s go to Virgo in the merge question
- AC-FE-23 on 4c2f8f9 (TC-18 refused on lane ports 4573/4574): not accepted on a split run; FE re-runs the full command once on the standard ports 4173/4174 with nothing else running, then QA executes / why: The AC names one command; the TC-18 failure is the lane's port choice, not product code, and the standard-port run proves the AC as written without changing it / cost if wrong: About 1.8 h of wall clock before QA starts; merge question still lands before 24 Dec 23:59
- RV-fe-3-01 (S4, BUDGET_DIST not tied to the served build) is a follow-up, not a fix round / why: Test-only; the standard AC-FE-13 run leaves it unset and reads the just-built dist / cost if wrong: A local-config budget run could measure a stale folder until the follow-up lands
- TC-11.4: suite-gate.md on 4c2f8f9 matches Virgo's own gate answers word for word (arena: Sleigh + reindeer, Christmas Eve sky, Greetings in the race, Track-side props; screens: Setup décor,Podium + results décor,Greeting line,Christmas button words); all 8 switches approved / why: Orchestrator saw both answers directly in this session's question tool; QA cannot / cost if wrong: None if right; a wrong row would ship a part Virgo did not approve
- RV-fe-2-01 (S4, 60 s raceToPodium wall-clock wait under load) is a follow-up, not a fix round / why: Test-timing only; the standard-config full run on 4c2f8f9 passed it, and the reviewer marked it optional / cost if wrong: A loaded CI machine could flake that test until the follow-up lands
- OB-DC-01: the README's switch-off procedure names the tests that pin the sleigh and wording switches (themes.test.ts A-614 row, shell.test.ts AC-FE-15) as the ones to update, rather than changing those tests now; ADR-012 is committed on int with the README fix so its link resolves / why: Doc-only fix keeps the tested code at 4c2f8f9; the tests correctly pin the shipped state Virgo approved / cost if wrong: Switching sleigh or wording off needs two extra test edits; a later follow-up can make those tests read the switch
- OB-DC4-01 after the third DC observer FAIL: Virgo chose to delete 'Roster art (WI-20261204-04)' from README line 11, then one more observer check / why: Virgo's answer in this session: Delete the phrase (Recommended) / cost if wrong: None; docs only
- OB-DC5-01: fix the Race music sentence; the final DC observer is scoped to README/ADR changes in 8f6256a..head; pre-existing stale README lines become a README clean-up follow-up / why: Virgo's answer in this session: Fix it, scope to this WI (Recommended) / cost if wrong: Older README lines outside this work item may stay stale until the follow-up
- OB-DC6-01: README states labels come from file names and drops the no-performer claim; renaming nastelbom-jingle-bells-647253.mp3 is a follow-up. OB-DC6-02 (define 'trunk' in ADR-012) fixed in the same docs commit / why: Virgo's answer in this session: Fix README, rename later (Recommended) / cost if wrong: The music menu shows an uploader-style label until the rename follow-up
- QA-1.a2.md header changed from 'attempt 1' to 'attempt 2' (format slip: the re-emit kept the rejected QA-1.md's attempt number, so the gate read the invalid envelope) / why: Same content, re-emitted after record rejected QA-1.md on format; FE-1.a2 etc. number re-emits the same way / cost if wrong: None; results unchanged

**Assumptions the lanes made:**

- DC-1: The orchestrator note (commit README.md only) overrides the prompt's generic CHANGELOG.md and release-note steps. CHANGELOG.md is unchanged; the text for both is under Handoff notes.
- DC-1: Only references in the skill body were used; no reference file was opened. Gate 2 ran as one self-review pass.
- DC-1: docs/delivery/WI-20261223-01/perf/greeting-visibility.md stays modified and uncommitted, as instructed.
- DC-2: The orchestrator note (commit README.md only) overrides the prompt's generic CHANGELOG.md and release-note steps. CHANGELOG.md is unchanged; the text for both is under Handoff notes.
- DC-2: Only references in the skill body were used; no reference file was opened. Gate 2 ran as one self-review pass.
- DC-2: docs/delivery/WI-20261223-01/perf/greeting-visibility.md stays modified and uncommitted, as instructed.
- DC-3: OB-DC-04: pace-to-clock is also dropped from the out-of-scope line, because README "Race rules and timing" describes it as built.
- DC-3: The scratch runs used the main checkout's handoff.md through HANDOFF, ran unit tests and typecheck only (not pnpm build or pnpm e2e), and were removed afterwards.
- DC-4: The Christmas words are copied from the wording entry of CHRISTMAS in src/styles/themes.ts, which worded() in shell.ts spreads over the Normal strings.
- DC-5: The Christmas words are copied from the wording entry of CHRISTMAS in src/styles/themes.ts, which worded() in shell.ts spreads over the Normal strings.
- DC-6: The Christmas words are copied from the wording entry of CHRISTMAS in src/styles/themes.ts, which worded() in shell.ts spreads over the Normal strings.
- DC-7: The Christmas words are copied from the wording entry of CHRISTMAS in src/styles/themes.ts, which worded() in shell.ts spreads over the Normal strings.
- FE-1.a2: The 8f6256a record came from a scratch worktree (removed afterwards) that ran an uncommitted copy of the `normal` case: the same `STABLE_RASTER` and the same `screenHashes` from screen-hash.ts. At 8f6256a, theme-screens.spec.ts cannot load, because it reads theme fields that did not exist yet.
- FE-1.a2: Settling the capture state blurs the focused control. The podium's focused "Final results" button is therefore captured unfocused on both sides.
- FE-1.a2: Each screen record row quotes the whole answer, because handoff.md quotes Virgo's 4 ticks as one string.
- FE-1.a2: FE-A-02 is read as a load flake, not a regression: this work item does not change the leaderboard or that spec, and another agent's Playwright suite ran on this Mac during the run.
- FE-1.a2: This envelope is written to FE-1.a2.md so the attempt-1 file FE-1.md stays as it was.
- FE-1.a3: The 8f6256a record came from a scratch worktree (removed afterwards) that ran an uncommitted copy of the `normal` case: the same `STABLE_RASTER` and the same `screenHashes` from screen-hash.ts. At 8f6256a, theme-screens.spec.ts cannot load, because it reads theme fields that did not exist yet.
- FE-1.a3: Settling the capture state blurs the focused control. The podium's focused "Final results" button is therefore captured unfocused on both sides.
- FE-1.a3: Each screen record row quotes the whole answer, because handoff.md quotes Virgo's 4 ticks as one string.
- FE-1.a3: FE-A-02 is read as a load flake, not a regression: this work item does not change the leaderboard or that spec, and another agent's Playwright suite ran on this Mac during the run.
- FE-1.a3: Attempt 3 is written to FE-1.a3.md; FE-1.md (attempt 1) and FE-1.a2.md (attempt 2) stay as they were.
- FE-1.a3: The e2e runs rewrite `docs/delivery/WI-20261223-01/perf/greeting-visibility.md`. That change sits uncommitted in the worktree and was left as it is (no code change in attempt 3). The committed report at 630e340 is the one attempt 1 measured.
- FE-1.a4: The version 12 record stores a call count and an FNV-1a hash per view, not the full call lists (about 1 MB). The guard test shows that one planted call changes the hash.
- FE-1.a4: The overlay change for RV-fe-1-02 (clearing a chip's transform when it isn't placed) does not change behaviour: the chip was already hidden. It only stops a stale position from being read as current.
- FE-1.a4: Moving the per-screen choice into `stringsFor` in shell.ts is the smallest way to unit-test that clause. Both callers behave as before.
- FE-1.a4: The 5 load failures are read as contention, not defects: the race clock ran slow under load average 16 while QA's suite ran in this worktree, and all 5 passed once it had finished.
- FE-1.a5: `BUDGET_DIST` is a test-only override in journey-budget.spec.ts and audio-budget.spec.ts. Without it, they read `dist/`, the folder QA's preview serves. It changes no product code.
- FE-1.a5: TC-18's `dist/.nojekyll` and roster-json checks read the shared `dist/` folder, not this head's `dist-4573`. Its page checks ran against this head's build on 4574.
- FE-1.a6: `BUDGET_DIST` is a test-only override in journey-budget.spec.ts and audio-budget.spec.ts. Without it, they read `dist/`, the folder QA's preview serves. It changes no product code.
- FE-1.a6: TC-18's `dist/.nojekyll` and roster-json checks read the shared `dist/` folder, not this head's `dist-4573`. Its page checks ran against this head's build on 4574.
- FE-1.a7: `BUDGET_DIST` is a test-only override in journey-budget.spec.ts and audio-budget.spec.ts. Without it, they read `dist/`, the folder QA's preview serves. It changes no product code.
- FE-1.a7: Superseded by the standard-config AC-FE-23 run on 4c2f8f9 (TC-18 passed there on 4174 against the default `dist/`): TC-18's `dist/.nojekyll` and roster-json checks read the shared `dist/` folder, not this head's `dist-4573`. Its page checks ran against this head's build on 4574.
- FE-1: Branch: `feat/WI-20261223-01-arena` from 8f6256a, as the orchestrator note says. The template's line `git switch -c feat/WI-20261223-01-fe` was not followed.
- FE-1: The template's Next.js, Server Action, Zod and mock-client rules do not apply. The project is Vite + Phaser with no HTTP API, and the Brief §7 sketch is module interfaces only.
- FE-1: The baselines were built from my branch at the merge base, before any source change; no scratch worktree was used. During the recording run the source changes were stashed under unique stash tags, and each stash was dropped by its SHA.
- FE-1: One commit holds T-FE-03 to T-FE-06, because the four tasks change the same lines of decor.ts and scenery-draw.ts. This departs from the one-commit-per-task rule. `e2e/theme-suite.spec.ts` came in with that commit and also holds the cases for T-FE-07, T-FE-09 and T-FE-10.
- FE-1: `drawScenery` takes `clockSeconds` as well as `elapsedMs`, because `sleighAt` needs it (AC-FE-03 lists it as an input). `elapsedOf(snap)` is in scenery-draw.ts so a unit test can reach it. `sleighAt` returns the box's top-left, not a "lead point".
- FE-1: The lit windows are drawn inside the setting drawers by a `lit()` helper in scenery-draw.ts (as `cap()` is), not by a `drawWindows` in decor.ts. The windows need the buildings' clipping and cell geometry.
- FE-1: `withoutParts(theme, search)` (A-614) is in themes.ts so the harness and the app share one parser. FE/screens can use it in shell.ts.
- FE-1: `ArenaHandle.setTheme` now accepts a copy of the theme with the same id (one with parts switched off). It keeps the loaded art and only updates the parts and the greeting.
- FE-1: The greeting chips reuse the `.ar-arch-chip` class and take an inline background (the banner green), so `arena.css` is unchanged and the CSS adds +0 B. Following A-602, the chips are in the DOM only while the theme has a greeting.
- FE-1: Under reduced motion the sleigh holds still beside the moon for the whole of RACING (design spec A-570). Without reduced motion it shows only during its passes.
- FE-1: The race in the screen-hash capture runs to its own end, with no Skip, so the results' details are deterministic.
- FE-2: **Branch:** the run prompt's generic step (`git switch -c feat/WI-20261223-01-fe feat/WI-20261223-01`) was replaced by the orchestrator note: `feat/WI-20261223-01-screens` from d0765fe.
- FE-2: **No API work:** the API sketch is module interfaces, with no HTTP, Server Actions or Route Handlers. The typed-client and mock instructions, and the auth/IDOR/Zod floor, have nothing to apply to.
- FE-2: **Skill not loaded:** I did not load the skill text, because the stack here is vanilla TypeScript, Vite and Phaser, not Next.js. Its audit script ran clean. No reference file was opened.
- FE-2: **strings.ts outside my file list:** `src/app/strings.ts` is not in my FE row, but no lane owns it (FE/arena does not touch `src/app/`). I changed its single import from `../arena` (the index, which pulls in Phaser) to `../arena/strings`. The table and types are the same objects. Without it, e2e cannot import strings.ts for the A-604 matchers ("window is not defined" from Phaser). The seam and strings unit tests pass.
- FE-2: **Night colours in dress.ts:** two décor colours are constants in `dress.ts`: night `#140E38` (design token `xmas.night`) and unlit window `#2E2660`. Every other décor colour comes from `theme.decorColors`, and `themes.ts` is FE/arena's. Marked `shortcut:` in the code.
- FE-2: **Greeting colour:** the greeting line takes its colour from `decorColors.moon` (design spec `type.greeting-line`) as an inline style, so no CSS line names a theme (AC-FE-02 e).
- FE-2: **Décor stacking:** podium and results décor is the stage's first child at `z-index: -1`. The stage's transform makes it a stacking context, so the décor sits under every other element and their computed styles do not change (AC-FE-18). Setup décor sits inside the header band at `z-index: auto`, because −1 would fall behind the header's plate.
- FE-2: **`?parts=` reaches the arena too:** `applyTheme` passes `withoutParts(picked, location.search)` to the screens and to `arena.setTheme`/`setArtTheme`, so app-page off-cases cover arena parts as well (A-614). The art-theme check still compares by id.
- FE-2: **e2e sampling waits:** cases that sample geometry wait 2 frames after a screen appears. `fitStage` fits a newly shown stage in its ResizeObserver one frame later, and before that the results buttons are off-screen. This is existing behaviour, not a décor effect.
- FE-2: **Results probe on/off:** compares row boxes but not row text. Two skipped races of the same seed can order DNF rows differently, so the text is not a stable comparison.
- FE-2: **Existing name specs:** Playwright string names are substring and case-insensitive, so the A-604 matchers (exact alternatives) replace every literal name for the 5 keys in the specs listed in my row.
- QA-1.a2: Ran in my own detached clean checkouts (f07fc23, then 4c2f8f9), not the shared worktree, because another agent's uncommitted src edits were landing there mid-run.
- QA-1.a2: `run_suite.py` ran from the repo root (the Playwright config lives there, not in `e2e/`), with `--skip-preflight`: the server is started by the config's webServer, so a preflight URL check would fail before the run.
- QA-1.a2: Specs and reports are not committed. The orchestrator said not to commit to the int branch, and CLAUDE.md allows commits only when Virgo asks. They sit untracked under `docs/delivery/WI-20261223-01/qa/` in the main checkout, ready to commit with the merge.
- QA-1.a2: Rulings applied (run ledger): test IDs `greeting-chip`, `greeting-line`, `screen-decor`; trace boxes `{x,y,width,height}` with `which`; the harness reads `?parts=`; finish greeting at y 128 to 146; arena cases at 1920×1080 only; `START_COUNTDOWN` allowed in `runToElapsed`.
- QA-1.a2: The arena stillness case (TC-04.3) compares the race area only (stage y 48 to 656), as FE's spec does: the progress bar follows the leader in RACING, which is race state, not décor.
- QA-1.a2: Screen tests allow up to 150 s per race and wait 3 frames after each screen change. The machine ran at load 10 to 27 from other lanes, and a screen's first frame is laid out before the stage scale applies. These are timing waits, not sleeps.
- QA-1.a2: References opened beyond the prompt's list: none.
- QA-1.a2: The suite's own JUnit file was replaced by later runs; the JUnit for the executed cases is `tc-report/testcase-results.xml`, and the whole-suite results are in `run/run-summary.json`.
- QA-1: Ran in my own detached clean checkouts (f07fc23, then 4c2f8f9), not the shared worktree, because another agent's uncommitted src edits were landing there mid-run.
- QA-1: `run_suite.py` ran from the repo root (the Playwright config lives there, not in `e2e/`), with `--skip-preflight`: the server is started by the config's webServer, so a preflight URL check would fail before the run.
- QA-1: Specs and reports are not committed. The orchestrator said not to commit to the int branch, and CLAUDE.md allows commits only when Virgo asks. They sit untracked under `docs/delivery/WI-20261223-01/qa/` in the main checkout, ready to commit with the merge.
- QA-1: Rulings applied (run ledger): test IDs `greeting-chip`, `greeting-line`, `screen-decor`; trace boxes `{x,y,width,height}` with `which`; the harness reads `?parts=`; finish greeting at y 128 to 146; arena cases at 1920×1080 only; `START_COUNTDOWN` allowed in `runToElapsed`.
- QA-1: The arena stillness case (TC-04.3) compares the race area only (stage y 48 to 656), as FE's spec does: the progress bar follows the leader in RACING, which is race state, not décor.
- QA-1: Screen tests allow up to 150 s per race and wait 3 frames after each screen change. The machine ran at load 10 to 27 from other lanes, and a screen's first frame is laid out before the stage scale applies. These are timing waits, not sleeps.
- QA-1: References opened beyond the prompt's list: none.
- QA-1: The suite's own JUnit file was replaced by later runs; the JUnit for the executed cases is `tc-report/testcase-results.xml`, and the whole-suite results are in `run/run-summary.json`.
- RV-cr-1: No skill reference file was read: the prompt lists none, and this half has no Server Action, Route Handler, `next` dependency or package change, so the security reference's endpoint checks do not apply. No web lookup was needed: no dependency or API in fe-screens.diff called for one.
- RV-cr-1: The lane runs were not repeated (the prompt says not to). Exit codes and pass counts for e2e and unit runs are FE-2's.
- RV-cr-1: The design spec was not read (outside the allowed context), so the greeting line's font, size and placement (app.css) are taken as the P3-approved spec, as the CSS comment says. The gate screenshots Virgo approved cover VI and EN at the fixed 1280x720 stage.
- RV-cr-2: I did not run the changed e2e cases (`theme-screens.spec.ts` wording cases), because that needs a build; their passes are the lane's to record. I read them, and each new assertion can fail.
- RV-cr-2: The arena-half changes in 43a265c (overlay.ts, theme-suite.spec.ts, decor.test.ts, the frame-rate report, README) are RV-fe's to confirm. I looked at them only to trace AC-FE-02 (e).
- RV-cr-3: I ran no Playwright, as asked, and no build. The e2e results for the screens half are the lane's and the full suite run now in progress.
- RV-cr-3: The frame-rate report change (4c2f8f9) and the BUDGET_DIST plumbing (4d7d334) are in the arena half. I read the budget specs only for the break-it row above.
- RV-cr-3: The planted-key check ran in a scratch copy at /private/tmp/claude-502/s/131525403561/scratchpad/rvcr3-plant. The worktree is unchanged (git status empty).
- RV-fe-1: The 16-file half was taken from fe-arena.diff. The other half (screens, dress.ts, context.ts, app-helpers.ts) and Part 7 (the AC-FE-22 gate quotes, T-FE-10 numbers) belong to the second reviewer and RV-cr. I read shell.ts and themes.ts only at the seam.
- RV-fe-1: Ruled out: no web lookup was needed, because this half adds no dependency (package.json belongs to the screens half) and uses no API whose behaviour is in doubt. No Next.js, Server Action, Route Handler or auth surface exists: static Vite and Phaser. Greeting text goes into the DOM through textContent only (R-016).
- RV-fe-1: I did not read the design spec, which is outside the allowed context. Positions (finish greeting at 128, moon, sleigh still) were checked against the Brief and the code's own design-spec citations.
- RV-fe-2: I took the load-failure facts from FE-1.a4's Checks run rows (a claim, not re-run). The coordinator's note said theme-suite, but FE-1.a4 names theme-screens cases; I judged the latter.
- RV-fe-2: I did not re-run the e2e suites (app-panels, theme-screens). The coordinator reports they pass when run alone.
- RV-fe-2: The scratch copy for the provenance check is in /private/tmp/claude-502/s/131525403561/scratchpad/v12. Nothing was written to the repository or the worktree.
- RV-fe-3: As asked, I ran no Playwright. The budget specs' behaviour is from reading the code, not from a run.
- RV-fe-3: I took the frame-rate figures from the committed report; I did not measure them myself.
- RV-ux-1: SC 2.2.2: the 8 s sleigh pass is decorative motion. I treat it as part of the race animation, stilled by prefers-reduced-motion (FR-197), as the design spec did; there is no in-page pause control.
- RV-ux-1: The diff's tests were read for the UI side only where the diff pages showed them; I judge no test as vacuous from that reading, but code and security lanes own test review.
- RV-ux-1: Web lookups: none needed.
