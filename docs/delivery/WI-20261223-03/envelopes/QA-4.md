## Stage return: WI-20261223-03/QA attempt 4

**Verdict:** PASS
**Brief:** SB-WI-20261223-03-v1 · **Skill:** playwright-qa-agent · **Date:** 2026-12-25T12:15:00Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| QA-2-01 | S3-medium | src/ (no wake lock) | A Marathon is 10 minutes with no host input, and the app holds no screen wake lock. If the event machine's display sleep is shorter, the screen may go dark mid-race. Not reproduced: audio in Chrome may or may not hold the display awake, and the frame-rate runs used caffeinate. 300 s had the same exposure before this item | Tell hosts to turn off display sleep, or request `navigator.wakeLock` during a race | none (gap) |
| QA-2-02 | S4-low | app shell, 600 s | No test takes a Marathon from the app to the podium and results. The 600 s frame-rate run stopped at Finishing/Verification. The widened referee still at 600 s is checked only in the harness with synthetic positions (TC-Q09) | One Marathon played to results before an event, when Virgo allows a run over 60 s | none (gap) |
| QA-2-03 | S4-low | e2e/qa-wi03-harness.spec.ts:124 | TC-Q10 (10-runner Marathon, span at most 0.045 to mid-race, in a browser) has never run. The rule is covered by the camera unit test, the 10-runner speed cells and one look-gate still | Run with SLOW=1 when a run over 60 s is allowed | TC-Q10, AC-FE-03 |
| QA-2-04 | S4-low | frame rate at 60 s | The default preset now shows 3 times as much course (about 200 figures drawn, against 79 to 199 before), and its frame rate with sound has not been measured on this code. Risk looks low: 30 s draws all 200 at 120 fps | Run app-perf.spec.ts with PERF=1 at 60 s on the event machine | none (gap) |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261223-03-20261223T1420/QA-3.md | envelope | This file, the only project or run file written |
| /Users/devvirgo/Workspace/primetech/werewolf-racing/docs/delivery/WI-20261223-03/evidence/final-run-df024454/e2e.log | log | Read: 311 tests, 303 passed, 8 skipped, 0 failed |
| /Users/devvirgo/Workspace/primetech/werewolf-racing/.claude/worktrees/agent-a04b09562491abcb2/art/work/speed-gate/ | screenshots | All 14 opened; each shows what its name says |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| frozen install (TC-11 step) | `pnpm install --frozen-lockfile --offline --ignore-scripts` on a `git archive df024454` copy of package.json and pnpm-lock.yaml in the scratchpad | 0 | pnpm 12.10.0, 47 packages; lockfile matches package.json |
| AC-DC-01 | `doc_audit.py README.md && grep -q 'ADR-014' README.md && grep -q 'Marathon' README.md` | 0 | 0 errors, 0 warnings, 55 info |
| no @q171 tag | `git grep -n @q171 -- e2e` | 1 | No match, as required |
| engine diff | `git diff 6f16184b df024454 -- src/engine` with the AC-FE-02 filters | 0 | 3 files (pacing.ts, pacing.test.ts, stat/one-winner.stat.test.ts), 3 code lines |
| base records | `test -s` on speed-base, scene-hashes-180, seeded-results-base, overlap-60 | 0 | All present and non-empty |
| engine unchanged since statistic runs | `git diff --stat 5ae3d329 df024454 -- src/engine src/app/replay-base.test.ts` | 0 | Only two title/comment lines in one-winner.stat.test.ts |
| app code since older runs | `git diff 5b69481f df024454 -- src` and `git diff --stat ef579f32/ae3d4bb8 df024454` | 0 | Behaviour changes only where k < 1 (300 s, 600 s): camera settle distance, and the referee still uses max(k, 1). Also a comment, tests and the pnpm version |
| work tree clean | `git status --porcelain` | 0 | Empty |
| look gate pack files (AC-FE-13, file half) | `test "$(ls art/work/speed-gate/*.png \| wc -l)" -ge 14 && test -s docs/delivery/WI-20261223-03/look-gate.md` (stills in worktree agent-a04b09562491abcb2) | 0 | 14 stills, look-gate.md non-empty |

No browser, build or test was run by QA.

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| TC-01 | met | camera.test.ts and speed.stat.test.ts (21 cells, 0.997 to 1.031; the test asserts the 10% band and the 85% rule at 180 s and longer) exit 0 at df024454 (FE-8). Browser rate last ran at ef579f32: 1.010 (30 s), 1.001 (600 s). Since then only the 600 s settle distance changed, at most 0.00035 of the course in span; it cannot move the rate near the 10% band |
| TC-02 | met | e2e.log #229, same-speed tighten, passed at df024454; the spec asserts span >= 0.2995 before 85%, below it within 200 ms, found runner >= 0.02 behind |
| TC-03 | met | Replay-base and engine unit tests in the 680 passed at df024454 (FE-8); engine diff re-checked. pacing.stat (600 s) and one-winner.stat last ran at wave 1 (8a668d5, 5ae3d329 after rebase); pacing.ts is unchanged since. calibrate.log holds the 600 s row |
| TC-04 | met | e2e.log #252, the 7 views at 180 s taken twice and equal to scene-hashes-180.json, at df024454; base records present |
| TC-05 | met | e2e.log #196 (TC-05), #35-47 app-setup and #187 qa-harness, at df024454; the specs assert the checked Marathon radio, the 510 to 570 text, refusal of 450; range text in TC-Q06 (#204) |
| TC-06 | met | journey.test.ts and decor.test.ts in the 680 passed at df024454 (FE-8); bodies read: widths 0.16/0.12/0.04/0.012, label switch 0.005 x k, k = 1 equals base, snow drift equal at all presets. Look approved by Virgo |
| TC-07 | met | Last ran at 5b69481f: 30 s x3 and 600 s x1 (ruling), median 120.5 fps, 1% low 96.2 to 97.1, reports name item, AC, NFR, clock. Since then 30 s code is identical; at 600 s only the settle distance and the still (not sampled) changed, neither adds draw work. The Mac was not idle, which only works against a pass |
| TC-08 | met | e2e.log #113-115, journey-budget JS, CSS and images, at df024454 against the 0bb89f6 base |
| TC-09 | met | e2e.log #230-241, 12 tag cases at 30 s and 60 s, at df024454; spec asserts NFR-45 and NFR-46. overlap.md (reported, not gated) last written at ae3d4bb8; 30 s and 60 s code is unchanged since |
| TC-10 | met | `pnpm exec playwright test e2e/same-speed.spec.ts -g gate` exit 0 at ef579f32 (FE-6 Checks row: 4 passed, 14 stills; the four tests are titled 'gate: ...' under 'look gate (WI-20261223-03 AC-FE-13)'). Skipped in the df024454 run (e2e.log #244-247, GATE unset). File half of the command re-run by QA: `test "$(ls art/work/speed-gate/*.png \| wc -l)" -ge 14 && test -s look-gate.md` exit 0; all 14 opened. Changes since ef579f32: in the spec only the GATE opt-in; in the app setup, hold and 30 s views are unaffected and the 600 s live still differs by at most the settle distance. At df024454 e2e.log #282 (theme-screens setup hashes) and #202-203 (TC-Q14) passed. Virgo approved the look (ledger ruling, look-gate.md at c6e11624) |
| TC-11 | met | e2e.log at df024454: 303 passed, 8 skipped, 0 failed; six seeded 180 s races left out by ruling, last passed at 99d08a9c (k = 1, unchanged). typecheck, 680 unit tests and build at df024454 (FE-8); frozen install and AC-DC-01 run by QA now; rerecord.md lists 11 changed keys and the hash tests (#251, #282) pass; no @q171; engine diff holds. --rerun-failed step not needed: no failure |

### Assumptions
- Vitest, speed.stat and typecheck results at df024454 are taken from the FE-8 envelope rows; no raw log of them was found.
- TC-07 is judged against Virgo's one-race ruling at 600 s, not the three seeds in the case text.

### Open questions
- None

### Handoff notes for next lane
Not run on df024454:
- Six seeded 180 s tag races (journey-tags.spec.ts): last passed at 99d08a9c.
- same-speed overlap (OVERLAP=1): ae3d4bb8.
- same-speed harness-rate (SPEED=1): ef579f32.
- Four look-gate cases (GATE=1): ef579f32.
- app-perf.spec.ts (PERF=1) at 30 s and 600 s: 5b69481f; at 60 s not run for this item.
- TC-Q10 (SLOW=1): never run.
- pacing.stat, one-winner.stat and the calibration run: wave 1. No full `pnpm test:stat` is recorded for df024454; only speed.stat.

Virgo's S2-free PASS rests on his 60 s test cap: if race code changes again, the older-commit evidence above goes stale.
