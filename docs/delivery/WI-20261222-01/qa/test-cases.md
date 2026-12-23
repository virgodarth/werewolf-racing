# WI-20261222-01 test cases: Christmas outfits and landscape

Brief SB-WI-20261222-01-v1 · requirements version 12 delta (Epic-10, Stories 10.1 to 10.6, Task 10.a) · QA lane, Part 1 (design) · 2026-12-22

Written from the Brief's §7 to §9 and the delta; no build existed. Every Brief case keeps its ID (TC-01 to TC-11). Cases the stories need and the Brief lacks are TC-Q01 onward.

**How each case runs**

| Mark | Meaning |
|---|---|
| e2e | Playwright spec drafted in `qa/specs/` (moves to `e2e/` in Part 2) |
| lane | the FE lane's own proving command from the AC table, re-run by QA on the merged head; QA adds no second copy |
| cmd | a shell command (art checker, git, doc audit), no browser |
| manual | needs hardware or a person; the reason is given |

**Environment for every e2e case:** Chrome (`channel: 'chrome'`), the production build served by `vite preview` on `http://127.0.0.1:4173/` (the project's `playwright.config.ts`), `--trace=off` (FAQ Q-14). Default viewport 1280×720 unless a case says 1920×1080. No account: the game has no login. Test data: the generated names of `e2e/app-helpers.ts` `names(n)`; seeds as stated.

**Shared helpers in the drafts** (in `qa/specs/qa-theme-helpers.ts`): `canvasShot` hides every element but the canvas with a style tag, waits 3 frames, takes `page.screenshot({ clip })` of the canvas box and returns its sha256 and distinct-colour count (FAQ Q-09: not `toDataURL`, the WebGL buffer is not preserved). `stripRequests` records every `*.webp` request under `art/` with its time. In Part 2 the hash helper switches to FE's `e2e/scene-hash.ts` if that file holds the same method.

## 1. Brief cases

### TC-01: Christmas is picked by default and a new theme is data only

| | |
|---|---|
| Proves | AC-FE-01 (a, b, c), AC-FE-02 · Story 10.1 · FR-170, FR-171, FR-172, NFR-80 |
| Runs as | e2e (`qa-theme-picker.spec.ts`, "TC-01") for the picker; lane for the data clauses (`vitest … -t AC-FE-01` and the `git grep -il christmas` line) |
| Preconditions | fresh browser context; roster loads (`data-roster=ok`) |
| Steps | 1. Open the app, press Tiếp tục. 2. Read `#setup-theme`'s options and its selected value. 3. Go to the start line, set EN, New race back to Setup (`langFromStartLine`). 4. Read the options again. 5. Run AC-FE-01's command. |
| Expected | Step 2: options read exactly `Thường`, `Giáng Sinh` in list order, `Giáng Sinh` selected, label associated (`getByLabel` finds the select). Step 4: `Normal`, `Christmas`, `Christmas` still selected. Step 5: exit 0 (the third-entry test finds 3 picker options and a strip URL under its folder; zero `christmas` lines outside `themes.ts` and tests). |

### TC-02: Switching theme uses only the new theme's strips, with fallback

| | |
|---|---|
| Proves | AC-FE-03 a, b, d · Story 10.1 · FR-173, FR-174, FR-175, NFR-78, A-556 |
| Runs as | e2e (`qa-theme-art.spec.ts`, "TC-02") plus lane (`vitest … assets.test.ts residency.test.ts -t AC-FE-03`) |
| Preconditions / data | Routes: `**/art/themes/christmas/index.json` answers `["V001","V020"]`; `**/art/themes/christmas/V020/**` answers 404; `**/art/themes/christmas/V001/*.webp` answers the bytes of V001's normal strip (so the test does not depend on which sets are gated by Part 2). Console messages recorded from page load. |
| Steps | 1. Fresh load, Christmas default. 2. Wait until V002's normal idle strip has been requested. 3. Deal 40 names, go to the start line, race to the Podium. 4. New race; pick Normal; deal again; race to the Podium. |
| Expected | After step 1-3: V001's four strips requested only under `art/themes/christmas/V001/`; V020's four tried under the theme folder, then requested under `art/sprites/V020/`; V002 requested only under `art/sprites/V002/`; `index.json` requested once. Console holds exactly one `arena: role V020 theme christmas uses normal (failed)` and exactly one `arena: role V002 theme christmas uses normal (unlisted)` per load. After step 4: every strip requested from the pick onward is under `art/sprites/`; none under `art/themes/`. |

### TC-03: Normal draws exactly as before

| | |
|---|---|
| Proves | AC-FE-04 (a, b), AC-FE-09 · Story 10.4 · FR-186, A-559, DRV-01 |
| Runs as | lane: `vitest … themes.test.ts -t AC-FE-04`, `playwright test e2e/theme-landscape.spec.ts -g normal`, AC-FE-09's grep and `vitest … scenery-draw.test.ts -t AC-FE-09` |
| Preconditions | `docs/delivery/WI-20261222-01/normal-scene-hashes.json` recorded at the merge base (T-FE-01) on this Mac and this Chrome |
| Steps | Run the four commands on the merged head. |
| Expected | Each exits 0: 7 hashes equal the merge base's, each capture has ≥ 8 distinct colours; no `COLOR.road` in `arena.ts`; the finish line uses `COLOR.signal` under every theme. |
| Note | QA does not draft a second hash spec: two specs hashing the same 7 views would only disagree on method. QA reads FE's spec in Part 2 and checks it hides the overlay and clips to the canvas box. |

### TC-04: Christmas dresses the landscape and each part can fall back alone

| | |
|---|---|
| Proves | AC-FE-05, AC-FE-06, AC-FE-14, AC-FE-15, AC-FE-26 · Stories 10.4, 10.5 · FR-182 to FR-184, FR-187 |
| Runs as | lane (`vitest … decor.test.ts -t AC-FE-05`, `-t AC-FE-06` with `themes.test.ts`, `-t AC-FE-15`, `themes.test.ts -t AC-FE-26`, `theme-landscape.spec.ts -g gate` plus the count of 14 PNGs) and e2e (`qa-theme-landscape.spec.ts`, "TC-04": the app draws the Christmas scene by default) |
| Steps | 1. Run the lane commands. 2. e2e: open the app, deal 40, go to the start line, capture the canvas; New race, pick Normal, deal, go to the start line, capture again. |
| Expected | 1: every command exits 0; `art/work/landscape-gate/` holds 14 PNGs. 2: the arena root's `data-scene-theme` reads `christmas`, then `normal`; the two captures differ (hash not equal), each with ≥ 8 colours. |
| Not automated | whether the scene *looks* snowy and festive: that is Virgo's landscape gate (FR-187), recorded in `landscape-gate.md`. |

### TC-05: Snow falls, and stands still under reduced motion

| | |
|---|---|
| Proves | AC-FE-07, AC-FE-10 · Story 10.6 · FR-185, NFR-86 |
| Runs as | lane (`vitest … decor.test.ts -t AC-FE-07` and the `grep` for `Math.random`/`Date.now`/`performance.now` in `decor.ts`) and e2e (`qa-theme-landscape.spec.ts`, "TC-05") |
| Preconditions | Christmas (default); app at the start line (flow `Ready`, every runner on the line), 40 names, seed 7 |
| Steps | 1. Reduced motion off: capture the canvas, wait 1 s, capture again. 2. New context with reduced motion on: same two captures. |
| Expected | 1: hashes differ (flakes moved). 2: hashes equal; each capture ≥ 8 distinct colours. Lane: 180 to 220 flakes, pure function, still under reduced motion, no clock or randomness in `decor.ts`. |

### TC-06: Tags stand apart from the night sky

| | |
|---|---|
| Proves | AC-FE-08 (a, b) · Story 10.4 · FR-188, NFR-85 |
| Runs as | lane (`vitest … journey-contrast.test.ts`, `scenery-draw.test.ts arena-ring.test.ts -t AC-FE-08`, `journey-tags.spec.ts -g rim`) and e2e (`qa-theme-tags.spec.ts`, "TC-06") |
| Steps | e2e: under Christmas deal 40, go to the start line, start the race; read the arena root and the computed outline of the first visible `.ar-tag`, the landmark/marker chip and a find-list row. |
| Expected | Arena root has `data-rim`; each element's computed `outline` (or `box-shadow` if FE draws it so; see Gaps G-05) is 1 px `rgb(201, 195, 238)`. Lane: plate at 92% or rim ≥ 3:1 on every Christmas colour; white text ≥ 4.5:1. |

### TC-07: The theme never changes the winner, and the budgets hold

| | |
|---|---|
| Proves | AC-FE-11 (a, b), AC-FE-12 · Story 10.1 · BR-29, NFR-82, NFR-83, NFR-84 |
| Runs as | lane (`vitest run src/app/seam.test.ts`, `journey-fairness.spec.ts`, `journey-budget.spec.ts`, `audio-budget.spec.ts`) and e2e (`qa-theme-fairness.spec.ts`, "TC-07"): an independent check on the harness's `?theme=` |
| Data | seeds 1, 2, 3; 200 runners; 30 s clock; Playwright's paused clock; frozen snapshots; `log=1` |
| Expected | For each seed the call log and step hashes under `theme=normal` and `theme=christmas` are identical, and the race reached FINISHED with no error event. Budget: gzipped JS ≤ recorded base + 10,240 B; no image added under `public/` or `src/` outside `public/art/themes/<theme>/<id>/`; audio budget passes. |

### TC-08: 200 runners keep their frame rate under Christmas with snow

| | |
|---|---|
| Proves | AC-FE-13 · Story 10.6 · NFR-79 |
| Runs as | manual: needs the reference MacBook Pro M4 Pro, headed Chrome with the GPU, on mains power; headless SwiftShader numbers mean nothing here |
| Steps | `PERF=1 PERF_REPORT=docs/delivery/WI-20261222-01/perf/frame-rate-christmas.md pnpm exec playwright test e2e/app-perf.spec.ts --headed` |
| Expected | exit 0; the report shows 3 seeds, each median ≥ 55 fps and 1% low ≥ 45 fps, theme `christmas`, decorations and snow on. |

### TC-09: Only gated sets ship, and the normal sets are untouched

| | |
|---|---|
| Proves | AC-FE-24, AC-FE-25 · Stories 10.2, 10.3 · FR-179 to FR-181, NFR-76, NFR-77, NFR-81, R-005, R-013 |
| Runs as | cmd: AC-FE-24's and AC-FE-25's commands verbatim, on the merged head |
| Expected | Each exits 0. Additionally QA checks by hand that every gate row's quote in `art/themes/christmas/gates.md` is a message of Virgo's in `handoff.md` (R-007: a quote the lane wrote itself is not approval). |

### TC-10: The art tools and the shipped sets pass their checks

| | |
|---|---|
| Proves | AC-FE-20, AC-FE-21, AC-FE-22, AC-FE-23, AC-FE-24 · Stories 10.2, 10.3, Task 10.a · FR-176 to FR-178, BR-30 |
| Runs as | cmd: the four `--self-test` runs, then `check_sprites.py` and `theme_gates.py --check`, `--check-sheets`, `--check-hats` over `public/art/themes/christmas`; `--expect outfits` and `--expect hats` over staging plus public |
| Expected | Each exits 0; the self-test of `theme_gates.py` includes the row whose quote is absent and fails it. |
| Not automated | BR-30 (no copied publisher art, no reference-sheet character) and "keeps face, build, species, colours, prop" (FR-176): judged by Virgo at the gates on the contact sheets. |

### TC-11: The whole suite and the documents

| | |
|---|---|
| Proves | AC-FE-16, AC-DC-01, AC-DC-02 · R-015 |
| Runs as | cmd: AC-FE-16's chain, then `run_suite.py e2e --base-url http://localhost:4173/ --rerun-failed 1`, then AC-DC-01's and AC-DC-02's commands |
| Expected | every command exits 0; `package.json`, `pnpm-lock.yaml`, `src/engine/` unchanged against the merge base. |

## 2. Added cases (TC-Qnn)

| ID | Proves | Runs as | Preconditions / data | Steps | Expected |
|---|---|---|---|---|---|
| TC-Q01 | AC-FE-02 "after a reload" · FR-171, NG-58, R-016 | e2e | fresh load | Pick Normal on Setup; reload; press Tiếp tục | `#setup-theme` reads `Giáng Sinh`; `localStorage` and `sessionStorage` are empty and the URL has no theme parameter before and after the pick |
| TC-Q02 | AC-FE-02 "survives Race again and New race" · FR-170 | e2e | 3 names, 30 s | Pick Normal; deal; race to the Podium; Đua lại; race to the Podium again; Cuộc đua mới to Setup | the second race's arena root reads `data-scene-theme=normal`; back on Setup the select reads `Thường` |
| TC-Q03 | AC-FE-02 "locked from Start the race until the result" · FR-170 | lane (`options.test.ts`: `set({ theme })` ignored while locked) + e2e (the picker is not reachable while racing) | 3 names | Pick Normal; deal; start the race; while flow is `Racing`, look for `#setup-theme` | while racing `#setup-theme` is not visible; after the race, Setup shows `Thường` (the pick held) |
| TC-Q04 | AC-FE-02 layout · R-010, A-541, A-542 | e2e | VI then EN; 1280×720 and 1920×1080 | On Setup read the row order and run the clipped-text probe of `app-language.spec.ts` on the setup screen | `#setup-theme`'s row follows the music row in DOM order and is a different row (its top is below the music select's bottom); 0 clipped, overflowing or ellipsed strings in each of the 4 runs |
| TC-Q05 | AC-FE-03 a "a missing index lists no role" · A-556 | e2e | `index.json` answers 404 | Fresh load; wait for strips | no request under `art/themes/christmas/<id>/`; every role's strips requested under `art/sprites/`; 195 `uses normal (unlisted)` lines, one per role |
| TC-Q06 | AC-FE-03 a "bad index" | e2e | `index.json` answers, in turn, `{"V001":1}`, `not json`, `[42]` | as TC-Q05 for each | as TC-Q05; no uncaught page error |
| TC-Q07 | AC-FE-03 a "then the placeholder" · FR-174, FR-31 | e2e | index lists `V001`; both `art/themes/christmas/V001/**` and `art/sprites/V001/**` answer 404 | Fresh load; wait | one `arena: role V001 theme christmas uses placeholder (failed)` line; no uncaught page error |
| TC-Q08 | AC-FE-03 b · FAQ Q-02 (pick while the last pick loads; same pick twice) | e2e (+ lane unit: two switches leave strips resident) | strip answers delayed 1.5 s | Fresh load; at once pick Normal, then Christmas, then Christmas again; deal 40; to the start line | requests after the last pick: index once more, strips under the Christmas rules; picking the already-picked theme adds 0 requests; Reveal shows no art-progress line once the strips are in; no page error |
| TC-Q09 | AC-FE-03 c · FR-173 (find list and podium follow the theme) | e2e | index lists all 195 ids; theme strips answer with the normal strip bytes | Deal 40; at the start line type `Người chạy 00` in the find box; read the first result's `.ar-find-sprite` `background-image`; race to the Podium | the sprite URL is under `art/themes/christmas/`; the podium canvas has `data-source=role` and no strip under `art/sprites/` is requested from the start line on |
| TC-Q10 | AC-FE-03 f | e2e | fresh load | Read arena root's `data-scene-theme` at the first start line; New race, pick Normal, deal, start line, read again | `christmas`, then `normal` |
| TC-Q11 | AC-FE-03 d, e · NFR-78, NFR-17 | e2e | CDP throttle 50 Mbps down, 20 ms latency (G-03); default index from the build | (e) Fresh load; wait 30 s on Setup; deal; time until the art-progress line is gone. (d) Then New race; pick Normal; time from the pick to the last strip response; count strip requests per load | (e) ≤ 10 s; (d) ≤ 10 s; each load ≤ 780 + 4 × (fallback roles) strip requests; after the Normal pick, 0 requests under `art/themes/` |
| TC-Q12 | AC-FE-08 a "under Normal none does" | e2e | pick Normal | Deal; start; read arena root and tag outline | no `data-rim`; tag outline width 0 / style none |
| TC-Q13 | FR-185 "snow moves" in the app | covered inside TC-05 step 1 | | | |
| TC-Q14 | FR-179 · AC-FE-25 at run time | e2e | Christmas, one full race | record every request | none to `concept-sheets`, `art/work/` or `sheet.webp` |
| TC-Q15 | AC-FE-03 a "for a theme other than Normal" | e2e | fresh load, pick Normal before the deal | record requests after the pick | `index.json` not requested again; no `art/themes/` request after the pick |
| TC-Q16 | Q-03 "no URL parameter for the app" | e2e | open `/?theme=normal` | read the select and the arena root | select reads `Giáng Sinh`; scene theme `christmas` |
| TC-Q17 | §8 Empty state · AC-FE-01 a ("zero or two defaults fails") | lane (`themes.test.ts -t AC-FE-01`) | | | exit 0; the test names both failure shapes |
| TC-Q18 | Keyboard and accessible name · R-010, WCAG 2.2 SC 2.1.1, 4.1.2 | e2e | VI | Focus the music select; Tab | focus lands on `#setup-theme`; it has a non-empty accessible name from its label. Arrow keys are not asserted: macOS Chrome opens a native select's popup on ArrowDown |
| TC-Q19 | §8 Error state "nothing shows on screen" · FR-174 | e2e (inside TC-02) | as TC-02 | at the start line, look for alerts or badges | no `role=alert`, no `.badge` about art on Reveal or the arena; only console lines |
| TC-Q20 | BR-29 in the app (not only the harness) | e2e | `?seed=11`, the same 40 names, Normal then Christmas, each in a fresh context, Skip to results | read the Results standings text | the two standings lists are identical |

## 3. Coverage per AC

| AC | Cases | Count |
|---|---|---|
| AC-FE-01 | TC-01, TC-Q17 | 2 |
| AC-FE-02 | TC-01, TC-Q01, TC-Q02, TC-Q03, TC-Q04, TC-Q16, TC-Q18 | 7 |
| AC-FE-03 | TC-02, TC-Q05, TC-Q06, TC-Q07, TC-Q08, TC-Q09, TC-Q10, TC-Q11, TC-Q15, TC-Q19 | 10 |
| AC-FE-04 | TC-03 | 1 |
| AC-FE-05 | TC-04 | 1 |
| AC-FE-06 | TC-04 | 1 |
| AC-FE-07 | TC-05 | 1 |
| AC-FE-08 | TC-06, TC-Q12 | 2 |
| AC-FE-09 | TC-03 | 1 |
| AC-FE-10 | TC-05 | 1 |
| AC-FE-11 | TC-07, TC-Q20 | 2 |
| AC-FE-12 | TC-07 | 1 |
| AC-FE-13 | TC-08 | 1 |
| AC-FE-14 | TC-04 | 1 |
| AC-FE-15 | TC-04 | 1 |
| AC-FE-16 | TC-11 | 1 |
| AC-FE-20 | TC-10 | 1 |
| AC-FE-21 | TC-10 | 1 |
| AC-FE-22 | TC-10 | 1 |
| AC-FE-23 | TC-10 | 1 |
| AC-FE-24 | TC-09, TC-10 | 2 |
| AC-FE-25 | TC-09, TC-Q14 | 2 |
| AC-FE-26 | TC-04 | 1 |
| AC-DC-01 | TC-11 | 1 |
| AC-DC-02 | TC-11 | 1 |

Stories: 10.1 → TC-01, 02, 07, Q01 to Q11, Q15 to Q20; 10.2 and 10.3 → TC-09, TC-10; 10.4 → TC-03, 04, 06, Q12; 10.5 → TC-04; 10.6 → TC-05, TC-08; Task 10.a → TC-10 (AC-FE-21).

## 4. Gaps

| ID | Gap | Why it can't become an expected result yet |
|---|---|---|
| G-01 | FR-176 "keeps face, build, species, identity colours and signature prop", BR-30 "copies no publisher illustration" | judgement on art; no check exists. Covered only by Virgo's gates (FR-180). Accepted as manual, not a defect |
| G-02 | "strips are ready" (AC-FE-03 d, e) | the app exposes no ready signal. The drafts use: (e) the Reveal's `.art-progress` line gone; (d) the last strip response received (decode not seen). FE could expose one attribute; otherwise these proxies stand |
| G-03 | "throttled to 50 Mbps" (AC-FE-03 d, e) | no latency or upload figure given; the drafts use CDP `Network.emulateNetworkConditions` at 50 Mbps down, 20 Mbps up, 20 ms latency. Needs confirming by whoever owns NFR-78 |
| G-04 | AC-FE-02 "locked from Start the race until the result" | Setup is not on screen during a race, so the lock has no visible form; only `options.test.ts` proves it. TC-Q03 checks the picker is unreachable |
| G-05 | AC-FE-08 a "1 px `#C9C3EE` outline" | does not say CSS `outline`, `border` or `box-shadow`; a border would shift layout. The draft accepts `outline` or an inset `box-shadow` of 1 px in that colour. FE to name which |
| G-06 | AC-FE-08 a canvas rim on marker posts, arch board, ring edge | only on a graphics stub (lane); no pixel check in the browser. Fine as stated, noted so nobody reads TC-06's e2e as covering it |
| G-07 | NFR-79 phone clause (≥ 30 fps on an iPhone Virgo names) | no iPhone named; the delta itself says it is unproven under Normal. Not tested in this item |
| G-08 | AC-FE-03 a "once per load" when the same role fails in two anims | not said whether a listed role with 1 of 4 strips failing falls back whole (all 4 normal) or per strip. Drafts expect the whole set (FR-174 says "the role's normal set") |
| G-09 | TC-02's V001 theme strips | the test cannot rely on V001 being gated by Part 2; it answers V001's theme URLs with the normal bytes. This proves URL routing, not that the shipped V001 Christmas set decodes; TC-10's checker covers the files |
| G-10 | L6 "Virgo runs one race under each theme on the event machine" | launch check for Virgo; no QA case |
| G-11 | `e2e/` ownership | FAQ Q-15 gives FE/code all of `e2e/`; Part 2 tells QA to move its specs there. Drafts use new names `qa-theme-*.spec.ts` that no FE file uses, and touch no FE-owned spec |

## 5. Part 2 changes (2026-12-23, head 3142dbc)

- Rulings applied: `data-strips-ready="<theme>"` on `#app` is the ready signal (G-02, used in TC-Q08, TC-Q09, TC-Q11, TC-04, TC-05); the rim is a CSS outline (G-05); a role with any failing Christmas strip falls back whole (G-08); throttle 50 down, 20 up, 20 ms (G-03). Brief v2: AC-FE-24's folder cap is 7,100,000 B.
- Test defects found on the real build and fixed in the specs, not the app: TC-05 now waits for the strips before capturing (a strip landing between captures is load, not motion); TC-Q08 reads `.art-progress` text, since the element stays; TC-Q11 counts role strips only (the 4 placeholder strips under `art/fallback/` are not NFR-78's "4 per role"); TC-Q15 marks requests after the pick returns; TC-Q20 compares finishers only, because Skip to results stops on wall-clock time and unfinished runners stand where the skip caught them.
- TC-Q09 uses the shipped index and sets (all 195), no route.
- 9d57037 re-run: TC-Q09 failed once because it typed in the find box before the overlay's first frame (`overlay.ts` `onInput` returns while `!this.last`). The spec now waits 3 frames before typing; that fix passed 3 of 3 runs before it went in, then 1 of 1 in the four-case re-run. The six QA specs stay in `qa/specs/` and are not moved into `e2e/` (orchestrator ruling, 2026-12-23).
