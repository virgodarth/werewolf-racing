## Stage return: WI-20261204-05/QA attempt 3

**Verdict:** PASS
**Brief:** SB-WI-20261204-05-v3 · **Skill:** playwright-qa-agent · **Date:** 2026-12-16T03:00:00Z

### Findings
None.

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| head SHA 4416661 (feat/WI-20261204-05) | ref | checkout /private/tmp/claude-502/s/648344628981/scratchpad/wi05-feat; tree clean after the run (spike report restored with git checkout --) |
| /private/tmp/claude-502/s/648344628981/scratchpad/frame-rate-sound.qa3-run.md | report | my PERF run's copy; NFR-01: PASS |
| /Users/devvirgo/Workspace/primetech/werewolf-racing/docs/delivery/WI-20261204-05/qa/test-cases.md | doc | cases and gaps |
| /tmp/qa3-test.log, /tmp/qa3-aud.log, /tmp/qa3-perf.log | log | run output |

### Checks run
Scope of this attempt: attempt 2 ran the full `pnpm e2e` on 8fff0fd (125 passed, 1 skipped). The commits since touch only `src/app/audio/index.ts`, `mixer.ts`, `mixer.test.ts`, `visibility.test.ts`, `shell.ts` and `shell.test.ts`. So I re-ran the full unit suite, typecheck, the audio specs and the PERF run on 4416661, and not the whole e2e again.

| Check | Command | Exit code | Result | Load avg 1/5/15 min |
|---|---|---|---|---|
| typecheck | pnpm typecheck | 0 | clean | 3.28 / 4.31 / 4.40 |
| unit, full | pnpm test | 0 | 52 files, 462 tests passed, 47 s (inv1, seam, shell, visibility included) | 2.58 / 3.84 / 4.00 at start |
| unit, mixer | pnpm exec vitest run src/app/audio/mixer.test.ts | 0 | 11 passed | 7.29 / 4.77 / 4.32 |
| e2e, audio | pnpm exec playwright test e2e/audio-flow.spec.ts e2e/audio-levels.spec.ts e2e/audio-budget.spec.ts e2e/audio-unlock.spec.ts | 0 | 13 passed, 4.5 min; audio payload 3571 B gzip | 7.11 / 4.77 / 4.32 |
| perf | PERF=1 pnpm exec playwright test e2e/app-perf.spec.ts | 0 | 3 races, median 120.5 fps, 1% low 106.4 / 107.5 / 107.5; NFR-01: PASS | 4.62 / 4.98 / 4.60 |
| lockfile | git diff --exit-code main -- package.json pnpm-lock.yaml | 0 | unchanged | 3.56 / 4.38 / 4.43 |
| README heading | grep -qx '## Sound' README.md | 0 | present | n/a |
| README official count | test "$(grep -ci official README.md)" = "$(grep -ci unofficial README.md)" | 0 | equal | n/a |
| README doc audit | doc_audit.py README.md | 0 | 0 error, 0 warning | n/a |

Port 4173 was free before each Playwright run (`lsof -iTCP:4173` returned nothing).

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| TC-01 | met | audio-flow TC-01 passed on 4416661 (40.8 s); C5/C6 path re-run on the crowd-swell head |
| TC-02 | met | audio-unlock TC-02 and TC-02(b) passed on 4416661 |
| TC-03 | met | audio-flow TC-03 (restart, stop) passed on 4416661 |
| TC-04 | met | audio-flow TC-04 Race again / New race passed on 4416661 |
| TC-05 | met | mixer.test.ts 11 passed; audio-levels duck 6 +/- 1 dB within 50 ms passed (ducking proven offline, coordinator ruling) |
| TC-06 | met | audio-flow TC-06 hidden tab passed on 4416661; visibility.test.ts passed in pnpm test |
| TC-07 | met | audio-flow TC-07 mute passed on 4416661 |
| TC-08 | met | inv1, seam, shell tests passed in pnpm test (exit 0) |
| TC-09 | met | audio-levels and audio-budget passed on 4416661 (3571 B gzip, no audio file) |
| TC-10 | met | audio-flow TC-10 (two tests) passed on 4416661 |
| TC-17 | met | PERF run exit 0, NFR-01: PASS; typecheck, test, build, e2e (attempt 2 full run on 8fff0fd, audio re-run here) exit 0; package.json and lockfile unchanged |

### Assumptions
- A full `pnpm e2e` was not repeated on 4416661: the changed files are audio and shell, and the audio specs plus the full unit suite were re-run; the earlier full run covers the rest on 8fff0fd.
- TC-Q cases are not gate rows (coordinator ruling), so they are listed below, not in the table.

### Open questions
- None.

### Handoff notes for next lane
Extra cases TC-Q01 to TC-Q28 (not gate rows):
- **Covered by a test:**
  - Q07 (fifth voice stops the oldest) and Q16 (hidden then muted): `mixer.test.ts` and `visibility.test.ts`.
  - Q11 (no AudioContext): audio-unlock TC-02(b).
  - Q18 (no audio file in dist): audio-budget.
  - Q25 (README): the three README rows above.
  - Q27 (existing sound-toggle cases): the attempt 2 full e2e run on 8fff0fd.
  - Q28 (reload starts on): audio-flow TC-07.
  - Q04 (C5 replaces C4): its order is checked inside TC-01's cue order, not as its own test.
- **No spec yet, follow-up (QA/FE):** Q01, Q02, Q03, Q06, Q08, Q09, Q10 keydown, Q12, Q13, Q15, Q17, Q19, Q20, Q21, Q22, Q23, Q24.
- **Manual, launch checks:** Q05 (restart at the GO frame), Q10 touchend (no touch device), Q14 (glyph shape), Q26 (audible clipping on the room speakers, DRV-02).
