## Stage return: WI-20261221-01/FE attempt 1

**Verdict:** PASS
**Brief:** SB-WI-20261221-01-v1 · **Skill:** nextjs-principal-agent · **Date:** 2026-12-21T07:05:09Z

**Built:** the race-music dropdown lists only the `.mp3` files of `public/music/`, the first is the default and is fetched at page load, and that file is the game's only sound: it starts at GO (late, once decoded, if not ready), plays through Results, and is cut only by a confirmed stop, Race again or New race; a failed file leaves the race silent with FR-151's message; an empty folder stops the build.
**Targets met** (at 580e4d8): gzipped JS 471,147 B ≤ 475,708 B; audio payload 2,345 B ≤ 5,615 B; exactly one request to `music/` (the default file) from page load to GO.

Branch `feat/WI-20261221-01-fe` (worktree `.claude/worktrees/agent-adc54836d502909f7`), from `feat/WI-20261221-01` at 086ce88. HEAD 580e4d8 after fix round 1 (three commits on 955d6d8). Not pushed.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| FE-1-01 | S3-medium | review parts 1 and 3 | Two of the four review parts are over the 500-line limit. Counted lines (inserted plus deleted, whole deleted files left out, A-512) are: part 1 (T-FE-01..02) about 577, part 2 (T-FE-03..04) about 487, part 3 (T-FE-05) about 821, part 4 (T-FE-06..07) about 323. Part 3 is large because `index.ts`, `mixer.ts`, `cues.ts` and `harness.ts` are rewritten, and the replaced lines count. | Reviewers: read part 3 by file (`cues.ts`, `mixer.ts`, `index.ts`, then `music.test.ts`). Or split it if the orchestrator prefers; the code needs no change. | Open question 2 of the Brief |
| FE-1-02 | S4-low | T-FE-02 to T-FE-04 commits | The intermediate commits hold temporary states that T-FE-05 removes. In T-FE-02/03, a fallback C4 entry carries `fallback_from` but no `tune`. In T-FE-04, a late start can take the place of the old C5/C11 bed while those cues still exist. Each proving command passed on its own commit. | None needed. Reviewers should judge the behaviour at 63894fc or later. | AC-FE-05 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| 5a37c9b | commit | T-FE-01 |
| b98821e | commit | T-FE-02 |
| 2d8f36d | commit | T-FE-03 |
| 10b4e75 | commit | T-FE-04 |
| 63894fc | commit | T-FE-05 |
| d6f3680 | commit | T-FE-06 |
| 955d6d8 | commit | T-FE-07 (T-FE-08 ran the whole suite and needed no code change) |
| 62558e0 | commit | Fix round 1, RV-fe-1-03: unit tests hold for any folder (A-482) |
| 95140bb | commit | Fix round 1, RV-fe-1-04: leftovers out; CueView is `{ flow, command }`, so `shell.ts` loses the digit line and the countdownDigit import (trunk path, 2 lines) |
| 580e4d8 | commit | Fix round 1, RV-fe-1-01: setup's status element carries `data-status`; `musicReady` waits for `ready` (HEAD) |
| docs/delivery/WI-20261221-01/merge-base-js-d06c358.json | code | Byte-for-byte copy of the strategist's file, committed so the budget specs can read it from the branch |
| src/app/audio/music.test.ts | code | New: AC-FE-07, AC-FE-08 c, AC-FE-09 on the fake sink |
| src/app/audio/file-voice.ts | code | New: `prepareFile`, `fileVoice` and `bufferVoice`, moved unchanged from synth.ts (A-513) |
| e2e/audio-music.spec.ts | code | New: AC-FE-10, the stop cut, the hidden tab, TC-07 mute; TC-10 visual twins carried over unchanged from audio-flow |
| Deleted (line counts at `main`) | code | src/app/audio/tune.test.ts 121, synth.test.ts 57, catchup-track.test.ts 137, synth.ts 241 (188 at deletion), cues.test.ts 136, mixer.test.ts 155, visibility.test.ts 201 (204 at deletion); e2e/audio-flow.spec.ts 253 (git shows it as renamed to audio-music.spec.ts), music-qa.spec.ts 63, music-qa2.spec.ts 119. Total 1,483 |
| evidence/fe/setup-music-default-loading-vi.png | screenshot | Setup "Race music": loading at page load (default held) |
| evidence/fe/setup-music-default-success-vi.png | screenshot | Setup: default decoded, line cleared, first track selected |
| evidence/fe/setup-music-file-loading-vi.png | screenshot | Setup: loading after a pick |
| evidence/fe/setup-music-file-success-vi.png | screenshot | Setup: success after a pick |
| evidence/fe/setup-music-file-error-vi.png | screenshot | Setup: FR-151 error text, Vietnamese |
| evidence/fe/setup-music-file-error-en.png | screenshot | Setup: FR-151 error text, English |
| evidence/fe/setup-music-howl-loading.png | screenshot | Werewolf Howl loading |
| evidence/fe/setup-music-howl-success.png | screenshot | Werewolf Howl ready |
| evidence/fe/setup-music-howl-error.png | screenshot | Werewolf Howl request aborted: error text, pick kept |
| evidence/fe/setup-music-open-vi.png | screenshot | Success: the three folder tracks listed, Vietnamese |
| evidence/fe/setup-music-open-en.png | screenshot | Success: the same labels in English |
| evidence/fe/setup-music-success-vi.png | screenshot | Success: pick kept after a language round trip |
| evidence/fe/setup-music-success-en.png | screenshot | Success: English |
| evidence/fe/audio-music-late-start.png | screenshot | The race running after the held default was released and started late |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261221-01-20261221T0504/evidence/fe/music-files.measure.json | report | Written at 580e4d8 by `pnpm build && pnpm exec playwright test -c <temporary port-4273 config> e2e/audio-levels.spec.ts` (exit 0); it replaces the 955d6d8 copy because fix round 1 changed the audio code. Bed RMS at −8 dB: North Pole GP −21.0 dBFS (peak −9.3 dBFS); Werewolf Howl −26.1 dBFS (reported, not gated); Werewolf Start −17.8 dBFS; seam step 0 |

The evidence folder is /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261221-01-20261221T0504/evidence/fe. The dropdown's empty state cannot be reached, because an empty folder stops the build (FR-152), so it has no screenshot. Its proof is music-files.test.ts AC-FE-02 (a) and the empty-folder build command under AC-FE-02.

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| T-FE-01 | `git merge-base HEAD main && git diff --quiet d06c358 086ce88 -- .` | 0 | 5a37c9b. Task: NFR-65's base check, no code change. The merge-base is 086ce88 and its tree equals d06c358's, so the d06c358 base stands and nothing was re-measured |
| test (red) T-FE-02 | `pnpm exec vitest run src/app/audio/tunes.test.ts src/app/options.test.ts src/build/music-files.test.ts` | 1 | New tests before the code: 5 of 25 failed |
| T-FE-02 | `pnpm typecheck && pnpm exec vitest run src/app/audio/tunes.test.ts src/app/options.test.ts && ! git grep -nE "race-beat\|SYNTH_TRACKS\|TUNES\b\|track_race_beat" -- src ':!*.test.ts' ; then the AC-FE-02 command; then pnpm build && pnpm exec playwright test e2e/app-setup.spec.ts -g music; then pnpm test` | 0 | b98821e. Each command exited 0: unit 587/587, app-setup music 12/12. Files: music-files.ts and its test, track-names.ts, strings.ts, tunes.ts, options.ts, screens/setup.ts, synth.ts (tune renderer removed), index.ts and harness.ts type follow-ups, tunes/options tests, app-setup music cases, shell.ts (one line, Q-10); tune.test.ts, synth.test.ts, catchup-track.test.ts deleted |
| test (red) T-FE-03 | `pnpm exec vitest run src/app/audio/file.test.ts -t AC-FE-04` | 1 | New tests before the code: 2 of 3 failed |
| T-FE-03 | `pnpm exec vitest run src/app/audio/file.test.ts -t AC-FE-04 && pnpm build && pnpm exec playwright test e2e/audio-budget.spec.ts -g music && pnpm exec playwright test e2e/app-setup.spec.ts -g music; then pnpm test` | 0 | 2d8f36d. Unit 590/590, audio-budget music 3/3, app-setup music 14/14. Files: index.ts (status fetched), screens/setup.ts, context.ts (type), file.test.ts, audio-budget.spec.ts, app-setup.spec.ts |
| test (red) T-FE-04 | `pnpm exec vitest run src/app/audio/file.test.ts -t "AC-FE-0[56]"` | 1 | New tests before the code: 13 cases failed |
| T-FE-04 | `pnpm exec vitest run src/app/audio/file.test.ts -t AC-FE-05 && pnpm build && pnpm exec playwright test e2e/audio-file.spec.ts -g late; then pnpm exec playwright test e2e/audio-file.spec.ts && pnpm exec vitest run src/app/audio/file.test.ts -t AC-FE-06; then pnpm test` | 0 | 10b4e75. Unit 602/602, audio-file 4/4, app-setup music status 7/7. Files: index.ts (no fallback, not-ready, late), strings.ts (FR-151), file.test.ts, inv1/unlock/visibility test follow-ups, audio-file.spec.ts, app-setup FAILED text |
| test (red) T-FE-05 | `pnpm exec vitest run src/app/audio/music.test.ts (in a scratch worktree at 10b4e75, the T-FE-04 code)` | 1 | 19 of 20 failed. Run after the test was written alongside the rewrite |
| T-FE-05 | `pnpm exec vitest run src/app/audio/music.test.ts -t AC-FE-07; pnpm exec vitest run src/app/seam.test.ts src/app/audio/music.test.ts -t AC-FE-08 && ! test -e src/app/audio/synth.ts; pnpm exec vitest run src/app/audio/music.test.ts -t AC-FE-09 && pnpm exec vitest run src/app/audio/unlock.test.ts src/app/audio/mute.test.ts; pnpm test` | 0 | 63894fc. Unit 585/585. Files: cues.ts, mixer.ts, index.ts rewritten; file-voice.ts new; harness.ts (file tracks only); music.test.ts new; seam/unlock/mute/inv1 follow-ups; synth.ts, cues.test.ts, mixer.test.ts, visibility.test.ts deleted |
| T-FE-06 | `pnpm build && pnpm exec playwright test e2e/audio-music.spec.ts; then the AC-FE-09 command (pnpm exec vitest run src/app/audio/music.test.ts -t AC-FE-09 && pnpm exec vitest run src/app/audio/unlock.test.ts src/app/audio/mute.test.ts && pnpm build && pnpm exec playwright test e2e/audio-unlock.spec.ts e2e/toggles-race-only.spec.ts)` | 0 | d6f3680. audio-music 6/6, audio-unlock + toggles-race-only 4/4. An earlier run exited 1 on a duplicate test title, fixed before the commit. No failing-first run: browser specs written with the code. Files: audio-music.spec.ts new, audio-helpers.ts, audio-unlock.spec.ts; audio-flow, music-qa, music-qa2 deleted |
| T-FE-07 | `pnpm build && pnpm exec playwright test e2e/audio-levels.spec.ts; then pnpm exec vitest run src/app/audio/inv1.test.ts && pnpm build && pnpm exec playwright test e2e/journey-budget.spec.ts e2e/audio-budget.spec.ts` | 0 | 955d6d8. JS 471,213 ≤ 475,708 B; payload 2,368 ≤ 5,615 B; INV-1 410 races identical. No failing-first run: level and budget specs changed with the code. Files: audio-levels, journey-budget, audio-budget specs, loader.ts comment (harness, seam, inv1 landed in T-FE-05) |
| T-FE-08 | `git diff --exit-code main -- package.json pnpm-lock.yaml src/engine src/arena && pnpm install --frozen-lockfile && pnpm typecheck && pnpm test && pnpm build && pnpm e2e` | 1 | No code commit (HEAD 955d6d8). Run once, 1.3 h: every step before e2e passed (unit 585/585); e2e 221 passed, 1 skipped (app-perf, PERF=1 only), 1 failed with `browserContext.close: ENOSPC: no space left on device` at close of race-layout "(a) … at 1920x1080" |
| T-FE-08 rerun | `pnpm exec playwright test e2e/race-layout.spec.ts -g "every race flow state at 1920x1080"` | 0 | 1/1 passed (36.8 s) once disk space was back |
| T-FE-08 AC-FE-02 | `pnpm exec vitest run src/build/music-files.test.ts -t AC-FE-02 && mkdir -p test-results/hold && mv public/music/*.mp3 test-results/hold/ && (pnpm build > test-results/empty.log 2>&1; rc=$?; mv test-results/hold/*.mp3 public/music/; test $rc -ne 0) && grep -q 'public/music' test-results/empty.log` | 0 | At HEAD: the empty-folder build failed and named public/music; files moved back |
| audit_project.py (main checkout) | `python3 ".../skills/nextjs-principal-agent/scripts/audit_project.py" /Users/devvirgo/Workspace/primetech/werewolf-racing` | 0 | 0 blocking, 0 should-fix (static rule set; a Vite app, not Next.js) |
| audit_project.py (lane worktree) | `python3 ".../skills/nextjs-principal-agent/scripts/audit_project.py" /Users/devvirgo/Workspace/primetech/werewolf-racing/.claude/worktrees/agent-adc54836d502909f7` | 0 | 0 blocking, 0 should-fix |
| music-files.measure.json | `pnpm build && pnpm exec playwright test -c playwright.fe-alt.config.ts e2e/audio-levels.spec.ts` (at 580e4d8; temporary port-4273 config, not committed, deleted) | 0 | 1/1 passed; copied to evidence/fe/music-files.measure.json; dist/ and test-results/ removed afterwards |

| test (red) RV-fe-1-03 | `pnpm exec vitest run src/app/audio/fileold.test.ts src/app/optionsold.test.ts` (the 955d6d8 versions, with public/music/ holding only north-pole-gp.mp3) | 1 | AC-FE-06 (b) failed with one file (OTHER undefined) |
| test (red) RV-fe-1-03 options | `pnpm exec vitest run src/app/optionsold.test.ts` (the 955d6d8 version, with a race-beat.mp3 added to public/music/) | 1 | the 'race-beat' refused-patch case failed once race-beat is a track; the new options.test passed in the same folder (exit 0) |
| RV-fe-1-03 | `pnpm exec vitest run src/app/options.test.ts src/app/audio/file.test.ts src/app/audio/music.test.ts src/app/audio/tunes.test.ts` (one-file folder), then `pnpm test` | 0 | 62558e0. One-file folder: 44 passed, 11 skipped; full folder: 585/585. Temporary files removed, the folder restored |
| test (red) RV-fe-1-04 | `pnpm exec vitest run src/app/audio/music.test.ts -t RV-fe-1-04` | 1 | the new `cueView('Racing', 'skip')` shape test failed on the old shape |
| RV-fe-1-04 | `pnpm typecheck && pnpm exec vitest run src/app/audio src/app/seam.test.ts src/app/shell.test.ts` | 0 | 95140bb. 99 passed |
| test (red) RV-fe-1-01 | `pnpm exec playwright test -c playwright.fe-alt.config.ts e2e/app-setup.spec.ts -g "music status at load"` | 1 | both status-at-load cases failed on the missing `data-status` |
| RV-fe-1-01 | `pnpm exec playwright test -c playwright.fe-alt.config.ts e2e/app-setup.spec.ts -g music` | 0 | 580e4d8. 14/14 |
| Fix round 1 typecheck | `pnpm typecheck` (at 580e4d8) | 0 | clean |
| Fix round 1 unit | `pnpm exec vitest run` (= `pnpm test`, at 580e4d8) | 0 | 585/585 |
| Fix round 1 e2e and budget | `pnpm exec playwright test -c playwright.fe-alt.config.ts e2e/audio-music.spec.ts e2e/audio-unlock.spec.ts e2e/audio-file.spec.ts e2e/toggles-race-only.spec.ts e2e/journey-budget.spec.ts e2e/audio-budget.spec.ts` (at 580e4d8, build included) | 0 | 18/18 in 5.7 min. JS 471,147 B ≤ 475,708 B; audio payload 2,345 B ≤ 5,615 B; one music request before GO |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | AC-FE-01 command exit code 0, at T-FE-02 and again at HEAD: typecheck, tunes and options tests, and the git grep finds nothing |
| AC-FE-02 | met | AC-FE-02 command exit code 0 at T-FE-02 and T-FE-08. With the folder emptied, the build fails with "music: public/music/ has no .mp3 file; the game needs at least one .mp3 in public/music/", and the files are moved back |
| AC-FE-03 | met | Build plus app-setup `-g music`: 12/12 at T-FE-02 and 14/14 at T-FE-03, exit code 0. Zero clipped strings at 1280×720 and 1920×1080 in both languages; the expected lists come from listMusic over the real folder |
| AC-FE-04 | met | AC-FE-04 command exit code 0. On the fake sink: loading, then fetched, then ready, with one loader call before the unlock. In Chrome: exactly one GET of music/north-pole-gp.mp3, with no query and no body, from page load to GO |
| AC-FE-05 | met | AC-FE-05 command exit code 0. Unit (a) to (d), with (b) covered for Racing, FinalStretch, Finishing, Verification, Podium and Results. Chrome (e): the held default's log reads `drop not-ready`, then `start late north-pole-gp` |
| AC-FE-06 | met | AC-FE-06 command exit code 0. Both failures (aborted request, and a 200 answer that is not audio) show FR-151's text word for word. The race runs to the Podium with no C4 start, the pick is kept, a re-pick makes one new GET, and neither `fallback_from` nor race-beat appears in the log. The English text is checked in app-setup (c) |
| AC-FE-07 | met | `vitest run music.test.ts -t AC-FE-07` exit code 0 (12 cases). The full unit suite also passes. inv1 checks 100 real races, each logging exactly one C4 start and nothing else |
| AC-FE-08 | met | AC-FE-08 command exit code 0. The seam check finds 0 cue IDs C1–C3/C5–C15 and 0 `createOscillator`. synth.ts is gone. file-voice.ts holds `prepareFile` and `fileVoice` unchanged. The mixer's keys are exactly bed, cut, play and setMuted, and it holds one gain node |
| AC-FE-09 | met | AC-FE-09 command exit code 0: the music.test cases, unlock and mute tests, the build, audio-unlock and toggles-race-only |
| AC-FE-10 | met | `pnpm build && playwright test e2e/audio-music.spec.ts` exit code 0. C4 `start` with tune werewolf-howl came ≤ 100 ms after GO. No stop or cut through Verification, Podium and Results, and the bed stays C4. Race again gives one cut within 200 ms. Only C4 entries appear |
| AC-FE-11 | met | At 580e4d8 (re-measured after fix round 1 changed the audio code; first met at 955d6d8): `pnpm build && pnpm exec playwright test -c <temporary port-4273 config> e2e/audio-levels.spec.ts` exit 0. Each file alone at −8 dB: North Pole GP RMS −21.0 dBFS, peak −9.3 dBFS; Werewolf Howl −26.1 / −11.8; Werewolf Start −17.8 / −10.9; seam step 0 for all (inner max steps 0.3145, 0.0218, 0.0416). `__audioLevels` holds only `files`. Measure file: evidence/fe/music-files.measure.json from 580e4d8 |
| AC-FE-12 | met | At 580e4d8: the fix-round run of journey-budget and audio-budget exit 0, with gzipped JS 471,147 B ≤ 475,708 B and audio payload 2,345 B ≤ 5,615 B; the ship-name check holds. inv1 (100 seeds × 4 modes plus 10 failing seeds, identical races) passed in `pnpm test` at 580e4d8, exit 0. (At 955d6d8 the figures were 471,213 B and 2,368 B.) |
| AC-FE-13 | met | Basis, plainly: the AC-FE-13 command ran once and exited 1. Every step before e2e passed (frozen-files diff, install, typecheck, unit 585/585, build). In e2e, 221 passed, 1 was skipped by design (app-perf, PERF=1 only) and 1 failed: `browserContext.close: ENOSPC` while closing race-layout "(a) … at 1920x1080", a full disk, not an assertion. That test rerun alone exited 0. There was no full green run in one pass; the 1.3 h suite was not rerun because the orchestrator limited it to one run. I stand by `met`: no check of the product failed. Reject it if a single green pass is required |

### Assumptions
- Fix round 1 ran its browser tests with a temporary config, `playwright.fe-alt.config.ts` (not committed, deleted). It is the repository config moved to port 4273, because another lane's preview held 4173 and 4174. The build and specs are unchanged. dist/ and test-results/ were removed afterwards.
- RV-fe-1-04: removing the four count fields from CueView means the shell no longer computes the countdown digit for the audio module. That is a 2-line change to `shell.ts`, a trunk path. Without the counts, music.test.ts's three race endings differ only by flow path and Skip's command; inv1.test.ts still runs real races that end each way.
- **Steering against the Brief (R-024).** `docs/steering/constraints.md` still says, in R-024, "Race sound is synthesised" and that a file is "fetched only after the host picks its track". This Brief removes synthesis and fetches the default at load. The Brief's own DC lane rewrites R-024 under Q-114, and the coordinator's record shows Virgo accepting the delta and the R-024 wording at P2. So I treated this as a rule change already under way, not as a fork to decide. If the orchestrator disagrees, the verdict should become NEEDS-DECISION. See Open questions.
- **Shell change (Q-12, Q-10, A-510).** `shell.ts` got one line in `tellAudio`: with no `AudioContext` constructor, audio is marked gone. Without it, the default fetched at load would be requested in a browser that can never decode it, and the RV-fe-2-01 specs (no request) would fail. This is a trunk path.
- **`context.ts`.** The `musicStatus` type gained `fetched` as a type follow-up (A-508). It is not in the lane row's file list.
- **Cut logging.** A cut is logged only when the music is playing. A Race again after a stop, or after a race whose file never decoded, logs nothing. A cut always clears the "should play" state, so a later decode starts nothing (AC-FE-05 c).
- **Late versus catch-up.** A decode after GO always logs `late`. A start on the tab's return logs `catch-up` when the file was decoded at GO, and `late` otherwise (A-509). The start on return happens in the `visibilitychange` handler, not on the next view.
- **No API client.** The API sketch is module interfaces only, so there is no HTTP client to mock. The "mock behind a flag" requirement maps to the existing `AudioEnv.load` injection: the real `loadFile` is the default, and tests inject a loader.
- **Out-of-scope skill rules.** The nextjs-principal-agent rules on Server Actions, Route Handlers, authentication, IDOR and caching do not apply. This is a Vite and Phaser static site with no server code and no users (Q-03). I did not open the reference files nextjs-core, security and data-state, because none of their sections applies to this stack.
- **Base file.** `docs/delivery/WI-20261221-01/` is untracked in the main checkout, so I committed only `merge-base-js-d06c358.json` (identical content) so the budget specs read it from the branch. When the orchestrator commits that folder, the copies will be identical.
- **Work that moved between tasks.** Deleting synth.ts forced some T-FE-07 work into T-FE-05: the harness rewrite (file tracks only), inv1 (which imported `noise` from synth.ts and now inlines it as a seeded toggle generator) and the NFR-67 seam check. T-FE-07 then did audio-levels, journey-budget and audio-budget.
- **Interim test edits.** visibility.test.ts and unlock.test.ts were edited in T-FE-04 so they picked a decoded file and the full suite stayed green. visibility.test.ts was then deleted in T-FE-05.
- **Kept checks from audio-flow.** The TC-10 visual-twin checks (FR-77, which the delta keeps) and TC-07 mute were carried from audio-flow.spec.ts into audio-music.spec.ts, so no kept requirement lost its check.

### Open questions
- (non-blocking) Does the R-024 note above hold for the orchestrator? The new wording lands only through the DC lane (AC-DC-02). Until then the steering file contradicts the merged code.
- (non-blocking) FE-1-01: review parts 1 and 3 are over 500 counted lines. Keep four parts as committed, or split part 3 for the reviewers?

### Handoff notes for next lane
- RV: read these trunk files line by line: src/app/audio/index.ts, cues.ts, mixer.ts (all rewritten in 63894fc); src/app/shell.ts (one line); src/app/options.ts; src/build/music-files.ts (FR-152 error). Judge behaviour at 63894fc or later, not at the intermediate commits.
- QA: Chrome specs that need music at GO must wait for the decoded state first. Use `musicReady` in e2e/audio-helpers.ts (A-511). The cue log now holds only C4 entries, with reasons `locked`, `hidden`, `not-ready`, `late` or `catch-up`.
- DC: the README "Sound" section and R-024 still describe synthesised cues and the Race beat fallback (A-516, AC-DC-02). The strings for FR-151 are in src/app/strings.ts (`music_failed`).
- Launch L4: on Pages, a fresh load requests `music/north-pole-gp.mp3` once (checked here on the local build only).
