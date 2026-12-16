## Stage return: WI-20261204-05/QA attempt 5

**Verdict:** PASS
**Brief:** SB-WI-20261204-05-v3 · **Skill:** playwright-qa-agent · **Date:** 2026-12-16T03:00:00Z

### Findings
None.

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| head SHA 7c68aa6 (feat/WI-20261204-05) | ref | checkout /private/tmp/claude-502/s/648344628981/scratchpad/wi05-feat; tree clean; git diff --stat ac1c465 7c68aa6 shows only README.md (1 insertion, 1 deletion) |
| /private/tmp/claude-502/s/648344628981/scratchpad/frame-rate-sound.qa4-run.md | report | PERF copy from attempt 4 (head ac1c465); not re-run, no code change; NFR-01: PASS |
| /Users/devvirgo/Workspace/primetech/werewolf-racing/docs/delivery/WI-20261204-05/qa/test-cases.md | doc | cases and gaps |
| /tmp/qa5-test.log, /tmp/da5.log | log | run output |

### Checks run
Scope of this attempt: head moved ac1c465 to 7c68aa6 on a docs-only change, one paragraph of README.md (`git diff --stat ac1c465 7c68aa6`: README.md only, 1 insertion, 1 deletion). I re-ran the three README checks, typecheck and the full unit suite. The e2e and PERF rows are carried over from attempt 4.

| Check | Command | Exit code | Result | Load avg 1/5/15 min |
|---|---|---|---|---|
| diff scope | git diff --stat ac1c465 7c68aa6 | 0 | README.md only | 6.68 / 6.37 / 5.46 |
| typecheck | pnpm typecheck | 0 | clean | 6.68 / 6.37 / 5.46 |
| unit, full | pnpm test | 0 | 52 files, 465 tests passed, 47 s | 4.78 / 5.92 / 5.34 at end |
| README heading | grep -qx '## Sound' README.md | 0 | present | n/a |
| README official count | test "$(grep -ci official README.md)" = "$(grep -ci unofficial README.md)" | 0 | equal, official 2 = unofficial 2 | n/a |
| README doc audit | doc_audit.py README.md | 0 | 0 error, 0 warning, 37 info | n/a |
| lockfile | git diff --exit-code main -- package.json pnpm-lock.yaml | 0 | unchanged | n/a |
| e2e, audio (4 specs) | pnpm exec playwright test e2e/audio-*.spec.ts | 0 | 13 passed; not re-run: no code change since ac1c465 (attempt 4 result) | n/a |
| perf | PERF=1 pnpm exec playwright test e2e/app-perf.spec.ts | 0 | median 120.5 fps, 1% low 107.5 / 106.4 / 106.4, NFR-01: PASS; not re-run: no code change since ac1c465 (attempt 4 result) | n/a |
| e2e, full | pnpm e2e | 0 | 125 passed, 1 skipped on 8fff0fd; not re-run: no code change since ac1c465 | n/a |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| TC-01 | met | audio-flow TC-01 passed on ac1c465 (40.8 s; not re-run: no code change since) |
| TC-02 | met | audio-unlock TC-02 and TC-02(b) passed on ac1c465 (not re-run: no code change since) |
| TC-03 | met | audio-flow TC-03 (restart, stop) passed on ac1c465 (not re-run: no code change since) |
| TC-04 | met | audio-flow TC-04 Race again / New race passed on ac1c465 (not re-run: no code change since) |
| TC-05 | met | mixer.test.ts passed in pnpm test (465); audio-levels duck 6 +/- 1 dB within 50 ms passed (ducking proven offline, coordinator ruling) |
| TC-06 | met | audio-flow TC-06 hidden tab passed on ac1c465 (not re-run: no code change since); visibility.test.ts passed in pnpm test |
| TC-07 | met | audio-flow TC-07 mute passed on ac1c465 (not re-run: no code change since) |
| TC-08 | met | inv1, seam, shell tests passed in pnpm test (exit 0) |
| TC-09 | met | audio-levels and audio-budget passed on ac1c465 (3645 B gzip, no audio file; not re-run: no code change since) |
| TC-10 | met | audio-flow TC-10 (two tests) passed on ac1c465 (not re-run: no code change since) |
| TC-17 | met | PERF run exit 0, NFR-01: PASS; typecheck, test, build, e2e (full run on 8fff0fd, audio and PERF on ac1c465, not re-run: no code change since); typecheck and test re-run on 7c68aa6 exit 0; package.json and lockfile unchanged |

### Assumptions
- No e2e or PERF run on 7c68aa6: the only change since ac1c465 is one README paragraph; those rows are attempt 4's results.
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
