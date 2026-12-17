## Stage return: WI-20261216-01/QA attempt 1

**Verdict:** NEEDS-DECISION
**Brief:** SB-WI-20261216-01-v2 (run on v2; Part 1 was drafted on v1) · **Skill:** playwright-qa-agent · **Date:** 2026-12-17T02:00:00Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| QA-1-01 | S3-medium | README.md section "Sound" at 7af3bcf | No race music paragraph; `grep -q 'Race music' README.md` exits 1. T-DC-01 (DC lane) is not on this head | Merge the DC lane, then rerun the AC-DC-01 command | AC-DC-01, TC-09, TC-Q34 |
| QA-1-02 | S4-low | e2e coverage | Not executed: TC-Q20 (open-list screenshot in headed Chrome; FE's PNGs draw the list with `size=7`, not the native popup), TC-Q23 (failing-roster setup), TC-Q28 (300 s repeat), TC-Q29 (pick before audio chunk/gesture), TC-Q36 | Run them by hand or accept | AC-FE-05 f, FR-124 |
| QA-1-03 | S4-low | machine load | First run of music-qa.spec.ts: 3 of 5 TC-Q26 cases timed out while the Mac's load average was 12.8 (system update daemons); passed on rerun alone and in group. Classified environment, not product | none | TC-Q26 |

No product defect found. Head under test: 7af3bcf.

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| 7af3bcfb66b475cb64af5159026bf45c448be279 | head SHA | branch feat/WI-20261216-01 head the QA ran on |
| e14fcdb on feat/WI-20261216-01-qa (worktree /private/tmp/claude-502/s/803458362929/scratchpad/wi16-qa) | commit | QA specs and run-1 evidence; mp3 not staged |
| e2e/music-qa.spec.ts | spec | TC-Q08, Q26 (x5), Q27, Q30, Q31 |
| docs/delivery/WI-20261216-01/qa/run-1/suite-run-report.md, run-summary.json, junit-suite.xml | report | full suite: 149 passed, 0 failed, 1 skipped (TC-17 perf, pre-existing), 3662 s |
| docs/delivery/WI-20261216-01/qa/run-1/tc-report/testcase-report.md, testcase-results.xml, results.json | report | 41 of 48 cases pass, 2 fail (TC-09, TC-Q34: README only), 5 not run |
| docs/delivery/WI-20261216-01/qa/run-1/evidence/*music* | screenshots | setup states, status line, results; from the suite |
| docs/delivery/WI-20261216-01/qa/test-cases.md, qa/specs/ | doc | Part 1 cases (on main checkout; v2 cases TC-10 to TC-12 added in results.json only) |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| install | pnpm install --frozen-lockfile | 0 | ok |
| typecheck | pnpm typecheck | 0 | ok |
| seam diff | git diff --exit-code main -- package.json pnpm-lock.yaml src/app/audio/cues.ts src/app/audio/mixer.ts | 0 | unchanged |
| TC-01 | pnpm exec vitest run src/app/audio/tunes.test.ts | 0 | 12 passed |
| TC-03 | pnpm exec vitest run src/app/audio | 0 | 94 passed |
| TC-04 | pnpm exec vitest run src/app/options.test.ts src/app/seam.test.ts | 0 | 22 passed |
| TC-06 | pnpm exec vitest run src/app/audio/inv1.test.ts src/app/seam.test.ts | 0 | 20 passed, 59.7 s |
| unit | pnpm test | 0 | 517 passed |
| build | pnpm build | 0 | ok |
| TC-Q04 mutation | one deck-the-halls note changed, tunes.test.ts | 1 | fails as it should; file restored, rerun exit 0 |
| music-qa | playwright test e2e/music-qa.spec.ts | 0 on last of 3 runs | run 1: 3 passed 4 failed (load, plus my wrong Race-again selector); run 2: 6 of 7; Q31 fixed, rerun passed |
| full suite | run_suite.py . --skip-preflight --rerun-failed 1 (pnpm e2e, preview on 127.0.0.1:4173, build included) | 0 | 149 passed, 0 failed, 0 flaky, 1 skipped |
| README | grep -q 'Race music' README.md | 1 | absent; official 2 = unofficial 2 |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| TC-01 | met | tunes.test.ts exit 0. AC-FE-01 c accepted without fix by Virgo 2026-12-17, so no check against prints |
| TC-02 | met | src/app/audio exit 0; audio-levels.spec.ts passed in the suite |
| TC-03 | met | src/app/audio exit 0 |
| TC-04 | met | options and seam tests exit 0 |
| TC-05 | met | app-setup `music` cases passed in the suite at 1280x720 and 1920x1080, VI and EN. Open-list screenshot (TC-Q20) not taken in headed Chrome |
| TC-06 | met | inv1 and seam exit 0 |
| TC-07 | met | audio-flow music case passed; music-qa Q26 passed for the five synthesised tracks |
| TC-08 | met | audio-budget.spec.ts passed (v2 bound 12,861 B, one mp3, no music/ request with Race beat) |
| TC-09 | not met | AC-FE-09 met (diff, install, typecheck, test, build, e2e all 0). AC-DC-01 not met: README lacks the race music paragraph on 7af3bcf |
| TC-10 | met | file.test.ts in src/app/audio; audio-file.spec.ts passed |
| TC-11 | met | audio-levels.spec.ts file case passed; spike/north-pole-gp.md exists |
| TC-12 | met | audio-file.spec.ts and app-setup AC-FE-12 cases passed |
| TC-Q01 to TC-Q03, Q05 to Q19, Q21, Q22, Q24, Q25, Q26, Q27, Q30 to Q33, Q35 | met | as in results.json, each with its test |
| TC-Q04 | met | mutation run above |
| TC-Q10 | met | options.test.ts covers six bad values; "__proto__" and "RACE-BEAT" not tried |
| TC-Q20, Q23, Q28, Q29, Q36 | n/a (not run) | see QA-1-02 |
| TC-Q34 | not met | README, as QA-1-01 |

### Assumptions
- v2 Brief governs: bound 12,861 B, seven tracks, TC-10 to TC-12 added; Part 1 cases for 6 tracks were extended in results.json, not in test-cases.md.
- FE's own `music` specs count as the automated cases for TC-05, 07, 08 where my Part 1 drafts duplicated them; my drafts moved only where they added checks (music-qa.spec.ts). The Part 1 drafts music-setup, music-flow, music-budget, music-levels were not moved.
- Rulings G1 to G11 and the 2026-12-17 AC-FE-01 c ruling applied. G8 (focus ring >= 3:1) relied on FE's app-setup (c) test, not re-measured.
- Used the Playwright webServer (pnpm build then vite preview on 127.0.0.1:4173), so run_suite.py ran with --skip-preflight. CodeGraph not available, so no affected-first run; the full suite ran once.
- The skipped TC-17 (200-runner fps with sound) is pre-existing and not part of this work item's ACs.

### Open questions
- NEEDS-DECISION: accept QA at G3 with AC-DC-01 pending the DC merge (rerun the README check on the merged head), and with TC-Q20, Q23, Q28, Q29, Q36 unrun? Or have QA run them first?

### Handoff notes for next lane
- DC: README "Sound" must gain "Race music" (grep exit 1 now).
- Do not stage `public/music/north-pole-gp.mp3`; it is git-excluded and was not committed.
