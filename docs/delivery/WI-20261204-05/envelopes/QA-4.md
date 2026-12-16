## Stage return: WI-20261204-05/QA attempt 4

**Verdict:** PASS
**Brief:** SB-WI-20261204-05-v3 · **Skill:** playwright-qa-agent · **Date:** 2026-12-16T03:00:00Z

### Findings
None.

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| head SHA ac1c465 (feat/WI-20261204-05) | ref | checkout /private/tmp/claude-502/s/648344628981/scratchpad/wi05-feat; tree clean after the run (spike report restored with git checkout --) |
| /private/tmp/claude-502/s/648344628981/scratchpad/frame-rate-sound.qa4-run.md | report | my PERF run's copy; NFR-01: PASS |
| /Users/devvirgo/Workspace/primetech/werewolf-racing/docs/delivery/WI-20261204-05/qa/test-cases.md | doc | cases and gaps |
| /tmp/qa4-test.log, /tmp/qa4-aud.log, /tmp/qa4-perf.log | log | run output |

### Checks run
Scope of this attempt: the change since 4416661 is FE's RV-B-04 catch-up window in `src/app/audio/index.ts` plus `visibility.test.ts`. I re-ran typecheck, the full unit suite, the four audio specs (TC-06 and TC-07 included) and the PERF run. The full `pnpm e2e` was last run on 8fff0fd (125 passed, 1 skipped).

| Check | Command | Exit code | Result | Load avg 1/5/15 min |
|---|---|---|---|---|
| typecheck | pnpm typecheck | 0 | clean | 4.74 / 4.57 / 4.52 |
| unit, full | pnpm test | 0 | 52 files, 465 tests passed, 48 s (inv1, seam, shell, visibility included) | 4.74 / 4.57 / 4.52 at start, 3.83 / 4.39 / 4.46 at end |
| e2e, audio | pnpm exec playwright test e2e/audio-flow.spec.ts e2e/audio-levels.spec.ts e2e/audio-budget.spec.ts e2e/audio-unlock.spec.ts | 0 | 13 passed, 4.5 min; audio payload 3645 B gzip | 4.08 / 4.44 / 4.47 at start, 10.42 / 6.20 / 5.13 at end |
| perf | PERF=1 pnpm exec playwright test e2e/app-perf.spec.ts | 0 | 3 races, median 120.5 fps, 1% low 107.5 / 106.4 / 106.4; NFR-01: PASS | 10.42 / 6.20 / 5.13 at start, 7.58 / 6.31 / 5.35 at end |
| lockfile | git diff --exit-code main -- package.json pnpm-lock.yaml | 0 | unchanged | n/a |
| README heading | grep -qx '## Sound' README.md | 0 | present (not re-run: README.md unchanged since 8fff0fd) | n/a |
| README official count | test "$(grep -ci official README.md)" = "$(grep -ci unofficial README.md)" | 0 | equal (not re-run: README.md unchanged since 8fff0fd) | n/a |
| README doc audit | doc_audit.py README.md | 0 | 0 error, 0 warning (not re-run: README.md unchanged since 8fff0fd) | n/a |

Port 4173 was free before each Playwright run (`lsof -iTCP:4173` returned nothing).

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| TC-01 | met | audio-flow TC-01 passed on ac1c465 (40.8 s); unchanged by this fix, re-run |
| TC-02 | met | audio-unlock TC-02 and TC-02(b) passed on ac1c465 |
| TC-03 | met | audio-flow TC-03 (restart, stop) passed on ac1c465 |
| TC-04 | met | audio-flow TC-04 Race again / New race passed on ac1c465 |
| TC-05 | met | mixer.test.ts passed in pnpm test (465); audio-levels duck 6 +/- 1 dB within 50 ms passed (ducking proven offline, coordinator ruling) |
| TC-06 | met | audio-flow TC-06 hidden tab passed on ac1c465; visibility.test.ts passed in pnpm test |
| TC-07 | met | audio-flow TC-07 mute passed on ac1c465 |
| TC-08 | met | inv1, seam, shell tests passed in pnpm test (exit 0) |
| TC-09 | met | audio-levels and audio-budget passed on ac1c465 (3645 B gzip, no audio file) |
| TC-10 | met | audio-flow TC-10 (two tests) passed on ac1c465 |
| TC-17 | met | PERF run exit 0, NFR-01: PASS; typecheck, test, build, e2e (full run on 8fff0fd, audio re-run here) exit 0; package.json and lockfile unchanged |

### Assumptions
- A full `pnpm e2e` was not repeated on ac1c465: the changed files are audio and shell, and the audio specs plus the full unit suite were re-run; the earlier full run covers the rest on 8fff0fd.
- TC-Q cases are not gate rows (coordinator ruling), so they are listed below, not in the table.

### Open questions
- None.

### Handoff notes for next lane
Extra cases TC-Q01 to TC-Q28 (not gate rows):
- **Covered by a test:**
  - Q07 (fifth voice stops the oldest) and Q16 (hidden then muted): `mixer.test.ts` and `visibility.test.ts` (465 tests pass).
  - Q11 (no AudioContext): audio-unlock TC-02(b).
  - Q18 (no audio file in dist): audio-budget.
  - Q25 (README): the three README rows above.
  - Q27 (existing sound-toggle cases): the attempt 2 full e2e run on 8fff0fd.
  - Q28 (reload starts on): audio-flow TC-07.
  - Q04 (C5 replaces C4): its order is checked inside TC-01's cue order, not as its own test.
- **No spec yet, follow-up (QA/FE):** Q01, Q02, Q03, Q06, Q08, Q09, Q10 keydown, Q12, Q13, Q15, Q17, Q19, Q20, Q21, Q22, Q23, Q24.
- **Manual, launch checks:** Q05 (restart at the GO frame), Q10 touchend (no touch device), Q14 (glyph shape), Q26 (audible clipping on the room speakers, DRV-02).
