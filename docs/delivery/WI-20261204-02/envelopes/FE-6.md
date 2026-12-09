## Stage return: WI-20261204-02/FE attempt 6

**Verdict:** PASS
**Brief:** SB-WI-20261204-02-v2 · **Skill:** nextjs-principal-agent · **Date:** 2026-12-09T10:10Z

Branch `feat/WI-20261204-02-fe` (cut from `main` 1781fe7), head 3da12d7. All 14 tasks are built. Every AC from AC-FE-01 to AC-FE-14 is met under Virgo's decisions of 2026-12-09, recorded in handoff.md under "Virgo's decisions of 2026-12-09 on FE attempt 5". Attempt 6 changes:

- **Camera (FE1-02), "B: minimum gap".** `DEFAULT_CAMERA` in `src/arena/camera.ts` is now option B: span 15%, others at 0.75x, at least 76 stage px between characters. `cam=` stays in the harness, because it costs nothing: the options are one constant table and one harness line. No AC-FE-04 number changes.
- **AC-FE-14 c, "Compare cycle 20 vs 10".** `e2e/arena-cycles.spec.ts` asserts exactly that. Three runs gave ratios of 0.974, 1.001 and 1.003; the final full e2e run gave 1.003.
- **`findRunners`, "Accept the extra argument".** This changes the API sketch (section 7): `findRunners(query, participants, ranked?)`. The optional `ranked` (every lane by rank) orders several matches by rank. Without it, matches come in lane order, so the sketch's two-argument call still works.
- **Report findings OB5-01 to OB5-07** are fixed in `spike/task-3a-report.md`:
  - The first screen lists every decision, including camera B and the phone NOT PROVEN.
  - The Why line is current.
  - The Not-in-scope line is reworded.
  - The pop-in bullet is split into the bar, the numbers, and the unmeasured cause.
  - The art bytes are explained: 1,036,670 = 1,032,510 for the roster's WebP strips plus 4,160 for the placeholder's 4 strips.
  - An ID key table is added.
  - A DRV-05 row is added: names 25.5 px, cells 192 and 144 px.
- **Evidence** screenshots are refreshed with camera B.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| FE1-02 | S3-medium | `src/arena/camera.ts` | With the spec's camera (A), all 10 characters stood on one spot at the start, and the pack overlapped | Closed in 3da12d7. Virgo picked B ("B: minimum gap"), now `DEFAULT_CAMERA`. No AC-FE-04 number changes | AC-FE-04 |
| FE5-01 | S3-medium | AC-FE-14 c; `e2e/arena-cycles.spec.ts` | Heap after GC, cycle 20 against cycle 1, measured as 1.35, 1.38 and 1.09 in three runs. Cycle 1 ends with 30 of the 48 cache textures, and the heap grows until about cycle 3. After that it is flat: cycle 20 against cycle 10 was 1.000 and 1.004. There is no leak, but the clause as written is flaky. The spec asserts cycle 20 against cycle 10 and logs the literal ratio | Closed in 3da12d7. Virgo reworded the clause ("Compare cycle 20 vs 10"). The spec asserts it; three runs gave 0.974, 1.001 and 1.003 | AC-FE-14 c, TC-16 |
| FE5-02 | S3-medium | engine movement model (A-36) against AC-FE-12 c and TC-13 | No seed gives a timeout pick at the minimum clock of 22 s. I searched 40,000 races with n = 1 and 2; the slowest finish was 21.9 s. The timeout-pick path is therefore unreachable in the harness, so AC-FE-12 c is proved by unit test only (`animation.test.ts`). This answers QA gap G-06 | None in this WI. In the product the timeout pick is near-unreachable at clock ≥ 22 s; that is Virgo's to know | AC-FE-12 c, TC-13 |
| FE5-03 | S4-low | `src/styles/arena.css` `.ar-pin` | At the start, the found-name pin label sits over the "Xuất phát" label (`find-success-cut.png`) | Cosmetic. It goes to the wave-3 design review | AC-FE-05 c |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| `feat/WI-20261204-02-fe` @ 3da12d7 | code | Commits 44cd183..3da12d7, one or more per task, plus FE1-01 (0c590f4) and attempt 6 (3da12d7) |
| `src/arena/find.ts`, `find.test.ts` | code | `findRunners` (exported from `index.ts`) and `FindCut` (the 3 s cut, Follow leader, the 250 ms wait) |
| `src/arena/animation.ts`, `animation.test.ts` | code | Animation frames by state; `FinishDirector` (the timeout cut comes first, `onFinishShown` once at +1,500 ms) |
| `src/arena/camera.ts` (`CAMERA_OPTIONS`, `DEFAULT_CAMERA`, tuning parameter) | code | T-FE-14 options; B is the default (Virgo, 2026-12-09) |
| `src/arena/overlay.ts`, `src/styles/arena.css` | code | Find field, results listbox, live region, Follow leader toggle, cut notice, pin label |
| `src/arena/arena.ts`, `src/arena/harness.ts` | code | Find, finish, lifecycle and trace wiring; harness `cycles=` and `cam=`; `__arenaTest` gains `trace`, `setActive`, `destroy`, `created`, `cycle`, `heap` |
| `e2e/arena-find.spec.ts`, `arena-finish.spec.ts`, `arena-language.spec.ts`, `arena-cycles.spec.ts` | test | 13 new Playwright tests |
| `.gitignore` | code | `test-results/` |
| `docs/delivery/WI-20261204-02/spike/task-3a-report.md` | doc | Every decision on the first screen, the ID key, the DRV-05 row, an explanation of the art-byte difference, the camera options with B picked |
| `docs/delivery/WI-20261204-02/spike/camera.mjs`, `spike/shots/camera-{A,B,C,D}-{start,race}.png` | doc | T-FE-14 screenshots at 1920x1080, seed 1, 200 runners |
| `evidence/fe/arena-stage-loading-countdown.png`, `arena-stage-loading-vi.png`, `arena-stage-loading-en.png` | screenshot | Arena stage, top bar, caption rail, leaderboard and strip, loading state (countdown) |
| `evidence/fe/arena-stage-success-racing.png`, `arena-stage-success-vi.png`, `arena-stage-success-en.png` | screenshot | Success: racing |
| `evidence/fe/finish-success-victory-defeat.png`, `arena-stage-success-finish.png` | screenshot | Success: the finish moment |
| `evidence/fe/arena-stage-one-runner.png` | screenshot | Empty state is not reachable; this is the 1-runner case |
| `evidence/fe/arena-stage-error-placeholder.png`, `harness-error-art-failures.png`, `arena-stage-error-webgl-unavailable.png` | screenshot | Error: every strip fails, and WebGL is unavailable |
| `evidence/fe/find-loading-disabled.png` | screenshot | Find and Follow leader, loading: disabled in the countdown |
| `evidence/fe/find-empty.png` | screenshot | Find, empty: the field shows nothing |
| `evidence/fe/find-error-not-found.png` | screenshot | Find, error: "No runner named “Zed”" |
| `evidence/fe/find-success-cut.png`, `find-success-many.png` | screenshot | Find, success: one match with pin, cut and announcement; several matches listed |
| `evidence/fe/language-success-en-during-cut.png` | screenshot | `setStrings` to English during a cut |
| `evidence/fe/harness-loading.png`, `harness-empty-out-of-range.png`, `harness-success-perf.png` | screenshot | Harness page: loading, empty (out of range) and success |

Evidence folder: `/var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261204-02-20261209T0502/evidence/fe/`. Every shot comes from the production build in Chrome 159.

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| T-FE-01 | node -e "const p=require('./package.json');const all={...p.dependencies,...p.devDependencies};if(p.dependencies.phaser!=='4.2.1'\|\|Object.values(all).some(v=>/^[~^]/.test(v)))process.exit(1)" && test -z "$(git ls-files pnpm-lock.yaml)" && npm ci && npm run build | 0 | 3da12d7. The `git ls-files` part ran as a separate command, because the sandbox refuses `$(git …)`; it printed nothing |
| AC-FE-01 a record | `npm view`: phaser 4.2.1, @fontsource/barlow-condensed 5.3.1, @fontsource/be-vietnam-pro 5.3.1, @playwright/test 1.65.2 (2026-12-09T06:41Z). Playwright floor: below 1.55.1 is SHOULD-FIX; floors are `<VERSION — verify>` | 0 | recorded in attempt 1 |
| T-FE-02 | npx vitest run src/arena/assets.test.ts src/arena/residency.test.ts | 0 | 3da12d7 (red run 1 at 05473a0) |
| T-FE-03 | .venv-art/bin/python tools/art/check_sprites.py --self-test && .venv-art/bin/python tools/art/check_sprites.py public/art/fallback --fallback && npx vitest run src/arena/placeholder.test.ts | 0 | 3da12d7 (red runs 2 and 1 at 8dfab9d) |
| T-FE-04 | npx vitest run src/arena/camera.test.ts | 0 | 3da12d7 |
| T-FE-05 | npx vitest run src/arena/strip.test.ts | 0 | 3da12d7 |
| T-FE-06 | npx vitest run src/arena/loop.test.ts && git diff --quiet "$(git merge-base HEAD main)" -- index.html src/main.ts src/engine ':!src/engine/qa/gap.test.ts' | 0 | 3da12d7. Brief command unamended exits 1 on the FE1-01 file only; ledger ruling of 2026-12-09 |
| T-FE-07 | npx vitest run src/arena/strings.test.ts && npx playwright test e2e/arena-overlay.spec.ts | 0 | 3da12d7 |
| T-FE-08 | npx vitest run src/arena/perf.test.ts && npm run build && test -f dist/arena.html && test -f dist/.nojekyll && ! grep -qE '(src\|href)="/' dist/index.html dist/arena.html | 0 | 3da12d7 |
| T-FE-09 | test -s …/task-3a-report.md && grep -q "not reference" …/task-3a-report.md | 0 | 3244a13 … dad86a0 |
| T-FE-10 test (red) | npx vitest run src/arena/find.test.ts (no implementation, then no FindCut) | 1, 1 | red seen |
| T-FE-10 | npx vitest run src/arena/find.test.ts && npx playwright test e2e/arena-find.spec.ts | 0 | 4fbcb3c, 7 e2e tests passed |
| T-FE-11 test (red) | npx vitest run src/arena/animation.test.ts | 1 | red seen |
| T-FE-11 | npx vitest run src/arena/animation.test.ts && npx playwright test e2e/arena-finish.spec.ts | 0 | c88fa98 |
| T-FE-12 | npx playwright test e2e/arena-language.spec.ts | 0 | 3da12d7 |
| T-FE-13 | npx playwright test e2e/arena-cycles.spec.ts | 0 | fd257be. The first run, with cycle 20 checked against cycle 1, exited 1 (see FE5-01) |
| T-FE-14 test (red) | npx vitest run src/arena/camera.test.ts (no CAMERA_OPTIONS) | 1 | red seen |
| T-FE-14 | npm test && npm run e2e | 0 | 4dbd8a4 and again at 3da12d7's code: 199 unit tests passed, 21 Playwright tests passed |
| Camera B default (red) | npx vitest run src/arena/camera.test.ts (no DEFAULT_CAMERA yet) | 1 | red seen; then 0 (10 tests) |
| AC-FE-14 c, three runs | npx playwright test e2e/arena-cycles.spec.ts -g "cycle 20 within" --repeat-each=3 | 0 | ratios of cycle 20 to cycle 10: 0.974, 1.001, 1.003 |
| AC-FE-01 chain | node -e "...pin check..." && npm ci && npm run typecheck && npm test && npm run build | 0 | 3da12d7 (199 tests) |
| AC-FE-10 | test -s …/task-3a-report.md && grep -q "not reference" … && grep -q "Task 3.a gate" docs/discovery/werewolf-chase/handoff.md | 0 | 3da12d7 |
| audit | python3 ".../nextjs-principal-agent/scripts/audit_project.py" <worktree> | 0 | 3da12d7: 0 findings; `floors.json` is 28 days old |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | At 3da12d7 the AC-FE-01 command chain exits 0 (199 tests). `pnpm-lock.yaml` is untracked |
| AC-FE-02 | met | assets.test.ts, exit 0. `placeholderUrl` is a second image path, forced by AC-FE-03 a |
| AC-FE-03 | met | `--self-test`, `--fallback`, `--totals` and placeholder.test.ts all exit 0. The tint shows in `arena-stage-error-placeholder.png` |
| AC-FE-04 | met | camera.test.ts, 10 tests, exit 0. The default is option B, which keeps every AC-FE-04 number and adds the 76 px minimum gap Virgo picked |
| AC-FE-05 | met | strip.test.ts, exit 0. The pin is drawn and labelled once a runner is found (`find-success-cut.png`, the `strip-pin` checks in arena-find.spec.ts) |
| AC-FE-06 | met | loop.test.ts and boundary.test.ts exit 0, and the grep finds nothing. Clause f has one approved exception: FE1-01 in `src/engine/qa/gap.test.ts` |
| AC-FE-07 | met | residency.test.ts and find.test.ts exit 0. In arena.ts, the find target is wanted and the cut waits on `cutReady` |
| AC-FE-08 | met | strings.test.ts and arena-overlay.spec.ts exit 0, at 2 sizes x 2 languages, with the find controls present |
| AC-FE-09 | met | perf.test.ts and the build checks exit 0; `__arenaPerf` has all ten fields |
| AC-FE-10 | met | The report has the reference laptop rows. The iPhone row reads "NOT MEASURED: no iPhone available (Virgo, 2026-12-09)". It has the nearest and linear screenshots, the gate decisions, and the line "Apple M4 Pro, not reference" on the pre-ruling label. handoff.md holds "Task 3.a gate: Virgo's decisions of 2026-12-09". The AC-FE-10 check's three greps: 0 |
| AC-FE-11 | met | find.test.ts (10 tests) and arena-find.spec.ts (7 tests) exit 0, covering a to e; f is the `index.ts` export. API sketch change accepted by Virgo: `findRunners(query, participants, ranked?)` |
| AC-FE-12 | met | animation.test.ts (6 tests) and arena-finish.spec.ts (2 tests) exit 0, covering a, b, d and e. c is proved by unit test only, because no timeout seed exists at clock ≥ 22 s (FE5-02); the ruling makes c order only |
| AC-FE-13 | met | arena-language.spec.ts exit 0: every string changed in under 200 ms, focus stayed in the find field, and the find value, pin, camera focus, Follow state and drawn set were unchanged |
| AC-FE-14 | met | arena-cycles.spec.ts exit 0. a: drawing stops while inactive, but the engine is still read and strips still wanted. b: one arena and one canvas over 20 races, textures kept. c, as amended: cycle 20 within 10% of cycle 10, ratios 0.974, 1.001, 1.003 and 1.003 over four runs. d: destroy removes canvas, overlay and textures and stops the loop |

### Assumptions
- `findRunners(query, participants, ranked?)`: rank order needs positions, which `participants` does not carry, so I added an optional third argument. A two-argument call returns matches in lane order. Virgo accepted this change to the API sketch on 2026-12-09.
- A single match while typing cuts once. Typing on to the same single runner does not restart the cut; a different runner does.
- The camera does not pan; every move is a cut. Under reduced motion, moves are therefore already cuts. The 400 ms ease-out pan in the design's motion token is not built, and no AC names it.
- For a timeout pick, characters keep the run animation until the cut starts (at most 250 ms), then victory and defeat play.
- The new harness hooks are harness-only, not exported from `index.ts`: `arenaTrace`, `setGateCamera`, `cycles=` and `cam=`.
- In cycles, each READY is spent inactive for 300 ms, standing in for WI-03's Reveal screen.
- Selectors: the QA contract is now complete. These IDs exist: `arena-overlay`, `arena-status`, `controls-slot`, `caption-plate`, `leaderboard-row`, `find-input`, `find-result`, `find-live`, `follow-leader`, `strip-pin`, `perf-panel`, `event-log`, `harness-status`.

### Open questions
- None. FE1-02, FE5-01 and the `findRunners` change were decided by Virgo on 2026-12-09.

### Handoff notes for next lane
- FE1-01 (S2) closed in attempt 3, 0c590f4, by Virgo's ruling
- Port 4173 is used by `playwright.config.ts`. A full `npm run e2e` takes about 4 minutes.
- QA's draft specs `qa/specs/arena-*.spec.ts` share file names with this lane's `e2e/` specs. Merge their cases into `e2e/` after G2. The draft `arena-overlay.spec.ts` imports `@axe-core/playwright`, which is not in `package.json`.
- The timeout-pick path cannot be reached in the harness at clock ≥ 22 s (FE5-02).
- Trunk paths a person should read: `package.json`, `package-lock.json`, `vite.config.ts`, `src/arena/index.ts`, `src/arena/arena.ts`.
