## Stage return: WI-20261221-01/QA attempt 3

**Verdict:** PASS
**Brief:** SB-WI-20261221-01-v1 · **Skill:** playwright-qa-agent · **Date:** 2026-12-21T14:33:01Z · **Head:** 8a334a2

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| QA-F1 | S3-medium | environment (this Mac) | Attempt 1's full single pass at 8a334a2 gave 238 passed, 4 timed out and 1 skipped. The 4 were `arena-race-reset.spec.ts:25`, `journey-chrome.spec.ts:123`, and `journey-chrome.spec.ts:176` in vi and en. All 4 passed on a `--last-failed --retries=0` rerun, while the load average was 22 to 26. In attempt 3 the same specs passed in a single pass at normal load (smoke set). Not a product defect. Closed: Virgo waived the full single pass | none | TC-09 |
| QA-F2 | S4-low | environment | In attempt 1 the disk filled (139 MiB free, ENOSPC), so TC-Q14 could not run. Closed: TC-Q14 ran in attempt 3 | none | TC-Q14 |
| QA-F3 | S3-medium | environment (this Mac) | In attempt 2 another process filled the disk (9.2 GiB down to 0.86 GiB free), and the 1 GiB watchdog stopped the full run; this lane's files were 23 MB. Closed: Virgo freed disk, 24 GiB free at the end of attempt 3 | none | TC-09, TC-Q14 |
| QA-F4 | S4-low | playwright-qa-agent run_suite.py:32 | run_suite.py has a default global timeout of 3600 s, and the full suite takes about 2 h. When the timeout fires the script crashes (`TypeError: can't concat str to bytes`, because `TimeoutExpired.stdout` is bytes) and leaves the webServer previews running on 4173 and 4174. Open in the skill. This product does not need a fix | Decode the output in the timeout path; pass `--timeout 12000` until then | TC-09 |
| QA-F5 | S4-low | docs/delivery/WI-20261221-01/qa/test-cases.md (TC-Q14) | The steps hold the moved files in `test-results/hold/`. Playwright empties `test-results/` when a run starts, so the held files were deleted. They were restored with `git checkout -- public/music` (tracked at 8a334a2), and variant (b) was run again with the files held outside the worktree | Change the case to hold the files outside `test-results/` | TC-Q14 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| 8a334a2 | head SHA | every check ran here, in fresh detached worktrees that have since been removed |
| docs/delivery/WI-20261221-01/qa/test-cases.md | doc | cases TC-01 to TC-09 and TC-Q01 to TC-Q16 |
| docs/delivery/WI-20261221-01/qa/specs/mp3-only.spec.ts | spec | 20 tests. Copied into e2e/ for each run and not committed anywhere |
| docs/delivery/WI-20261221-01/qa/report/run-report.md | run report | attempt 1 full pass |
| docs/delivery/WI-20261221-01/qa/report/testcase-report.md, testcase-results.xml, results.json | test-case report and JUnit | attempt 1, for the cases run outside the browser |
| /private/tmp/claude-502/s/052117256537/scratchpad/qa21-logs/a8/ | logs | attempt 1 logs, attempt 2 logs (`a2-*`), attempt 3 logs (`a3-smoke.log` with its JSON report, `a3-q14a.log`, `a3-q14b.log`, `a3-df.log`, `a3-tq14.spec.ts`) |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| typecheck and AC-FE-01 | the AC-FE-01 command | 0 | tunes and options: 8 passed; git grep finds nothing |
| AC-FE-02 | the AC-FE-02 command | 0 | 2 tests matched; the build stops when there is no .mp3; files restored |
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
| full suite (attempt 1) | run_suite.py . --base-url http://127.0.0.1:4174/werewolf-racing/ --rerun-failed 1 --skip-preflight -- --trace=off | 1 | 238 passed, 4 load timeouts, 1 skipped; the 4 passed on rerun (QA-F1). Superseded by the waiver |
| install (attempt 3) | pnpm install --frozen-lockfile | 0 | clean |
| smoke set (attempt 3) | npx playwright test e2e/mp3-only e2e/audio-music e2e/audio-unlock e2e/audio-file e2e/app-setup e2e/journey-budget e2e/audio-budget e2e/arena-race-reset e2e/journey-chrome --trace=off --retries=0, one pass with a 1 GiB disk watchdog | 0 | 85 passed, 0 failed, 0 flaky, 0 skipped, 20 min |
| TC-Q14 (a) build (attempt 3) | only north-pole-gp.mp3 in public/music; build, preview, open setup (QA scratch spec) | 0 | options ["North Pole GP"], value north-pole-gp, 1 request: GET /music/north-pole-gp.mp3 |
| TC-Q14 (b) build (attempt 3) | only werewolf-howl.mp3 and werewolf-start.mp3; build, preview, open setup | 0 | options ["Werewolf Howl", "Werewolf Start"], value werewolf-howl, 1 request: GET /music/werewolf-howl.mp3 |
| restore (attempt 3) | git status --porcelain public/music | 0 | clean; all three files back |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| TC-01 | met | AC-FE-01 and AC-FE-02 commands exit 0 |
| TC-02 | met | mp3-only TC-02 passed in the attempt 3 smoke set: three labels, the same in both languages, the first selected, 1 GET for north-pole-gp before GO. app-setup and audio-budget passed; the AC-FE-04 unit filter exits 0 |
| TC-03 | met | mp3-only TC-03 and audio-music passed (smoke set); AC-FE-07 and AC-FE-08 exit 0 |
| TC-04 | met | mp3-only TC-04 passed (smoke set); the AC-FE-05 unit filter exits 0 |
| TC-05 | met | mp3-only TC-05 and audio-file passed (smoke set); the AC-FE-06 unit filter exits 0 |
| TC-06 | met | mp3-only TC-06 and audio-unlock passed (smoke set); AC-FE-09 and unlock/mute unit tests exit 0. The ramp itself is unit-only (ruling G-2) |
| TC-07 | met | audio-levels passed in attempt 1 (North Pole GP RMS −21.0 dBFS, master peak −9.27 dBFS). journey-budget and audio-budget passed in the smoke set: JS 471,147 B ≤ 475,708 B; audio 2,345 B ≤ 5,615 B |
| TC-08 | met | inv1.test.ts exit 0 |
| TC-09 | met | Virgo waived the full single pass on 2026-12-21 ("smoke test no need full"). The smoke set at 8a334a2 passed, 85 of 85, exit 0. Attempt 1's full pass gave 238 passed and 4 load timeouts, which passed on rerun. Typecheck, pnpm test, the frozen-files diff, AC-DC-01 and AC-DC-02 exit 0. This is met on the waiver, not on a green full single pass |
| AC-FE-13 | met | Virgo waived the full single pass on 2026-12-21 ("smoke test no need full"). The smoke set at 8a334a2 passed, 85 of 85, exit 0. Attempt 1's full pass gave 238 passed and 4 load timeouts, which passed on rerun. Typecheck, pnpm test, the frozen-files diff, AC-DC-01 and AC-DC-02 exit 0. This is met on the waiver, not on a green full single pass |
| TC-Q01 | met | mp3-only TC-Q01 passed (smoke set) |
| TC-Q02 | met | mp3-only TC-Q02 passed (smoke set) |
| TC-Q03 | met | mp3-only TC-Q03 passed (smoke set) |
| TC-Q04 | met | mp3-only TC-Q04 passed (smoke set) |
| TC-Q05 | met | mp3-only TC-Q05 passed (smoke set) |
| TC-Q06 | met | mp3-only TC-Q06 passed (smoke set) |
| TC-Q07 | met | mp3-only TC-Q07 (a) and (b) passed (smoke set) |
| TC-Q08 | met | mp3-only TC-Q08 passed (smoke set) |
| TC-Q09 | met | mp3-only TC-Q09 passed (smoke set) |
| TC-Q10 | met | mp3-only TC-Q10 passed (smoke set) |
| TC-Q11 | met | mp3-only TC-Q11 (a) and (b) passed (smoke set) |
| TC-Q12 | met | mp3-only TC-Q12 passed (smoke set) |
| TC-Q13 | met | mp3-only TC-Q13 passed (smoke set) |
| TC-Q14 | met | (a) and (b) builds exit 0 with the expected dropdown, default and single fetch; public/music is clean afterwards |
| TC-Q15 | met | AC-FE-04 and AC-FE-05 unit filters exit 0, with 3 and 12 tests |
| TC-Q16 | n/a | Virgo's launch check L3 (ruling G-6) |

### Assumptions
- Playwright ran with `--trace=off` on the command line. The committed config was not changed.
- In attempt 3 Playwright ran directly rather than through run_suite.py, because of QA-F4.
- app-setup ran in full (32 tests), which includes its music cases.
- The QA spec changes one line from Part 1: `(e.action as string) === 'stop'`, because the cue-log type no longer has `stop` at 580e4d8.
- Rulings G-1 to G-6 were applied as recorded in the run ledger.

### Open questions
- None for this lane.

### Handoff notes for next lane
- mp3-only.spec.ts is not committed. If the team wants it in e2e/, a lane should commit it on `feat/WI-20261221-01`.
- TC-Q14's wording needs the hold-folder fix (QA-F5).
- The worktrees are removed, along with dist/ and test-results/. Nothing listens on 4173 or 4174.

ENVELOPE /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261221-01-20261221T0504/QA-3.md PASS S1/S2=0
