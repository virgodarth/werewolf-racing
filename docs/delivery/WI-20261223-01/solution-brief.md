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
