## Stage return: WI-20261222-01/FE attempt 5

**Verdict:** PASS
**Brief:** SB-WI-20261222-01-v2 · **Skill:** nextjs-principal-agent · **Date:** 2026-12-23 (runs: 2026-12-23T03:33:06Z, attempt 2)

This envelope replaces FE-4.md, which failed gate G2 (observer report OB-FE-4-1.md, findings OB-01 to OB-08). FE-2.md and FE-3.md were refused earlier for their format (CR-027). No check was re-run for FE-3, FE-4 or FE-5: every result below comes from the runs of attempt 2, made on 2026-12-23 at `3142dbc`.

The G2 fixes are in one commit, **`d3686ba`** on `feat/WI-20261222-01-fe`, for the orchestrator to re-merge into int. It changes three files:
- `docs/delivery/WI-20261222-01/landscape-gate.md`: Virgo was shown 7 screenshots, not 14 (OB-01).
- `docs/delivery/WI-20261222-01/perf/frame-rate-christmas.md`: now the real-set run from `3142dbc` (OB-02).
- `e2e/app-perf.spec.ts`: the report title and last line name this item's AC and NFR (OB-08).

This is the combined FE envelope. It covers FE/code (AC-FE-01 to 16 and AC-FE-26) and FE/art (AC-FE-20 to 25). Attempt 2 ran every check on the integration branch `feat/WI-20261222-01-int` at head **`3142dbc`**. That head merges the FE/code head `ae4031c` and the FE/art head `ba02cf8`, and the checks ran against the real 195 Christmas sets in `public/art/themes/christmas/`.

Nothing failed because the two branches met, so int has no fix commit. The int head checked is `3142dbc`; once `d3686ba` is re-merged, the head will change.

Five `app-qa.spec.ts` cases failed in the full run, but they were timeouts while the machine was overloaded:
- the load average was about 8.5 (IntelliJ at 116% CPU, other lanes running);
- those cases took 3.4 to 16.8 min each, against a normal 4 to 40 s;
- the spec passes 13 of 13 when re-run on its own.

Risk tier: trunk, with no flag. The 7 trunk files Virgo reads line by line before the merge (Brief §Risk and rollout): `src/arena/assets.ts`, `src/arena/scenery-draw.ts`, `src/arena/arena.ts`, `src/app/shell.ts`, `src/app/options.ts`, `src/styles/themes.ts`, `e2e/journey-budget.spec.ts`.

### Findings
None

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| `feat/WI-20261222-01-int` @ `3142dbc` | code | merge of FE/code `ae4031c` and FE/art `ba02cf8`; no commit by this agent |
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
| T-FE-10 | the AC-FE-16 frozen-file diff | 0 | the full suite also ran: exit 1 from the 5 app-qa load timeouts, then `app-qa.spec.ts` re-run alone exits 0 (13 of 13) |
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
| Full suite | `pnpm install --frozen-lockfile && pnpm typecheck && pnpm test && pnpm build && pnpm exec playwright test --trace=off` | 1 | 622 unit tests passed; build OK; e2e 232 passed, 5 failed (all in `app-qa.spec.ts`), 1 skipped (app-perf without PERF), 2.0 h under load |
| Re-run of the failing spec | `pnpm exec playwright test e2e/app-qa.spec.ts --trace=off` | 0 | 13 of 13 passed, 2.1 min (TC-Q03, Q10, Q16, Q18 and Q28 included) |
| e2e for the theme ACs (inside the full run) | app-setup theme cases, theme-art, theme-landscape (normal, gate, reduced), journey-tags rim, journey-fairness AC-FE-11 a, journey-budget, audio-budget | 0 per case | all passed. Gzip JS 473,913 B, base +2,720 B of 10,240 B. Normal strips ready 3,816 ms after the pick, with 780 strip requests. Christmas strips ready 52 ms after Deal |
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
| AC-FE-16 | pending: QA's TC-11 full run on a quiet machine | The frozen-file diff exits 0, and install, typecheck, the unit tests and the build pass. The full e2e command exited 1: 5 load timeouts in `app-qa.spec.ts`, which passes 13 of 13 when re-run alone. That re-run is not the AC's command, so the clause stays open until QA's TC-11 run |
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
- The 5 `app-qa` failures are counted as environment, not as merge defects. Two reasons: each took 25 to 250 times its normal time while the load average was about 8.5, and the same spec passes 13 of 13 alone on the same build.
- AC-FE-13's re-run rewrote `frame-rate-christmas.md` in the worktree. I restored the committed file rather than commit on a detached head. This run's report was saved as `/var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261222-01-20261222T1640/evidence/fe/frame-rate-christmas-int.md`, and is now committed as the report in `d3686ba`.
- AC-FE-21's literal command checks the staging folder, which held the pilot only until gate 1. It was re-proved on the same 8 sets in `public/`.
- AC-FE-24 and AC-FE-26 need `--handoff`/`HANDOFF` until handoff.md is committed on `main` (FE/art's FA-04).

### Open questions
- AC-FE-16's full e2e clause is pending QA's TC-11 full run on a quiet machine (`--workers=2`). It is this envelope's only open item.

### Handoff notes for next lane
- QA and the merge: use `HANDOFF=<main checkout handoff.md>` for AC-FE-26 and `--handoff` for `theme_gates.py --check` until handoff.md is committed.
- Launch check L4 (live site requests `art/themes/christmas/index.json` with 200): the loader reads it once per pick. With the real index, all 780 strips come from the theme folder and none falls back.
- JS allowance used: 2,720 B of 10,240 B. Free disk: 12 GiB.

ENVELOPE /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261222-01-20261222T1640/FE-5.md PASS S1/S2=0
