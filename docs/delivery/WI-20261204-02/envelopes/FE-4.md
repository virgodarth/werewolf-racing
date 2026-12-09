## Stage return: WI-20261204-02/FE attempt 4

**Verdict:** NEEDS-DECISION
**Brief:** SB-WI-20261204-02-v2 · **Skill:** nextjs-principal-agent · **Date:** 2026-12-09T08:10Z

Branch `feat/WI-20261204-02-fe` (cut from `main` 1781fe7). Head is 9b1fbe2. Attempt 4 changes only `spike/task-3a-report.md`. Virgo named the reference laptop on 2026-12-09 ("This MacBook Pro M4 Pro"), which changes A-120 for this run. The laptop rows now carry the seed 1 to 3 runs on this Mac, labelled "Reference laptop (Virgo, 2026-12-09): MacBook Pro Mac16,7, Apple M4 Pro". Those runs were not repeated: the harness has not changed since 3244a13 (`git diff --stat 3244a13 HEAD src/arena arena.html vite.config.ts public` is empty), Chrome is still 159.0.8154.58 and the chip is still Apple M4 Pro. DRV-01's note now says plainly that a pass on an M4 Pro with a 120 Hz display proves less than a pass on a mid-range laptop with integrated graphics would. The iPhone row stays "PENDING: model not named". No code changed. Attempt 3 closed FE1-01 under Virgo's ruling of 2026-12-09 ("Widen the engine test"). The only change is the `dependencies` line of TC-Q01 in `src/engine/qa/gap.test.ts`, a single exception to AC-FE-06 f; no other file under `src/engine/` changed. Attempt 2 changed only the Task 3.a report and adds `spike/count_colours.py` and `spike/shots/filter-colours.txt`, for observer findings OB1-01 to OB1-04. Apart from these two changes, the code and checks are as in attempt 1 (head 35ba16b). Tasks T-FE-01 to T-FE-09 are built and committed. The run stops at the Task 3.a gate, as the orchestrator asked: the reference laptop and the iPhone are not named, so T-FE-10 is not started.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| FE1-01 | S2-high | `src/engine/qa/gap.test.ts:18` (TC-Q01 of WI-01) | WI-01's QA test asserts `p.dependencies ?? {}` equals `{}`. AC-FE-01 a requires `phaser`, `@fontsource/barlow-condensed` and `@fontsource/be-vietnam-pro` in `dependencies`. AC-FE-06 f forbids changing `src/engine/**` in this WI. So `npm test` exits 1, with 1 failed and 180 passed. This lane cannot fix it without breaking AC-FE-06 f | Closed in 0c590f4. TC-Q01 now asserts `dependencies` equals exactly the three packages at the versions in `package.json`. Virgo ruled on 2026-12-09, as a single exception to AC-FE-06 f | AC-FE-01 e, AC-FE-06 f, TC-01 |
| FE1-02 | S3-medium | `src/arena/camera.ts` (span constants, A-74) | With the spec's span (15% ending 0.8% ahead of the leader), the drawn 10 stand within about 60 stage px of each other. At race time 0 all 10 stand on the same x. The four depth rows overlap heavily. See `arena-stage-loading-countdown.png` and `spike/shots/filter-nearest.png` | A gate ruling on span and scale numbers (T-FE-14), as Q-13 plans | AC-FE-04, AC-FE-10 |
| FE1-03 | S4-low | `src/arena/arena.ts` frame loop | The find target and the strip pin (AC-FE-05 c, AC-FE-07 a, e) are proved in unit tests. `arena.ts` does not pass a find target yet; that comes in T-FE-10 | T-FE-10 | AC-FE-05 c, AC-FE-07 e |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| `feat/WI-20261204-02-fe` @ 35ba16b | code | 10 commits, 44cd183..35ba16b, one or two per task |
| `src/arena/{assets,residency,placeholder,camera,strip,loop,overlay,strings,perf,arena,index,harness}.ts` | code | Arena module. Phaser is imported only by `arena.ts` |
| `src/arena/*.test.ts` (assets, residency, placeholder, camera, strip, loop, strings, perf) | test | 60 tests across these plus `boundary.test.ts` |
| `e2e/arena-overlay.spec.ts`, `playwright.config.ts` | test | 8 Playwright tests on installed Chrome against the production build |
| `src/styles/{tokens,fonts,arena}.css` | code | The full token table (A-118), self-hosted fonts (A-111), overlay layout |
| `arena.html`, `vite.config.ts`, `public/.nojekyll` | code | Harness entry, `base: './'`, `build.rolldownOptions.input` |
| `public/art/fallback/PLACEHOLDER/` | code | Placeholder set, code-drawn, with rig, anim file and provenance |
| `tools/art/check_sprites.py` (`--fallback`) | code | Option plus 4 self-test cases |
| `docs/delivery/WI-20261204-02/spike/task-3a-report.md` | doc | Task 3.a report: this Mac's rows, and both reference rows PENDING |
| `docs/delivery/WI-20261204-02/spike/measure.mjs`, `spike/shots/` | doc | Measurement script, raw JSON, filter screenshots, perf page |
| `docs/delivery/WI-20261204-02/spike/count_colours.py`, `spike/shots/filter-colours.txt` | doc | OB1-01: the colour count of the filtering shots, as a command and its output (66 nearest, 720 linear) |
| `evidence/fe/arena-stage-loading-countdown.png`, `arena-stage-loading-vi.png`, `arena-stage-loading-en.png` | screenshot | Arena stage, top bar, caption rail and leaderboard: loading (countdown, idle, lanes 0 to 9 in lane order, full clock, "Chuẩn bị") |
| `evidence/fe/arena-stage-success-racing.png`, `arena-stage-success-vi.png`, `arena-stage-success-en.png` | screenshot | Success: racing, camera on the leader, captions and top 10 in rank order, strip with bars, dots and bracket |
| `evidence/fe/arena-stage-success-finish.png` | screenshot | Success: the finish moment, victory for the winner and defeat for the rest, "Đã về đích" |
| `evidence/fe/arena-stage-one-runner.png` | screenshot | Empty is not reachable. This shows the 1-runner case: one character at 1.0x, one plate, one row |
| `evidence/fe/arena-stage-error-placeholder.png`, `harness-error-art-failures.png` | screenshot | Error: every strip fails (offline, Q-12). Every role uses the faction-tinted placeholder, and the failures are listed |
| `evidence/fe/arena-stage-error-webgl-unavailable.png` | screenshot | Error: `WEBGL_UNAVAILABLE` shown as text |
| `evidence/fe/harness-loading.png` | screenshot | Harness loading: "Đang tải nhân vật 6/195" |
| `evidence/fe/harness-empty-out-of-range.png` | screenshot | Harness empty: lists the allowed ranges and does not start |
| `evidence/fe/harness-success-perf.png` | screenshot | Harness success: the perf result and the event log on the page |

Evidence folder: `/var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261204-02-20261209T0502/evidence/fe/`. Every shot was taken from the production build at 1920x1080 in Chrome 159.

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| T-FE-01 | node -e "...pin check..." && (git ls-files pnpm-lock.yaml: empty, run separately because the sandbox refuses `$(git …)`) && npm ci && npm run build | 0 | 44cd183; re-run at 35ba16b with output redirected: `npm ci` 0, `npm run build` 0 |
| AC-FE-01 a record | `npm view phaser version` → 4.2.1; `npm view @fontsource/barlow-condensed version` → 5.3.1; `npm view @fontsource/be-vietnam-pro version` → 5.3.1; `npm view @playwright/test version` → 1.65.2; 2026-12-09T06:41Z. Playwright floor in the lane's `floors.json`: below 1.55.1 is SHOULD-FIX (GHSA-7mvr-c777-76hp); 1.65.2 is above it. Floors are `<VERSION — verify>` (FU-03 waived) | 0 | recorded |
| T-FE-02 test (red) | npx vitest run src/arena/assets.test.ts (no implementation) | 1 | red seen |
| T-FE-02 test (red) | npx vitest run src/arena/residency.test.ts (no implementation) | 1 | red seen |
| T-FE-02 | npx vitest run src/arena/assets.test.ts src/arena/residency.test.ts | 0 | 05473a0; re-run at 35ba16b: 0 |
| T-FE-03 test (red) | check_sprites.py --self-test (new --fallback cases, no option yet) | 2 | red seen |
| T-FE-03 test (red) | npx vitest run src/arena/placeholder.test.ts (no implementation) | 1 | red seen |
| T-FE-03 | .venv-art/bin/python tools/art/check_sprites.py --self-test && .venv-art/bin/python tools/art/check_sprites.py public/art/fallback --fallback && npx vitest run src/arena/placeholder.test.ts | 0 | 8dfab9d; re-run at 35ba16b: 0, 0, 0 |
| AC-FE-03 d | .venv-art/bin/python tools/art/check_sprites.py public/art/sprites --totals | 0 | N=195, M=0, N+M=195 |
| T-FE-04 test (red) | npx vitest run src/arena/camera.test.ts | 1 | red seen |
| T-FE-04 | npx vitest run src/arena/camera.test.ts | 0 | 76efdef; re-run at 35ba16b: 0 |
| T-FE-05 test (red) | npx vitest run src/arena/strip.test.ts | 1 | red seen |
| T-FE-05 | npx vitest run src/arena/strip.test.ts | 0 | 2dd9c96; re-run at 35ba16b: 0 |
| T-FE-06 test (red) | npx vitest run src/arena/loop.test.ts | 1 | red seen |
| T-FE-06 | npx vitest run src/arena/loop.test.ts src/engine/boundary.test.ts; grep for other Game commands (globs quoted for zsh) → no match; `git diff --stat main index.html src/main.ts src/engine` → empty (split commands; the sandbox refuses `git diff --quiet "$(…)"`) | 0 / 1 (no match) / empty | 82949b4; re-run at 35ba16b: 0 |
| T-FE-07 | npx vitest run src/arena/strings.test.ts && npx playwright test e2e/arena-overlay.spec.ts | 0 | 8da9b72. No red run: strings.test.ts and the spec were written after overlay.ts |
| T-FE-08 test (red) | npx vitest run src/arena/perf.test.ts | 1 | red seen |
| T-FE-08 | npx vitest run src/arena/perf.test.ts && npm run build && test -f dist/arena.html && test -f dist/.nojekyll && ! grep -qE '(src\|href)="/' dist/index.html dist/arena.html | 0 | 640060c; re-run at 35ba16b: 0 |
| T-FE-09 | test -s docs/delivery/WI-20261204-02/spike/task-3a-report.md && grep -q "not reference" docs/delivery/WI-20261204-02/spike/task-3a-report.md | 0 | 3244a13, 35ba16b, 9b1fbe2. The reference laptop is measured; the iPhone row is PENDING. "not reference" now appears only in the note on the pre-ruling label |
| T-FE-09 measure | node docs/delivery/WI-20261204-02/spike/measure.mjs … (headed Chrome 159, 1920x1080, seeds 1 to 3) | 0 | median 120.5 fps; 1% low 92.6 to 95.2; peak textures 27.3 MB; art 1.04 MB; initial download 1.77 MB |
| OB1 fixes | .venv-art/bin/python -I docs/delivery/WI-20261204-02/spike/count_colours.py; then the T-FE-09 proving command | 0; 0 | c0ad50d. OB1-01: the count is reproducible. OB1-02: the Brief's gate bar (popInFrames = 0, uploadLongFrames ≤ 2 per race on the reference phone) is quoted beside this Mac's 3 and 0. OB1-03: the three counters are defined before the Results table. OB1-04: one device name in every Mac row, with the device details moved to "How it was measured" |
| T-FE-10 | npx vitest run src/arena/find.test.ts && npx playwright test e2e/arena-find.spec.ts | not run | not started (gate) |
| T-FE-11 | npx vitest run src/arena/animation.test.ts && npx playwright test e2e/arena-finish.spec.ts | not run | not started |
| T-FE-12 | npx playwright test e2e/arena-language.spec.ts | not run | not started |
| T-FE-13 | npx playwright test e2e/arena-cycles.spec.ts | not run | not started |
| T-FE-14 | npm test && npm run e2e | not run | not started |
| typecheck | npm run typecheck | 0 | 35ba16b |
| full unit suite | npm test | 0 | 181 passed, at 0c590f4 |
| AC-FE-01 (attempt 3) | node -e "...pin check..." ; git ls-files pnpm-lock.yaml (empty, run separately) ; npm ci && npm run typecheck && npm test && npm run build | 0; empty; 0 | 0c590f4. TC-Q01 now asserts `dependencies` equals exactly phaser 4.2.1, @fontsource/barlow-condensed 5.3.1, @fontsource/be-vietnam-pro 5.3.1. `git diff --stat main src/engine` shows only `src/engine/qa/gap.test.ts`, 2 insertions and 1 deletion |
| e2e | npx playwright test (= npm run e2e) | 0 | 8 passed at 35ba16b |
| audit | python3 ".../nextjs-principal-agent/scripts/audit_project.py" /Users/devvirgo/Workspace/primetech/werewolf-racing | 0 | 0 findings. The prompt's path is the shared checkout, which does not hold this branch. The same audit on this branch's worktree also exits 0 with 0 findings. `floors.json` is 28 days old |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | At 0c590f4: the pin check exits 0; `pnpm-lock.yaml` is untracked; `npm ci`, `npm run typecheck`, `npm test` (181 passed) and `npm run build` exit 0. Exact versions read with `npm view` on 2026-12-09 (see the AC-FE-01 a record). The `e2e` script is `playwright test`; the other scripts are unchanged |
| AC-FE-02 | met | assets.test.ts, 7 tests, exit 0: good set, 404, HTML response, wrong width, wrong height, decode and network errors, one bad strip sending all four animations to the placeholder, one warning per role. Note on a: `placeholderUrl` is a second image path. AC-FE-03 a forces it, because the placeholder set lives outside `art/sprites/` |
| AC-FE-03 | met | Self-test 0 (4 new `--fallback` cases), `--fallback` 0, `--totals` 0 (195), placeholder.test.ts 0. The tint comes from `role.color` through `setTint`; the faction symbol is on the caption plate (screenshots) |
| AC-FE-04 | met | camera.test.ts, 8 tests, exit 0, clauses a to g plus the 1-runner case |
| AC-FE-05 | met | strip.test.ts, 4 tests, exit 0. The strip is drawn with Phaser graphics, with a plate ring on the bracket and dots (screenshots). The pin is unit-proved only; `arena.ts` passes no find target until T-FE-10 (FE1-03) |
| AC-FE-06 | met, with one approved exception | Exception to f: Virgo's FE1-01 ruling, which widens TC-Q01 in `src/engine/qa/gap.test.ts` only. loop.test.ts (a, b, d and the index surface e) and boundary.test.ts d4 (g): exit 0. The command grep finds nothing (c). `index.html` and `src/main.ts` are unchanged against main. In `src/engine`, only the approved TC-Q01 line changed (f) |
| AC-FE-07 | met | residency.test.ts, 12 tests, exit 0: the wanted set per state, idle and run in READY, the cap, eviction by last-wanted time, a wanted strip never evicted, the placeholder outside the cap, pop-in with and without failed roles, the 250 ms finish exclusion, the byte sum, `cutReady`, `uploadLongFrames`. Clause e (`cutReady`) and the find target of a are unit-proved; `arena.ts` uses them from T-FE-10 (FE1-03) |
| AC-FE-08 | met | strings.test.ts 0. arena-overlay.spec.ts 0 at 1280x720 and 1920x1080, vi and en, at the countdown (four 40-code-point names and V060's role name drawn) and while racing. It checks no clipping, no ellipsis, at most 2 caption lines, contrast ≥ 4.5 against the first opaque ancestor, the `lang` attribute, digits ≥ 48 px at 1080p (measured glyph height), caption names ≥ 12 px, list names 13 to 15 px, 10 `ol` rows in rank order, captions in rank order, the timer changing about once a second, status chips including "Đã về đích", and an empty `controlsSlot` |
| AC-FE-09 | met | perf.test.ts 0; the build emits `dist/arena.html` and `dist/.nojekyll`; neither HTML file has an absolute `/` path. `window.__arenaPerf` holds all ten fields, shown on the page (`harness-success-perf.png`) |
| AC-FE-10 | not met | The report has the reference laptop's rows (seeds 1 to 3) and the filtering screenshots. The iPhone row is PENDING: model not named. Virgo's gate answer is not in handoff.md |
| AC-FE-11 | not met | T-FE-10 not started (gate) |
| AC-FE-12 | not met | Not started. `arena.ts` already holds untested code for victory and defeat, the 1,500 ms `onFinishShown` and reduced-motion frame 0, which T-FE-11 must prove |
| AC-FE-13 | not met | Not started. `setStrings` exists in `overlay.ts` and is untested |
| AC-FE-14 | not met | Not started. `setActive` and `destroy` exist in `arena.ts` and are untested; harness `cycles` does not exist |

### Assumptions
- **Base branch.** `feat/WI-20261204-02` did not exist, so `feat/WI-20261204-02-fe` was cut from `main` (1781fe7), which holds WI-01 and WI-04. The WI-02 Brief, design and QA files are not on `main`; they were read from the shared checkout.
- **Mock.** There is no HTTP API or Server Action. The "typed mock" is a fake `Game` in `loop.test.ts`, with fake `fetch`, decoder and texture manager in the other tests. Nothing calls a backend.
- **Server Actions.** The auth, IDOR and Zod rules do not apply: no Server Action, Route Handler or Next.js exists here. The project is Vite with TypeScript and Phaser. The nextjs-principal-agent Next and React floors do not apply; `audit_project.py` reports clean.
- **Textures (Q-08).** `preloadArt` keeps each strip's bytes and closes the decoded bitmap after the size check. Keeping 780 decoded strips would need about 400 MB. Textures are made on demand: object URL, then `img.decode()`, then `textures.addSpriteSheet`. That decode is the real "not ready" window the residency counts.
- **Frame loop.** The arena runs its own `requestAnimationFrame`. It calls `phaser.loop.stop()` after READY and `game.step(now, dt)` while active, so `snapshot()` still runs once a frame while inactive (AC-FE-14 a). The loop advances from the previous frame's state, so a race started between frames advances from the next frame.
- **Harness hooks beyond the API sketch.** `arena.ts` exports `arenaStats` and `setGateFilter`, and `assets.ts` exports `failedRoles`. `index.ts` does not export them; only `harness.ts` uses them. The `ArenaHandle` type is unchanged. `ArenaError` is exported from `index.ts` as a type only, because AC-FE-06 e lists the runtime exports.
- **Orchestrator rulings applied.**
  - The harness accepts `names=` ('|'-separated, in lane order) and `lang=` (default `en`).
  - The page shows the event log (`data-testid=event-log`), the resident strip count and frame stats (`perf-panel`), and `WEBGL_UNAVAILABLE` as text.
  - `window.__arenaTest` holds only `log`, `stats()` and `setLang()`.
- **Selectors.** The QA provisional contract is adopted where it applies. These test IDs exist now: `arena-overlay`, `arena-status`, `controls-slot`, `caption-plate`, `leaderboard-row`, `perf-panel`, `event-log`, `harness-status`. These wait on T-FE-10: `find-input`, `find-result`, `find-live`, `follow-leader`, `strip-pin`.
- **Clock.** The clock shows whole seconds left, rounded up, as m:ss. The shown value changes within one frame of the engine's second boundary.
- **Line heights.** The clock and rank numerals use line height 1.2 (the spec allows 1.0 to 1.2), so the glyphs do not overflow their box.
- **Caption plates.** No role line (A-53). Plate rank chips stand in for the rank chips above each head (DA-05), which are not built; no AC names them.
- **Harness names.** Lanes 1, 4, 6, 9 and 150 hold 40-code-point Vietnamese names; lane 2 holds V060's role name. The other lanes are `Người chạy NNN` (Q-11).
- **Commit order.** `overlay.ts`, `strings.ts` and the styles landed in T-FE-06 because `arena.ts` imports them; T-FE-07 added their tests. The T-FE-07 e2e run used the harness files from the working tree, which were committed in T-FE-08 right after.
- **References read.** No reference beyond those named. The design spec was read at `docs/delivery/WI-20261204-02/design/design-spec.md`, sections Arena layout, Camera rules, Art cell, String table, Tokens and Accessibility.
- **Local files.** `.venv-art` is an untracked symlink to the shared checkout's venv. `test-results/` (Playwright output) is untracked. Neither is staged.

### Open questions
- FE1-01 is closed: Virgo ruled "Widen the engine test" on 2026-12-09.
- **Task 3.a gate: needs a decision.** The reference laptop is named and measured. Virgo still has to name the reference iPhone, and the iPhone must be measured in Safari. He then gives the gate answer: go or no-go, nearest or linear filtering, span and scale numbers (FE1-02), and gate decision 5 (whether the harness stays in the deployed build). The answer is recorded under "Task 3.a gate" in handoff.md. T-FE-10 to T-FE-14 wait on it.

### Handoff notes for next lane
- Port 4173 is used by `playwright.config.ts`, which builds and runs `vite preview`. Stop any preview on that port before `npm run e2e`.
- QA's draft `qa/specs/arena-overlay.spec.ts` has the same file name as this lane's `e2e/arena-overlay.spec.ts`. It also imports `@axe-core/playwright`, which is not in `package.json` (AC-FE-01 allows only the four named packages). Merge or rename it when moving it to `e2e/`.
- `test-results/` is not git-ignored, and `.gitignore` is not this lane's file.
- The harness calls `startRace` in the same tick that mounts the arena, so READY never gets a drawn frame. WI-03's Reveal will give the READY prefetch its frame.
- `dist/art/` holds the PNG fallbacks too, about 9 MB that the arena never requests. The 1.77 MB initial download excludes `art/`, as DRV-04 says.
- Reviewer reading list (trunk paths): `package.json`, `package-lock.json`, `vite.config.ts`, `src/arena/index.ts`, `src/arena/arena.ts`.
