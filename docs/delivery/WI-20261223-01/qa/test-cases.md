# Test cases: WI-20261223-01, the Christmas full suite

2026-12-23 · QA lane, Part 1 (design, before any build) · Brief SB-WI-20261223-01-v1 · Requirements version 13 delta (Epic-11, Stories 11.1 to 11.5) · Design spec direction A (P3).

Environment for every browser case: Chrome (`channel: 'chrome'`), the production build served by `vite preview` at `http://127.0.0.1:4173/` (the repo's Playwright `webServer`), `--trace=off`. Viewports 1920 × 1080 and 375 × 812 where a case says so. No credentials: the app has no login.

How a case runs:

| Run as | Meaning |
|---|---|
| e2e | Drafted Playwright test in `qa/specs/`, moved to `e2e/` in Part 2. Titles start with the case ID, so `-g <ID>` runs one |
| unit | A Vitest test the FE lane writes (named in the AC's check); QA runs the AC's command and checks the listed data rows exist |
| cmd | A shell command from the AC's check, run by QA on the head SHA |
| manual | Run by a person; the reason is given |

Test data used throughout: `?seed=7`, 12 names `Người chạy 001` to `012` (`names(12)` in `e2e/app-helpers.ts`), the 30 s preset for app races, harness `arena.html?n=40&seed=7&clock=60&lang=<vi|en>&theme=<id>`. Greeting text: EN "Merry Christmas", VI "Giáng Sinh an lành". Wording: the design spec's table, which keeps the Q-132 words (A-585).

## 1. Brief cases (TC-01 to TC-12)

### TC-01 The sleigh follows the race clock only
- **Proves:** AC-FE-03, AC-FE-04 · Story 11.1 (FR-189, FR-190, FR-196, FR-197, NFR-88, NFR-93)
- **Preconditions / data:** Christmas, 60 s clock. Harness under Playwright's paused clock (`page.clock`, as `journey-fairness.spec.ts`), seeds 1 and 2, `hold=1`.
- **Steps and expected:**

| # | Step | Expected |
|---|---|---|
| 1 | unit: `sleighAt(e, c, false)` for clocks 30, 60, 90, 120, 180, 300 s, `e` every 100 ms from 0 to the clock | Pass starts at 6 s then every 24 s (12 s on 30 s); 2, 2, 4, 5, 7, 12 passes; null between passes and for any pass ending after the clock |
| 2 | unit: 1,000 calls of `sleighAt(10000, 60, false)` | One output |
| 3 | unit: `sleighAt(e, 300, true)` every 100 ms | One position for every `e`, beside the moon (box x 8 to 196, top 54 per design spec) |
| 4 | e2e: seed 1 and seed 2, start the race, advance the paused clock to about elapsed 10 s, read `trace().sleigh` and the elapsed time | Each box is non-null and on the design spec's path for its own elapsed time, within one frame (≤ 3.1 px); exact equality at one elapsed time is unit step 2 (Part 2: the two races are sampled a few ms apart) |
| 5 | e2e: same race at elapsed 3 s and at 20 s (between passes) | `sleigh` null |
| 6 | e2e: reduced motion, elapsed 5 s and 40 s | Same box both times; left of the moon's disc |
| 7 | cmd: `! grep -nE "Math\.random\|new Date\|Date\.now\|performance\.now" src/arena/decor.ts` | exit 0 |

### TC-02 Christmas Eve sky and props
- **Proves:** AC-FE-05, AC-FE-08 · Stories 11.2, 11.4 (FR-191, FR-192, FR-195, FR-196, BR-33)
- **Preconditions / data:** Christmas, every part on. Harness views `VIEWS` (S1 to S5, bridge, finish).

| # | Step | Expected |
|---|---|---|
| 1 | unit: recording graphics stub at two course positions and two phases, `eveSky` on | Moon and bright star rectangles equal across positions and phases; version 12 stars still drawn |
| 2 | unit: S1 and S5 buildings with `eveSky` on | Window rectangles in a colour ≠ `#FFD23F` (design: `#F2A54A`), same at any phase |
| 3 | unit: `eveSky` off, then `props` off | Calls equal version 12's |
| 4 | unit: props at two phases | Same calls; every prop rectangle outside `TRACK_TOP` to `TRACK_END`; no `#FFD23F`; no red-nose shape on a reindeer |
| 5 | unit: big tree box | Misses the arch board and its chip boxes |
| 6 | e2e: harness, each of the 7 views, overlay hidden, Christmas vs `?parts=-eveSky,-props` | Hashes differ at every view (parts draw); the 7 gate shots are saved for TC-11 |
| 7 | manual: Virgo at the gate looks at the 7 views | Reads as Christmas Eve; props never read as runners or marks (RK-75). Why manual: a judgement only he can give (FR-205) |

### TC-03 The greeting hangs over the track and the finish
- **Proves:** AC-FE-06, AC-FE-07 · Story 11.3 (FR-193, FR-194)
- **Preconditions / data:** Christmas, harness `lang=en`, then `setLang('vi')`.

| # | Step | Expected |
|---|---|---|
| 1 | unit: `drawScenery` with `greeting` on | Returns `banners` at pct 0.25 and 0.75, like the arches |
| 2 | unit: `greetingHidden` with one obstacle of each kind (runner figure, found runner at enlarged size, tag, chip, mark, panel) and a clear case | true for each obstacle, false when clear |
| 3 | e2e: `viewAt(0.25)` | One greeting chip on screen whose text is "Merry Christmas", top on the arch chips' row |
| 4 | e2e: `viewAt(0.99)` | FINISH chip reads "FINISH" as before; a greeting chip "Merry Christmas" sits on its own line below it, top within y 128 to 146 stage px (design spec, finish greeting), not overlapping FINISH |
| 5 | e2e: set the camera so the 25% banner is under the ranked list | Its `trace().greetings` entry has `clearOfPanels: false` and `hidden: true` |
| 6 | e2e: `setLang('vi')` | Every chip reads "Giáng Sinh an lành" on the next frames |

### TC-04 Contrast and stillness
- **Proves:** AC-FE-09, AC-FE-10, AC-FE-20 · Stories 11.2, 11.4, 11.5 (NFR-92, NFR-93, NFR-95)

| # | Step | Expected |
|---|---|---|
| 1 | unit: `pnpm exec vitest run src/arena/journey-contrast.test.ts` | Each tag, chip and mark plate or rim ≥ 3:1 against moon, star, windows, sleigh, reindeer, props, banner board; greeting white text on plate ≥ 4.5:1 |
| 2 | e2e: axe (`@axe-core/playwright`, rule `color-contrast`) on setup, podium, results, EN and VI, Christmas | 0 violations each |
| 3 | e2e: harness, Christmas, reduced motion, race started (RACING), camera held, overlay hidden, two canvas shots 1 s apart | Equal hashes; ≥ 8 colours |
| 4 | e2e: same on setup, podium, results, 1920 × 1080 | Two screenshots 1 s apart equal |
| 5 | cmd: `pnpm exec playwright test e2e/theme-landscape.spec.ts -g reduced` | Passes (NFR-86 READY case) |

### TC-05 Normal looks exactly as before
- **Proves:** AC-FE-01, AC-FE-11 · Story 11.5, Task 11.a (NFR-87)

| # | Step | Expected |
|---|---|---|
| 1 | cmd: AC-FE-01's check | 2 base JSON files exist; `normal-screen-hashes.json` has ≥ 8 keys; record names its masks |
| 2 | cmd: `pnpm exec playwright test e2e/theme-landscape.spec.ts -g normal` | 7 arena hashes equal `docs/delivery/WI-20261222-01/normal-scene-hashes.json` |
| 3 | cmd: `pnpm exec playwright test e2e/theme-screens.spec.ts -g normal` (FE-owned spec) | 8 screen hashes equal `normal-screen-hashes.json` |

### TC-06 Decorations never change the winner
- **Proves:** AC-FE-12 · BR-31, NFR-88

| # | Step | Expected |
|---|---|---|
| 1 | cmd: `B=$(git merge-base HEAD main) && git diff --exit-code "$B" -- src/engine` | exit 0 |
| 2 | cmd: `pnpm exec vitest run src/app/seam.test.ts` | No import of `themes.ts`, `decor.ts`, `dress.ts` from `src/engine/` |
| 3 | cmd: `pnpm exec playwright test e2e/journey-fairness.spec.ts` (seeds 1 to 3 at least, Normal and Christmas all parts on) | One call-and-hash log per seed |

### TC-07 The budgets hold
- **Proves:** AC-FE-13 · NFR-90, NFR-91

| # | Step | Expected |
|---|---|---|
| 1 | cmd: `pnpm build && pnpm exec playwright test e2e/journey-budget.spec.ts e2e/audio-budget.spec.ts` | Gzipped JS ≤ base + 10,240 B; CSS ≤ base + 4,096 B |
| 2 | cmd: `git diff --name-only --diff-filter=A $(git merge-base HEAD main) -- public src \| grep -iE '\.(png\|jpe?g\|gif\|webp\|avif\|bmp)$'` | No output |
| 3 | cmd: `! git grep -n "data:image/" -- src` | exit 0 |

### TC-08 200 runners under the full Christmas scene
- **Proves:** AC-FE-14 · NFR-89, NFR-96

| # | Step | Expected |
|---|---|---|
| 1 | manual: on the reference Mac, headed Chrome with GPU, `PERF=1 PERF_REPORT=docs/delivery/WI-20261223-01/perf/frame-rate-suite.md pnpm exec playwright test e2e/app-perf.spec.ts`, seeds 1 to 3 | Each: median ≥ 55 fps, 1% low ≥ 45 fps. Why manual: needs the reference hardware and a headed GPU run, not the QA lane's headless Chrome |
| 2 | e2e: harness `n=200&clock=60&theme=christmas`, seeds 1 to 3, paused clock stepped 100 ms through RACING, read `trace().greetings` each step | 0 samples with `hidden: false` while the box meets an obstacle; per chip, shown in ≥ 90% of samples with `boardOnScreen && clearOfPanels` |
| 3 | e2e: app page, race to the winner card with the finish in view | The finish greeting chip is hidden while the winner card covers it (`app-panels`) |

### TC-09 Christmas words on three screens only, and Normal undresses at once
- **Proves:** AC-FE-15, AC-FE-16 · Story 11.5 (FR-198, FR-201, FR-202, BR-32, NFR-94)
- **Preconditions / data:** Christmas, VI (the default), 12 names, 30 s.

| # | Step | Expected |
|---|---|---|
| 1 | e2e: race to the podium | Title "Bục trao giải Giáng Sinh"; buttons "Kết quả chung cuộc", "Đua lại mừng Giáng Sinh", "Cuộc đua Giáng Sinh mới"; no two buttons share an accessible name; each name contains its visible text |
| 2 | e2e: during the race | The arena bar's button reads "Cuộc đua mới" |
| 3 | e2e: on setup with the greeting line shown, pick Normal in `#setup-theme` | Greeting line and décor gone in the same frame; title "Thiết lập cuộc đua", button "Chia vai" |
| 4 | unit: `pnpm exec vitest run src/app/shell.test.ts -t AC-FE-15` | `worded` spreads overrides only with `parts.wording` |
| 5 | cmd: `! grep -nE "Math\.random\|performance\.now\|new Date\|Date\.now" src/app/screens/dress.ts` | exit 0 |

### TC-10 Screen décor never gets in the way
- **Proves:** AC-FE-17, AC-FE-18, AC-FE-19 · Story 11.5 (FR-199, FR-200, FR-202, FR-203, NFR-95)
- **Preconditions / data:** Christmas, all three décor parts on; 1920 × 1080 and 375 × 812; EN and VI.

| # | Step | Expected |
|---|---|---|
| 1 | e2e: setup, podium, results | One décor layer each, `aria-hidden="true"`, computed `pointer-events: none` |
| 2 | e2e: for every button, input, select, radio and link on the screen | `elementFromPoint` at its centre is the control or inside it |
| 3 | e2e: each screen | `document.documentElement.scrollWidth ≤ clientWidth` |
| 4 | e2e: podium with `podiumDecor` on vs `?parts=-podiumDecor` (same seed) | Winner block, pose figures and confetti: equal boxes and equal computed styles |
| 5 | e2e: `?parts=-setupDecor`, `-resultsDecor` | Décor layer absent; rest of the screen as with the part on (greeting line, words still there) |

### TC-11 Each part ships or switches off alone
- **Proves:** AC-FE-02, AC-FE-21, AC-FE-22 · FR-204, FR-205, NFR-97

| # | Step | Expected |
|---|---|---|
| 1 | cmd: AC-FE-02's check (typecheck, `themes.test.ts -t AC-FE-02`, no "christmas" outside `themes.ts` and tests) | exit 0 |
| 2 | cmd: AC-FE-21's check | ≥ 30 PNG files in `art/work/suite-gate/` |
| 3 | unit: `pnpm exec vitest run src/styles/themes.test.ts -t AC-FE-22` | Fails when an approved part's quote is not verbatim in `handoff.md`, or a not-approved part is on |
| 4 | manual: read `suite-gate.md` against Virgo's own chat messages | Each "approved" row matches a message from Virgo (R-007). Why manual: a file saying approved is not approval |

### TC-12 The whole suite and the document
- **Proves:** AC-FE-23, AC-DC-01

| # | Step | Expected |
|---|---|---|
| 1 | cmd: AC-FE-23's check chain | Every step exit 0; `package.json` differs only by `@axe-core/playwright` |
| 2 | cmd: `python3 <technical-writer-agent>/scripts/doc_audit.py README.md && grep -q ADR-012 README.md && grep -q sleigh README.md` | exit 0 |
| 3 | cmd: `run_suite.py e2e --base-url http://127.0.0.1:4173/ --rerun-failed 1` | exit 0 |

## 2. Added cases (TC-Q01 onward)

| ID | Proves (AC · story · req) | Preconditions / data | Steps | Expected | Run as |
|---|---|---|---|---|---|
| TC-Q01 | AC-FE-04 · 11.1 · FR-189; UI state Arena/Empty | Harness Christmas, `hold=1` (READY) | Read `trace().sleigh` on the start line | null | e2e |
| TC-Q02 | AC-FE-04 · 11.1 · FR-189, FAQ Q-02 | Harness Christmas, paused clock, elapsed 10 s (mid-pass) | `__arenaTest.newRace(...)` (the harness's only way out of RACING mid-pass; `skip()` is a no-op before places finish), step one drawn frame | Not RACING, and `sleigh` null on that frame |
| TC-Q03 | AC-FE-04 · 11.1 · FR-197, FAQ Q-03 | As Q02, reduced motion off at elapsed 10 s | Switch `emulateMedia({reducedMotion:'reduce'})`, step frames | Box equals the reduced-motion still; switch back: box equals the pass box at that elapsed time | e2e |
| TC-Q04 | AC-FE-03 · 11.1 · FR-189 boundaries | unit data rows | `sleighAt(5999,60,false)`, `(6000,…)`, `(13999,…)`, `(14000,…)`, `(54000,60,false)`, `(18000,30,false)`, `(26000,30,false)` | null, pos, pos, null, null (54 s pass would end at 62 s), pos, null | unit |
| TC-Q05 | AC-FE-04 · 11.1 · FR-204 | Harness `theme=normal`, elapsed 10 s | Read `trace().sleigh`, `trace().greetings` | null and an empty list | e2e |
| TC-Q06 | AC-FE-06 · 11.3 · FR-204; UI state Arena/Error | Harness Christmas `&parts=-greeting` | `viewAt(0.25)`, `viewAt(0.99)` | No greeting chip; FINISH unchanged; `trace().greetings` empty | e2e |
| TC-Q07 | AC-FE-04 · 11.1 · FR-204; UI state Arena/Error | Harness Christmas `&parts=-sleigh`, elapsed 10 s | Read `trace().sleigh`; greetings still present | sleigh null; greetings non-empty (other parts unaffected) | e2e |
| TC-Q08 | A-614 · FR-204, R-016 (negative) | App and harness under Normal | Load with `?parts=sleigh`, `?parts=+greeting`, `?parts=-nosuchpart` | No part turns on (no greeting line, no chip, sleigh null); no error; `localStorage`/`sessionStorage` stay `{}` | e2e |
| TC-Q09 | AC-FE-06 · 11.3 · FAQ Q-06 | Harness Christmas `lang=vi`, `viewAt(0.25)` | `setLang('en')`, then back to `vi` | Chip text follows each switch | e2e |
| TC-Q10 | AC-FE-06 · 11.3 · FR-194, FR-94 | Harness Christmas, `viewAt(0.99)`, EN and VI | Read FINISH chip text | "FINISH" / "ĐÍCH", identical to `?parts=-greeting` | e2e |
| TC-Q11 | AC-FE-15 · 11.5 · FR-201 | Christmas, EN via the start-line toggle | Setup, podium, results | EN words of the design table; results title "Final results"; field labels ("Runners, one name per line" etc.) unchanged | e2e |
| TC-Q12 | AC-FE-15 · 11.5 · A-601, NG-64 | Christmas, VI | Reveal, start line, a confirmed stop (Cancelled) | Each "New race" button reads "Cuộc đua mới" (Normal) | e2e |
| TC-Q13 | AC-FE-15 · 11.5 · FR-204 | Christmas `?parts=-wording` | Setup, podium, results, VI | Normal words everywhere; greeting line still shown | e2e |
| TC-Q14 | AC-FE-16, AC-FE-17 · 11.5 · UI state Setup/Empty | Christmas, 0 names | Open setup | Greeting line and décor show; Deal (worded) is `aria-disabled="true"` with its reason | e2e |
| TC-Q15 | AC-FE-17 · 11.5 · UI state Setup/Error | Christmas, 201 names (over the cap) | Paste, wait for the issue list | Issue list visible; `elementFromPoint` at its centre is the list, not décor; greeting unchanged | e2e |
| TC-Q16 | AC-FE-16, AC-FE-15 · 11.5 · A-578, UI state Setup/Error (CR-02) | Christmas; route `**/art/themes/christmas/index.json` aborted | Open setup, deal, race to podium | Worded title and Deal, greeting line and décor present on setup and podium | e2e |
| TC-Q17 | AC-FE-16 · 11.5 · FR-198, FR-204 | Christmas setup | Pick Normal, then Christmas again | Exactly one greeting line and one décor layer after re-pick (no duplicates); worded words back | e2e |
| TC-Q18 | AC-FE-16 · 11.5 · FR-202, Q-08 | Christmas, setup/podium/results | Inspect the greeting line | A `<p>` with a `lang` attribute equal to the interface language; no `aria-live` on it or an ancestor inside the screen; text equals the greeting | e2e |
| TC-Q19 | AC-FE-16 · 11.5 · A-602 | Fresh load, pick Normal before anything else | Setup, podium, results | 0 greeting lines, 0 décor layers in the DOM | e2e |
| TC-Q20 | AC-FE-19 · 11.5 · FR-200 | Christmas, 200 names | Race to results | `results-rest` scrolls (`scrollTop` grows after a wheel), last row reachable | e2e |
| TC-Q21 | AC-FE-15, AC-FE-16 · 11.5 · FR-198 to FR-201 | Christmas, race to podium | Race again, then New race | Podium after Race again and setup after New race still worded and dressed | e2e |
| TC-Q22 | BR-33, R-002 · all stories | Head of the branch | `git diff $(git merge-base HEAD main) -- src \| grep -iE '^\+.*(official\|chính thức\|rudolph)'` | No output | cmd |
| TC-Q23 | AC-FE-20 · 11.5 · NFR-95 | Christmas 375 × 812, VI | Setup with 12 names: Deal button's text and greeting line | Neither clipped (`scrollWidth ≤ clientWidth` on each) | e2e |

## 3. Case count per AC

| AC | Cases |
|---|---|
| AC-FE-01 | TC-05 (1) |
| AC-FE-02 | TC-11 (1) |
| AC-FE-03 | TC-01, TC-Q04 (2) |
| AC-FE-04 | TC-01, TC-Q01, Q02, Q03, Q05, Q07 (6) |
| AC-FE-05 | TC-02 (1) |
| AC-FE-06 | TC-03, TC-Q06, Q09, Q10 (4) |
| AC-FE-07 | TC-03 (1) |
| AC-FE-08 | TC-02 (1) |
| AC-FE-09 | TC-04 (1) |
| AC-FE-10 | TC-04 (1) |
| AC-FE-11 | TC-05 (1) |
| AC-FE-12 | TC-06 (1) |
| AC-FE-13 | TC-07 (1) |
| AC-FE-14 | TC-08 (1) |
| AC-FE-15 | TC-09, TC-Q11, Q12, Q13, Q16, Q17, Q21 (7) |
| AC-FE-16 | TC-09, TC-Q14, Q16, Q17, Q18, Q19, Q21 (7) |
| AC-FE-17 | TC-10, TC-Q14, Q15 (3) |
| AC-FE-18 | TC-10 (1) |
| AC-FE-19 | TC-10, TC-Q20 (2) |
| AC-FE-20 | TC-04, TC-Q23 (2) |
| AC-FE-21 | TC-11 (1) |
| AC-FE-22 | TC-11 (1) |
| AC-FE-23 | TC-12 (1) |
| AC-DC-01 | TC-12 (1) |
| A-614 / BR-33 (no AC) | TC-Q08, TC-Q22 (2) |

## 4. Gaps

| # | Gap | Effect on testing | Needs |
|---|---|---|---|
| G-01 | Brief §8 names no test IDs for the new DOM: greeting chip, screen greeting line, screen décor layer | Specs use three proposed IDs in one place (`qa/specs/christmas-helpers.ts`: `greeting-chip`, `greeting-line`, `screen-decor`) | FE lane adopts these IDs, or names its own so QA swaps one constant |
| G-02 | `trace().sleigh` and `trace().greetings` shapes are not written down (box form, whether an entry names its board, 25%, 75% or finish) | Specs assume `{x,y,width,height}` in stage px and a `which: 'b25' \| 'b75' \| 'finish'` field | FE lane states the shape |
| G-03 | A-614 says `?parts=` is "parsed like `?seed=`" (the app). It does not say the harness `arena.html` reads it | TC-Q06, Q07, TC-02 step 6 need it in the harness | Confirm the harness reads `parts` too |
| G-04 | The lane row asks for every TC at 375 × 812 too, but no arena requirement states what holds at 375 × 812 (chip row, banner size, sleigh altitude) | Arena cases run at 1920 × 1080 only; screen cases at both | Virgo/BA: arena expectations at 375 × 812, or confirm screens only |
| G-05 | "Reads as Christmas Eve", props "never read as runners" (RK-75), originality of Santa and reindeer (BR-33) | No automatic expected result; TC-02 step 7 and the gate | Virgo's gate (FR-205) |
| G-06 | NFR-97 (merged by 24 Dec 23:59) and launch checks L4, L5 | Process, not product: no test case | Orchestrator / Virgo |
| G-07 | NFR-89 frame rate needs the reference Mac, headed, with GPU | TC-08 step 1 is manual and cannot run in this lane | Who runs it and where the report is reviewed |
| G-08 | The roster-load failure state (design spec, Setup/error) has no known route to fail in e2e | Covered only by the name-issue error (TC-Q15) | FE lane: the roster URL to abort |
| G-09 | AC-FE-06 gives a fallback finish chip top of y 106 "until P3"; the design spec (P3: direction A) places it at y 128 to 146 and reads FR-194's "directly below" as "next free line" (A-587) | TC-03 step 4 expects y 128 to 146 | Confirm P3 has passed, so the design place is binding |
| G-10 | ACs name `e2e/theme-suite.spec.ts` and `e2e/theme-screens.spec.ts`, which the FE lane writes | QA specs are named `qa-christmas-arena.spec.ts` and `qa-christmas-screens.spec.ts` to avoid a clash; some checks overlap on purpose | None; noted for the merge |
