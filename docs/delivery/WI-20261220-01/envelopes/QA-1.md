## Stage return: WI-20261220-01/QA attempt 1

**Verdict:** PASS
**Brief:** SB-WI-20261220-01-v2 · **Skill:** playwright-qa-agent · **Date:** 2026-12-21T04:05:19Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| QA-F1 | S4-low | test environment (this Mac) | The first full e2e run on d06c358 stopped at 182/250 with ENOSPC (data volume 100%, about 3.5 GiB free). The 18 failures in it are environment, not product: each failed file passed in the re-run | Free disk before the next full run. Each full run with traces writes about 160 MB to test-results | TC-08 |
| QA-F2 | S4-low | e2e/qa-music-folder.spec.ts TC-Q03 (QA's draft) | Test defect, fixed: the draft clicked EN on Setup, but VI/EN sits on the race screen only (A-382). It now uses langFromStartLine | done | TC-Q03 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| d06c358 | head SHA | every check below ran on this SHA, in worktree /private/tmp/claude-502/s/052117256537/scratchpad/wt-qa (detached) |
| aff1698 | commit | detached on top of d06c358, not on a branch: QA spec e2e/qa-music-folder.spec.ts and qa/test-cases.md. Cherry-pick it onto feat/WI-20261220-01-int |
| /Users/devvirgo/Workspace/primetech/werewolf-racing/docs/delivery/WI-20261220-01/qa/test-cases.md | doc | 18 cases: TC-01..08, TC-Q01..Q10 |
| /private/tmp/claude-502/s/052117256537/scratchpad/qa-results.json, /private/tmp/claude-502/s/052117256537/scratchpad/tc-report/testcase-report.md, /private/tmp/claude-502/s/052117256537/scratchpad/tc-report/testcase-results.xml | run report, JUnit | non-browser cases: 8 pass, 2 not-run (TC-Q04, TC-Q05, manual) |
| /private/tmp/claude-502/s/052117256537/scratchpad/qa-junit-rerun.xml, /private/tmp/claude-502/s/052117256537/scratchpad/qa-e2e-rerun.log | JUnit, log | re-run of 13 spec files: 100 passed |
| /private/tmp/claude-502/s/052117256537/scratchpad/qa-affected.log | log | affected specs: 52 passed |
| /private/tmp/claude-502/s/052117256537/scratchpad/qa-e2e.log | log | first full run, broke off at 182/250 on ENOSPC |
| /private/tmp/claude-502/s/052117256537/scratchpad/wt-qa/test-results/music-files.measure.json | measure | per-file levels |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| TC-01 | vitest music-files.test.ts -t AC-FE-01/10/11/12/13 (each filter ran at least one test) | 0 | pass |
| TC-02 / AC-FE-02 | AC-FE-02 command, plus greps for the size and "4 MiB" in cap.log | 0 | 3 music: lines; long-mix.mp3 named with its size and 4 MiB |
| TC-02 / AC-FE-14 | AC-FE-14 command, verbatim | 0 | pass |
| AC-FE-03 | cmp against the main checkout's root files, typecheck, tunes and options tests | 0 | pass |
| TC-07 | inv1 and seam tests; grep TRACKS/TrackId/setTune/.tune in src/engine and src/app/seed.ts | 0 | grep found nothing |
| TC-Q06 | build with a 4,194,304 B edge.mp3 | 0 | build passes |
| TC-Q06 | build with a 4,194,305 B edge.mp3 | 0 | build stops, names edge.mp3 |
| TC-Q07 | build with 日本.mp3 | 0 | stops, names it |
| TC-Q08 | build with Sói.mp3 and Sôi.mp3 | 0 | stops, names both |
| AC-DC-01 | doc_audit README.md; grep public/music README.md | 0 | pass (failed on 53eb8e0, before the DC merge) |
| AC-DC-02 | R-024 wording grep in principles.md and constraints.md; grep R-024 CHANGELOG.md | 0 | pass (failed on 53eb8e0, before the DC merge) |
| AC-FE-09 pre | git diff --exit-code main (protected paths), typecheck, pnpm test, build | 0 | pass |
| affected e2e | qa-music-folder, app-setup, audio-file, journey-budget, audio-budget, audio-levels | 0 | 52 passed |
| full e2e, part 1 | pnpm e2e | 143 | broke off at 182/250 on ENOSPC (QA-F1). No product failure found |
| full e2e, part 2 | every file that failed or did not run in part 1 (13 files) | 0 | 100 passed |
| run_suite.py | run_suite.py e2e --base-url ... | 3 | BLOCKED(env): the script expects a running server and a package.json in e2e/. Replaced by pnpm e2e, whose webServer config starts the build |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| TC-01 | met | music-files.test.ts, exit 0 |
| TC-02 | met | AC-FE-02 and AC-FE-14 commands, exit 0 |
| TC-03 | met | qa-music-folder TC-03 (9 options, Race beat selected); app-setup music tests incl. clipping; AC-FE-03 command, exit 0 |
| TC-04 | met | qa-music-folder TC-04: one plain GET of music/werewolf-howl.mp3; C4 tune werewolf-howl within 100 ms of GO |
| TC-05 | met | qa-music-folder TC-05 and TC-Q02; audio-file.spec.ts |
| TC-06 | met | +154 B gzipped JS (bound 1,024 B); audio payload 5,615 B; werewolf-howl master peak −2.65 dBFS; budget and levels specs pass |
| TC-07 | met | inv1 and seam tests, exit 0 |
| TC-08 | met | typecheck, unit tests, build, doc checks exit 0; e2e: 250/250 pass across the two runs above on d06c358 |
| TC-Q01 | met | status shows 'Đang tải nhạc…' while the file is held, then clears |
| TC-Q02 | met | a 200 with non-audio bytes falls back like the aborted request |
| TC-Q03 | met | after the language switch the value stays werewolf-start, text 'Werewolf Start' |
| TC-Q04 | n/a | manual, not run: needs a build without the two files; the AC-FE-11 unit test covers it |
| TC-Q05 | n/a | manual, not run: same reason, AC-FE-11 |
| TC-Q06 | met | qa-Q06a/b logs |
| TC-Q07 | met | qa-Q07 log |
| TC-Q08 | met | qa-Q08 log |
| TC-Q09 | met | 0 music/ requests across picks of code-made tracks |
| TC-Q10 | met | options.test.ts, exit 0 |

### Assumptions
- The run is split, not one fresh pass: part 1 ran tests 1-181 and part 2 ran every file that failed or did not run. Both ran on d06c358 with no code change between them; together they cover all 250 tests.
- The orchestrator's rulings on my gaps applied: the size may be bytes or MiB; TC-Q01 checks 'Đang tải nhạc…'.
- CodeGraph is not available, so the affected specs were mapped by file name.
- I stopped my own superseded run on 53eb8e0 to switch to d06c358. Before it stopped, app-cycles TC-13 and TC-20 had failed there; both pass on d06c358.
- I stopped orphaned vite preview servers left by my own earlier runs (in wt-qa only).

### Open questions
- None

### Handoff notes for next lane
- aff1698 sits on a detached HEAD in /private/tmp/claude-502/s/052117256537/scratchpad/wt-qa: cherry-pick it onto feat/WI-20261220-01-int. Nothing was pushed, and the main checkout was not touched.
- The disk is nearly full (3.5 GiB free). Free space before the next full e2e run.
