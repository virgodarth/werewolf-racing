## Stage return: WI-20261210-01/QA attempt 3

**Verdict:** PASS
**Brief:** SB-WI-20261210-01-v1 · **Skill:** playwright-qa-agent · **Date:** 2026-12-15T07:30:00Z

Delta rerun after FE attempt 10 (RV-FE2-01 to RV-FE2-05). The head is 41b3722ec3800e7d7bed77bb6e5729c7b15913e0, a docs-only fast-forward over f781b3b (README.md and design-spec.md; the code diff check below exits 0), so the code is identical to f781b3b, where the cases ran. All 56 cases (TC-01 to TC-29, TC-Q01 to TC-Q27) are met; the cases FE attempt 10 touched were rerun, and the rest are carried from QA-2 at b369d63 (full e2e 112 of 112). No defect found.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| FE8-04 | S4-low | `e2e/app-cycles.spec.ts` TC-13, arena frame loop | Still open. One stall in Finishing seen in FE's runs, never reproduced by QA. app-cycles was not rerun in QA-3 (not affected by FE attempt 10); it passed in QA-2 | If it recurs, record `__arenaTest.trace().ticks` at the stall (FE lane) | AC-FE-24, TC-26 |
| QA-03 | S4-low | TC-11 | QA did not repeat the headed fps run; TC-11 rests on FE's Task 6.a re-measure on option D, Virgo's gate rows, and the qa-harness and race-layout e2e rerun here. iPhone NOT PROVEN (row 27) | none | TC-11 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| head SHA 41b3722ec3800e7d7bed77bb6e5729c7b15913e0 | ref | the head; code identical to f781b3b (cases ran there) |
| /Users/devvirgo/Workspace/primetech/werewolf-racing/docs/delivery/WI-20261210-01/qa/test-cases.md | doc | status column "Passed (QA-3, 41b3722)" for all 56 cases and an "Execution status, QA attempt 3" section |
| /Users/devvirgo/Workspace/primetech/werewolf-racing/docs/delivery/WI-20261210-01/qa/report/wi10-qa-report.xlsx | doc | workbook regenerated at 41b3722 (rerun rows marked, others "carried from QA-2 at b369d63") |
| /Users/devvirgo/Workspace/primetech/werewolf-racing/docs/delivery/WI-20261210-01/qa/report/results.json, commands.json | data | results and the 29 commands of this rerun with exit codes |
| /Users/devvirgo/Workspace/primetech/werewolf-racing/docs/delivery/WI-20261210-01/qa/report/tc-report/ | doc | testcase-report.md and testcase-results.xml (56/56 passed) |
| /private/tmp/claude-502/s/074288126863/scratchpad/run3.log | log | install, typecheck, test, build, affected e2e |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| install | pnpm install --frozen-lockfile | 0 | ok |
| typecheck | pnpm typecheck | 0 | clean |
| unit | pnpm test | 0 | 46 files, 409 tests passed |
| build | pnpm build | 0 | built |
| e2e (affected) | pnpm exec playwright test e2e/app-race.spec.ts e2e/app-results.spec.ts e2e/arena-find.spec.ts e2e/race-layout.spec.ts e2e/arena-overlay.spec.ts e2e/qa-harness.spec.ts (ports 4173 and 4174) | 0 | 47 passed, 0 failed, 21.1 min |
| code identical | git diff --quiet f781b3b 41b3722 -- src e2e package.json pnpm-lock.yaml public | 0 | no code, test, package or public change; the 2 changed files are README.md and design-spec.md (+8/-5) |
| per-case unit runs | 21 `pnpm exec vitest run <files>` commands in report/commands.json (engine, arena, app) | 0 | all 21 exit 0 |
| package, lockfile, public | git diff --exit-code main -- package.json pnpm-lock.yaml public | 0 | unchanged |
| seam | no Date.now or innerHTML in src/app, src/arena (non-test) | 0 | clean |
| Winner screen | src/app/screens/winner.ts and winner-text.ts absent | 0 | gone |
| README (TC-Q26) at 41b3722 | the four sections "Race rules and timing", "Race flow", "Fairness and pacing runs", "Measure the race screen" each appear once | 0 | present |
| design-spec errata (TC-Q26) at 41b3722 | design-spec.md diff against main has 0 removed and 24 added lines | 0 | added lines only |
| gate quotes | 'Task 6.a gate' and 'Task 6.b gate' in handoff.md | 0 | present |
| reports | task-6a-report.md and task-6b-report.md non-empty | 0 | ok |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-DC-01 | met | cases TC-Q26 passed; README grep prints 1 (sections now present); design-spec.md diff has 21 added lines and 0 removed; doc_audit.py not run by QA; carried from QA-2 at b369d63 |
| AC-DC-02 | met | cases TC-Q26 passed; README grep prints 1 (sections now present); design-spec.md diff has 21 added lines and 0 removed; doc_audit.py not run by QA; carried from QA-2 at b369d63 |
| AC-FE-01 | met | cases TC-01, TC-Q03 passed; vitest race-on, clock, game 39 passed; carried from QA-2 at b369d63 |
| AC-FE-02 | met | cases TC-02, TC-03, TC-Q02, TC-Q15 passed; vitest places, winner, leaderboard 24 passed; carried from QA-2 at b369d63 |
| AC-FE-03 | met | cases TC-04 passed; vitest pacing, boundary 22 passed; pnpm test:stat exit 0 (47 passed, 1 skipped) incl. NFR-13 on option D (handoff row 40); carried from QA-2 at b369d63 |
| AC-FE-04 | met | cases TC-05, TC-Q01 passed; vitest skip 6 passed; carried from QA-2 at b369d63 |
| AC-FE-05 | met | cases TC-06, TC-07, TC-Q07 passed; vitest stop 12 passed; e2e: app-stop 'a finish beats an open stop dialog' (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min), carried from QA-2); carried from QA-2 at b3 |
| AC-FE-06 | met | cases TC-08 passed; vitest leaderboard, board 13 passed (fixed rows with crossfade, row 41); rerun at 41b3722 (code identical to f781b3b): e2e app-race, app-results, arena-find, race-layout, |
| AC-FE-07 | met | cases TC-09 passed; vitest src/engine 168 passed; git diff package.json pnpm-lock.yaml public exit 0; carried from QA-2 at b369d63 |
| AC-FE-08 | met | cases TC-10 passed; pnpm test:stat exit 0; task-6b-report.md non-empty; Virgo's answer quoted in handoff.md rows 29 to 32 and the option D rows 39 to 41; carried from QA-2 at b369d63 |
| AC-FE-09 | met | cases TC-12 passed; vitest draw 15 passed (as amended by rows 33 to 35: leader not enlarged, everyone in view, 5 rows, staggered depth); rerun at 41b3722 (code identical to f781b3b): e2e app |
| AC-FE-10 | met | cases TC-13, TC-Q14, TC-Q24 passed; vitest tags 9 passed (as amended by row 36: up to 50 tags); e2e: qa-harness 'never more than 50 name tags' (rerun at 41b3722 (code identical to f781b3b): e2e app-race, ap |
| AC-FE-11 | met | cases TC-14, TC-Q11, TC-Q13 passed; vitest camera, find 18 passed (follow to the line, row 39); e2e: app-race find and Follow the leader; arena-find (rerun at 41b3722 (code identical to f781b3b): e2e app-ra |
| AC-FE-12 | met | cases TC-15, TC-Q17, TC-Q18 passed; vitest progress, board 13 passed; e2e: app-start start-line list; app-race Top 10 and fixed rows (rerun at 41b3722 (code identical to f781b3b): e2e app-race, app-results, |
| AC-FE-13 | met | cases TC-16 passed; vitest scenery 9 passed; public diff exit 0; rerun at 41b3722 (code identical to f781b3b): e2e app-race, app-results, arena-find, race-layout, arena-overlay, qa-harness,  |
| AC-FE-14 | met | cases TC-11, TC-Q25, TC-Q27 passed; e2e: qa-harness, race-layout (rerun at 41b3722 (code identical to f781b3b): e2e app-race, app-results, arena-find, race-layout, arena-overlay, qa-harness, 47 passed, exit |
| AC-FE-15 | met | cases TC-17 passed; vitest animation, residency, loop 41 passed; e2e: arena-finish (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min), carried from QA-2); carried from QA-2 at b369d63 |
| AC-FE-16 | met | cases TC-17 passed; vitest animation, residency, loop 41 passed; e2e: arena-finish (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min), carried from QA-2); carried from QA-2 at b369d63 |
| AC-FE-17 | met | cases TC-21 passed; vitest flow 6 passed (17/44/71/98/152/260 s); e2e: app-race (c) FinalStretch (rerun at 41b3722 (code identical to f781b3b): e2e app-race, app-results, arena-find, race-la |
| AC-FE-18 | met | cases TC-18, TC-Q04, TC-Q05, TC-Q19 passed; vitest setup-parse, options 27 passed; e2e: app-setup (b, c) presets and windows (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min), carried from QA-2); carried from QA- |
| AC-FE-19 | met | cases TC-20, TC-Q06 passed; e2e: app-start (b, c) and (d) (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min), carried from QA-2); carried from QA-2 at b369d63 |
| AC-FE-20 | met | cases TC-Q12 passed; vitest clock-text 7 passed; e2e: app-race (a, b) and (c) (rerun at 41b3722 (code identical to f781b3b): e2e app-race, app-results, arena-find, race-layout, arena-overlay, |
| AC-FE-21 | met | cases TC-22, TC-Q08, TC-Q09 passed; e2e: app-finish (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min), carried from QA-2); carried from QA-2 at b369d63 |
| AC-FE-22 | met | cases TC-23, TC-24, TC-Q20 passed; vitest results-text 4 passed (all-random case proven by unit test only, row 38); e2e: app-results Verification, random-place spec (rerun at 41b3722 (code identical to f78 |
| AC-FE-23 | met | cases TC-25, TC-Q22 passed; e2e: app-stop (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min), carried from QA-2); carried from QA-2 at b369d63 |
| AC-FE-24 | met | cases TC-26, TC-Q21 passed; e2e: app-cycles TC-13 (20 Race again rounds: start line 8 to 28 ms, heap ratio about 1.0) and TC-20 (20 stops). FE8-04, an intermittent TC-13 stall in Finishing seen once |
| AC-FE-25 | met | cases TC-27, TC-Q10 passed; vitest strings 13 passed; e2e: app-language at 1280x720 and 1920x1080 (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min), carried from QA-2); carried from QA-2 at b369d6 |
| AC-FE-26 | met | cases TC-28 passed; e2e: race-layout: area, bottom band (V-02), 3 seeded 200-runner races, leader followed and find=5; overlap reported not gated (row 37) (rerun at 41b3722 (code identical t |
| AC-FE-27 | met | cases TC-19, TC-29, TC-Q14, TC-Q16 passed; e2e: app-start 'paste to race in four host actions and at most 10 s of waiting' (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min), carried from QA-2); carried from QA-2 |
| TC-01 | met | vitest race-on, clock, game 39 passed; carried from QA-2 at b369d63 |
| TC-02 | met | vitest places, winner, leaderboard 24 passed; carried from QA-2 at b369d63 |
| TC-03 | met | vitest places, winner (k = 0, 1, 2 rows; same run as TC-02, 24 passed); app-results random-place spec (seed 9531, one crossing at zero) passed in the e2e run; carried from QA-2 at b369d63 |
| TC-04 | met | vitest pacing, boundary 22 passed; pnpm test:stat exit 0 (47 passed, 1 skipped) incl. NFR-13 on option D (handoff row 40); carried from QA-2 at b369d63 |
| TC-05 | met | vitest skip 6 passed; carried from QA-2 at b369d63 |
| TC-06 | met | vitest stop 12 passed; e2e: app-stop 'a finish beats an open stop dialog' (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min), carried from QA-2); carried from QA-2 at b369d63 |
| TC-07 | met | vitest restart-replay, countdown 11 passed; e2e: app-start (b, c) Dem lai spec (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min), carried from QA-2); carried from QA-2 at b369d63 |
| TC-08 | met | vitest leaderboard, board 13 passed (fixed rows with crossfade, row 41); rerun at 41b3722 (code identical to f781b3b): e2e app-race, app-results, arena-find, race-layout, arena-overlay, qa-harness, 47 passed, exit 0 (21.1 min); vitest rerun at 41b3722 exit 0 |
| TC-09 | met | vitest src/engine 168 passed; git diff package.json pnpm-lock.yaml public exit 0; carried from QA-2 at b369d63 |
| TC-10 | met | pnpm test:stat exit 0; task-6b-report.md non-empty; Virgo's answer quoted in handoff.md rows 29 to 32 and the option D rows 39 to 41; carried from QA-2 at b369d63 |
| TC-11 | met | e2e: qa-harness, race-layout (rerun at 41b3722 (code identical to f781b3b): e2e app-race, app-results, arena-find, race-layout, arena-overlay, qa-harness, 47 passed, exit 0 (21.1 min)); Task 6.a report (re-measure on option D, headed on the M4 Pro by FE-8) non-empty; gate rows quoted in handoff.md;  |
| TC-12 | met | vitest draw 15 passed (as amended by rows 33 to 35: leader not enlarged, everyone in view, 5 rows, staggered depth); rerun at 41b3722 (code identical to f781b3b): e2e app-race, app-results, arena-find, race-layout, arena-overlay, qa-harness, 47 passed, exit 0 (21.1 min); vitest rerun at 41b3722 exit |
| TC-13 | met | vitest tags 9 passed (as amended by row 36: up to 50 tags); e2e: qa-harness 'never more than 50 name tags' (rerun at 41b3722 (code identical to f781b3b): e2e app-race, app-results, arena-find, race-layout, arena-overlay, qa-harness, 47 passed, exit 0 (21.1 min)); rerun at 41b3722 (code identical to  |
| TC-14 | met | vitest camera, find 18 passed (follow to the line, row 39); e2e: app-race find and Follow the leader; arena-find (rerun at 41b3722 (code identical to f781b3b): e2e app-race, app-results, arena-find, race-layout, arena-overlay, qa-harness, 47 passed, exit 0 (21.1 min)); rerun at 41b3722 (code identic |
| TC-15 | met | vitest progress, board 13 passed; e2e: app-start start-line list; app-race Top 10 and fixed rows (rerun at 41b3722 (code identical to f781b3b): e2e app-race, app-results, arena-find, race-layout, arena-overlay, qa-harness, 47 passed, exit 0 (21.1 min)); rerun at 41b3722 (code identical to f781b3b):  |
| TC-16 | met | vitest scenery 9 passed; public diff exit 0; rerun at 41b3722 (code identical to f781b3b): e2e app-race, app-results, arena-find, race-layout, arena-overlay, qa-harness, 47 passed, exit 0 (21.1 min); vitest rerun at 41b3722 exit 0 |
| TC-17 | met | vitest animation, residency, loop 41 passed; e2e: arena-finish (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min), carried from QA-2); carried from QA-2 at b369d63 |
| TC-18 | met | vitest setup-parse, options 27 passed; e2e: app-setup (b, c) presets and windows (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min), carried from QA-2); carried from QA-2 at b369d63 |
| TC-19 | met | e2e: app-start 'paste to race in four host actions and at most 10 s of waiting' (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min), carried from QA-2); carried from QA-2 at b369d63 |
| TC-20 | met | e2e: app-start (b, c) and (d) (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min), carried from QA-2); carried from QA-2 at b369d63 |
| TC-21 | met | vitest flow 6 passed (17/44/71/98/152/260 s); e2e: app-race (c) FinalStretch (rerun at 41b3722 (code identical to f781b3b): e2e app-race, app-results, arena-find, race-layout, arena-overlay, qa-harness, 47 passed, exit 0 (21.1 min)); rerun at 41b3722 (code identical to f781b3b): e2e app-race, app-re |
| TC-22 | met | e2e: app-finish (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min), carried from QA-2); carried from QA-2 at b369d63 |
| TC-23 | met | vitest results-text 4 passed (all-random case proven by unit test only, row 38); e2e: app-results Verification, random-place spec (rerun at 41b3722 (code identical to f781b3b): e2e app-race, app-results, arena-find, race-layout, arena-overlay, qa-harness, 47 passed, exit 0 (21.1 min)); rerun at 41b3 |
| TC-24 | met | e2e: app-results Podium 2-1-3, Final results, DNF last, 200-runner pinned top 3 (rerun at 41b3722 (code identical to f781b3b): e2e app-race, app-results, arena-find, race-layout, arena-overlay, qa-harness, 47 passed, exit 0 (21.1 min)); rerun at 41b3722 (code identical to f781b3b): e2e app-race, app |
| TC-25 | met | e2e: app-stop (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min), carried from QA-2); carried from QA-2 at b369d63 |
| TC-26 | met | e2e: app-cycles TC-13 (20 Race again rounds: start line 8 to 28 ms, heap ratio about 1.0) and TC-20 (20 stops). FE8-04, an intermittent TC-13 stall in Finishing seen once in FE's runs, is still open; it did not recur in this run (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min), carried from QA-2) |
| TC-27 | met | vitest strings 13 passed; e2e: app-language at 1280x720 and 1920x1080 (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min), carried from QA-2); carried from QA-2 at b369d63 |
| TC-28 | met | e2e: race-layout: area, bottom band (V-02), 3 seeded 200-runner races, leader followed and find=5; overlap reported not gated (row 37) (rerun at 41b3722 (code identical to f781b3b): e2e app-race, app-results, arena-find, race-layout, arena-overlay, qa-harness, 47 passed, exit 0 (21.1 min)); rerun at |
| TC-29 | met | vitest seam, gap 37 passed; install, typecheck, test 405, build, e2e all exit 0; no Date.now/innerHTML in src/app or src/arena; Winner screen files gone; carried from QA-2 at b369d63 |
| TC-Q01 | met | vitest skip 6 passed; e2e: app-finish (Xem ket qua only from P crossings) (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min), carried from QA-2); carried from QA-2 at b369d63 |
| TC-Q02 | met | vitest places; e2e: qa-harness n=1 wins; app-results fewer runners (rerun at 41b3722 (code identical to f781b3b): e2e app-race, app-results, arena-find, race-layout, arena-overlay, qa-harness, 47 passed, exit 0 (21.1 min)); rerun at 41b3722 (code identical to f781b3b): e2e app-race, app-results, are |
| TC-Q03 | met | vitest race-on 39 passed; carried from QA-2 at b369d63 |
| TC-Q04 | met | vitest setup-parse 27 passed (unit test only, row 38); carried from QA-2 at b369d63 |
| TC-Q05 | met | e2e: app-setup '(a, f)' options kept, Rules card off, reset on reload; credit line spec (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min), carried from QA-2); carried from QA-2 at b369d63 |
| TC-Q06 | met | vitest countdown; e2e: app-start (d) Dem lai withdrawn at race time 0 (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min), carried from QA-2); carried from QA-2 at b369d63 |
| TC-Q07 | met | vitest shell (in pnpm test 405 passed); e2e: app-stop stop in the finish step (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min), carried from QA-2); carried from QA-2 at b369d63 |
| TC-Q08 | met | e2e: app-finish (Dung dua withdrawn after the winner) (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min), carried from QA-2); carried from QA-2 at b369d63 |
| TC-Q09 | met | vitest finishing 6 passed (a real engine race ending at T with nobody across; unit test only, row 38); carried from QA-2 at b369d63 |
| TC-Q10 | met | e2e: app-language; app-setup credit spec (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min), carried from QA-2); carried from QA-2 at b369d63 |
| TC-Q11 | met | vitest animation; e2e: app-start reduced-motion spec (rerun at 41b3722 (code identical to f781b3b): e2e app-race, app-results, arena-find, race-layout, arena-overlay, qa-harness, 47 passed, exit 0 (21.1 min)); rerun at 41b3722 (code identical to f781b3b): e2e app-race, app-results, arena-find, race- |
| TC-Q12 | met | vitest clock-text 7 passed; e2e: app-race (a, b) and (c) (rerun at 41b3722 (code identical to f781b3b): e2e app-race, app-results, arena-find, race-layout, arena-overlay, qa-harness, 47 passed, exit 0 (21.1 min)); rerun at 41b3722 (code identical to f781b3b): e2e app-race, app-results, arena-find, r |
| TC-Q13 | met | e2e: app-race (d); app-qa find specs (rerun at 41b3722 (code identical to f781b3b): e2e app-race, app-results, arena-find, race-layout, arena-overlay, qa-harness, 47 passed, exit 0 (21.1 min)); rerun at 41b3722 (code identical to f781b3b): e2e app-race, app-results, arena-find, race-layout, arena-ov |
| TC-Q14 | met | e2e: app-setup markup-name spec; app-qa session spec (rerun at 41b3722 (code identical to f781b3b): e2e app-race, app-results, arena-find, race-layout, arena-overlay, qa-harness, 47 passed, exit 0 (21.1 min)); rerun at 41b3722 (code identical to f781b3b): e2e app-race, app-results, arena-find, race- |
| TC-Q15 | met | pnpm test:stat exit 0: NFR-05 and NFR-24 per lane and per role on option D; vitest places; carried from QA-2 at b369d63 |
| TC-Q16 | met | vitest seam; e2e: app-qa session spec (no non-GET, no off-origin request) (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min), carried from QA-2); carried from QA-2 at b369d63 |
| TC-Q17 | met | vitest progress 13 passed; e2e: app-race, race-layout (rerun at 41b3722 (code identical to f781b3b): e2e app-race, app-results, arena-find, race-layout, arena-overlay, qa-harness, 47 passed, exit 0 (21.1 min)); rerun at 41b3722 (code identical to f781b3b): e2e app-race, app-results, arena-find, race |
| TC-Q18 | met | vitest progress, board; rerun at 41b3722 (code identical to f781b3b): e2e app-race, app-results, arena-find, race-layout, arena-overlay, qa-harness, 47 passed, exit 0 (21.1 min); vitest rerun at 41b3722 exit 0 |
| TC-Q19 | met | vitest setup-parse 27 passed; e2e: app-setup window spec (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min), carried from QA-2); carried from QA-2 at b369d63 |
| TC-Q20 | met | e2e: app-results (2.5 s) and app-stop (2 s) (rerun at 41b3722 (code identical to f781b3b): e2e app-race, app-results, arena-find, race-layout, arena-overlay, qa-harness, 47 passed, exit 0 (21.1 min)); rerun at 41b3722 (code identical to f781b3b): e2e app-race, app-results, arena-find, race-layout, a |
| TC-Q21 | met | e2e: app-cycles Race again and New race from Final results and the start line (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min), carried from QA-2); carried from QA-2 at b369d63 |
| TC-Q22 | met | e2e: app-setup fullscreen and sound spec; app-qa toggles on every screen (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min), carried from QA-2); carried from QA-2 at b369d63 |
| TC-Q23 | met | e2e: app-start, app-finish, app-results focus specs (focus handoff RVQ fixes) (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min), carried from QA-2); carried from QA-2 at b369d63 |
| TC-Q24 | met | vitest tags, progress; e2e: app-stop standings (rerun at 41b3722 (code identical to f781b3b): e2e app-race, app-results, arena-find, race-layout, arena-overlay, qa-harness, 47 passed, exit 0 (21.1 min)); rerun at 41b3722 (code identical to f781b3b): e2e app-race, app-results, arena-find, race-layout |
| TC-Q25 | met | grep 'Task 6.a gate' and 'Task 6.b gate' in handoff.md exit 0; rows 29 to 41 quote Virgo's answers; carried from QA-2 at b369d63 |
| TC-Q26 | met | README grep prints 1 (sections now present); design-spec.md diff has 21 added lines and 0 removed; doc_audit.py not run by QA; carried from QA-2 at b369d63 |
| TC-Q27 | met | e2e: qa-harness 'n=1 clock=30, n=200 clock=300; a clock that is not a preset is refused' (rerun at 41b3722 (code identical to f781b3b): e2e app-race, app-results, arena-find, race-layout, arena-overlay, qa-harness, 47 passed, exit 0 (21.1 min)); rerun at 41b3722 (code identical to f781b3b): e2e app- |

### Assumptions
- Rerun cases (affected by FE attempt 10): TC-08, 11, 12, 13, 14, 15, 16, 21, 23, 24, 28, Q02, Q11, Q12, Q13, Q14, Q17, Q18, Q20, Q24, Q27, by their unit tests (exit 0) and the six e2e specs. Their e2e evidence is the 47-test subset, not a full run; FE ran the full 112 of 112 at 51d711a, the same code.
- Every other row says "carried from QA-2 at b369d63" and rests on QA-2's full e2e (112 of 112), test:stat (47 passed, 1 skipped) and unit runs. test:stat was not rerun in QA-3: I checked: git diff --stat b369d63 f781b3b -- src e2e shows 10 files (arena board, camera, overlay, tags and their tests, one e2e spec, app.css) and no src/engine file.
- The affected-set choice is mine, by file overlap with the FE-10 list; I did not use CodeGraph (not available).
- Not run by QA: audit_project.py, doc_audit.py, a fresh headed fps measurement.

### Open questions
- None.

### Handoff notes for next lane
- FE8-04 stays open: watch TC-13 in later full runs.
- Ports 4173 and 4174 are free; the worktree is unmodified by QA.
