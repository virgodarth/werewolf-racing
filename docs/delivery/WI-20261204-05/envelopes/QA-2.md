## Stage return: WI-20261204-05/QA attempt 2

**Verdict:** PASS
**Brief:** SB-WI-20261204-05-v3 · **Skill:** playwright-qa-agent · **Date:** 2026-12-16T03:00:00Z

### Findings
None. Attempt 1's QA-E1 (machine swapping) is closed: load stayed 4 to 5 for this run and nothing timed out. QA-E2 (`inv1.test.ts` timeout) is closed: it passes inside `pnpm test`.

Coverage limit, not a defect: `pnpm e2e` ran FE's specs (FE's identifiers), which cover TC-01 to TC-10 and TC-17 and a few TC-Q cases (no-AudioContext in TC-02(b), stop twin in TC-10). Most TC-Q cases have no FE spec and were not executed (listed below).

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| head SHA 8fff0fd (feat/WI-20261204-05) | ref | checkout /private/tmp/claude-502/s/648344628981/scratchpad/wi05-feat; only README.md and docs/delivery/launch-runbook.md differ from bb8e001 |
| /Users/devvirgo/Workspace/primetech/werewolf-racing/docs/delivery/WI-20261204-05/qa/test-cases.md | doc | cases and gaps |
| docs/delivery/WI-20261204-05/spike/frame-rate-sound.md (in the checkout) | report | rewritten by my PERF run on 2026-12-16, left uncommitted in the working tree; NFR-01: PASS |
| test-results/junit.xml (in the checkout) | junit | from `pnpm e2e` |
| /tmp/qa-e2e.log, /tmp/qa-test.log, /tmp/qa-perf.log | log | run output |

### Checks run
| Check | Command | Exit code | Result | Load avg 1/5/15 min |
|---|---|---|---|---|
| typecheck | pnpm typecheck | 0 | clean | 5.20 / 9.43 / 10.95 |
| lockfile | git diff --exit-code main -- package.json pnpm-lock.yaml | 0 | unchanged | 4.7 / 4.4 / 4.2 |
| unit | pnpm test | 0 | 52 files, 453 tests passed in 46 s, inv1 included | 4.78 / 8.69 / 10.59 |
| e2e (full, once) | pnpm e2e | 0 | 125 passed, 1 skipped (app-perf, PERF-gated), 55.2 min | 4.76 / 3.62 / 3.99 at end |
| perf | PERF=1 pnpm exec playwright test e2e/app-perf.spec.ts | 0 | 3 races, median 120.5 fps, 1% low 106.4 / 106.4 / 107.5; `NFR-01: PASS` | 4.09 / 3.70 / 3.92 at start |
| README | grep -qx '## Sound' README.md; official/unofficial count; doc_audit.py README.md | 0 / 0 / 0 | heading present, official 2 = unofficial 2, doc_audit 0 error 0 warning 37 info | n/a |
| build | pnpm build (run inside pnpm e2e) | 0 | audio payload 3492 B gzip, 2 chunks, no audio file in dist | n/a |

First PERF attempt exited 1 at once because port 4173 was held by another agent's preview in another worktree (agent-a652d8a5ddb2d5880). I left it and reran after it exited.

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| TC-01 | met | e2e audio-flow TC-01 passed (40.7 s); cues C1..C14 in order, within 100 ms |
| TC-02 | met | e2e audio-unlock TC-02 and TC-02(b) passed |
| TC-03 | met | e2e audio-flow TC-03 restart and stop passed |
| TC-04 | met | e2e audio-flow TC-04 Race again / New race passed (1.2 min) |
| TC-05 | met | pnpm test mixer.test.ts passed; e2e audio-levels duck 6 +/- 1 dB within 50 ms passed. Ducking is proven offline (coordinator ruling) |
| TC-06 | met | e2e audio-flow TC-06 hidden tab passed |
| TC-07 | met | e2e audio-flow TC-07 mute passed; mute.test.ts passed |
| TC-08 | met | inv1.test.ts, seam.test.ts, shell.test.ts passed in pnpm test (exit 0) |
| TC-09 | met | e2e audio-levels and audio-budget passed (3492 B gzip, no audio file) |
| TC-10 | met | e2e audio-flow TC-10 (two tests) passed |
| TC-17 | met | PERF run exit 0, `NFR-01: PASS`; frozen-lockfile, typecheck, test, build, e2e all exit 0; package.json and lockfile unchanged |
| TC-Q01..Q04, Q06, Q08, Q09, Q10 (keydown), Q12, Q13, Q15..Q24, Q27, Q28 | n/a, not executed | no matching FE spec in the run; Q11 covered by TC-02(b), Q07 and Q16 by vitest (mixer, visibility) as unit-level evidence only |
| TC-Q05, Q10 touchend, Q14, Q26 | n/a, not executed | manual (one-frame timing, no touch device, glyph visual, ears on room speakers); Q26 stays a launch check (DRV-02) |
| TC-Q25 | met | README commands above, all 0 |

### Assumptions
- I ran FE's e2e specs rather than my Part 1 drafts: coordinator ruled the identifiers are FE's.
- No commit made: I changed no spec. The PERF run rewrote spike/frame-rate-sound.md (uncommitted).
- Cases that touch the mixer's crowd, C5 and C6 path, to be rerun on the head that carries FE's S3 crowd-swell fix (mixer.ts): TC-01 (C6 then C5 order, bed log), TC-05 (one bed, duck, crowd), TC-09 (bed RMS -24..-18 dBFS and master peak, audio-levels spec), TC-Q04 (C5 replaces C4), plus mixer.test.ts and TC-17 (frame rate, sound load). TC-07 and TC-06 resume beds, so rerun them too (cheap).

### Open questions
- None.

### Handoff notes for next lane
- Re-run on the fixed head only: `pnpm exec vitest run src/app/audio/mixer.test.ts`, then audio-flow TC-01, TC-05, TC-06, TC-07, audio-levels, then PERF=1 app-perf. A full `pnpm e2e` takes about 55 min.
- Port 4173 is shared with other agents' worktrees; check `lsof -iTCP:4173` before e2e.
- Most TC-Q cases have no automated spec: decide whether FE adds them or they stay unexecuted for the launch.
