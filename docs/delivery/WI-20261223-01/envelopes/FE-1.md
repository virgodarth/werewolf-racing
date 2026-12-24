## Stage return: WI-20261223-01/FE attempt 1 (FE/arena)

**Verdict:** BLOCKED(env) T-FE-01 to T-FE-10 are done and committed. T-FE-16 is held: it needs FE/screens' branch and the orchestrator's go-ahead (prompt rule). Resume this agent to run T-FE-16.
**Brief:** SB-WI-20261223-01-v1 · **Skill:** nextjs-principal-agent (used as the TypeScript lane, A-46; Vite + Phaser, no Next.js) · **Date:** 2026-12-23T14:05:00Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| FE-A-01 | S3-medium | `e2e/theme-screens.spec.ts` `normal`, `e2e/screen-hash.ts`, `normal-screen-hashes.json` | The Normal screen hashes flake by 1 to 3 anti-aliased pixels on an unchanged build. On the arena branch, which does not touch `src/app`, the test passed once and failed twice in 3 runs: setup-12-vi differed by 3 px (a rounded card corner at x 1044-1048, y 402-406) and podium-vi by 1 px. It is raster nondeterminism, not a change to Normal. The arena hashes (`theme-landscape -g normal`) are stable. | FE/screens (T-FE-12, which owns the spec): keep the merge-base PNGs and compare them with a small pixel tolerance, or launch with `--disable-gpu-rasterization` and record again from 8f6256a. Reported to `main`. | AC-FE-11 (screen half), TC-05 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| branch `feat/WI-20261223-01-arena` @ b3704fe | code | 0c1e77d T-FE-01 · d0765fe T-FE-02 · 3d4e72a T-FE-03 to 06 · 1b24dd9 T-FE-07 · e23e96b T-FE-08 · 7589702 T-FE-09 · 88e18a3 T-FE-10 · b3704fe T-FE-16 prep |
| docs/delivery/WI-20261223-01/merge-base-js-8f6256a.json | doc | 473,936 B, the same as 965105f (A-606) |
| docs/delivery/WI-20261223-01/merge-base-css-8f6256a.json | doc | 8,268 B |
| docs/delivery/WI-20261223-01/normal-screen-hashes.json | doc | 8 hashes, each from two runs that agreed, masks: none (see FE-A-01) |
| docs/delivery/WI-20261223-01/perf/frame-rate-suite.md | doc | M4 Pro, Christmas with every part on: median 120.5 fps, 1% low ≥ 106.4 fps on seeds 1 to 3 (the 120 Hz display caps the median) |
| docs/delivery/WI-20261223-01/perf/greeting-visibility.md | doc | 3 seeds × about 575 RACING samples: 0 overlaps, 100% of clear samples shown |
| docs/delivery/WI-20261223-01/suite-gate.md | doc | Arena half approved (sleigh, eveSky, greeting, props) with the handoff.md quotes; the screen rows are `pending`; Status: open |
| art/work/suite-gate/arena-*.png (19, git-ignored) | screenshot | Gate pack, arena half: S1 to S5, bridge, finish, banner 25%, sleigh, each also under reduced motion, plus the parts-off view |
| evidence/fe/arena-christmas-racing-success.png | screenshot | RACING: sleigh mid-pass, moon, star, windows, props |
| evidence/fe/arena-christmas-ready-empty.png | screenshot | READY at the 25% banner: no sleigh, greeting chip shown |
| evidence/fe/arena-christmas-finish-success.png | screenshot | Finish: big tree, arch greeting below ĐÍCH |
| evidence/fe/arena-christmas-reduced-success.png | screenshot | Reduced motion: the sleigh stands still beside the moon |
| evidence/fe/arena-christmas-parts-off-error.png | screenshot | `?parts=-sleigh,-eveSky,-greeting,-props`: the version 12 look |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| T-FE-01 record | `SCREEN_HASH_RECORD=1 pnpm exec playwright test e2e/theme-screens.spec.ts -g normal` (merge-base source) | 0 | Two full runs agreed. The first attempt, which skipped to results, differed on the results screen, so the record lets the race run to its end |
| AC-FE-01 | AC-FE-01's `ls … && test … -ge 8` | 0 | 0c1e77d |
| test (red) T-FE-02 | not run | n/a | The test was written after the data; no red run was recorded |
| AC-FE-02 | `pnpm typecheck && vitest themes.test.ts -t AC-FE-02 && test -z "$(git grep -il christmas …)"` | 0 | d0765fe; full unit suite 627/627 |
| test (red) T-FE-03 | not run | n/a | The sleigh code was written before its tests; no red run was recorded |
| test (red) T-FE-04 | `vitest decor.test.ts -t AC-FE-05` | 1 | 2 failed, before the moon, star and windows existed |
| test (red) T-FE-05 | `vitest overlay-greeting.test.ts`, `vitest scenery-draw.test.ts -t AC-FE-06` | 1, 1 | 6 failed (no export), 2 failed (no banners) |
| test (red) T-FE-06 | `vitest decor.test.ts -t AC-FE-08` | 1 | 3 failed |
| AC-FE-03 | `vitest decor.test.ts -t AC-FE-03 && ! grep … decor.ts` | 0 | 3d4e72a |
| AC-FE-04 | `vitest decor.test.ts scenery-draw.test.ts -t AC-FE-04` | 0 | 4 passed |
| AC-FE-05 | `vitest decor.test.ts -t AC-FE-05` | 0 | 7 passed |
| AC-FE-06 | `vitest scenery-draw.test.ts -t AC-FE-06 && pnpm build && playwright theme-suite -g greeting` | 0 | 2 unit, e2e passed |
| AC-FE-07 | `vitest overlay-greeting.test.ts -t AC-FE-07` | 0 | 6 passed |
| AC-FE-08 | `vitest decor.test.ts -t AC-FE-08` | 0 | 4 passed |
| AC-FE-09 | `vitest journey-contrast.test.ts` | 0 | 15 passed, 1b24dd9 (the colours were already in T-FE-02, so no red run) |
| AC-FE-10 | `playwright theme-suite -g reduced` and `theme-landscape -g reduced` | 0 | passed |
| AC-FE-11 arena half | `playwright theme-landscape.spec.ts -g normal` | 0 | 7 Normal arena hashes match WI-20261222-01's record |
| AC-FE-12 | `git diff --exit-code $B -- src/engine && ! grep … decor.ts && vitest seam.test.ts && playwright journey-fairness` | 0 | 19 e2e passed (with the budget specs) |
| AC-FE-13 | `playwright journey-budget audio-budget && ! git grep data:image/ -- src` | 0 | JS 476,866 B (+2,930 of 10,240); CSS 8,268 B (+0 of 4,096) |
| T-FE-09 | `playwright theme-suite -g gate` | 0 | 19 arena PNGs |
| AC-FE-14 a | `PERF=1 PERF_REPORT=…/frame-rate-suite.md playwright app-perf.spec.ts` | 0 | headed, GPU, PASS |
| AC-FE-14 b, c | `playwright theme-suite -g "visibility\|app-panels"` | 0 | passed |
| AC-FE-22 (prep) | `vitest themes.test.ts -t AC-FE-22` | 0 | 2 passed; the "no pending row" case runs once Status is closed |
| Full suite, arena branch | `pnpm typecheck && pnpm test && pnpm exec playwright test --trace=off` | 1 | unit 649/649; e2e 243 passed, 1 skipped (PERF), 1 failed: theme-screens normal (FE-A-01) |
| Typecheck and build at head | `pnpm typecheck`, `pnpm build` | 0, 0 | b3704fe |
| Skill audit | `audit_project.py <worktree>` | 0 | 0 findings; a static scan only, and it found no Next.js to audit |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | AC command exit 0; JS and CSS records; 8 screen hashes each taken twice (they flake, FE-A-01) |
| AC-FE-02 | met | AC command exit 0 (d0765fe) |
| AC-FE-03 | met | AC command exit 0 |
| AC-FE-04 | met | AC command exit 0; `trace.sleigh` gives {x, y, width, height} in stage px |
| AC-FE-05 | met | AC command exit 0 |
| AC-FE-06 | met | AC command exit 0; finish chip at y 128 to 146 (ruling 4) |
| AC-FE-07 | met | AC command exit 0; `trace.greetings[]` has `which`, `box`, `boardOnScreen`, `clearOfPanels` and `hidden` |
| AC-FE-08 | met | AC command exit 0 |
| AC-FE-09 | met | AC command exit 0 |
| AC-FE-10 | met | both e2e commands exit 0 |
| AC-FE-11 | not met | Arena half met. The screen half belongs to FE/screens and is flaky (FE-A-01). The re-run at T-FE-16 is pending |
| AC-FE-12 | met | AC command exit 0 on the arena branch; the re-run on the integration branch at T-FE-16 is pending |
| AC-FE-13 | met | AC command exit 0 on the arena branch; the re-run at T-FE-16 is pending |
| AC-FE-14 | met | `perf/frame-rate-suite.md` PASS; `perf/greeting-visibility.md` 0 overlaps, 100%; app-panels passed |
| AC-FE-15 | n/a | FE/screens (T-FE-11) |
| AC-FE-16 | n/a | FE/screens (T-FE-11) |
| AC-FE-17 | n/a | FE/screens (T-FE-13) |
| AC-FE-18 | n/a | FE/screens (T-FE-14) |
| AC-FE-19 | n/a | FE/screens (T-FE-15) |
| AC-FE-20 | n/a | FE/screens (T-FE-12) |
| AC-FE-21 | not met | The arena half has 19 PNGs. The 30-file count needs the screen half and the T-FE-16 re-run |
| AC-FE-22 | not met | `suite-gate.md` and its test are committed with the arena half approved. The screen rows wait for the décor gate; T-FE-16 closes the record |
| AC-FE-23 | not met | T-FE-16 is pending; the arena branch's full suite has 1 failure (FE-A-01) |

### Assumptions
- Branch: `feat/WI-20261223-01-arena` from 8f6256a, as the orchestrator note says. The template's line `git switch -c feat/WI-20261223-01-fe` was not followed.
- The template's Next.js, Server Action, Zod and mock-client rules do not apply. The project is Vite + Phaser with no HTTP API, and the Brief §7 sketch is module interfaces only.
- The baselines were built from my branch at the merge base, before any source change; no scratch worktree was used. During the recording run the source changes were stashed under unique stash tags, and each stash was dropped by its SHA.
- One commit holds T-FE-03 to T-FE-06, because the four tasks change the same lines of decor.ts and scenery-draw.ts. This departs from the one-commit-per-task rule. `e2e/theme-suite.spec.ts` came in with that commit and also holds the cases for T-FE-07, T-FE-09 and T-FE-10.
- `drawScenery` takes `clockSeconds` as well as `elapsedMs`, because `sleighAt` needs it (AC-FE-03 lists it as an input). `elapsedOf(snap)` is in scenery-draw.ts so a unit test can reach it. `sleighAt` returns the box's top-left, not a "lead point".
- The lit windows are drawn inside the setting drawers by a `lit()` helper in scenery-draw.ts (as `cap()` is), not by a `drawWindows` in decor.ts. The windows need the buildings' clipping and cell geometry.
- `withoutParts(theme, search)` (A-614) is in themes.ts so the harness and the app share one parser. FE/screens can use it in shell.ts.
- `ArenaHandle.setTheme` now accepts a copy of the theme with the same id (one with parts switched off). It keeps the loaded art and only updates the parts and the greeting.
- The greeting chips reuse the `.ar-arch-chip` class and take an inline background (the banner green), so `arena.css` is unchanged and the CSS adds +0 B. Following A-602, the chips are in the DOM only while the theme has a greeting.
- Under reduced motion the sleigh holds still beside the moon for the whole of RACING (design spec A-570). Without reduced motion it shows only during its passes.
- The race in the screen-hash capture runs to its own end, with no Skip, so the results' details are deterministic.

### Open questions
- FE-A-01: who makes the Normal screen-hash comparison tolerant (FE/screens at T-FE-12 is the natural owner)? AC-FE-11 and AC-FE-23 cannot pass reliably until someone does.
- app-panels checks that no shown greeting chip overlaps the winner card. It does not force an overlap, so it may pass without a chip ever lying under the card. The unit cases in AC-FE-07 cover the rule itself.

### Handoff notes for next lane
- Integration (T-FE-16, this agent once the go-ahead arrives): merge arena and screens into `feat/WI-20261223-01-int`, settle the 4 pending rows of `suite-gate.md` from the décor gate, set switches that were not approved to false in themes.ts, set `Status: closed`, then run the commands for AC-FE-11, 12, 13, 21, 22 and 23.
- QA: test IDs are `greeting-chip`, `arch-chip-finish`; the trace boxes are in stage px. The harness reads `?parts=`. QA's draft `runToElapsed` must allow `START_COUNTDOWN`: the harness passes through the countdown after `start()`.
