## Stage return: WI-20261218-01/FE attempt 4

**Verdict:** PASS
**Brief:** SB-WI-20261218-01-v2 · **Skill:** nextjs-principal-agent · **Date:** 2026-12-18T19:28:36Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| FE-2-01 | S3-medium | `src/arena/harness.ts` (`__arenaTest.remount()`, commit `3ea4539`) | This departs from R-009 (build only what the Brief's task list names). The test page gained a `remount()` hook that mounts a new arena on the same host and game. AC-FE-04 c needs a second mount, and the harness had none. The file sits outside the lane row's file list but inside `src/arena/`. The orchestrator accepted it under DRV-05. It is test-page code only: the app never calls it | For reviewers to confirm | AC-FE-04 |
| FE-2-02 | S4-low | `e2e/journey-budget.spec.ts:27`, `measure.mjs` `JS_BYTES` | Q-103 says "≤ 62.7 KB". 62.7 × 1,024 is 64,204.8 B, but the growth Virgo accepted, measured at `0b1bff7`, is 64,213 B. That figure only rounds to 62.7 KB, and the same code builds to it today. So the bound is set to 64,213 B and the comment cites v2 Q-103. A bound of 62.7 × 1,024 would fail on exactly the build Virgo accepted | Settled: the orchestrator ruled on 2026-12-19 that "62.7 KB" is read as 64,213 B | AC-FE-06 b |
| FE-2-03 | S4-low | `measure-baseline2-report.md`, 60 s leader seed 1 | The fresh 4.2.1 baseline had a 58.4 ms lead-window frame and 13 frames over 50 ms in its first race. The 4.3.0 after2 run had a worst lead-window frame of 16.3 ms and 0 frames over 50 ms. Two of the four runs each had exactly one lead-window frame ≥ 50 ms: attempt 1's after run on 4.3.0 (50.0 ms) and baseline2 on 4.2.1 (58.4 ms). Separately, across the whole of baseline2 there were 13 frames over 50 ms, all in its first race; after2 had 0. That suggests these frames are noise on this Mac, not a 4.3.0 regression. The comparison only checks the after run against fixed bounds, so the baseline's own miss does not change the verdict | Note for Virgo's G4 reading | AC-FE-07 d |
| FE-4-05 | S3-medium | `src/arena/arena.ts:183` (RV-fe-1-01) | The old comment wrongly said "sdfShapes does not cover miter joins". In 4.3.0 the miter limit has no effect while `render.sdfShapes` is off, and the bar's `strokeRect` draws four separate lines with no joins. So `miterLimit: 1` is inert. The comment now says it is kept because Virgo accepted it under Q-90/A-465, and that it is inert while sdfShapes is false. The setting and its probe test stay; dropping them is Virgo's call | Done in `5300707`, comment only | AC-FE-05 |
| FE-4-06 | S4-low | `e2e/journey-budget.spec.ts:1-3` (RV-fe-1-02) | The header comment still said 40 KB. It now says 64,213 B over 8c2f911 (Brief v2 Q-103, orchestrator ruling) | Done in `5300707`, comment only | AC-FE-06 |
| FE-3-04 | S3-medium | Attempt 1's baseline run (`measure-baseline.json`) | A run rule was broken (orchestrator note 4). While attempt 1's baseline ran its first races, I edited files and ran greps, short python scripts and git. No build, test or browser ran. Effect: the attempt-1 pair may not be clean. From the 60 s search seed 2 race on, its 1% low dipped to 97.1 to 100.0 fps, with no cause found. The gating verdict rests on the baseline2/after2 pair only, during which I ran nothing else. The attempt-1 pair is superseded under Q-104 and kept as history, with a line under each report's title saying so | Owner: FE lane. No fix needed, since the pair no longer gates anything | AC-FE-07 a |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| `feat/WI-20261218-01-fe` @ `5300707` | code | 17 commits on `7e9c106`, local only, not pushed. Attempt 2 is `0890559`..`847f8c5`. Attempt 3 is `71a05d4` (report text only). Attempt 4 is `5300707` (comments only: RV-fe-1-01 and RV-fe-1-02) |
| `docs/delivery/WI-20261218-01/spike/measure.mjs` | code | The measurement script. Attempt 2 changed the A-463 bound to 64,213 B, put the NOT-WORSE line under the report title, and named the `3b4f32c` base |
| `docs/delivery/WI-20261218-01/spike/measure-baseline2.json`, `measure-baseline2-report.md` | measurement report | Fresh pair, Q-104. Measured on `675120a` (the T-FE-01 code: its `src`, `e2e`, `package.json` and `pnpm-lock.yaml` equal `3b4f32c`'s), Phaser 4.2.1, from a separate worktree |
| `docs/delivery/WI-20261218-01/spike/measure-after2.json`, `measure-after2-report.md` | measurement report | Measured on `b629bdb` (the final code), Phaser 4.3.0. **NOT-WORSE: PASS** against baseline2 |
| `docs/delivery/WI-20261218-01/spike/measure-baseline.json`, `measure-baseline-report.md`, `measure-after.json`, `measure-after-report.md` | measurement report | Attempt-1 pair, kept as history. Baseline on `dac219a` (same code as `675120a` and `3b4f32c`), after run on `0b1bff7`. NOT-WORSE: FAIL (50.0 ms frame, and JS over the v1 bound). Each report now says under its title that the baseline2/after2 pair supersedes it (`71a05d4`) |
| `docs/delivery/WI-20261218-01/evidence/fe/shapes-baseline2-{shadows,ring,trees,bar}.png` | screenshot | Held views on 4.2.1, fresh pair |
| `docs/delivery/WI-20261218-01/evidence/fe/shapes-after2-{shadows,ring,trees,bar}.png` | screenshot | Held views on 4.3.0 with Q-90 (b). 0 px differ from baseline2 in all four |
| `docs/delivery/WI-20261218-01/evidence/fe/shapes-{baseline,after}-*.png` | screenshot | Attempt-1 held views, kept |
| `/var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261218-01-20261218T1210/evidence/fe/negative-control/`, `…/miter-off-control/` | screenshot | Attempt-1 control runs (4.3.0 defaults; and `sdfShapes: false` without `miterLimit`), with their diff PNGs and quick reports. They stay outside the repository on purpose and are not committed |
| `package.json`, `pnpm-lock.yaml` | code | `"phaser": "4.3.0"`, exact. The lockfile diff changes only `phaser`'s own entries: `importers['.'].dependencies.phaser`, `packages: phaser@4.3.0` and `snapshots: phaser@4.3.0`. Its dependency `eventemitter3` stays at 5.0.4 |
| `src/arena/arena.ts`, `src/arena/harness.ts`, `src/engine/qa/gap.test.ts`, `e2e/arena-race-reset.spec.ts`, `e2e/arena-cycles.spec.ts`, `e2e/helpers.ts`, `e2e/journey-budget.spec.ts` | code | Source and test changes |
| `audit_project.py` output (console) | audit report | 0 blocking, 0 should-fix, 0 nits, 0 notes |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| Pre-existing (orchestrator note 7) | `pnpm exec playwright test e2e/journey-budget.spec.ts` on the untouched tree `7e9c106` | 1 | Failed before any change: `merge-base-js-7e9c106.json: run measure-7a.mjs once to record the merge base` (RK-40) |
| T-FE-01 | `git diff --exit-code 3b4f32c -- src e2e package.json pnpm-lock.yaml && git diff --exit-code 7e9c106 -- docs/delivery/WI-20261211-01 && caffeinate -dimsu node docs/delivery/WI-20261218-01/spike/measure.mjs --full --shots --label baseline && test -f docs/delivery/WI-20261218-01/spike/measure-baseline.json` | 0 | Attempt 1. Script `dac219a`, outputs `675120a` |
| test (red) T-FE-02 | `pnpm exec playwright test e2e/arena-race-reset.spec.ts` with the four counters removed from `arena.ts` | 1 | Attempt 1. Counters read `undefined` |
| T-FE-02 | `pnpm typecheck && pnpm exec playwright test e2e/arena-race-reset.spec.ts` | 0 | Attempt 1, `53799c3` |
| T-FE-03 | `grep -q '"phaser": "4.3.0"' package.json && pnpm install --frozen-lockfile && pnpm typecheck && pnpm test && ! git diff 3b4f32c -- src \| grep -E '^\+.*(@ts-ignore\|@ts-expect-error\|: any\b\|as any)'` | 0 | Run inside T-FE-08's v2 chain at `847f8c5`: 610 of 610 unit tests pass and the grep finds nothing. The bump is `c2ef02b`; the pin is `0890559` (Q-105). Attempt 1 exited 1 on TC-Q01 |
| test (red) T-FE-04 | `pnpm exec playwright test e2e/arena-cycles.spec.ts -g "d: destroy"` with the old save and restore still in place | 1 | Attempt 1. `arena-cycles.spec.ts:81`: the restore overwrote the pair set mid-race |
| T-FE-04 (attempt 1) | `pnpm typecheck && test -f node_modules/phaser/dist/phaser.esm.js && ! grep -nE 'window\.on(blur\|focus)\s*=' node_modules/phaser/dist/phaser.esm.js && ! grep -nE 'onblur\|onfocus' src/arena/arena.ts && pnpm exec playwright test e2e/arena-cycles.spec.ts e2e/arena-race-reset.spec.ts e2e/app-cycles.spec.ts` | 0 | `3ea4539`, 9 passed. The file grepped, `phaser.esm.js`, is the one 4.3.0's `package.json` names under `module` and `exports['.'].import` |
| T-FE-04 (attempt 2) | `pnpm exec playwright test e2e/arena-cycles.spec.ts -g "AC-FE-04 c"` | 0 | `8f4db3e`, the before-mount test. It passes again in T-FE-08's whole suite |
| T-FE-05 | `pnpm typecheck && grep -nE 'sdfShapes:\s*false' src/arena/arena.ts && grep -nE 'miterLimit:\s*1' src/arena/arena.ts` | 0 | Attempt 1, `bdfd501` |
| test (red) T-FE-05 miter probe | `pnpm exec playwright test e2e/arena-race-reset.spec.ts -g "AC-FE-05"` with the option misspelt as `miterLimt` (temporary, reverted) | 1 | Received `[10, 10, 10]`, expected `[10, 10, 1]` |
| T-FE-05 miter probe | `pnpm exec playwright test e2e/arena-race-reset.spec.ts -g "AC-FE-05"` | 0 | `7d431e5`, test only |
| T-FE-06 | `pnpm build && pnpm exec playwright test e2e/journey-budget.spec.ts e2e/audio-budget.spec.ts` | 0 | `4807c53`. +62.7 KB (64,213 B) over 411,341 B, at the v2 bound. 4 passed |
| T-FE-07 baseline2 | in a worktree at `675120a`: `caffeinate -dimsu node docs/delivery/WI-20261218-01/spike/measure.mjs --full --shots --label baseline2 && test -f docs/delivery/WI-20261218-01/spike/measure-baseline2.json` | 0 | Outputs committed in `b629bdb`; the worktree has since been removed |
| T-FE-07 | `caffeinate -dimsu node docs/delivery/WI-20261218-01/spike/measure.mjs --full --shots --label after2 --compare baseline2 && grep -qF 'NOT-WORSE: PASS' docs/delivery/WI-20261218-01/spike/measure-after2-report.md` | 0 | Measured on `b629bdb`, outputs `847f8c5`. NOT-WORSE: PASS |
| T-FE-08 | `git diff --exit-code 3b4f32c -- src/engine src/app ':!src/engine/qa/gap.test.ts' && git diff 3b4f32c -- src/engine/qa/gap.test.ts \| grep -c '^[-+] ' \| grep -qx 2 && pnpm install --frozen-lockfile && pnpm typecheck && pnpm test && pnpm build && pnpm e2e && python3 "/Users/devvirgo/Library/Application Support/Claude/local-agent-mode-sessions/df26d902-ff7a-4b49-bc79-c053b076d9a5/abebd758-9253-4faa-ae8d-4ce80f140384/rpm/plugin_01BYxHUJx2LpNWnnY54ZrWT8/skills/nextjs-principal-agent/scripts/audit_project.py" .` | 0 | `847f8c5`. Unit: 610 passed. e2e: 235 passed, 1 skipped (`app-perf` TC-17, skipped in the spec itself), 1.5 h. Audit clean |
| Guard | `pnpm exec vitest run src/app/audio/unlock.test.ts` | 0 | 7 passed |
| Attempt 4 typecheck | `pnpm exec tsc --noEmit` | 0 | `5300707` |
| Attempt 4 budget (first try) | `pnpm exec playwright test e2e/journey-budget.spec.ts` | 1 | Not a test result. The web server could not start because port 4173 was held by the QA lane's `vite preview` (worktree `wi-20261218-01-qa`). I did not stop it, since it is not mine; it was still running after about 9 minutes |
| Attempt 4 budget | `pnpm build && pnpm exec playwright test -c /private/tmp/claude-502/s/880246927894/scratchpad/pw-noserver.config.ts e2e/journey-budget.spec.ts` | 0 / 0 | `5300707`. 1 passed: +62.7 KB (475,554 B against 411,341 B). The config is the project's own with `webServer` removed. The spec only reads `dist/`, which I built first |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | T-FE-01 check exits 0. In both baselines all four held views are stable, and the bar's window rectangle is in the shot and over the bar's midpoint |
| AC-FE-02 | met | `arena-race-reset.spec.ts` "AC-FE-02 (CH-05)" passes on 4.2.1 (`53799c3`) and on 4.3.0 (T-FE-08 run). Each of the four counters reads 1. `ticks` advance after every step, including while `document.hidden` is overridden. `phaserLoopRunning` stays false, 0 GL draws while inactive, 0 page errors |
| AC-FE-03 | met | a: `"phaser": "4.3.0"`, exact. b: the lockfile changes only Phaser's entries (Artifacts). c: typecheck is clean with no fixes needed, and the `any`/ignore grep finds nothing. The check chain exits 0 inside T-FE-08 |
| AC-FE-04 | met | a: the 4.3.0 ESM file exists and the grep finds 0 assignments. b: the lines are deleted. c: both halves pass. The mid-race pair survives destroy and a second mount and destroy (test d, which failed red on the old code). The before-mount pair survives the same (new test, `8f4db3e`) |
| AC-FE-05 | met | a: `render: { sdfShapes: false }`. b: `add.graphics({ miterLimit: 1 })`, which is inert in 4.3.0 while sdfShapes is off (FE-4-05). The new e2e probe proves Phaser receives `miterLimit: 1` on the bar Graphics only (red with a misspelt key). c: 0 px in all four views in after2 against baseline2, and in attempt 1. What is still unproven is any visible effect of the miter lever: the bar view reads 0 px with and without it on 4.3.0 (the attempt-1 controls). So the setting is proven to arrive, but its look is not |
| AC-FE-06 | met | a: the spec reads `merge-base-js-8c2f911.json` and the comment cites v2 Q-103. b: +64,213 B ≤ 64,213 B (FE-2-02). c: audio-budget passes. Check exits 0 |
| AC-FE-07 | met | a: same sitting for all four runs (Chrome 159.0.8154.112, boot time unchanged). b: the after2 report carries every bound row, the four pixel counts, JS growth over both bases, and `NOT-WORSE: PASS`. c: no code was changed to pass. d: fresh pair run and both pairs kept. The after2 worst lead-window frame is 16.3 ms, with no frame ≥ 50 ms. e: after the after2 run there are two commits. `71a05d4` changes the text of the two attempt-1 reports. `5300707` changes comments only, in `src/arena/arena.ts` and one spec. No executable code changed |
| AC-FE-08 | met | a: `src/engine` and `src/app` are unchanged except the one pin line (the diff has 2 lines). b: the whole chain exits 0. c: guards passing in the T-FE-08 run are journey-follow 9/9, audio-unlock 2/2 and `src/app/audio/unlock.test.ts` 7/7, arena-cycles 4/4, arena-race-reset 5/5, app-cycles 2/2, journey-scenery 11/11, race-layout 12/12, journey-budget 1/1, audio-budget 3/3 |

### Assumptions
- I read the Brief v2 (§5 ACs, §12 Q-103 to Q-106) from the main checkout. No other reference was opened. The Next.js references do not apply: this is Vite and Phaser, with no server. For the same reason R-016 means no Server Action or Route Handler exists.
- `measure.mjs` got `--compare` and the pixel counts in T-FE-01, not T-FE-07, so every run uses the same committed script. Baseline2 ran with the script as it stood at `675120a`. The comparison is done by after2's script, which holds the v2 bound.
- A-462's "every frame < 50 ms" is checked over lead-window frames, as the readiness review scopes it. The report also gives the whole-race count of frames over 50 ms: baseline2 13, after2 0.
- The miter probe in `arena-race-reset.spec.ts` is test only. It is a setter on `Object.prototype` that records what Phaser's Graphics constructor assigns to `defaultMiterLimit`. It expects `[10, 10, 1]`, in `ArenaScene.create` order. It changes no shipped code, and it would need updating if another Graphics is added before the bar.
- Attempt 1 carried on past the failed T-FE-03 and T-FE-06 checks, so the after run stayed in the same sitting as the baseline and all three decisions went to Virgo in one round.
- The AC-FE-04 c before-mount test has no red run. It is a test-only addition, and it passes on both the old code (whose save and restore brings the pair back) and the new.

### Open questions
- None

### Handoff notes for next lane
- Trunk files to read line by line before the merge: `package.json`, `pnpm-lock.yaml`, `src/arena/arena.ts`, `e2e/journey-budget.spec.ts`.
- QA, new and changed checks:
  - `arena-race-reset.spec.ts`: "AC-FE-02 (CH-05)" and "AC-FE-05 b" (the miter probe).
  - `arena-cycles.spec.ts`: d (mid-race pair and `remount`) and "AC-FE-04 c" (before-mount pair).
  - `journey-budget.spec.ts`: base 8c2f911, bound 64,213 B.
  - The header of `measure.mjs` gives its usage.
- DC: `README.md:34` still says phaser 4.2.1 (AC-DC-01).
- Q-102 (b): after the merge, the next Brief records a fresh JS base at the merge commit, because this item uses up the journey's budget.
