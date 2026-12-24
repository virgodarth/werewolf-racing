## Stage return: WI-20261223-01/FE attempt 4 (FE/arena: G3 fix round 1 on the integration branch)

**Verdict:** PASS
**Brief:** SB-WI-20261223-01-v1 · **Skill:** nextjs-principal-agent (used as the TypeScript lane, A-46; the project is Vite + Phaser) · **Date:** 2026-12-24T02:05:00Z

The fix covers the 7 G3 findings assigned in round 1, plus the 2 that duplicate them. The work is one commit on `feat/WI-20261223-01-int`, 43a265c on top of f07fc23. Nothing was pushed. RV-fe-1-04, -05 and -08 stay open as follow-ups, as ruled.

### Findings
None open. The 7 G3 round-1 findings assigned to this lane are fixed in 43a265c and listed with their original severities under "Fixed in this round" at the end.

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| `feat/WI-20261223-01-int` @ **43a265c** | code | G3 fix round 1, one commit on f07fc23 |
| src/arena/v12-scenery.fixture.json | code | Version 12 draw-call record from 8f6256a (2 themes × 7 views: call count and hash) |
| docs/delivery/WI-20261223-01/perf/frame-rate-suite.md | doc | Re-measured at this head: median 120.5 fps, 1% low 96.2 to 97.1 fps, seeds 1 to 3, PASS |
| .claude/pw.local.config.ts | config | Local only and git-ignored: ports 4573/4574, own `dist-4573` (deleted after the runs), output outside the repository. Taken from FE/screens' file so QA's preview on 4173 stayed untouched |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| audit_project.py (CR-024) | `python3 "<skills>/nextjs-principal-agent/scripts/audit_project.py" /Users/devvirgo/Workspace/primetech/werewolf-racing/.claude/worktrees/agent-a32dfa3368d3b683f` at 43a265c | 0 | 0 findings (0 blocking, 0 should-fix, 0 nits, 0 notes); static scan only; floors.json is 43 days old |
| test (red) RV-cr-1-03 unit | `vitest shell.test.ts -t AC-FE-15` with `stringsFor` planted to word every screen | 1 | 1 failed, as intended; it passes once restored |
| test (red) RV-fe-1-06 | `vitest themes.test.ts -t A-614` with `in` restored | 1 | 1 failed, as intended; it passes with `Object.hasOwn` |
| AC-FE-02 | `pnpm typecheck && vitest themes.test.ts -t AC-FE-02 && test -z "$(git grep -il christmas -- src ':!*.test.ts' ':!src/styles/themes.ts')"` | 0 | 5 passed; the grep is empty |
| AC-FE-05 | `vitest decor.test.ts -t AC-FE-05` | 0 | 7 passed (compared with the 8f6256a record) |
| AC-FE-08 | `vitest decor.test.ts -t AC-FE-08` | 0 | 4 passed (compared with the 8f6256a record) |
| RV-fe-1-03 all-on-minus-one | `vitest decor.test.ts` | 0 | 35 passed, the fixture guard and 4 per-part cases included |
| AC-FE-14 a | `PERF=1 PERF_REPORT=…/frame-rate-suite.md playwright -c .claude/pw.local.config.ts app-perf.spec.ts` | 0 | PASS, report updated |
| AC-FE-14 b, c | `theme-suite -g "visibility\|app-panels"` (in the full theme-suite run) | 0 | visibility and the new app-panels both passed |
| AC-FE-15 | `vitest shell.test.ts -t AC-FE-15` and `theme-screens -g wording` | 0 | 3 unit tests passed; the wording, Reveal and wording-off e2e cases passed |
| AC-FE-16 | `! grep -nE "Math\.random\|performance\.now\|new Date\|Date\.now" src/app/screens/dress.ts` and `theme-screens -g "greeting\|undress"` | 0 | grep clean; e2e passed |
| Seam guards | `vitest seam.test.ts themes.test.ts` | 0 | 38 passed |
| Typecheck | `pnpm typecheck` | 0 | |
| Unit tests | `pnpm test` | 0 | 665/665 |
| Build | `pnpm exec vite build --outDir dist-fe` (separate output folder; deleted afterwards) | 0 | |
| theme-suite + theme-screens, full | `playwright -c .claude/pw.local.config.ts e2e/theme-suite.spec.ts e2e/theme-screens.spec.ts --trace=off` | 1 | 30 passed, 5 failed. All 5 failed the same way: the race stayed in "Racing" past 60 s, with 0:17 still on the clock. QA's suite was running in this worktree at the same time and load average was 16 |
| The 5 re-run once QA finished | `theme-screens -g "undress: under Normal\|layout "` | 0 | 5/5 passed |
| Earlier interrupted run | the same full command (first try) | killed | 2 wording cases failed in teardown with a missing trace file (`ENOENT …/test-results/local-4573/.playwright-artifacts-2/traces/…`): the output folder was removed under the run. Re-run with output outside the repository and traces off: both passed |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | unchanged since attempt 3 |
| AC-FE-02 | met | AC command exit 0, and the seam guard against regressions |
| AC-FE-03 | met | unit 665/665 |
| AC-FE-04 | met | unit 665/665 |
| AC-FE-05 | met | compared with the 8f6256a record, exit 0 |
| AC-FE-06 | met | theme-suite greeting passed; unit tests passed |
| AC-FE-07 | met | theme-suite greeting passed; unit tests passed |
| AC-FE-08 | met | compared with the 8f6256a record, exit 0 |
| AC-FE-09 | met | unit tests; theme-suite reduced passed |
| AC-FE-10 | met | unit tests; theme-suite reduced passed |
| AC-FE-11 | met | theme-screens normal passed in the full theme-screens run (theme-landscape unchanged since attempt 3) |
| AC-FE-12 | met | attempt 3. This round touches no engine code and no budget-relevant size, and adds no image (only a JSON fixture under src/arena) |
| AC-FE-13 | met | attempt 3. This round touches no engine code and no budget-relevant size, and adds no image (only a JSON fixture under src/arena) |
| AC-FE-14 | met | perf PASS; visibility and the new app-panels passed |
| AC-FE-15 | met | unit and e2e above, both new clauses covered |
| AC-FE-16 | met | grep and e2e above |
| AC-FE-17 | met | theme-screens full run passed, with the 5 load failures re-run green |
| AC-FE-18 | met | theme-screens full run passed, with the 5 load failures re-run green |
| AC-FE-19 | met | theme-screens full run passed, with the 5 load failures re-run green |
| AC-FE-20 | met | theme-screens full run passed, with the 5 load failures re-run green |
| AC-FE-21 | met | theme-screens full run passed, with the 5 load failures re-run green |
| AC-FE-22 | met | themes.test.ts passed |
| AC-FE-23 | met | attempt 3's full re-run (630e340). Per the instruction, the full suite was not re-run this round |

### Assumptions
- The version 12 record stores a call count and an FNV-1a hash per view, not the full call lists (about 1 MB). The guard test shows that one planted call changes the hash.
- The overlay change for RV-fe-1-02 (clearing a chip's transform when it isn't placed) does not change behaviour: the chip was already hidden. It only stops a stale position from being read as current.
- Moving the per-screen choice into `stringsFor` in shell.ts is the smallest way to unit-test that clause. Both callers behave as before.
- The 5 load failures are read as contention, not defects: the race clock ran slow under load average 16 while QA's suite ran in this worktree, and all 5 passed once it had finished.

### Open questions
- None

### Handoff notes for next lane
- Reviewers: the trunk-file diffs this round are src/app/shell.ts (stringsFor), src/arena/overlay.ts (a 5-line chip reset) and src/styles/themes.ts (`hasOwn` and the comment).
- RV-fe-1-04, -05 and -08 stay open as follow-ups, as ruled.

### Fixed in this round
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV-fe-1-01 (= RV-cr-1-02) | S2-high | src/arena/decor.ts | Two comments named the theme | Fixed in 43a265c. Reworded to "holiday-eve parts" and "a generic Santa". `seam.test.ts` now checks that no shipped file outside themes.ts names it, comments included | AC-FE-02 (e) |
| RV-cr-1-01 | S2-high | src/app/screens/dress.ts:88 | A comment named a forbidden time or random source | Fixed in 43a265c. Reworded to "(no random source, NFR-88)". `seam.test.ts` checks decor.ts and dress.ts for every forbidden name | AC-FE-16 |
| RV-fe-1-02 | S2-high | e2e/theme-suite.spec.ts `app-panels`; src/arena/overlay.ts | The winner card can never reach a chip row, so the old case proved nothing | Fixed in 43a265c. The case now uses the final-stretch panel, which starts at stage y 52 and covers both chip rows (y 75 and y 128 to 146). The test runs the app on a 30 s clock and samples every 50 ms through FinalStretch. It asserts that some chip box met the panel, and that every chip whose box met it was hidden. The AC wording is unchanged. Small source change: a chip not placed in a frame now loses its stale position, so an old position is never read as current | AC-FE-14 c |
| RV-fe-1-03 | S2-high | src/arena/decor.test.ts; new src/arena/v12-scenery.fixture.json | The "off equals version 12" tests compared today's code with itself | Fixed in 43a265c. I recorded version 12's draw calls at 8f6256a in a scratch worktree (since removed): calls in order, keyed `colour\|x\|y\|w\|h`, one FNV-1a hash and a call count per view, for Normal and Christmas, 7 views. Christmas with a part off is now compared with that record, and Normal and Christmas with every new part off match it exactly. New "all on minus one" tests, one each for sleigh, eveSky, greeting and props at 9 views: the calls a part's switch removes from the all-on draw equal the calls that part adds to version 12 | AC-FE-05, AC-FE-08 |
| RV-cr-1-03 | S3-medium | e2e/theme-screens.spec.ts :102, :120; src/app/shell.ts; src/app/shell.test.ts | Two AC-FE-15 clauses had no test | Fixed in 43a265c. (1) The Reveal case now goes through `toReveal` and checks the Reveal's own "Cuộc đua mới" (Normal words, no "Giáng Sinh"). (2) The wording-off case now also checks results: the title "Kết quả chung cuộc" and Normal's "Đua lại" and "Cuộc đua mới". In shell.ts the per-screen choice is now a pure exported `stringsFor(name, …)`, used by both language paths. The unit test checks all 8 screens, and it failed when `stringsFor` was planted to send the Christmas words to every screen | AC-FE-15 |
| RV-fe-1-06 (= RV-cr-1-04) | S4-low | src/styles/themes.ts `withoutParts` | `in` accepted inherited names | Fixed in 43a265c. Now uses `Object.hasOwn`. New unit cases `-toString`, `-__proto__`, `-constructor` and `-hasOwnProperty` return the theme unchanged; the case failed with `in` | AC-FE-02 (A-614) |
| RV-fe-1-07 | S4-low | src/styles/themes.ts:129 | The comment still described the build-time switches | Fixed in 43a265c. It now reads as the kill switch: the gate is closed, all 8 parts are approved, and turning one off means setting it to false together with its suite-gate.md row | n/a |
