## Stage return: WI-20261210-01/QA attempt 2

**Verdict:** PASS
**Brief:** SB-WI-20261210-01-v1 · **Skill:** playwright-qa-agent · **Date:** 2026-12-15T07:00:00Z

All 56 cases (TC-01 to TC-29, TC-Q01 to TC-Q27) pass at head b369d63b3e0030f7b5ea288b3e0ebd290c6c31f6; no defect found. FE8-04 (the intermittent TC-13 stall in Finishing) is still open: it did not recur in this run, and one clean run does not close it.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| FE8-04 | S4-low | `e2e/app-cycles.spec.ts` TC-13, arena frame loop | Still open. FE saw one stall in Finishing after about 9 minutes of cycles, with the arena frames stopped and no page error. TC-13 passed in this full run (20 Race again rounds, start line in 8 to 28 ms, heap ratio about 1.0). Not reproduced, not closed | If it recurs, record `__arenaTest.trace().ticks` at the stall (FE lane) | AC-FE-24, TC-26 |
| QA-02 | S4-low | `e2e/` | The full e2e takes 50.7 min on this Mac (app-cycles 15.4 min); budget for it at gates and re-runs | none | TC-26 |
| QA-03 | S4-low | TC-11 | QA did not repeat the headed fps measurement; the TC-11 pass rests on FE's Task 6.a re-measure on option D, Virgo's gate rows, and the harness e2e passing. iPhone NOT PROVEN (row 27) | none | TC-11 |

QA-01 of attempt 1 (README sections) is closed: the four sections are present and the design-spec diff is added lines only.

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| head SHA b369d63b3e0030f7b5ea288b3e0ebd290c6c31f6 | ref | every run below used this head (worktree /private/tmp/claude-502/s/074288126863/scratchpad/wi10-int-wt) |
| /Users/devvirgo/Workspace/primetech/werewolf-racing/docs/delivery/WI-20261210-01/qa/test-cases.md | doc | status column filled for all 56 cases, plus an "Execution status" section |
| /Users/devvirgo/Workspace/primetech/werewolf-racing/docs/delivery/WI-20261210-01/qa/report/wi10-qa-report.xlsx | doc | house workbook, 10 sheets as WI-20261204-01's (Summary, Test Cases, Test Results, Failed Cases, Passed Cases, Blocked & Not run, Defects Log, Issue List, BA Clarifications, Coverage Matrix) |
| /Users/devvirgo/Workspace/primetech/werewolf-racing/docs/delivery/WI-20261210-01/qa/report/results.json, commands.json | data | results JSON and the 28 commands with exit codes |
| /Users/devvirgo/Workspace/primetech/werewolf-racing/docs/delivery/WI-20261210-01/qa/report/tc-report/ | doc | testcase-report.md and testcase-results.xml (56/56 passed) |
| /private/tmp/claude-502/s/074288126863/scratchpad/run2.log | log | install, typecheck, test, test:stat, build, e2e |
| test-results/junit.xml in the worktree | junit | e2e reporter output |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| install | pnpm install --frozen-lockfile | 0 | ok |
| typecheck | pnpm typecheck | 0 | clean |
| unit | pnpm test | 0 | 46 files, 405 tests passed |
| stat | pnpm test:stat | 0 | 47 passed, 1 skipped (calibrate) |
| build | pnpm build | 0 | built |
| e2e | pnpm e2e (config serves 4173 and 4174; Chrome; 1280x720 and 1920x1080 specs) | 0 | 112 passed, 0 failed, 50.7 min |
| per-case unit runs | 21 `pnpm exec vitest run <files>` commands in report/commands.json (engine, arena and app suites) | 0 | all 21 exit 0 |
| package, lockfile, public | git diff --exit-code main -- package.json pnpm-lock.yaml public | 0 | unchanged |
| seam | no Date.now or innerHTML in src/app, src/arena (non-test) | 0 | clean |
| Winner screen | src/app/screens/winner.ts and winner-text.ts absent | 0 | gone |
| README | grep -c '^## Race rules and timing$' README.md equals 1 | 0 | present |
| gate quotes | 'Task 6.a gate' and 'Task 6.b gate' in handoff.md | 0 | present |
| reports | task-6a-report.md and task-6b-report.md non-empty | 0 | ok |
| errata | design-spec.md diff has 0 removed lines | 0 | added lines only |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-DC-01 | met | cases TC-Q26 passed at b369d63; README grep prints 1 (sections now present); design-spec.md diff has 21 added lines and 0 removed; doc_audit.py not run by QA |
| AC-DC-02 | met | cases TC-Q26 passed at b369d63; README grep prints 1 (sections now present); design-spec.md diff has 21 added lines and 0 removed; doc_audit.py not run by QA |
| AC-FE-01 | met | cases TC-01, TC-Q03 passed at b369d63; vitest race-on, clock, game 39 passed |
| AC-FE-02 | met | cases TC-02, TC-03, TC-Q02, TC-Q15 passed at b369d63; vitest places, winner, leaderboard 24 passed |
| AC-FE-03 | met | cases TC-04 passed at b369d63; vitest pacing, boundary 22 passed; pnpm test:stat exit 0 (47 passed, 1 skipped) incl. NFR-13 on option D (handoff row 40) |
| AC-FE-04 | met | cases TC-05, TC-Q01 passed at b369d63; vitest skip 6 passed |
| AC-FE-05 | met | cases TC-06, TC-07, TC-Q07 passed at b369d63; vitest stop 12 passed; e2e: app-stop 'a finish beats an open stop dialog' (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min)) |
| AC-FE-06 | met | cases TC-08 passed at b369d63; vitest leaderboard, board 13 passed (fixed rows with crossfade, row 41) |
| AC-FE-07 | met | cases TC-09 passed at b369d63; vitest src/engine 168 passed; git diff package.json pnpm-lock.yaml public exit 0 |
| AC-FE-08 | met | cases TC-10 passed at b369d63; pnpm test:stat exit 0; task-6b-report.md non-empty; Virgo's answer quoted in handoff.md rows 29 to 32 and the option D rows 39 to 41 |
| AC-FE-09 | met | cases TC-12 passed at b369d63; vitest draw 15 passed (as amended by rows 33 to 35: leader not enlarged, everyone in view, 5 rows, staggered depth) |
| AC-FE-10 | met | cases TC-13, TC-Q14, TC-Q24 passed at b369d63; vitest tags 9 passed (as amended by row 36: up to 50 tags); e2e: qa-harness 'never more than 50 name tags' (pnpm e2e at b369d63: 112 passed, exit 0 (5 |
| AC-FE-11 | met | cases TC-14, TC-Q11, TC-Q13 passed at b369d63; vitest camera, find 18 passed (follow to the line, row 39); e2e: app-race find and Follow the leader; arena-find (pnpm e2e at b369d63: 112 passed, exi |
| AC-FE-12 | met | cases TC-15, TC-Q17, TC-Q18 passed at b369d63; vitest progress, board 13 passed; e2e: app-start start-line list; app-race Top 10 and fixed rows (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min)) |
| AC-FE-13 | met | cases TC-16 passed at b369d63; vitest scenery 9 passed; public diff exit 0 |
| AC-FE-14 | met | cases TC-11, TC-Q25, TC-Q27 passed at b369d63; e2e: qa-harness, race-layout (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min)); Task 6.a report (re-measure on option D, headed on the M4 Pro by FE |
| AC-FE-15 | met | cases TC-17 passed at b369d63; vitest animation, residency, loop 41 passed; e2e: arena-finish (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min)) |
| AC-FE-16 | met | cases TC-17 passed at b369d63; vitest animation, residency, loop 41 passed; e2e: arena-finish (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min)) |
| AC-FE-17 | met | cases TC-21 passed at b369d63; vitest flow 6 passed (17/44/71/98/152/260 s); e2e: app-race (c) FinalStretch (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min)) |
| AC-FE-18 | met | cases TC-18, TC-Q04, TC-Q05, TC-Q19 passed at b369d63; vitest setup-parse, options 27 passed; e2e: app-setup (b, c) presets and windows (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min)) |
| AC-FE-19 | met | cases TC-20, TC-Q06 passed at b369d63; e2e: app-start (b, c) and (d) (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min)) |
| AC-FE-20 | met | cases TC-Q12 passed at b369d63; vitest clock-text 7 passed; e2e: app-race (a, b) and (c) (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min)) |
| AC-FE-21 | met | cases TC-22, TC-Q08, TC-Q09 passed at b369d63; e2e: app-finish (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min)) |
| AC-FE-22 | met | cases TC-23, TC-24, TC-Q20 passed at b369d63; vitest results-text 4 passed (all-random case proven by unit test only, row 38); e2e: app-results Verification, random-place spec (pnpm e2e at b369d63 |
| AC-FE-23 | met | cases TC-25, TC-Q22 passed at b369d63; e2e: app-stop (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min)) |
| AC-FE-24 | met | cases TC-26, TC-Q21 passed at b369d63; e2e: app-cycles TC-13 (20 Race again rounds: start line 8 to 28 ms, heap ratio about 1.0) and TC-20 (20 stops). FE8-04, an intermittent TC-13 stall in |
| AC-FE-25 | met | cases TC-27, TC-Q10 passed at b369d63; vitest strings 13 passed; e2e: app-language at 1280x720 and 1920x1080 (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min)) |
| AC-FE-26 | met | cases TC-28 passed at b369d63; e2e: race-layout: area, bottom band (V-02), 3 seeded 200-runner races, leader followed and find=5; overlap reported not gated (row 37) (pnpm e2e at b3 |
| AC-FE-27 | met | cases TC-19, TC-29, TC-Q14, TC-Q16 passed at b369d63; e2e: app-start 'paste to race in four host actions and at most 10 s of waiting' (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min)) |
| TC-01 | met | vitest race-on, clock, game 39 passed |
| TC-02 | met | vitest places, winner, leaderboard 24 passed |
| TC-03 | met | vitest places, winner (k = 0, 1, 2 rows; same run as TC-02, 24 passed); app-results random-place spec (seed 9531, one crossing at zero) passed in the e2e run |
| TC-04 | met | vitest pacing, boundary 22 passed; pnpm test:stat exit 0 (47 passed, 1 skipped) incl. NFR-13 on option D (handoff row 40) |
| TC-05 | met | vitest skip 6 passed |
| TC-06 | met | vitest stop 12 passed; e2e: app-stop 'a finish beats an open stop dialog' (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min)) |
| TC-07 | met | vitest restart-replay, countdown 11 passed; e2e: app-start (b, c) Dem lai spec (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min)) |
| TC-08 | met | vitest leaderboard, board 13 passed (fixed rows with crossfade, row 41) |
| TC-09 | met | vitest src/engine 168 passed; git diff package.json pnpm-lock.yaml public exit 0 |
| TC-10 | met | pnpm test:stat exit 0; task-6b-report.md non-empty; Virgo's answer quoted in handoff.md rows 29 to 32 and the option D rows 39 to 41 |
| TC-11 | met | e2e: qa-harness, race-layout (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min)); Task 6.a report (re-measure on option D, headed on the M4 Pro by FE-8) non-empty; gate rows quoted in handoff.md; qa-harness and race-layout e2e re |
| TC-12 | met | vitest draw 15 passed (as amended by rows 33 to 35: leader not enlarged, everyone in view, 5 rows, staggered depth) |
| TC-13 | met | vitest tags 9 passed (as amended by row 36: up to 50 tags); e2e: qa-harness 'never more than 50 name tags' (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min)) |
| TC-14 | met | vitest camera, find 18 passed (follow to the line, row 39); e2e: app-race find and Follow the leader; arena-find (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min)) |
| TC-15 | met | vitest progress, board 13 passed; e2e: app-start start-line list; app-race Top 10 and fixed rows (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min)) |
| TC-16 | met | vitest scenery 9 passed; public diff exit 0 |
| TC-17 | met | vitest animation, residency, loop 41 passed; e2e: arena-finish (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min)) |
| TC-18 | met | vitest setup-parse, options 27 passed; e2e: app-setup (b, c) presets and windows (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min)) |
| TC-19 | met | e2e: app-start 'paste to race in four host actions and at most 10 s of waiting' (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min)) |
| TC-20 | met | e2e: app-start (b, c) and (d) (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min)) |
| TC-21 | met | vitest flow 6 passed (17/44/71/98/152/260 s); e2e: app-race (c) FinalStretch (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min)) |
| TC-22 | met | e2e: app-finish (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min)) |
| TC-23 | met | vitest results-text 4 passed (all-random case proven by unit test only, row 38); e2e: app-results Verification, random-place spec (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min)) |
| TC-24 | met | e2e: app-results Podium 2-1-3, Final results, DNF last, 200-runner pinned top 3 (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min)) |
| TC-25 | met | e2e: app-stop (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min)) |
| TC-26 | met | e2e: app-cycles TC-13 (20 Race again rounds: start line 8 to 28 ms, heap ratio about 1.0) and TC-20 (20 stops). FE8-04, an intermittent TC-13 stall in Finishing seen once in FE's runs, is still open; it did not recur in this run ( |
| TC-27 | met | vitest strings 13 passed; e2e: app-language at 1280x720 and 1920x1080 (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min)) |
| TC-28 | met | e2e: race-layout: area, bottom band (V-02), 3 seeded 200-runner races, leader followed and find=5; overlap reported not gated (row 37) (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min)) |
| TC-29 | met | vitest seam, gap 37 passed; install, typecheck, test 405, build, e2e all exit 0; no Date.now/innerHTML in src/app or src/arena; Winner screen files gone |
| TC-Q01 | met | vitest skip 6 passed; e2e: app-finish (Xem ket qua only from P crossings) (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min)) |
| TC-Q02 | met | vitest places; e2e: qa-harness n=1 wins; app-results fewer runners (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min)) |
| TC-Q03 | met | vitest race-on 39 passed |
| TC-Q04 | met | vitest setup-parse 27 passed (unit test only, row 38) |
| TC-Q05 | met | e2e: app-setup '(a, f)' options kept, Rules card off, reset on reload; credit line spec (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min)) |
| TC-Q06 | met | vitest countdown; e2e: app-start (d) Dem lai withdrawn at race time 0 (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min)) |
| TC-Q07 | met | vitest shell (in pnpm test 405 passed); e2e: app-stop stop in the finish step (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min)) |
| TC-Q08 | met | e2e: app-finish (Dung dua withdrawn after the winner) (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min)) |
| TC-Q09 | met | vitest finishing 6 passed (a real engine race ending at T with nobody across; unit test only, row 38) |
| TC-Q10 | met | e2e: app-language; app-setup credit spec (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min)) |
| TC-Q11 | met | vitest animation; e2e: app-start reduced-motion spec (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min)) |
| TC-Q12 | met | vitest clock-text 7 passed; e2e: app-race (a, b) and (c) (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min)) |
| TC-Q13 | met | e2e: app-race (d); app-qa find specs (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min)) |
| TC-Q14 | met | e2e: app-setup markup-name spec; app-qa session spec (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min)) |
| TC-Q15 | met | pnpm test:stat exit 0: NFR-05 and NFR-24 per lane and per role on option D; vitest places |
| TC-Q16 | met | vitest seam; e2e: app-qa session spec (no non-GET, no off-origin request) (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min)) |
| TC-Q17 | met | vitest progress 13 passed; e2e: app-race, race-layout (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min)) |
| TC-Q18 | met | vitest progress, board |
| TC-Q19 | met | vitest setup-parse 27 passed; e2e: app-setup window spec (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min)) |
| TC-Q20 | met | e2e: app-results (2.5 s) and app-stop (2 s) (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min)) |
| TC-Q21 | met | e2e: app-cycles Race again and New race from Final results and the start line (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min)) |
| TC-Q22 | met | e2e: app-setup fullscreen and sound spec; app-qa toggles on every screen (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min)) |
| TC-Q23 | met | e2e: app-start, app-finish, app-results focus specs (focus handoff RVQ fixes) (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min)) |
| TC-Q24 | met | vitest tags, progress; e2e: app-stop standings (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min)) |
| TC-Q25 | met | grep 'Task 6.a gate' and 'Task 6.b gate' in handoff.md exit 0; rows 29 to 41 quote Virgo's answers |
| TC-Q26 | met | README grep prints 1 (sections now present); design-spec.md diff has 21 added lines and 0 removed; doc_audit.py not run by QA |
| TC-Q27 | met | e2e: qa-harness 'n=1 clock=30, n=200 clock=300; a clock that is not a preset is refused' (pnpm e2e at b369d63: 112 passed, exit 0 (50.7 min)) |

### Assumptions
- FE's e2e specs already cover the browser cases on the real hooks, so I ran them as the e2e evidence and did not move my part 1 draft specs into e2e/; nothing was committed (as instructed).
- Cases are mapped to specs by behaviour, since FE's titles use WI-03 numbering. Where a case is covered by both vitest and e2e, its status rests on both runs passing.
- TC-12, TC-13, TC-14, TC-15 and TC-28 wording is superseded by Virgo's handoff rows 33 to 41; status covers the built behaviour. TC-Q04, TC-Q09 and the all-random part of TC-23 are proven by unit tests only (row 38).
- The xlsx follows WI-20261204-01's workbook (the WI-20261204-04 report folder has no xlsx, only results.json, commands.json and tc-report). It was generated with openpyxl from a scratch virtualenv outside the repo.
- The 28 recorded commands are my per-case reruns; the install, typecheck, unit, stat, build and e2e rows are from run2.log.
- Not run by QA: audit_project.py, doc_audit.py, a fresh headed fps measurement.

### Open questions
- None.

### Handoff notes for next lane
- FE8-04 stays open: watch TC-13 in later full runs.
- Ports 4173 and 4174 are free; the worktree is unmodified by QA.
