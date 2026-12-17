## Stage return: WI-20261216-01/QA attempt 2

**Verdict:** PASS
**Brief:** SB-WI-20261216-01-v2 · **Skill:** playwright-qa-agent · **Date:** 2026-12-17T04:30:00Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| QA-2-01 | S4-low | TC-Q20, AC-FE-05 f | Open-list screenshot of the native popup not captured: headed Chrome ran, but `screencapture -x` fails ("could not create image from display"; no screen-capture access for this session). Per the ledger ruling it stays a manual case; FE's `setup-music-open-en/vi.png` draw the list with `size=7` | Launch row (G4 ruling): a person with screen access captures the open list once per language at launch (Task 8.a rehearsal) | TC-Q20 |

No product defect. QA-1-01 (README) is closed: AC-DC-01 is met on this head.

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| 32d5f90 | head SHA | feat/WI-20261216-01 head (G4 head, fast-forwarded to the QA commit). The suite and unit runs executed on c4dd0ec plus the uncommitted QA specs: the same tree, before it was committed as 32d5f90 |
| 32d5f90 on feat/WI-20261216-01-qa (/private/tmp/claude-502/s/803458362929/scratchpad/wi16-qa) | commit | run-2 specs and evidence; mp3 not staged (git show --stat lists none) |
| e2e/music-qa2.spec.ts | spec | Q23, Q27 (file track), Q28, Q29 x2, Q36 |
| docs/delivery/WI-20261216-01/qa/run-2/suite-run-report.md, run-summary.json, junit-suite.xml | report | full suite 157 passed, 0 failed, 0 flaky, 1 skipped, 3965 s |
| docs/delivery/WI-20261216-01/qa/run-2/tc-report/testcase-report.md, testcase-results.xml, results.json | report | 49 of 50 cases pass, 1 not run (Q20) |
| docs/delivery/WI-20261216-01/qa/run-2/evidence/ | screenshots | music setup states from the suite |
| docs/delivery/WI-20261216-01/qa/run-2/doc_audit.log | log | README audit |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| seam diff | git diff --exit-code main -- package.json pnpm-lock.yaml src/app/audio/cues.ts src/app/audio/mixer.ts | 0 | unchanged |
| install | pnpm install --frozen-lockfile | 0 | ok |
| typecheck | pnpm typecheck | 0 | ok |
| unit (TC-01, 03, 04, 06 and the new catchup-track, file, tune tests) | pnpm test | 0 | 57 files, 528 passed |
| build | pnpm build | 0 | ok |
| full suite | run_suite.py . --skip-preflight --rerun-failed 1 (webServer: build + vite preview 127.0.0.1:4173) | 0 | 157 passed, 0 failed, 0 flaky, 1 skipped (pre-existing TC-17 perf) |
| new specs alone | run_suite.py . --skip-preflight -- e2e/music-qa2.spec.ts e2e/music-qa.spec.ts | 0 | 13 passed |
| README audit | doc_audit.py README.md | 0 | 0 errors, 40 info |
| README race music | grep -q 'Race music' README.md | 0 | present |
| README official count | test "$(grep -ci official README.md)" = "$(grep -ci unofficial README.md)" | 0 | 2 = 2 |
| Q20 capture | screencapture -x (after headed Chrome opened the list) | 1 | cannot capture; moved to a launch row by ruling |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| TC-01 | met | unit run exit 0 (AC-FE-01 c accepted without fix by Virgo 2026-12-17) |
| TC-02 | met | unit run and audio-levels.spec.ts in the suite |
| TC-03 | met | unit run, incl. catchup-track.test.ts, file.test.ts |
| TC-04 | met | unit run |
| TC-05 | met | app-setup `music` cases in the suite, incl. the two new no-AudioContext cases |
| TC-06 | met | unit run (inv1, seam) |
| TC-07 | met | audio-flow music case in the suite; music-qa Q26 x5 |
| TC-08 | met | audio-budget.spec.ts in the suite |
| TC-09 | met | AC-FE-09 and AC-DC-01 commands all exit 0 on c4dd0ec |
| TC-10 | met | AC-FE-10: `src/app/audio/file.test.ts` and `catchup-track.test.ts` in the unit run (`pnpm test` exit 0, 528 passed); `e2e/audio-file.spec.ts` passed in the full suite (157 passed) on the 32d5f90 tree; results.json run-2 TC-10 pass |
| TC-11 | met | AC-FE-11: `e2e/audio-levels.spec.ts` file-track case (RMS, peak, duck, loop seam) passed in the full suite; `docs/delivery/WI-20261216-01/spike/north-pole-gp.md` exists; results.json run-2 TC-11 pass |
| TC-12 | met | AC-FE-12: `e2e/audio-file.spec.ts` and the AC-FE-12 cases of `e2e/app-setup.spec.ts` (Loading status, failure text, no-AudioContext cases) passed in the full suite; music-qa2 Q29 (file pick before the audio chunk: one request, C4 tune north-pole-gp) passed; results.json run-2 TC-12 pass |
| TC-Q23, Q28, Q29, Q36 | met | music-qa2.spec.ts, 13 of 13 passed; Q28: C5 took over after 267 s, one C4 start, 0 drops |
| TC-Q20 | n/a | run-ledger.md ruling for G4: moved to a launch row (someone with screen access captures the open list once per language); see QA-2-01 |
| TC-Q27 | met | music-qa and music-qa2 (file track through a hidden tab) |
| TC-Q34 | met | README "Race music" section read: seven tracks, session-only, 8 to 11 bars, no performer named |
| All other TC-Q (Q01 to Q19, Q21, Q22, Q24 to Q26, Q30 to Q33, Q35, Q37, Q38) | met | results.json in run-2, each with its test; all passed in the unit run or the suite |

### Assumptions
- The changed paths (shell.ts tellAudio, setup status line, loader, cache, catch-up) are covered by the full suite and unit run on c4dd0ec, plus Q29 and Q27 for the file track; QA did not re-read the diff for logic beyond choosing cases.
- Q28 was run on real time (300 s preset, seed 4602, 8 runners); loop equality itself rests on TC-02 d.
- Skipped TC-17 is unchanged and outside this work item.

### Open questions
- None.

### Handoff notes for next lane
- Launch: the open-list screenshots per language (Q20) stay a human step, with Task 8.a.
- public/music/north-pole-gp.mp3 stays git-excluded; the integration merge must bring it in from the main checkout.
