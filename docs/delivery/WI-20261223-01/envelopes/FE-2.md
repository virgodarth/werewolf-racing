## Stage return: WI-20261223-01/FE attempt 2 (FE/screens, T-FE-11 to T-FE-15, fix round 1 for FE-A-01)

**Verdict:** PASS
**Brief:** SB-WI-20261223-01-v1 · **Skill:** nextjs-principal-agent (as the TypeScript lane, A-46) · **Date:** 2026-12-23T15:30:00Z

Branch `feat/WI-20261223-01-screens`, from d0765fe (T-FE-02). Head **17782b4**. Not pushed, not merged (T-FE-16 is FE/arena's).

**Fix round 1, FE-A-01 (S3, Normal screen hashes flaked): fixed, with no pixel tolerance.**
- **Root cause:** Chrome's partial raster re-rasters only the invalidated rects, so a screen's anti-aliased pixels depended on its paint history. Under software raster this showed as a repeatable 2-level difference on the preset buttons' rounded bottom corners (rows y 211 to 212, x 54 to 503) between head and 8f6256a. At head the setup screen is painted dressed first and then undressed when Normal is picked. Under GPU raster the same mechanism gave the 1 to 3 pixel flakes FE/arena saw.
- **Fix:** `e2e/theme-screens.spec.ts` launches its worker with the config's two flags plus `--disable-gpu-rasterization --disable-partial-raster --disable-lcd-text --force-color-profile=srgb`. The `test.use` sits at file level because Playwright allows a worker-scoped option only there, so every case in that file runs with these flags.
- **Flags that were not enough:** software raster, no LCD text and sRGB without `--disable-partial-raster` made 8f6256a stable (5 of 5) but not head. Head's setup-vi was always different from the record, and setup-12-vi switched between two hashes. Adding `--num-raster-threads=1` did not help. `--disable-gpu-compositing` changed the hashes on both builds.
- **Re-record:** the 8 hashes were re-recorded from a vite build of `git archive 8f6256a`, with the record mode's own two-capture agreement. The tests ran from this worktree against that dist.
- **Stability:** 5 passes in a row on 8f6256a and 5 in a row on head, run at the same time on two ports, so under load.

**Gate:** Virgo approved all four screen parts at the second suite gate (setup décor, podium and results décor, greeting line, Christmas button words), as relayed by the orchestrator. Nothing in this lane changes for that: the switches live in `themes.ts` (FE/arena, T-FE-16) and are already on. I did not see handoff.md from this worktree.

### Findings
None (no S1 or S2). Two notes for the merge are under Handoff notes.

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| 6b8f1ea | commit | T-FE-11: `worded()`, `DRESSED`, `setTheme` and `dress()` with the greeting line, `?parts=` applied in `applyTheme`, A-604 e2e matchers (`named`, `buttonNamed`), name edits in 9 specs |
| 76667fa | commit | T-FE-12: `@axe-core/playwright` 4.14.1 (devDependency, exact pin, Q-150); `layout`, `contrast`, `still`, `gate` cases |
| a4763bb, ecc34d6 | commit | T-FE-13: setup décor; then a comment fix so the R-016 markup-sink guard passes |
| be109d4 | commit | T-FE-14: podium décor |
| 17782b4 | commit | FE-A-01: STABLE_RASTER launch flags in theme-screens.spec.ts; normal-screen-hashes.json re-recorded from 8f6256a |
| 530a718, 39e936b, c8e09a3 | commit | T-FE-15: results décor; comment no longer names the theme (AC-FE-02 e); CR-02 case and empty-setup evidence |
| src/app/screens/dress.ts | code | new: greeting line plus direction A décor (inline SVG built with createElementNS, 4 px grid, no time or randomness) |
| src/app/shell.ts, src/app/context.ts, src/app/screens/{setup,podium,results}.ts, src/styles/app.css | code | wiring, `Screen.setTheme?`, CSS for the greeting line and décor layer |
| src/app/strings.ts | code | one import path: `../arena` → `../arena/strings` (see Assumptions) |
| e2e/theme-screens.spec.ts, e2e/app-helpers.ts | test | 30 cases: normal, wording, greeting, undress, layout, contrast, still, gate, setup/podium/results-decor, CR-02 |
| art/work/suite-gate/screen-{setup,podium,results}-{vi,en}[-reduced].png | screenshot | 12 gate shots (screen half of AC-FE-21), re-shot with décor at 530a718. git-ignored |
| evidence/fe/setup-dressed-empty-vi.png, -en.png | screenshot | setup, empty state (no names): décor, greeting, worded title, Deal off |
| evidence/fe/setup-decor-success-vi.png, -en.png | screenshot | setup, success (12 names) |
| evidence/fe/setup-decor-off-vi.png | screenshot | setup with `?parts=-setupDecor` (part off) |
| evidence/fe/podium-decor-success-vi.png, -en.png | screenshot | podium, success |
| evidence/fe/podium-dressed-error-vi.png | screenshot | podium, error state: theme index failed (CR-02), still dressed |
| evidence/fe/podium-decor-off-vi.png | screenshot | podium, `?parts=-podiumDecor` |
| evidence/fe/results-decor-success-vi.png, -en.png | screenshot | results, success |
| evidence/fe/results-decor-off-vi.png | screenshot | results, `?parts=-resultsDecor` |

Evidence folder: /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261223-01-20261223T1143/evidence/fe (the `arena-*` files there are FE/arena's). Loading has no shot of its own: per the design spec the screens show décor from the first paint, and the loading roster state looks like the empty shot.

### Checks run
All Playwright runs used a git-ignored local copy of `playwright.config.ts` (`.claude/pw.local.config.ts`). It has the same tests and settings, but uses ports 4273/4283/4293 and its own `dist-<port>` folder. FE/arena's preview held 4173 throughout. The `-g` filters match the Brief's proving commands.

| Check | Command | Exit code | Result |
|---|---|---|---|
| T-FE-11 test (red) | `pnpm exec vitest run src/app/shell.test.ts -t AC-FE-15` with shell.ts at d0765fe | 1 | 3 failed (no `worded`, no `DRESSED`) |
| T-FE-11 unit | `pnpm exec vitest run src/app/shell.test.ts -t AC-FE-15` | 0 | 3 passed |
| T-FE-11 e2e | `playwright test e2e/theme-screens.spec.ts -g "wording\|greeting\|undress"` | 0 | 9 passed, then 3 undress passed after a test fix (6b8f1ea) |
| T-FE-11 regression | `playwright test e2e/app-*.spec.ts (not app-perf) e2e/audio-file.spec.ts e2e/audio-music.spec.ts e2e/toggles-race-only.spec.ts e2e/theme-art.spec.ts e2e/theme-screens.spec.ts` | 0 | 106 passed (43.1 min), normal hashes included |
| T-FE-12 | `playwright test e2e/theme-screens.spec.ts -g "layout\|contrast\|still"` | 0 | 7 passed, after a test fix: wait 2 frames for fitStage before sampling (76667fa) |
| T-FE-12 gate | `playwright test e2e/theme-screens.spec.ts -g gate` | 0 | 4 passed, 12 PNGs |
| T-FE-13 | `playwright test e2e/theme-screens.spec.ts -g setup-decor` | 0 | 2 passed (a4763bb) |
| T-FE-13 unit (red) | `pnpm test` | 1 | seam guard R-016 matched the word "innerHTML" in a dress.ts comment; fixed in ecc34d6 |
| T-FE-14 | `playwright test e2e/theme-screens.spec.ts -g podium-decor` | 0 | 2 passed (be109d4) |
| T-FE-15 | `playwright test e2e/theme-screens.spec.ts -g "results-decor\|gate"` | 1 → 0 | first run: 2 test-side failures (DNF row order differs between skipped races; scrolled-out rows counted as under the décor). Fixed in the probe; re-run 3 passed (530a718) |
| CR-02 and greeting evidence | `playwright test e2e/theme-screens.spec.ts -g "CR-02\|greeting (vi\|en):"` | 0 | 3 passed (c8e09a3) |
| Whole theme-screens at head | `playwright test e2e/theme-screens.spec.ts` | 0 | 29 passed (21.5 min) at 39e936b's build; the CR-02 case was added after that run and passed on its own |
| Screen specs at head | `playwright test e2e/app-setup e2e/app-results e2e/app-language e2e/app-subpath e2e/app-qa` | 0 | 56 passed |
| Unit, whole suite | `pnpm test` | 0 | 630 passed |
| Typecheck and build | `pnpm typecheck`, `pnpm build` | 0, 0 | clean |
| AC-FE-02 e | `test -z "$(git grep -il christmas -- src ':!*.test.ts' ':!src/styles/themes.ts')"` | 0 | clean at 39e936b. Failed once before that on a dress.ts comment |
| AC-FE-16 grep | `! grep -nE "Math\.random\|performance\.now\|new Date\|Date\.now" src/app/screens/dress.ts` | 0 | none |
| Budget (indicative, this lane only) | gzipSync over `dist/assets` | n/a | JS 476,105 B (+2,169 over 473,936), CSS 8,360 B (+92 over 8,268) |
| FE-A-01 re-record | `LOCAL_DIST=<8f6256a dist> SCREEN_HASH_RECORD=1 playwright test e2e/theme-screens.spec.ts -g "normal: setup"` | 0 | 8 hashes recorded after two captures agreed |
| FE-A-01 on 8f6256a | the same without `SCREEN_HASH_RECORD`, 5 times in a row | 0 ×5 | 5 of 5 pass |
| FE-A-01 on head | `playwright test e2e/theme-screens.spec.ts -g "normal: setup"` at head, 5 times in a row | 0 ×5 | 5 of 5 pass |
| Whole theme-screens with the new flags | `playwright test e2e/theme-screens.spec.ts` | 0 | 30 passed (22.2 min) |
| Skill audit | `python3 …/nextjs-principal-agent/scripts/audit_project.py <worktree>` | 0 | 0 findings (static rules; its floors file is 42 days old) |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | n/a | FE/arena lane (T-FE-01, 0c1e77d) |
| AC-FE-02 | n/a | FE/arena lane (T-FE-02). This lane keeps clause (e) true: grep exit 0 at 39e936b |
| AC-FE-03 | n/a | FE/arena lane |
| AC-FE-04 | n/a | FE/arena lane |
| AC-FE-05 | n/a | FE/arena lane |
| AC-FE-06 | n/a | FE/arena lane |
| AC-FE-07 | n/a | FE/arena lane |
| AC-FE-08 | n/a | FE/arena lane |
| AC-FE-09 | n/a | FE/arena lane |
| AC-FE-10 | n/a | FE/arena lane |
| AC-FE-11 | met | Screen half only, as the Brief assigns to FE/screens (T-FE-12, T-FE-15); the whole AC closes on FE/arena's T-FE-16 envelope. `theme-screens.spec.ts -g normal`: the 8 Normal screen hashes equal `normal-screen-hashes.json` at the head build (29-pass run, exit 0). The 7 arena hashes belong to the FE/arena lane |
| AC-FE-12 | n/a | FE/arena lane. `dress.ts` is not imported by `src/engine/`, and this lane changed no file under `src/engine/` |
| AC-FE-13 | n/a | FE/arena lane. Indicative figures above |
| AC-FE-14 | n/a | FE/arena lane |
| AC-FE-15 | met | `vitest shell.test.ts -t AC-FE-15` exit 0 (3 cases: exactly 5 keys in each language; `final` and labels unchanged; Normal and `-wording` return `s` itself; `DRESSED` = setup, podium, results). `theme-screens -g wording` exit 0: VI and EN words on 3 screens, Normal "New race" on the arena bar and Cancelled, distinct button names that contain their visible text, `?parts=-wording` reads Normal |
| AC-FE-16 | met | grep exit 0. `theme-screens -g "greeting\|undress"` exit 0: one `<p lang>` after the h1, not inside `aria-live`, on 3 screens in VI and EN; switches with language; picking Normal removes line and décor in the same task (read synchronously after the change event); none in the DOM under Normal on 3 screens; `?parts=` never turns a part on and writes no storage |
| AC-FE-17 | met | `theme-screens -g setup-decor` exit 0: one layer, `aria-hidden`, `pointer-events: none`, no animations, no focusables, 0 shapes meeting text or controls at 1920×1080 and 375×812 in VI and EN. `?parts=-setupDecor` removes it and every other setup box and style is equal; picking Normal removes it and Christmas puts it back |
| AC-FE-18 | met | `theme-screens -g podium-decor` exit 0: as AC-FE-17. Every podium element outside the décor and greeting has equal box, colour, background, transform, z-index and opacity with `podiumDecor` on and off. That covers the signal block, the pose canvases and the confetti pieces |
| AC-FE-19 | met | `theme-screens -g results-decor` exit 0: as AC-FE-17 (row boxes compared; their text varies with the skip, see Assumptions). With 200 names the list scrolls (scrollTop > 0) and no visible row meets the décor |
| AC-FE-20 | met | `theme-screens -g "layout\|contrast\|still"` exit 0 at 76667fa, and again in the 29-pass head run (with décor): every control is hit at its centre and nothing scrolls sideways at both sizes on 3 screens; axe `color-contrast` reports 0 in VI and EN; reduced-motion screenshots 1 s apart are equal |
| AC-FE-21 | met | Screen half only, as the Brief assigns to FE/screens (T-FE-12, T-FE-15); the whole AC closes on FE/arena's T-FE-16 envelope. `-g gate` exit 0: 12 screen PNGs in `art/work/suite-gate/`. The ≥ 30 total also needs FE/arena's arena shots; that count is checked at T-FE-16 |
| AC-FE-22 | n/a | FE/arena lane (T-FE-16) |
| AC-FE-23 | n/a | FE/arena lane (T-FE-16). This lane's part holds: `git diff d0765fe -- package.json` adds only `@axe-core/playwright`; the lockfile changes only for it (+20 lines); no file under `src/engine/` changed |

### Assumptions
- **Branch:** the run prompt's generic step (`git switch -c feat/WI-20261223-01-fe feat/WI-20261223-01`) was replaced by the orchestrator note: `feat/WI-20261223-01-screens` from d0765fe.
- **No API work:** the API sketch is module interfaces, with no HTTP, Server Actions or Route Handlers. The typed-client and mock instructions, and the auth/IDOR/Zod floor, have nothing to apply to.
- **Skill not loaded:** I did not load the skill text, because the stack here is vanilla TypeScript, Vite and Phaser, not Next.js. Its audit script ran clean. No reference file was opened.
- **strings.ts outside my file list:** `src/app/strings.ts` is not in my FE row, but no lane owns it (FE/arena does not touch `src/app/`). I changed its single import from `../arena` (the index, which pulls in Phaser) to `../arena/strings`. The table and types are the same objects. Without it, e2e cannot import strings.ts for the A-604 matchers ("window is not defined" from Phaser). The seam and strings unit tests pass.
- **Night colours in dress.ts:** two décor colours are constants in `dress.ts`: night `#140E38` (design token `xmas.night`) and unlit window `#2E2660`. Every other décor colour comes from `theme.decorColors`, and `themes.ts` is FE/arena's. Marked `shortcut:` in the code.
- **Greeting colour:** the greeting line takes its colour from `decorColors.moon` (design spec `type.greeting-line`) as an inline style, so no CSS line names a theme (AC-FE-02 e).
- **Décor stacking:** podium and results décor is the stage's first child at `z-index: -1`. The stage's transform makes it a stacking context, so the décor sits under every other element and their computed styles do not change (AC-FE-18). Setup décor sits inside the header band at `z-index: auto`, because −1 would fall behind the header's plate.
- **`?parts=` reaches the arena too:** `applyTheme` passes `withoutParts(picked, location.search)` to the screens and to `arena.setTheme`/`setArtTheme`, so app-page off-cases cover arena parts as well (A-614). The art-theme check still compares by id.
- **e2e sampling waits:** cases that sample geometry wait 2 frames after a screen appears. `fitStage` fits a newly shown stage in its ResizeObserver one frame later, and before that the results buttons are off-screen. This is existing behaviour, not a décor effect.
- **Results probe on/off:** compares row boxes but not row text. Two skipped races of the same seed can order DNF rows differently, so the text is not a stable comparison.
- **Existing name specs:** Playwright string names are substring and case-insensitive, so the A-604 matchers (exact alternatives) replace every literal name for the 5 keys in the specs listed in my row.

### Open questions
- None blocking.

### Handoff notes for next lane
- **T-FE-16 (FE/arena):** when merging both branches, `src/app/shell.ts` `applyTheme` now dresses the screens before the no-arena early return (Q-05) and hands the arena the `withoutParts` copy. If the arena keeps the theme object by reference, it now gets a new object per pick.
- **FE-A-01 for T-FE-16:** the normal record changed (17782b4). Merge it together with the theme-screens.spec.ts flags; the old record will not match under the new flags. If FE/arena's `theme-landscape` arena hashes ever flake the same way, the same `--disable-partial-raster` flag is the likely fix (not applied there: not my file).
- **Gate count:** the screen half adds 12 PNGs to `art/work/suite-gate/` (`screen-*`). The ≥ 30 count needs the arena's shots in the same folder.
- **QA:** the drafts in `qa/specs/` match the IDs used here (`greeting-line`, `screen-decor`). Their `dealButton` concern is covered: `app-helpers.dealButton` is now `buttonNamed(page, 'deal')`, built from strings.ts and every theme's wording.
- **Décor gate (Q-151):** Virgo approved setup décor, podium and results décor, the greeting line and the Christmas button words (relayed by the orchestrator, quoted in handoff.md). T-FE-16 records it in suite-gate.md and keeps those switches on.

ENVELOPE /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261223-01-20261223T1143/FE-2.md PASS S1/S2=0
