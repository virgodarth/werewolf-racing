## Stage return: WI-20261223-01/FE attempt 5 (FE/arena: G3 fix round 2 on the integration branch)

**Verdict:** NEEDS-DECISION
**Brief:** SB-WI-20261223-01-v1 · **Skill:** nextjs-principal-agent (used as the TypeScript lane, A-46; the project is Vite + Phaser) · **Date:** 2026-12-24T04:10:00Z

Fix round 2 is on `feat/WI-20261223-01-int` in three commits on 43a265c, and the head is **4c2f8f9**. Nothing is pushed. Every check below ran on 4c2f8f9 or on 4d7d334, its parent. 4c2f8f9 changes only `perf/frame-rate-suite.md`.

The AC-FE-23 full command exited 1 on 4c2f8f9: 272 passed, 1 skipped (PERF), 1 failed. The one failure, TC-18, could not reach `127.0.0.1:4174`, because this lane runs on 4573/4574 to keep clear of QA's 4173/4174. Re-run alone with `E2E_SUBPATH_ORIGIN=http://127.0.0.1:4574`, TC-18 exited 0. Both results are reported as they happened (OB-03). Because the single AC-FE-23 command exited 1, AC-FE-23 is marked not met. Every other AC is met on this head.

Decision needed: (a) accept AC-FE-23 on the full run plus the TC-18 re-run on the lane's own port, or (b) have me run the full command once more on the standard ports 4173/4174 (about 1.8 h), which needs QA's preview to stay down for that time.

### Findings
Open findings. G3 fix round 1 left these as follow-ups (run-ledger ruling "G3 fix round 1 goes to FE/arena", 2026-12-24T00:35Z), and fix round 2 does not change that:

| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV-fe-1-04 | S3-medium | e2e/theme-suite.spec.ts:156-165 | The ≥ 90% denominator of AC-FE-14 b comes from the overlay's own `clearOfPanels` and `boardOnScreen` (the trace), so a wrong panel test would also shrink the denominator | Open, a follow-up by ruling: derive the denominator from DOM panel rects in the spec | AC-FE-14 b |
| RV-fe-1-05 | S4-low | src/arena/scenery-draw.ts:615 | The big tree uses the arch's draw window, but it stands 88 to 104 px left of the arch, so it is missing while the arch's x is between W + 42.7 and W + 104 | Open, a follow-up by ruling: widen its window by the tree's offset | AC-FE-08 |
| RV-fe-1-08 | S4-low | src/arena/overlay.ts:835 | `renderGreetings` copies `renderArches`' panel list, so the two can drift apart | Open, a follow-up by ruling: one shared panel list | AC-FE-07 |
| RV-fe-2-01 | S4-low | e2e/app-helpers.ts:68, e2e/theme-suite.spec.ts:190 | The 60 s `raceToPodium` wait times out under load, when another suite runs on the same Mac | Open, a follow-up by ruling: scale the wait to the clock | AC-FE-20 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| `feat/WI-20261223-01-int` @ **4c2f8f9** | code | a39f634: fixture key renamed to `themed`; seam guard reads .ts, .json and .css; journey-budget can read `BUDGET_DIST`. 4d7d334: audio-budget can read `BUDGET_DIST`. 4c2f8f9: frame-rate report |
| src/arena/v12-scenery.fixture.json | code | Theme key `themed` (was `christmas`); hashes unchanged |
| docs/delivery/WI-20261223-01/perf/frame-rate-suite.md | doc | Re-measured at 4d7d334 with Christmas and all 8 parts on; the commit and the parts are named in the report (OB-05) |
| /private/tmp/claude-502/s/131525403561/scratchpad/ac23-4c2f8f9.log | doc | Full log of the AC-FE-23 run (09:18 to 11:04 +07) |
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
| AC-FE-23 full command (on 4c2f8f9) | `B=$(git merge-base HEAD main) && git diff --exit-code "$B" -- src/engine && test -z "$(git diff "$B" -- package.json \| grep '^[+-] ' \| grep -v axe-core)" && pnpm install --frozen-lockfile && pnpm typecheck && pnpm test && pnpm exec vite build --outDir dist-4573 && BUDGET_DIST=dist-4573 pnpm exec playwright test -c .claude/pw.local.config.ts --trace=off` | 1 | Engine unchanged, package.json differs only by axe-core, frozen install, typecheck, unit tests 665/665 and build all passed. e2e: 272 passed, 1 skipped (PERF), 1 failed: TC-18 `app-subpath.spec.ts:33`, `page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:4174/werewolf-racing/` (the local config serves the subpath on 4574) |
| TC-18 alone (on 4c2f8f9) | `E2E_SUBPATH_ORIGIN=http://127.0.0.1:4574 BUDGET_DIST=dist-4573 playwright -c .claude/pw.local.config.ts e2e/app-subpath.spec.ts -g TC-18 --trace=off` | 0 | 1 passed. Its two `dist/` file checks read the repository's shared `dist/` folder, not this head's `dist-4573` |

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
| AC-FE-23 | not met | The full command exited 1 on 4c2f8f9. Every clause passed except one e2e case, TC-18, which failed only because it targets port 4174, which this lane must avoid. Re-run alone with its origin set to this lane's 4574, it exited 0. See the decision above |

### Assumptions
- `BUDGET_DIST` is a test-only override in journey-budget.spec.ts and audio-budget.spec.ts. Without it, they read `dist/`, the folder QA's preview serves. It changes no product code.
- TC-18's `dist/.nojekyll` and roster-json checks read the shared `dist/` folder, not this head's `dist-4573`. Its page checks ran against this head's build on 4574.

### Open questions
- AC-FE-23: accept it on the full run (only TC-18 failed, on port 4174) plus TC-18 alone on 4574 (exit 0), or require one more full run on the standard ports 4173/4174 (about 1.8 h, with QA's preview down for that time)?

### Handoff notes for next lane
- QA can start again on the final head, 4c2f8f9.
- The four follow-ups in Findings are for a later work item or an orchestrator ruling. None blocks the merge.
