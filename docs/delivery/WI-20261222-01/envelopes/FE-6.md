## Stage return: WI-20261222-01/FE attempt 6

**Verdict:** PASS
**Brief:** SB-WI-20261222-01-v2 · **Skill:** nextjs-principal-agent · **Date:** 2026-12-23 (runs: attempt 2 at `3142dbc`, post-fix runs at `9c39764`, QA's full run at `65a84c7`)

**Head: `9d57037`** (`feat/WI-20261222-01-int`). It merges FE/code `9c39764`, which holds the G2 fixes (`d3686ba`) and the 5 RV-fe fixes, and FE/art `ba02cf8`.

This envelope replaces FE-5.md. Earlier versions:
- FE-2.md and FE-3.md were refused for their format (CR-027).
- FE-4.md failed gate G2 (OB-FE-4-1.md).

This is the combined FE envelope. It covers FE/code (AC-FE-01 to 16 and AC-FE-26) and FE/art (AC-FE-20 to 25). The evidence comes from three sets of runs:
1. Attempt 2 ran every per-AC check on int at `3142dbc` (FE/code `ae4031c` merged with FE/art `ba02cf8`), against the real 195 Christmas sets in `public/art/themes/christmas/`. Nothing failed because the two branches met.
2. After the RV-fe fixes, at `9c39764`, I re-ran typecheck, the 622 unit tests and `e2e/theme-art.spec.ts` (3 of 3).
3. QA's full e2e run on int at `65a84c7`: 266 passed, 0 failed, 0 flaky, 1 skipped (the frame-rate spec, which only runs with PERF=1), with `--workers=2`. This closes AC-FE-16.

Risk tier: trunk, with no flag. The 7 trunk files Virgo reads line by line before the merge (Brief §Risk and rollout): `src/arena/assets.ts`, `src/arena/scenery-draw.ts`, `src/arena/arena.ts`, `src/app/shell.ts`, `src/app/options.ts`, `src/styles/themes.ts`, `e2e/journey-budget.spec.ts`.

### Findings
None

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| `feat/WI-20261222-01-int` @ `9d57037` | code | merge of FE/code `9c39764` and FE/art `ba02cf8` (checked earlier at `3142dbc`, `65a84c7` and `9c39764`, as each row says) |
| `feat/WI-20261222-01-fe` @ `9c39764` | code | FE/code head: G2 fixes `d3686ba` and RV-fe fixes `9c39764` |
| `/Users/devvirgo/Workspace/primetech/werewolf-racing/docs/delivery/WI-20261222-01/qa/run-report/run-report.md` | doc | QA's full run at `65a84c7`: 266 passed, 0 failed |
| `docs/delivery/WI-20261222-01/landscape-gate.md` (corrected in `d3686ba`) | doc | AC-FE-26: all 4 parts approved, with Virgo's quote; Virgo was shown 7 screenshots |
| `docs/delivery/WI-20261222-01/perf/frame-rate-christmas.md` (committed in `d3686ba`) | doc | AC-FE-13: the run on `3142dbc` with the 195 real sets, median 120.5 fps and 1% low 106.4 fps; same figures as `/var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261222-01-20261222T1640/evidence/fe/frame-rate-christmas-int.md` |
| `public/art/themes/christmas/` (195 sets, `index.json`), `art/themes/christmas/gates.md` (gates 1 to 3) | code | FE/art's sets and gate record, checked here |
| `/var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261222-01-20261222T1640/evidence/fe/landscape-gate/christmas-{s1,s2,s3,bridge,s4,s5,finish}[-reduced].png` (14) | screenshot | AC-FE-14, Arena under Christmas, success state; the 7 without `-reduced` are the ones shown to Virgo |
| `/var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261222-01-20261222T1640/evidence/fe/setup-theme-success-vi.png`, `/var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261222-01-20261222T1640/evidence/fe/setup-theme-success-en.png`, `/var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261222-01-20261222T1640/evidence/fe/theme-art-normal-after-pick.png` | screenshot | the Setup theme row and a Normal pick (from attempt 1) |
| `FE-1.md`, `FE-art-1.md` to `FE-art-4.md`, `FE-art-hats-1.md` | doc | the lane records this envelope combines |

### Checks run
All checks below ran in this agent's worktree (`.claude/worktrees/agent-a8670ff5dbb3e0b99`), detached at `3142dbc`. The integration worktree is outside this agent's git sandbox.

`node_modules` was installed in this worktree with `pnpm install --frozen-lockfile`; the lockfile is the same on both branches. `.venv-art` was a symlink to the main checkout's copy, removed afterwards.

`HANDOFF` and `--handoff` both point to `/Users/devvirgo/Workspace/primetech/werewolf-racing/docs/discovery/werewolf-chase/handoff.md`.

| Check | Command | Exit code | Result |
|---|---|---|---|
| T-FE-01 | AC-FE-25's command (ledger clause: 352 = `forge-ledger-lines.txt`); the `theme-landscape.spec.ts` normal case (reads `normal-scene-hashes.json`); `journey-budget.spec.ts` (reads `merge-base-js-ffc6dc5.json`) | 0 | the AC-FE-25 command exits 0; the normal and budget cases passed in the full run at `3142dbc` |
| T-FE-02 | `vitest run src/styles/themes.test.ts -t AC-FE-04` | 0 | - |
| T-FE-02 | the AC-FE-01 command | 0 | - |
| T-FE-03 | the AC-FE-01 command; the AC-FE-02 cases `app-setup.spec.ts` theme (a), (e), (f) at 1280×720 and 1920×1080 | 0 | the four e2e cases passed in the full run |
| T-FE-04 | `vitest run src/arena/assets.test.ts src/arena/residency.test.ts -t AC-FE-03` | 0 | - |
| T-FE-04 | `theme-art.spec.ts` d, e, f | 0 | the e2e cases passed in the full run |
| T-FE-04 | one-off real-index load | 0 | 780 Christmas strip requests, 0 fallback lines |
| T-FE-05 | the AC-FE-09 command; the `theme-landscape.spec.ts` normal case | 0 | the e2e case passed in the full run |
| T-FE-06 | `vitest run src/arena/decor.test.ts -t AC-FE-05` | 0 | - |
| T-FE-06 | `vitest run src/arena/decor.test.ts src/styles/themes.test.ts -t AC-FE-06` | 0 | - |
| T-FE-06 | `vitest run src/arena/decor.test.ts -t AC-FE-15` | 0 | - |
| T-FE-06 | the `theme-landscape.spec.ts` gate case | 0 | passed in the full run; 14 PNGs |
| T-FE-07 | the AC-FE-07 command; the `theme-landscape.spec.ts` reduced case | 0 | the e2e case passed in the full run |
| T-FE-08 | the AC-FE-08 unit commands; the `journey-tags.spec.ts` rim case | 0 | the e2e case passed in the full run |
| T-FE-09 | `vitest run src/app/seam.test.ts`; `journey-budget.spec.ts`, `audio-budget.spec.ts`, `journey-fairness.spec.ts` | 0 | the e2e cases passed in the full run (+2,720 B; AC-FE-11 a seeds 1 to 3) |
| T-FE-10 | `vitest run src/styles/themes.test.ts -t AC-FE-26` (HANDOFF set) | 0 | - |
| T-FE-10 | `PERF=1 PERF_REPORT=… pnpm exec playwright test e2e/app-perf.spec.ts --trace=off` | 0 | - |
| T-FE-10 | the AC-FE-16 frozen-file diff | 0 | - |
| T-FE-10 | QA's full e2e run at `65a84c7` (`--workers=2 --trace=off`) | 0 | 266 passed, 0 failed |
| T-FE-21 | `code_pack.py`, `hat_rig.py`, `theme_contact.py` and `theme_gates.py`, each with `--self-test` (AC-FE-20) | 0 | - |
| T-FE-22 | `check_sprites.py public/art/themes/christmas` (8 pilot sets among the 195; AC-FE-21) | 0 | the literal staging command cannot run: the staging folder is empty |
| T-FE-23 | `theme_gates.py --check-sheets public/art/themes/christmas && theme_gates.py --expect outfits public/art/themes/christmas` (AC-FE-22) | 0 | 75 of 75 |
| T-FE-24 | `theme_gates.py --check-hats public/art/themes/christmas && theme_gates.py --expect hats public/art/themes/christmas` (AC-FE-23) | 0 | 120 of 120 |
| T-FE-25 | AC-FE-24's command with `--handoff` | 0 | 195 of 195; within the 7,100,000 B cap |
| T-FE-25 | AC-FE-25's command | 0 | ledger at 352 |
| test (red) T-FE-03 | `vitest run src/app/options.test.ts` before the code (FE/code commit `b30a524`, attempt 1) | 1 | 5 failed |
| test (red) T-FE-04 | `vitest run src/arena/assets.test.ts src/arena/residency.test.ts -t AC-FE-03` before the code (commit `8f6ab81`, attempt 1) | 1 | 5 failed |
| test (red) T-FE-05 | `vitest run src/arena/scenery-draw.test.ts -t AC-FE-09` before the code (commit `d1756e1`, attempt 1) | 1 | - |
| test (red) T-FE-06 | `vitest run src/arena/decor.test.ts` on the first draft (commit `40616f0`, attempt 1) | 1 | 3 failed |
| test (red) T-FE-07 | `vitest run src/arena/decor.test.ts -t AC-FE-07` before `flakes` (commit `ac4fda0`, attempt 1) | 1 | - |
| test (red) T-FE-08 | `vitest run src/arena/scenery-draw.test.ts src/arena/arena-ring.test.ts -t AC-FE-08` before the code (commit `e9d0e2c`, attempt 1) | 1 | - |
| AC-FE-01 | the Brief's command (vitest `-t AC-FE-01` and `git grep` for "christmas") | 0 | the grep finds no line naming "christmas" outside the list and tests |
| AC-FE-03 unit | `vitest run src/arena/assets.test.ts src/arena/residency.test.ts -t AC-FE-03` | 0 | 5 passed |
| AC-FE-04 unit | `vitest run src/styles/themes.test.ts -t AC-FE-04` | 0 | - |
| AC-FE-05 | `vitest run src/arena/decor.test.ts -t AC-FE-05` | 0 | - |
| AC-FE-06 | `vitest run src/arena/decor.test.ts src/styles/themes.test.ts -t AC-FE-06` | 0 | - |
| AC-FE-07 | the Brief's command (vitest and the grep of `decor.ts`) | 0 | - |
| AC-FE-08 unit | `vitest run src/arena/journey-contrast.test.ts && vitest run … -t AC-FE-08` | 0 | - |
| AC-FE-09 | the Brief's command | 0 | - |
| AC-FE-11 b | `vitest run src/app/seam.test.ts` | 0 | - |
| AC-FE-15 | `vitest run src/arena/decor.test.ts -t AC-FE-15` | 0 | - |
| AC-FE-26 | `vitest run src/styles/themes.test.ts -t AC-FE-26` (HANDOFF set) | 0 | - |
| AC-FE-16 frozen files | `git diff --exit-code $(git merge-base HEAD main) -- package.json pnpm-lock.yaml src/engine` | 0 | - |
| Full e2e (QA, TC-11) | `npx playwright test --add-reporter=json --workers=2 --trace=off` on int at `65a84c7` | 0 | 266 passed, 0 failed, 0 flaky, 1 skipped (app-perf without PERF); report `/Users/devvirgo/Workspace/primetech/werewolf-racing/docs/delivery/WI-20261222-01/qa/run-report/run-report.md` |
| Post-fix typecheck | `pnpm typecheck` at `9c39764` | 0 | - |
| Post-fix unit suite | `pnpm test` at `9c39764` | 0 | 622 passed |
| Post-fix theme-art | `pnpm exec playwright test e2e/theme-art.spec.ts --trace=off` at `9c39764` (temporary config copy on ports 4183/4184, because QA held 4173) | 0 | 3 of 3; Normal pick: exactly 780 strip requests, ready in 3,302 ms |
| e2e for the theme ACs | app-setup theme cases, theme-art, theme-landscape (normal, gate, reduced), journey-tags rim, journey-fairness AC-FE-11 a, journey-budget, audio-budget (attempt 2 at `3142dbc`; all again in QA's run at `65a84c7`) | 0 | all passed. Gzip JS 473,913 B, base +2,720 B of 10,240 B. Normal strips ready 3,816 ms after the pick, with 780 strip requests. Christmas strips ready 52 ms after Deal |
| Real-index load (one-off spec, not committed) | fresh load at 50/20 Mbps and 20 ms, the real `index.json` with no route | 0 | 780 Christmas strip requests, 0 normal-set strips, 0 fallback lines; `data-strips-ready=christmas` 3,820 ms after load |
| AC-FE-13 | `PERF=1 PERF_REPORT=docs/delivery/WI-20261222-01/perf/frame-rate-christmas.md pnpm exec playwright test e2e/app-perf.spec.ts --trace=off` (headed, GPU, Apple M4 Pro) | 0 | Christmas with the real sets: median 120.5 fps and 1% low 106.4 fps for each of seeds 1, 2 and 3 |
| AC-FE-20 | `code_pack.py`, `hat_rig.py`, `theme_contact.py` and `theme_gates.py`, each with `--self-test` | 0 | - |
| AC-FE-21 | `check_sprites.py public/art/themes/christmas` (the 8 pilot sets V001, W076, I131, N172, V046, V056, I150, I161 among the 195) | 0 | the literal staging command exits 1, because the staging folder (in FE/art's worktree) is empty now that every gate's sets were moved to `public/` |
| AC-FE-22 | `check_sprites.py /Users/devvirgo/Workspace/primetech/werewolf-racing/.claude/worktrees/agent-a54ae9d969326a250/art/work/staging/christmas && theme_gates.py --check-sheets /Users/devvirgo/Workspace/primetech/werewolf-racing/.claude/worktrees/agent-a54ae9d969326a250/art/work/staging/christmas && theme_gates.py --expect outfits /Users/devvirgo/Workspace/primetech/werewolf-racing/.claude/worktrees/agent-a54ae9d969326a250/art/work/staging/christmas public/art/themes/christmas` | 0 | PASS. The staging folder (FE/art's worktree) holds 0 sets, so `--expect` finds all 75 outfit roles in `public/art/themes/christmas` |
| AC-FE-23 | `check_sprites.py /Users/devvirgo/Workspace/primetech/werewolf-racing/.claude/worktrees/agent-a54ae9d969326a250/art/work/staging/christmas && theme_gates.py --check-hats /Users/devvirgo/Workspace/primetech/werewolf-racing/.claude/worktrees/agent-a54ae9d969326a250/art/work/staging/christmas && theme_gates.py --expect hats /Users/devvirgo/Workspace/primetech/werewolf-racing/.claude/worktrees/agent-a54ae9d969326a250/art/work/staging/christmas public/art/themes/christmas` | 0 | PASS. The staging folder holds 0 sets, so `--expect` finds all 120 hat roles in `public/art/themes/christmas`; `--check-hats public/art/themes/christmas` exits 0 in the T-FE-24 row |
| AC-FE-24 | the Brief's command with `--handoff <main checkout handoff.md>` | 0 | 195 of 195; WebP total 1,108,972 B; folder within the 7,100,000 B cap (Brief v2; FE/art recorded 7,053,724 B) |
| AC-FE-25 | the Brief's command, the ledger line-count clause included | 0 | `public/art/sprites` unchanged; no sheet.webp; no `concept-sheets` path in `src`; ledger at 352 lines, as recorded |
| audit | `python3 …/nextjs-principal-agent/scripts/audit_project.py <worktree at 3142dbc>` | 0 | 0 findings; its static rules target Next.js, and this repo is Vite with Phaser |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | the AC command exits 0 on `3142dbc` |
| AC-FE-02 | met | the app-setup theme cases (a), (e) and (f) at both sizes passed in the full run; the lock is checked by `options.test.ts` (622 unit tests passed) |
| AC-FE-03 | met | unit tests exit 0; theme-art d, e and f passed; the real-index load gave 780 theme strips and no fallback |
| AC-FE-04 | met | unit test exits 0; the theme-landscape normal case passed (7 hashes equal the merge base) |
| AC-FE-05 | met | exit 0 |
| AC-FE-06 | met | exit 0 |
| AC-FE-07 | met | exit 0 |
| AC-FE-08 | met | the contrast and rim unit tests exit 0; the journey-tags rim case passed |
| AC-FE-09 | met | exit 0 |
| AC-FE-10 | met | the theme-landscape reduced case passed |
| AC-FE-11 | met | `seam.test.ts` exits 0; journey-fairness seeds 1 to 10 plus AC-FE-11 a seeds 1 to 3 passed |
| AC-FE-12 | met | journey-budget (+2,720 B; image guard over the 195 sets) and audio-budget passed |
| AC-FE-13 | met | `docs/delivery/WI-20261222-01/perf/frame-rate-christmas.md` at `d3686ba`: the run on `3142dbc` with the 195 real sets, 120.5 fps median and 106.4 fps 1% low per seed. It replaces the 2026-12-22 run on `92b1067`, which had no theme sets (96.2 to 97.1 fps 1% low) |
| AC-FE-14 | met | the gate case passed; 14 PNGs |
| AC-FE-15 | met | exit 0 |
| AC-FE-16 | met | The frozen-file diff exits 0 at `3142dbc`. Install, typecheck, the unit tests and the build pass. QA's full e2e run at `65a84c7` passed 266, with 0 failed and 0 flaky. After the RV-fe fixes at `9c39764`: typecheck exits 0, 622 unit tests pass, `theme-art.spec.ts` passes 3 of 3 |
| AC-FE-20 | met | the 4 self-tests exit 0 here; FE-art-4 recorded the same on `ba02cf8` |
| AC-FE-21 | met | the 8 pilot sets passed `check_sprites.py` at gate 1 (FE-art-1) and pass now in `public/` (exit 0); gate 1 is quoted in `gates.md` and handoff.md. The literal staging-folder command cannot run now: the staging folder is empty |
| AC-FE-22 | met | exit 0 here: 75 of 75 outfits, sheet sha256 values match; gate 2 approved ("Approve all 71 (Recommended)") |
| AC-FE-23 | met | exit 0 here: 120 of 120 hats, one hat inside `head`, rig scale 0.90 to 1.00, rows 0 to 7 empty; gate 3 approved ("Approve all 116 (Recommended)") |
| AC-FE-24 | met | the full command exits 0 with `--handoff`, against the 7,100,000 B cap of Brief v2 |
| AC-FE-25 | met | the full command exits 0 here, the ledger clause included (352 = 352) |
| AC-FE-26 | met | exit 0 with HANDOFF set |

### Assumptions
- Test-red rows: FE/code saw tests fail first for T-FE-03 to T-FE-08 in attempt 1. There are none for T-FE-01, T-FE-02 (the test was written with the code), T-FE-09, T-FE-10, or FE/art's T-FE-21 to T-FE-25 (FE/art's own records hold their checks).
- The integration worktree is outside this agent's git sandbox, so every check ran in this agent's own worktree, detached at `3142dbc`. The tree is identical. That worktree is back on `feat/WI-20261222-01-fe`, clean.
- `node_modules` was installed here, not linked. `.venv-art` was a symlink to the main checkout's copy, now removed.
- Attempt 2's own full e2e run at `3142dbc` exited 1. All 5 failures were load timeouts in `app-qa.spec.ts`, which then passed 13 of 13 alone. QA's clean run at `65a84c7` replaces that run as the AC-FE-16 evidence, so it is not listed as a Checks row.
- AC-FE-13's re-run rewrote `frame-rate-christmas.md` in the worktree. I restored the committed file rather than commit on a detached head. This run's report was saved as `/var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261222-01-20261222T1640/evidence/fe/frame-rate-christmas-int.md`, and is now committed as the report in `d3686ba`.
- AC-FE-21's literal command checks the staging folder, which held the pilot only until gate 1. It was re-proved on the same 8 sets in `public/`.
- AC-FE-24 and AC-FE-26 need `--handoff`/`HANDOFF` until handoff.md is committed on `main` (FE/art's FA-04).

### Open questions
- None

### Handoff notes for next lane
- The RV-fe review (`/var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261222-01-20261222T1640/RV-fe-1.md`) passed with 5 findings, all fixed in `9c39764`:
  - RV-fe-1-01: `options.test.ts` resolves the third theme's `spriteUrl` through `setArtTheme` and `preloadArt`, with a stubbed fetch.
  - RV-fe-1-02: `theme-art.spec.ts` requires exactly 780 strip requests after a Normal pick.
  - RV-fe-1-03: `assets.ts` `loadRole` captures its pick's theme and generation at entry. A later pick stops it before the fallback fetch, with no log line.
  - RV-fe-1-04: `themes.test.ts` pins Normal's nine colours to the merge base's hex values.
  - RV-fe-1-05: `THEMES` is `readonly Theme[]`.
- QA and the merge: use `HANDOFF=<main checkout handoff.md>` for AC-FE-26 and `--handoff` for `theme_gates.py --check` until handoff.md is committed.
- Launch check L4 (live site requests `art/themes/christmas/index.json` with 200): the loader reads it once per pick. With the real index, all 780 strips come from the theme folder and none falls back.
- JS allowance used: 2,720 B of 10,240 B. Free disk: 12 GiB.

ENVELOPE /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261222-01-20261222T1640/FE-6.md PASS S1/S2=0
