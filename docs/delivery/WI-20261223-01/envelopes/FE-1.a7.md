## Stage return: WI-20261223-01/FE attempt 7 (FE/arena: G3 fix round 2, AC-FE-23 run on the standard config; envelope wording)

**Verdict:** PASS
**Brief:** SB-WI-20261223-01-v1 · **Skill:** nextjs-principal-agent (used as the TypeScript lane, A-46; the project is Vite + Phaser) · **Date:** 2026-12-24T05:57:00Z

Fix round 2 is on `feat/WI-20261223-01-int` in three commits on 43a265c, and the head is **4c2f8f9**. Nothing is pushed. Every check below ran on 4c2f8f9, on 4d7d334 (its parent), or on a39f634 (the red-test row and the AC-FE-02 row). Commits after a39f634 change no `src/` file: 4d7d334 changes only e2e/audio-budget.spec.ts and 4c2f8f9 only `perf/frame-rate-suite.md`.

Per the ruling, AC-FE-23's full command ran once, exactly as the AC states it, on head 4c2f8f9. It used the standard Playwright config, ports 4173/4174 and the default `dist/`, with no local config and no `E2E_SUBPATH_ORIGIN` or `BUDGET_DIST` override. Before it started, `ps` showed no other Playwright or vite preview process. It exited 0: e2e 273 passed, 0 failed, 1 skipped (PERF, which runs only with PERF=1). The log is `/private/tmp/claude-502/s/131525403561/scratchpad/ac23-std-4c2f8f9.log` (11:08 to 12:55 +07). No code changed in attempt 6 or in this attempt; attempt 7 only rewords the envelope (observer OB-FE-1.a6).

### Findings
Five open follow-ups, each with its run-ledger ruling: RV-fe-1-04, -05 and -08 by the ruling "G3 fix round 1 goes to FE/arena" (2026-12-24T00:35Z); RV-fe-2-01 by the ruling "RV-fe-2-01 (S4, 60 s raceToPodium wall-clock wait under load) is a follow-up, not a fix round" (2026-12-24T05:58Z); RV-fe-3-01 by the ruling "RV-fe-3-01 (S4, BUDGET_DIST not tied to the served build) is a follow-up, not a fix round" (2026-12-24T04:10Z).

| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV-fe-1-04 | S3-medium | e2e/theme-suite.spec.ts:156-165 | The ≥ 90% denominator of AC-FE-14 b comes from the overlay's own `clearOfPanels` and `boardOnScreen` (the trace), so a wrong panel test would also shrink the denominator | Open, a follow-up by the 00:35Z ruling: derive the denominator from DOM panel rects in the spec | AC-FE-14 b |
| RV-fe-1-05 | S4-low | src/arena/scenery-draw.ts:615 | The big tree uses the arch's draw window, but it stands 88 to 104 px left of the arch, so it is missing while the arch's x is between W + 42.7 and W + 104 | Open, a follow-up by the 00:35Z ruling: widen its window by the tree's offset | AC-FE-08 |
| RV-fe-1-08 | S4-low | src/arena/overlay.ts:835 | `renderGreetings` copies `renderArches`' panel list, so the two can drift apart | Open, a follow-up by the 00:35Z ruling: one shared panel list | AC-FE-07 |
| RV-fe-2-01 | S4-low | e2e/app-helpers.ts:68, e2e/theme-suite.spec.ts:190 | The 60 s `raceToPodium` wait times out under load, when another suite runs on the same Mac | Open, a follow-up by the 05:58Z ruling: scale the wait to the clock | AC-FE-20 |
| RV-fe-3-01 | S4-low | e2e/journey-budget.spec.ts, e2e/audio-budget.spec.ts (`BUDGET_DIST`) | `BUDGET_DIST` is not tied to the build the web server actually serves, so a run could set it to another folder than the one under test | Open, a follow-up by the 04:10Z ruling: derive the folder from the served build, or drop the override | AC-FE-13 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| `feat/WI-20261223-01-int` @ **4c2f8f9** | code | a39f634: fixture key renamed to `themed`; seam guard reads .ts, .json and .css; journey-budget can read `BUDGET_DIST`. 4d7d334: audio-budget can read `BUDGET_DIST`. 4c2f8f9: frame-rate report |
| src/arena/v12-scenery.fixture.json | code | Theme key `themed` (was `christmas`); hashes unchanged |
| docs/delivery/WI-20261223-01/perf/frame-rate-suite.md | doc | Re-measured at 4d7d334 with Christmas and all 8 parts on; the commit and the parts are named in the report (OB-05) |
| /private/tmp/claude-502/s/131525403561/scratchpad/ac23-std-4c2f8f9.log | doc | AC-FE-23 run on the standard config, 4c2f8f9, 11:08 to 12:55 +07, EXIT 0 |
| /private/tmp/claude-502/s/131525403561/scratchpad/ac23-4c2f8f9.log | doc | Attempt 5's split-port run (superseded) |
| .claude/pw.local.config.ts | config | Local and git-ignored: ports 4573/4574, its own build folder `dist-4573` (deleted afterwards), output outside the repository |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| test (red) RV-cr-2-01 | `vitest seam.test.ts -t AC-FE-02` with the fixture key put back to `"christmas"` | 1 | 1 failed: the widened guard catches the .json key. It passes again with `themed` |
| AC-FE-02 (on a39f634) | `pnpm typecheck && pnpm exec vitest run src/styles/themes.test.ts -t AC-FE-02 && test -z "$(git grep -il christmas -- src ':!*.test.ts' ':!src/styles/themes.ts')"` | 0 | 5 passed; git grep empty on the committed tree |
| AC-FE-12 (on 4d7d334) | `git diff --exit-code $B -- src/engine; ! grep -nE "Math\.random\|performance\.now\|new Date\|Date\.now" src/arena/decor.ts; vitest seam.test.ts; playwright -c .claude/pw.local.config.ts e2e/journey-fairness.spec.ts` | 0 | Engine 0 lines changed; decor.ts grep clean; seam 25/25; journey-fairness: Normal and Christmas logs equal for seeds 1 to 3, in a run of 19 passed with the budget specs |
| AC-FE-13 (on 4d7d334) | `BUDGET_DIST=dist-4573 playwright -c .claude/pw.local.config.ts e2e/journey-budget.spec.ts e2e/audio-budget.spec.ts; ! git grep -n "data:image/" -- src` | 0 | gzipped JS 478,498 B against 473,936 B at 8f6256a: +4,562 B of 10,240 B. gzipped CSS 8,360 B against 8,268 B: +92 B of 4,096 B. No image added; no `data:image/` |
| AC-FE-14 a (on 4d7d334) | `PERF=1 PERF_REPORT=docs/delivery/WI-20261223-01/perf/frame-rate-suite.md playwright -c .claude/pw.local.config.ts e2e/app-perf.spec.ts` | 0 | Seeds 1 to 3: median 120.5 fps (display-capped), 1% low 97.1 / 96.2 / 97.1 fps; PASS |
| audit_project.py (CR-024, on 4c2f8f9) | `python3 "<skills>/nextjs-principal-agent/scripts/audit_project.py" /Users/devvirgo/Workspace/primetech/werewolf-racing/.claude/worktrees/agent-a32dfa3368d3b683f` | 0 | 0 findings (0 blocking, 0 should-fix, 0 nits, 0 notes); a static scan only |
| ps before the full run | `pgrep -fl "playwright test\|cli.js test"` | 0 | No other Playwright suite running. QA's run at f07fc23 had ended |
| ps before the standard run | `pgrep -fl "playwright test\|cli.js test\|vite preview"` | 0 | None running |
| AC-FE-23 full command (on 4c2f8f9, standard config) | `B=$(git merge-base HEAD main) && git diff --exit-code "$B" -- src/engine && test -z "$(git diff "$B" -- package.json \| grep '^[+-] ' \| grep -v axe-core)" && pnpm install --frozen-lockfile && pnpm typecheck && pnpm test && pnpm build && pnpm exec playwright test --trace=off` | 0 | Engine unchanged, package.json differs only by axe-core, frozen install, typecheck, unit tests 665/665, build. e2e: 273 passed, 0 failed, 1 skipped (PERF). Log: ac23-std-4c2f8f9.log |
| AC-FE-23 full command, attempt 5 (local ports, superseded) | `B=$(git merge-base HEAD main) && git diff --exit-code "$B" -- src/engine && test -z "$(git diff "$B" -- package.json \| grep '^[+-] ' \| grep -v axe-core)" && pnpm install --frozen-lockfile && pnpm typecheck && pnpm test && pnpm exec vite build --outDir dist-4573 && BUDGET_DIST=dist-4573 pnpm exec playwright test -c .claude/pw.local.config.ts --trace=off` | 1 | Engine unchanged, package.json differs only by axe-core, frozen install, typecheck, unit tests 665/665 and build all passed. e2e: 272 passed, 1 skipped (PERF), 1 failed: TC-18 `app-subpath.spec.ts:33`, `page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:4174/werewolf-racing/` (the local config serves the subpath on 4574) |
| TC-18 alone, attempt 5 (superseded) | `E2E_SUBPATH_ORIGIN=http://127.0.0.1:4574 BUDGET_DIST=dist-4573 playwright -c .claude/pw.local.config.ts e2e/app-subpath.spec.ts -g TC-18 --trace=off` | 0 | 1 passed. Its two `dist/` file checks read the repository's shared `dist/` folder, not this head's `dist-4573` |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | AC-FE-23 full run on 4c2f8f9: theme-screens `normal` passed against the record in normal-screen-hashes.json |
| AC-FE-02 | met | AC-FE-02's full command exit 0 on a39f634 (src unchanged since) |
| AC-FE-03 | met | unit tests 665/665 on 4c2f8f9 (the AC-FE-03 cases); decor.ts grep clean |
| AC-FE-04 | met | unit tests 665/665 on 4c2f8f9 |
| AC-FE-05 | met | unit tests on 4c2f8f9, compared with the 8f6256a fixture |
| AC-FE-06 | met | full run on 4c2f8f9: theme-suite `greeting` passed; unit tests passed |
| AC-FE-07 | met | unit tests 665/665 on 4c2f8f9 (overlay-greeting.test.ts) |
| AC-FE-08 | met | unit tests on 4c2f8f9, compared with the 8f6256a fixture |
| AC-FE-09 | met | unit tests on 4c2f8f9 (journey-contrast.test.ts) |
| AC-FE-10 | met | full run on 4c2f8f9: theme-suite and theme-landscape `reduced` passed |
| AC-FE-11 | met | full run on 4c2f8f9: theme-landscape `normal` and theme-screens `normal` passed |
| AC-FE-12 | met | AC-FE-12 commands exit 0 on 4d7d334; journey-fairness passed again in the 4c2f8f9 full run |
| AC-FE-13 | met | AC-FE-13 commands exit 0 on 4d7d334 (numbers above); the budget specs passed again in the 4c2f8f9 full run |
| AC-FE-14 | met | perf exit 0 on 4d7d334; theme-suite `visibility` and `app-panels` passed in the 4c2f8f9 full run |
| AC-FE-15 | met | unit tests on 4c2f8f9; theme-screens `wording` cases passed in the full run |
| AC-FE-16 | met | dress.ts grep clean; theme-screens `greeting` and `undress` passed in the full run |
| AC-FE-17 | met | theme-screens `setup-decor` passed in the 4c2f8f9 full run |
| AC-FE-18 | met | theme-screens `podium-decor` passed in the 4c2f8f9 full run |
| AC-FE-19 | met | theme-screens `results-decor` passed in the 4c2f8f9 full run |
| AC-FE-20 | met | theme-screens `layout`, `contrast` and `still` passed in the 4c2f8f9 full run |
| AC-FE-21 | met | theme-suite and theme-screens `gate` passed in the 4c2f8f9 full run |
| AC-FE-22 | met | unit tests on 4c2f8f9 (themes.test.ts AC-FE-22) |
| AC-FE-23 | met | The full command exited 0 on 4c2f8f9 on the standard config: 273 passed, 0 failed, 1 skipped (log ac23-std-4c2f8f9.log) |

### Assumptions
- `BUDGET_DIST` is a test-only override in journey-budget.spec.ts and audio-budget.spec.ts. Without it, they read `dist/`, the folder QA's preview serves. It changes no product code.
- Superseded by the standard-config AC-FE-23 run on 4c2f8f9 (TC-18 passed there on 4174 against the default `dist/`): TC-18's `dist/.nojekyll` and roster-json checks read the shared `dist/` folder, not this head's `dist-4573`. Its page checks ran against this head's build on 4574.

### Open questions
- None

### Handoff notes for next lane
- QA can start again on the final head, 4c2f8f9. The default `dist/` now holds this head's build.
- The five follow-ups in Findings are for a later work item or an orchestrator ruling. None blocks the merge.
