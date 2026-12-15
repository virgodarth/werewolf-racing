## Stage return: WI-20261210-01/QA attempt 1

**Verdict:** PASS
**Brief:** SB-WI-20261210-01-v1 · **Skill:** playwright-qa-agent · **Date:** 2026-12-11T14:45:00Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| QA-01 | S3-medium | `README.md` | The four sections of AC-DC-01 ("Race rules and timing", "Race flow", "Fairness and pacing runs", "Measure the race screen") are absent at ea6b187; `grep -c '^## Race rules and timing$' README.md` prints 0. The README has Setup, Toolchain, Engine API, Run locally, App, Deploy, Arena, Further reading. Not a code defect; the docs lane (DC) has not run, so this is open until it does. | DC lane adds the sections, then rerun the grep and doc_audit.py | AC-DC-01, TC-Q26 |
| QA-02 | S4-low | `e2e/` | FE's suite takes 49.1 min on this Mac (two cycle specs take 12.4 and 2.9 min). Not a defect; budget for it at G3 and re-runs. | none | TC-26 |

No S1 or S2 findings. No product defect found by any executed case.

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| head SHA ea6b1877fbf311a5781a0c31dc9c02a46803d351 | ref | the head every run below used (worktree /private/tmp/claude-502/s/074288126863/scratchpad/wi10-int-wt) |
| /Users/devvirgo/Workspace/primetech/werewolf-racing/docs/delivery/WI-20261210-01/qa/test-cases.md | doc | 29 Brief cases + TC-Q01..Q27 and Gaps; written in part 1, the traceability below supersedes its automation column |
| /Users/devvirgo/Workspace/primetech/werewolf-racing/docs/delivery/WI-20261210-01/qa/specs/ | doc | part 1 draft specs on guessed hooks; NOT moved into e2e/ (see Assumptions) |
| /private/tmp/claude-502/s/074288126863/scratchpad/e2e.log | log | pnpm e2e, 106 passed (49.1m); junit at test-results/junit.xml in the worktree is written by the reporter |
| /private/tmp/claude-502/s/074288126863/scratchpad/vitest.log, stat2.log | log | pnpm test and pnpm test:stat |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| install | `pnpm install --frozen-lockfile` | 0 | lockfile current |
| typecheck | `pnpm typecheck` | 0 | clean |
| build | `pnpm build` (tsc + vite build) | 0 | built; chunk-size warning only |
| unit | `pnpm test` | 0 | 46 files, 391 tests passed |
| stat | `pnpm test:stat` (second run; the first run also reported 6 files passed but its exit line was lost) | 0 | 6 files and 47 tests passed, 1 skipped (calibrate, needs CALIBRATE=1); 310 s; task-6b-report.md non-empty |
| e2e | `pnpm e2e` (config serves vite preview on 4173 itself, Chrome, 1280x720 default; layout specs set 1920x1080) | 0 | 106 passed, 0 failed, 0 flaky (retries 0 locally) |
| scope | `git diff --exit-code main -- package.json pnpm-lock.yaml public` | 0 | unchanged |
| seam | grep `Date.now` and `innerHTML` in src/app and src/arena, non-test | none found | clean |
| old Winner | `ls src/app/screens/winner.ts src/app/winner-text.ts` | 2 (absent) | gone |
| docs | `grep -c '^## Race rules and timing$' README.md` | prints 0 | QA-01 |
| gate | `grep -q "Task 6.a gate" docs/discovery/werewolf-chase/handoff.md` | 0 | rows 29 to 38 quote Virgo's Task 6.b and 6.a answers |
| server | `pkill` of the preview server | - | nothing left on port 4173 |

### Acceptance criteria status
Evidence key: E2E = pnpm e2e 106/106 exit 0; UNIT = pnpm test 391/391 exit 0; STAT = pnpm test:stat exit 0. Case-to-spec mapping is by behaviour: FE's specs carry WI-03 TC numbers, not these IDs.

| AC | Status | Evidence |
| TC-01 | met | UNIT (race-on, clock, game) |
| TC-02 | met | UNIT (places, winner, leaderboard) |
| TC-03 | met | UNIT (places, winner); the k = 0, 1, 2 rows run on the slowed game; e2e adds the seed-9531 race with two crossings (FE-7) |
| TC-04 | met | STAT: NFR-13 per cell (for example 90 s, 37 runners: inside 100%, median 90.04%) plus UNIT pacing and boundary |
| TC-05 | met | UNIT (skip) |
| TC-06 | met | UNIT (stop); E2E app-stop 'a finish beats an open stop dialog' |
| TC-07 | met | UNIT (restart-replay, countdown); E2E app-start Đếm lại spec (same list, no Setup frame, no stop notice) |
| TC-08 | met | UNIT (leaderboard, board) |
| TC-09 | met | UNIT (src/engine boundary and replay); package.json, lockfile and public diff exit 0 |
| TC-10 | met | STAT exit 0; task-6b-report.md non-empty; Virgo's answer (handoff.md row 29, 'Go') quoted |
| TC-11 | met | Task 6.a report on the M4 Pro with Virgo's gate rows 30 to 37 quoted in handoff.md; E2E qa-harness and race-layout re-ran the 200-runner harness races on this build and passed. I did not repeat the headed fps measurement; the report's numbers are FE's. iPhone row NOT PROVEN (row 27) |
| TC-12 | met | UNIT (draw), as amended by rows 33 to 35: leader not enlarged, everyone in view drawn on 5 rows, staggered depth, so the part 1 '4th hides' wording no longer applies |
| TC-13 | met | UNIT (tags); E2E qa-harness 'never more than 50 name tags' as amended by row 36 (the part 1 18-code-point and 10-tag wording is superseded) |
| TC-14 | met | UNIT (camera, find); E2E app-race find and Follow the leader, arena-find |
| TC-15 | met | UNIT (progress, board); E2E app-start (start-line list) and app-race |
| TC-16 | met | UNIT (scenery); public diff exit 0 |
| TC-17 | met | UNIT (animation, residency, loop); E2E arena-finish |
| TC-18 | met | E2E app-setup '(b, c) six presets ... 51 to 57, then 153 to 171'; UNIT setup-parse (30 s and 300 s windows by unit test only) |
| TC-19 | met | E2E app-start 'paste to race in four host actions and at most 10 s of waiting' |
| TC-20 | met | E2E app-start '(b, c)' and '(d)' |
| TC-21 | met | UNIT (flow, 17/44/71/98/152/260 s); E2E app-race '(c)' at one preset |
| TC-22 | met | E2E app-finish |
| TC-23 | met | E2E app-results (3-crossing Verification) and the random-place spec (seed 9531, one crossing at zero); the all-random case is unit-tested only by Virgo's row 38 (UNIT results-text) |
| TC-24 | met | E2E app-results (Podium 2-1-3, Final results, DNF last, 200-runner pinned top 3) |
| TC-25 | met | E2E app-stop |
| TC-26 | met | E2E app-cycles: 20 Race again rounds (start line within 1 s, heap within 10%) and 20 stops |
| TC-27 | met | E2E app-language at 1280x720 and 1920x1080; UNIT strings |
| TC-28 | met | E2E race-layout: area, bottom band, three seeded 200-runner races leader followed and find=5; overlap reported not gated per row 37 |
| TC-29 | met | install, typecheck, test, build, e2e all exit 0; no Date.now or innerHTML in src/app or src/arena; old Winner files gone. audit_project.py was not run by QA |
| TC-Q01 | met | UNIT skip; E2E app-finish (Xem kết quả only from P crossings) |
| TC-Q02 | met | UNIT places; E2E qa-harness one runner (n=1) wins |
| TC-Q03 | met | UNIT race-on |
| TC-Q04 | n/a | manual per coordinator ruling and row 38: unit-tested only (setup-parse) |
| TC-Q05 | met | E2E app-setup '(a, f)' options kept, Rules card off, reset on reload; credit line spec |
| TC-Q06 | met | E2E app-start '(d)' |
| TC-Q07 | met | E2E app-stop (stop in the finish step); UNIT shell |
| TC-Q08 | met | E2E app-finish (Dừng đua goes) |
| TC-Q09 | n/a | manual per ruling and row 38: unit-tested only; no seed reaches nobody-across at the presets (FE-7) |
| TC-Q10 | met | E2E app-language and app-setup credit spec |
| TC-Q11 | met | E2E app-start reduced-motion spec and arena specs; UNIT animation |
| TC-Q12 | met | E2E app-race '(a, b)' and '(c)' |
| TC-Q13 | met | E2E app-race '(d)'; WI-03 find specs in app-qa |
| TC-Q14 | met | E2E app-setup markup-name spec; app-qa session spec (no non-GET, no off-origin request) |
| TC-Q15 | met | STAT NFR-05 and NFR-24 per lane and per role; UNIT places |
| TC-Q16 | met | E2E app-qa session spec (nothing sent off page); UNIT seam |
| TC-Q17 | met | UNIT progress; E2E app-race and race-layout |
| TC-Q18 | met | UNIT progress |
| TC-Q19 | met | UNIT setup-parse; E2E app-setup window spec |
| TC-Q20 | met | E2E app-results (2.5 s) and app-stop (2 s) |
| TC-Q21 | met | E2E app-cycles (Race again and New race from Final results and the start line) |
| TC-Q22 | met | E2E app-setup fullscreen and sound toggle spec; app-qa toggles on every screen |
| TC-Q23 | met | E2E specs assert focus on Tiếp tục, Ra vạch xuất phát, Bắt đầu đua, Xem kết quả, Kết quả chung cuộc, Đua lại |
| TC-Q24 | met | UNIT tags and progress; E2E app-stop standings |
| TC-Q25 | met | handoff.md rows 29 to 37 quote Virgo's Task 6.b and Task 6.a answers |
| TC-Q26 | not met | README grep prints 0 (QA-01); design-spec erratum diff and doc_audit.py not run |
| TC-Q27 | met | E2E qa-harness 'n=1 clock=30, n=200 clock=300; a clock that is not a preset is refused' |

### Assumptions
- FE's e2e specs already cover the browser cases and use FE's real hooks (data-flow, testids from FE-7). I did not move my part 1 draft specs into e2e/: they were written on guessed hooks and would only duplicate or fail. Nothing was committed. If the gate wants them, they need a rewrite on the real hooks.
- TC-12, TC-13, TC-28 and the draw-rule wording were updated to Virgo's rows 33 to 38 (leader not enlarged, 5 rows, staggered depth, 50 tags, start line held); the part 1 text in test-cases.md for those cases is superseded.
- I mapped e2e specs to TC IDs by behaviour, since FE's titles use WI-03 numbering. Cases marked UNIT are met on the vitest run, which covers more than one file; I did not open each assertion.
- run_suite.py was not used: the repo's Playwright config starts its own server on 4173 with `reuseExistingServer: false`, so `pnpm e2e` was run directly. No rerun was needed (0 failures).
- The first `pnpm test:stat` run lost its exit line (the log was cut when I killed leftover preview processes); I reran it, exit 0.
- TC-11's fps figures were not re-measured by me; the pass rests on FE's Task 6.a report, Virgo's gate rows, and the harness e2e passing.
- Not run: audit_project.py, doc_audit.py, testcase_report.py JSON for the manual rows (the only manual rows are n/a per ruling).

### Open questions
- None. (QA-01 waits on the DC lane, not on a decision.)

### Handoff notes for next lane
- DC lane: add the four README sections and the design-spec erratum lines (AC-DC-01, AC-DC-02) before G4.
- Reviewers: the worktree /private/tmp/claude-502/s/074288126863/scratchpad/wi10-int-wt was left unmodified by QA; port 4173 is free.
