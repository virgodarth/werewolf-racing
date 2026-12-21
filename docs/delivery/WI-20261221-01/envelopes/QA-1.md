## Stage return: WI-20261221-01/QA attempt 1

**Verdict:** BLOCKED(env)
**Brief:** SB-WI-20261221-01-v1 · **Skill:** playwright-qa-agent · **Date:** 2026-12-21T11:55:40Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| QA-F1 | S3-medium | environment (this Mac) | The full suite ran once at 8a334a2: 238 passed, 4 timed out, 1 skipped. The 4 timeouts were `arena-race-reset.spec.ts:25` and `journey-chrome.spec.ts:123`, plus `journey-chrome.spec.ts:176` in vi and in en. All 4 passed on a `--last-failed --retries=0` rerun. During the run the load average was 22-26 (other agents' Chrome sessions) and the disk was nearly full. At 955d6d8 the same 4 passed in the first pass, and only an ENOSPC trace write failed there. These are environment problems, not product defects. No owning lane. | Run the suite once more as a single pass on a quiet machine with free disk | TC-09 |
| QA-F2 | S4-low | environment | The disk filled during this run (139 MiB free, ENOSPC). It was not this lane's files: the worktree's `test-results/` and `dist/` were already deleted, and then the worktree was removed. TC-Q14's two extra builds could not run. | Free disk on the Mac, then run TC-Q14 | TC-Q14 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| 8a334a2 | head SHA | final run; a clean detached worktree, since removed |
| docs/delivery/WI-20261221-01/qa/test-cases.md | doc | Part 1 cases (TC-01 to TC-09, TC-Q01 to TC-Q16) |
| docs/delivery/WI-20261221-01/qa/specs/mp3-only.spec.ts | spec | 20 tests. Copied into the worktree's e2e/ for the run and not committed, as the orchestrator said. Untracked in the main checkout, which is on `feat/WI-20261220-01` |
| docs/delivery/WI-20261221-01/qa/report/run-report.md | run report | full suite at 8a334a2 |
| docs/delivery/WI-20261221-01/qa/report/testcase-report.md, testcase-results.xml, results.json | test-case report and JUnit | cases run outside the browser |
| /private/tmp/claude-502/s/052117256537/scratchpad/qa21-logs/a8/ | logs | each command's log, run-summary.json, rerun-1.json |
| /private/tmp/claude-502/s/052117256537/scratchpad/qa21-logs/run955/ | logs | the earlier full run at 955d6d8 (241 passed, 1 ENOSPC) |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| typecheck and AC-FE-01 | the AC-FE-01 command | 0 | tunes and options: 8 passed; git grep finds nothing |
| AC-FE-02 | the AC-FE-02 command | 0 | 2 tests matched; build stops with "music: public/music/ has no .mp3 file; the game needs at least one .mp3 in public/music/"; the files were restored |
| AC-FE-04 unit | vitest file.test.ts -t AC-FE-04 | 0 | 3 passed |
| AC-FE-05 unit | vitest file.test.ts -t AC-FE-05 | 0 | 12 passed |
| AC-FE-06 unit | vitest file.test.ts -t AC-FE-06 | 0 | 2 passed |
| AC-FE-07 unit | vitest music.test.ts -t AC-FE-07 | 0 | 12 passed |
| AC-FE-08 | the AC-FE-08 command | 0 | 2 passed; synth.ts absent |
| AC-FE-09 unit | vitest music.test.ts -t AC-FE-09 | 0 | 7 passed |
| unlock and mute unit | vitest unlock.test.ts mute.test.ts | 0 | 9 passed |
| inv1 | vitest inv1.test.ts | 0 | 2 passed (100 seeds, plus 10 with a failing file) |
| pnpm test | pnpm test | 0 | 59 files, 585 tests |
| frozen files | git diff --exit-code main -- package.json pnpm-lock.yaml src/engine src/arena | 0 | unchanged |
| AC-DC-01 | the AC-DC-01 command | 0 | doc_audit: 0 errors, 0 warnings |
| AC-DC-02 | the AC-DC-02 command | 0 | R-024 wording present |
| full suite at 8a334a2 | run_suite.py . --base-url http://127.0.0.1:4174/werewolf-racing/ --rerun-failed 1 --skip-preflight -- --trace=off | 1 | 238 passed, 4 timed out, 1 skipped; the 4 passed on rerun |
| QA spec, focused, at 955d6d8 | pnpm exec playwright test e2e/mp3-only.spec.ts | 0 | 20 passed |
| test-case report | testcase_report.py results.json --out tc-report | 1 | 3 pass, 1 fail (TC-09, e2e step), 1 blocked (TC-Q14), 1 not run (TC-Q16) |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| TC-01 | met | AC-FE-01 and AC-FE-02 commands exit 0 at 8a334a2 |
| TC-02 | met | mp3-only TC-02 passed in the full run (three labels, the same in both languages, the first selected, 1 GET for north-pole-gp before GO); app-setup 32 passed; audio-budget 3 passed; AC-FE-04 unit exit 0 |
| TC-03 | met | mp3-only TC-03 passed; audio-music 6 passed; AC-FE-07 and AC-FE-08 exit 0 |
| TC-04 | met | mp3-only TC-04 passed (not-ready, then late with tune north-pole-gp); AC-FE-05 unit exit 0 |
| TC-05 | met | mp3-only TC-05 passed; audio-file 4 passed; AC-FE-06 unit exit 0 |
| TC-06 | met | mp3-only TC-06 passed; audio-unlock and toggles-race-only passed; AC-FE-09 and unlock/mute unit exit 0. The ramp itself is unit-only (ruling G-2) |
| TC-07 | met | audio-levels passed (North Pole GP RMS −21.0 dBFS, master peak −9.27 dBFS); journey-budget: 471,147 B ≤ 475,708 B; audio-budget: 2,345 B ≤ 5,615 B |
| TC-08 | met | inv1.test.ts exit 0 |
| TC-09 | not met | typecheck, pnpm test, frozen files, AC-DC-01 and AC-DC-02 all exit 0, but the single e2e pass exited 1 on 4 environment timeouts (QA-F1). No green single pass yet |
| TC-Q01 | met | mp3-only TC-Q01 passed |
| TC-Q02 | met | mp3-only TC-Q02 passed |
| TC-Q03 | met | mp3-only TC-Q03 passed |
| TC-Q04 | met | mp3-only TC-Q04 passed |
| TC-Q05 | met | mp3-only TC-Q05 passed |
| TC-Q06 | met | mp3-only TC-Q06 passed |
| TC-Q07 | met | mp3-only TC-Q07 (a) and (b) passed |
| TC-Q08 | met | mp3-only TC-Q08 passed |
| TC-Q09 | met | mp3-only TC-Q09 passed |
| TC-Q10 | met | mp3-only TC-Q10 passed |
| TC-Q11 | met | mp3-only TC-Q11 (a) and (b) passed |
| TC-Q12 | met | mp3-only TC-Q12 passed |
| TC-Q13 | met | mp3-only TC-Q13 passed |
| TC-Q14 | not met | blocked: no disk space for the two extra builds (QA-F2) |
| TC-Q15 | met | AC-FE-04 and AC-FE-05 unit filters exit 0, with 3 and 12 tests |
| TC-Q16 | n/a | Virgo's launch check L3 (ruling G-6) |

### Assumptions
- Ran with `--trace=off` on the command line. The committed config was not changed. With traces retained on failure, the first 8a334a2 attempt wrote a trace of more than 2.9 GB during one test and was filling the disk, so I stopped it and started again. Failure screenshots still apply.
- run_suite.py was pointed at the repo root with `--skip-preflight`. The config's webServer builds and serves on 4173 and 4174, so the preflight's reachability check fails before Playwright starts. Both ports were free.
- The QA spec changes one line from Part 1: `(e.action as string) === 'stop'`, because the cue-log type no longer has `stop` at 580e4d8.
- Rulings G-1 to G-6 were applied as recorded in the run ledger.

### Open questions
- TC-09 needs one green single pass of the whole suite. The 4 timeouts look like load from other agents on the Mac, not the product, but I have not shown that on a quiet machine. Rerun when the disk has room (it is at about 0.2 GiB free) and fewer agents are running?

### Handoff notes for next lane
- On a rerun request: run the whole suite once (for TC-09) and TC-Q14's two builds. Every other case is met at 8a334a2.
- The QA spec is not committed anywhere. If the team wants it in e2e/, a lane should commit it on `feat/WI-20261221-01`.
- The worktree is removed and nothing is left on ports 4173 or 4174.

---

## Stage return: WI-20261221-01/QA attempt 2

**Verdict:** BLOCKED(env)
**Brief:** SB-WI-20261221-01-v1 · **Skill:** playwright-qa-agent · **Date:** 2026-12-21T14:08:10Z · **Head:** 8a334a2

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| QA-F3 | S3-medium | environment (this Mac) | Free space on / fell from 9.2 GiB at the start to 0.86 GiB at 21:07:55 +07. The disk watchdog (stop under 1 GiB) then stopped the full suite. No result was produced (runner exit -15). This lane's files were 23 MB (test-results 8.2 MB, dist 15 MB), and free space was still falling (852 MiB) after the worktree was removed. Another process is filling the disk | Find and stop what is writing to the Data volume, then rerun | TC-09, TC-Q14 |
| QA-F4 | S4-low | playwright-qa-agent run_suite.py:32 | First try: the default global timeout of 3600 s stopped the run (the suite takes about 2 h). The script then crashed with `TypeError: can't concat str to bytes`, because `TimeoutExpired.stdout` is bytes. Its webServer previews were left running on 4173 and 4174, and I stopped them | Pass `--timeout 12000`; fix the script's timeout path | TC-09 |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| install | pnpm install --frozen-lockfile | 0 | clean detached worktree at 8a334a2 |
| full suite, try 1 | run_suite.py . --base-url http://127.0.0.1:4174/werewolf-racing/ --rerun-failed 0 --skip-preflight -- --trace=off | 1 | timed out at 3600 s, then the script crashed; no results |
| full suite, try 2 | same, with --timeout 12000 and a 1 GiB disk watchdog | 1 | watchdog stopped it at 0.86 GiB free; no results |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| TC-09 | not met | no complete single pass of the suite (QA-F3, QA-F4) |
| TC-Q14 | not met | not run: free space was under 1 GiB before TC-Q14, which is the coordinator's stop rule (QA-F3) |

The other cases keep their attempt 1 status at the same head, 8a334a2.

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| /private/tmp/claude-502/s/052117256537/scratchpad/qa21-logs/a8/a2-suite.log, a2-suite.rc, a2-df.log, a2/ | logs | a2-df.log has the LOW DISK line |

### Handoff notes for next lane
- The worktree wt21-qa2 is removed and nothing listens on 4173 or 4174.
- Before the next rerun, find what is using the disk. It went from 9.2 GiB to 0.85 GiB free in about 1.5 h, and this lane's files were 23 MB.

ENVELOPE QA-1.md attempt 2 BLOCKED(env) S1/S2=0

---

## Stage return: WI-20261221-01/QA attempt 3

**Verdict:** PASS
**Brief:** SB-WI-20261221-01-v1 · **Skill:** playwright-qa-agent · **Date:** 2026-12-21T14:33:01Z · **Head:** 8a334a2

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| QA-F5 | S4-low | docs/delivery/WI-20261221-01/qa/test-cases.md (TC-Q14) | The case says to hold the moved files in `test-results/hold/`. Playwright empties `test-results/` when a run starts, so the held files are deleted. In this run the files were restored with `git checkout -- public/music` (they are tracked at 8a334a2), and variant (b) was run again with them held outside the worktree | Change the case to hold the files outside `test-results/` | TC-Q14 |

QA-F3 (disk) is resolved: there was 24 GiB free at the end of this attempt. QA-F4 (the run_suite.py timeout bug) stays open in the skill but did not affect this attempt, because Playwright ran directly.

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| install | pnpm install --frozen-lockfile (fresh detached worktree at 8a334a2) | 0 | clean |
| smoke set | npx playwright test e2e/mp3-only e2e/audio-music e2e/audio-unlock e2e/audio-file e2e/app-setup e2e/journey-budget e2e/audio-budget e2e/arena-race-reset e2e/journey-chrome --trace=off --retries=0 (one pass, 1 GiB disk watchdog) | 0 | 85 passed, 0 failed, 0 flaky, 0 skipped, 20 min. The watchdog did not fire |
| TC-Q14 (a) | north-pole-gp.mp3 alone; build, preview, open setup (QA scratch spec, not committed) | 0 | options ["North Pole GP"], value north-pole-gp, 1 request: GET /music/north-pole-gp.mp3 |
| TC-Q14 (b) | werewolf-howl.mp3 and werewolf-start.mp3 only; build, preview, open setup | 0 | options ["Werewolf Howl", "Werewolf Start"], value werewolf-howl, 1 request: GET /music/werewolf-howl.mp3 |
| restore | git status --porcelain public/music | 0 | clean; all three files back |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| TC-09 / AC-FE-13 | met | Virgo waived the full single pass on 2026-12-21 ("smoke test no need full"). The smoke set at 8a334a2 passed (85 of 85, exit 0). In attempt 1 the full pass gave 238 passed and 4 load timeouts, and those 4 passed on rerun. Typecheck, pnpm test (585 tests), the frozen-files diff, AC-DC-01 and AC-DC-02 all exited 0 in attempt 1. This is not a green full single pass: it is met on Virgo's waiver |
| TC-Q14 | met | (a) and (b) exit 0 with the expected dropdowns, default and single fetch; public/music clean afterwards |

The other cases (TC-01 to TC-08, TC-Q01 to TC-Q13, TC-Q15) are met as in attempt 1 at the same head, 8a334a2. TC-Q16 is n/a here: it is Virgo's launch check L3.

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| /private/tmp/claude-502/s/052117256537/scratchpad/qa21-logs/a8/a3-smoke.log, a3-smoke.rc, a3-df.log, a3-wait.log | logs | smoke run (JSON report in a3-smoke.log); disk readings |
| /private/tmp/claude-502/s/052117256537/scratchpad/qa21-logs/a8/a3-q14a.log, a3-q14b.log, a3-tq14.spec.ts | logs, scratch spec | TC-Q14 |

### Handoff notes for next lane
- Worktree wt21-qa3 is removed, along with dist/ and test-results/. Nothing listens on 4173 or 4174.
- mp3-only.spec.ts is still not committed (attempt 1 note).

ENVELOPE QA-1.md attempt 3 PASS S1/S2=0
