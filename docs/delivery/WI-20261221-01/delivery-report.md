# Delivery report: WI-20261221-01

**Run:** RUN-WI-20261221-01-20261221T0504
**Work item:** WI-20261221-01
**State:** merge approved, not launched (no launch checklist yet: run_ledger.py launch docs/delivery/WI-20261221-01)
**Risk tier:** trunk · **Flag:** none
**Generated:** 2026-12-21T14:43Z
**Not applicable lanes:** DB, WF, BE, MO

**Verdict:** merged into `main` as 9212cd0 (merge of `feat/WI-20261221-01` at 8a334a2), approved by Virgo on 2026-12-21 ("Merge, unread": the six trunk files were not read). **Not launched.** Nothing is pushed. The full e2e single pass was waived by Virgo ("smoke test no need full"); the smoke set passed 85/85.

**What Virgo still does:** deploy, listen to the tracks (Task 8.c), check the live site, and triage the open S3/S4 findings (launch.md L1–L8).

## 1. Gate outcomes

| Gate | Result | Detail |
|---|---|---|
| G1 | PASS | all lanes not applicable |
| G2 | PASS | FE: PASS (attempt 1) |
| G3 | PASS | RV[nextjs-reviewer-agent]: PASS (attempt 2); RV[engineering:code-review]: PASS (attempt 1) |
| G4 | PASS | QA: PASS (attempt 3); DC: PASS (attempt 1) |
| G5 | PENDING | no launch checklist yet: run_ledger.py launch docs/delivery/WI-20261221-01 |

**Attempts per lane:** DC=1, FE=1, OB=4, QA=3, RV[engineering:code-review]=1, RV[nextjs-reviewer-agent]=2

### Lane timing

**Wall clock, first lane start to last lane return:** 412 min. **Sum of lane times:** 3 min. **Slowest lane:** RV-cr attempt 1 (3 min). **Subagent tokens:** 167,816 (opus 0, sonnet 167,816). **First-attempt passes:** 2/2 (routing data: `lane_tools.py route` reads this across runs).

| Lane | Attempt | Model | Effort | Started | Returned | Minutes | Tokens |
|---|---|---|---|---|---|---|---|
| FE | 1 | opus | medium | 05:04Z | 07:06Z | 0 | 0 |
| DC | 1 | sonnet | medium | 07:07Z | 07:09Z | 0 | 0 |
| RV-cr | 1 | sonnet | medium | 07:07Z | 07:11Z | 3 | 167816 |
| RV-fe | 1 | opus | xhigh | 07:07Z | 07:18Z | 0 | 0 |
| QA | 1 | opus | medium | 05:04Z | 11:56Z | 0 | 0 |

## 2. Acceptance criteria

| AC | Lane | Status | Evidence |
|---|---|---|---|
| AC-FE-01 | FE | met | AC-FE-01 command exit code 0, at T-FE-02 and again at HEAD: typecheck, tunes and options tests, and the git grep finds nothing |
| AC-FE-02 | FE | met | AC-FE-02 command exit code 0 at T-FE-02 and T-FE-08. With the folder emptied, the build fails with "music: public/music/ has no .mp3 file; the game needs at least one .mp3 in public/music/", and the files are moved back |
| AC-FE-03 | FE | met | Build plus app-setup `-g music`: 12/12 at T-FE-02 and 14/14 at T-FE-03, exit code 0. Zero clipped strings at 1280×720 and 1920×1080 in both languages; the expected lists come from listMusic over the real folder |
| AC-FE-04 | FE | met | AC-FE-04 command exit code 0. On the fake sink: loading, then fetched, then ready, with one loader call before the unlock. In Chrome: exactly one GET of music/north-pole-gp.mp3, with no query and no body, from page load to GO |
| AC-FE-05 | FE | met | AC-FE-05 command exit code 0. Unit (a) to (d), with (b) covered for Racing, FinalStretch, Finishing, Verification, Podium and Results. Chrome (e): the held default's log reads `drop not-ready`, then `start late north-pole-gp` |
| AC-FE-06 | FE | met | AC-FE-06 command exit code 0. Both failures (aborted request, and a 200 answer that is not audio) show FR-151's text word for word. The race runs to the Podium with no C4 start, the pick is kept, a re-pick makes one new GET, and neither `fallback_from` nor race-beat appears in the log. The English text is checked in app-setup (c) |
| AC-FE-07 | FE | met | `vitest run music.test.ts -t AC-FE-07` exit code 0 (12 cases). The full unit suite also passes. inv1 checks 100 real races, each logging exactly one C4 start and nothing else |
| AC-FE-08 | FE | met | AC-FE-08 command exit code 0. The seam check finds 0 cue IDs C1–C3/C5–C15 and 0 `createOscillator`. synth.ts is gone. file-voice.ts holds `prepareFile` and `fileVoice` unchanged. The mixer's keys are exactly bed, cut, play and setMuted, and it holds one gain node |
| AC-FE-09 | FE | met | AC-FE-09 command exit code 0: the music.test cases, unlock and mute tests, the build, audio-unlock and toggles-race-only |
| AC-FE-10 | FE | met | `pnpm build && playwright test e2e/audio-music.spec.ts` exit code 0. C4 `start` with tune werewolf-howl came ≤ 100 ms after GO. No stop or cut through Verification, Podium and Results, and the bed stays C4. Race again gives one cut within 200 ms. Only C4 entries appear |
| AC-FE-11 | FE | met | At 580e4d8 (re-measured after fix round 1 changed the audio code; first met at 955d6d8): `pnpm build && pnpm exec playwright test -c <temporary port-4273 config> e2e/audio-levels.spec.ts` exit 0. Each file alone at −8 dB: North Pole GP RMS −21.0 dBFS, peak −9.3 dBFS; Werewolf Howl −26.1 / −11.8; Werewolf Start −17.8 / −10.9; seam step 0 for all (inner max steps 0.3145, 0.0218, 0.0416). `__audioLevels` holds only `files`. Measure file: evidence/fe/music-files.measure.json from 580e4d8 |
| AC-FE-12 | FE | met | At 580e4d8: the fix-round run of journey-budget and audio-budget exit 0, with gzipped JS 471,147 B ≤ 475,708 B and audio payload 2,345 B ≤ 5,615 B; the ship-name check holds. inv1 (100 seeds × 4 modes plus 10 failing seeds, identical races) passed in `pnpm test` at 580e4d8, exit 0. (At 955d6d8 the figures were 471,213 B and 2,368 B.) |
| AC-FE-13 | FE | met | Basis, plainly: the AC-FE-13 command ran once and exited 1. Every step before e2e passed (frozen-files diff, install, typecheck, unit 585/585, build). In e2e, 221 passed, 1 was skipped by design (app-perf, PERF=1 only) and 1 failed: `browserContext.close: ENOSPC` while closing race-layout "(a) … at 1920x1080", a full disk, not an assertion. That test rerun alone exited 0. There was no full green run in one pass; the 1.3 h suite was not rerun because the orchestrator limited it to one run. I stand by `met`: no check of the product failed. Reject it if a single green pass is required |
| AC-FE-01 | RV[engineering:code-review] | met | `TRACKS` from the plugin, default `TRACKS[0]`, synthesised IDs refused, `SYNTH_TRACKS`/`TUNES` gone (see RV-cr-1-01 for a test fragility) |
| AC-FE-02 | RV[engineering:code-review] | met | `listMusic` empty-folder error and plain `race-beat.mp3`; the build-stop command is QA lane |
| AC-FE-03 | RV[engineering:code-review] | n/a | QA lane |
| AC-FE-04 | RV[engineering:code-review] | met | unit cases for loading, fetched, ready and one loader call; Chrome part is QA lane |
| AC-FE-05 | RV[engineering:code-review] | met | not-ready drop and late start cases read |
| AC-FE-06 | RV[engineering:code-review] | met | failure and no-fallback cases read (see RV-cr-1-02 for the one-file edge) |
| AC-FE-07 | RV[engineering:code-review] | met | `music.test.ts` covers start at GO, no cut on any ending, cuts at stop, Race again, New race |
| AC-FE-08 | RV[engineering:code-review] | met | seam test, `synth.ts` gone, mixer has one bed |
| AC-FE-09 | RV[engineering:code-review] | met | mute, locked, hidden and catch-up cases read; Chrome specs are QA lane |
| AC-FE-10 | RV[engineering:code-review] | n/a | QA lane |
| AC-FE-11 | RV[engineering:code-review] | n/a | QA lane |
| AC-FE-12 | RV[engineering:code-review] | n/a | QA lane |
| AC-FE-13 | RV[engineering:code-review] | n/a | QA lane |
| AC-DC-01 | RV[engineering:code-review] | n/a | QA lane (documentation, after G3) |
| AC-DC-02 | RV[engineering:code-review] | n/a | QA lane (documentation, after G3) |
| AC-FE-01 | RV[nextjs-reviewer-agent] | met | As in attempt 1; `options.test.ts` (c) now holds for any folder (RV-fe-1-03) |
| AC-FE-02 | RV[nextjs-reviewer-agent] | met | As in attempt 1; `music-files.ts` is not touched by the fix |
| AC-FE-03 | RV[nextjs-reviewer-agent] | met | As in attempt 1; `setup.ts` only gains the `data-status` attribute |
| AC-FE-04 | RV[nextjs-reviewer-agent] | met | As in attempt 1, plus `app-setup.spec.ts` now asserts `fetched` before the tap and `ready` after it |
| AC-FE-05 | RV[nextjs-reviewer-agent] | met | As in attempt 1; `file.test.ts` AC-FE-05 passes at 8a334a2 |
| AC-FE-06 | RV[nextjs-reviewer-agent] | met | As in attempt 1; (b) is skipped only for a one-file folder, where FR-151's retry is a reload |
| AC-FE-07 | RV[nextjs-reviewer-agent] | met | `music.test.ts` AC-FE-07 passes over the trimmed views; `cueActions` is unchanged |
| AC-FE-08 | RV[nextjs-reviewer-agent] | met | As in attempt 1; `seam.test.ts` passes at 8a334a2 |
| AC-FE-09 | RV[nextjs-reviewer-agent] | met | `music.test.ts` AC-FE-09 passes; (d)'s helper now waits for the decoded state (RV-fe-1-01 closed) |
| AC-FE-10 | RV[nextjs-reviewer-agent] | n/a | QA lane: Chrome timing run |
| AC-FE-11 | RV[nextjs-reviewer-agent] | n/a | QA lane: render measurement |
| AC-FE-12 | RV[nextjs-reviewer-agent] | n/a | QA lane: byte measures; `inv1.test.ts` (c) uses the new `cueView(flow, command)` |
| AC-FE-13 | RV[nextjs-reviewer-agent] | n/a | QA lane: whole suite on the fixed head |
| AC-DC-01 | RV[nextjs-reviewer-agent] | n/a | DC lane: `doc_audit.py` not run here |
| AC-DC-02 | RV[nextjs-reviewer-agent] | met | AC-DC-02's command exits 0 at 8a334a2 |
| AC-FE-13 | QA | met | Virgo waived the full single pass on 2026-12-21 ("smoke test no need full"). The smoke set at 8a334a2 passed, 85 of 85, exit 0. Attempt 1's full pass gave 238 passed and 4 load timeouts, which passed on rerun. Typecheck, pnpm test, the frozen-files diff, AC-DC-01 and AC-DC-02 exit 0. This is met on the waiver, not on a green full single pass |
| AC-DC-01 | DC | met | grep chain exit 0, doc_audit exit 0; no "Race beat", no performer, no "official" for tracks |
| AC-DC-02 | DC | met | grep chain exit 0; clauses (4), (5) untouched; constraints.md carries same text |

## 3. Test cases

| TC | Lane | Result | Evidence |
|---|---|---|---|
| TC-01 | QA | met | AC-FE-01 and AC-FE-02 commands exit 0 |
| TC-02 | QA | met | mp3-only TC-02 passed in the attempt 3 smoke set: three labels, the same in both languages, the first selected, 1 GET for north-pole-gp before GO. app-setup and audio-budget passed; the AC-FE-04 unit filter exits 0 |
| TC-03 | QA | met | mp3-only TC-03 and audio-music passed (smoke set); AC-FE-07 and AC-FE-08 exit 0 |
| TC-04 | QA | met | mp3-only TC-04 passed (smoke set); the AC-FE-05 unit filter exits 0 |
| TC-05 | QA | met | mp3-only TC-05 and audio-file passed (smoke set); the AC-FE-06 unit filter exits 0 |
| TC-06 | QA | met | mp3-only TC-06 and audio-unlock passed (smoke set); AC-FE-09 and unlock/mute unit tests exit 0. The ramp itself is unit-only (ruling G-2) |
| TC-07 | QA | met | audio-levels passed in attempt 1 (North Pole GP RMS −21.0 dBFS, master peak −9.27 dBFS). journey-budget and audio-budget passed in the smoke set: JS 471,147 B ≤ 475,708 B; audio 2,345 B ≤ 5,615 B |
| TC-08 | QA | met | inv1.test.ts exit 0 |
| TC-09 | QA | met | Virgo waived the full single pass on 2026-12-21 ("smoke test no need full"). The smoke set at 8a334a2 passed, 85 of 85, exit 0. Attempt 1's full pass gave 238 passed and 4 load timeouts, which passed on rerun. Typecheck, pnpm test, the frozen-files diff, AC-DC-01 and AC-DC-02 exit 0. This is met on the waiver, not on a green full single pass |
| TC-Q01 | QA | met | mp3-only TC-Q01 passed (smoke set) |
| TC-Q02 | QA | met | mp3-only TC-Q02 passed (smoke set) |
| TC-Q03 | QA | met | mp3-only TC-Q03 passed (smoke set) |
| TC-Q04 | QA | met | mp3-only TC-Q04 passed (smoke set) |
| TC-Q05 | QA | met | mp3-only TC-Q05 passed (smoke set) |
| TC-Q06 | QA | met | mp3-only TC-Q06 passed (smoke set) |
| TC-Q07 | QA | met | mp3-only TC-Q07 (a) and (b) passed (smoke set) |
| TC-Q08 | QA | met | mp3-only TC-Q08 passed (smoke set) |
| TC-Q09 | QA | met | mp3-only TC-Q09 passed (smoke set) |
| TC-Q10 | QA | met | mp3-only TC-Q10 passed (smoke set) |
| TC-Q11 | QA | met | mp3-only TC-Q11 (a) and (b) passed (smoke set) |
| TC-Q12 | QA | met | mp3-only TC-Q12 passed (smoke set) |
| TC-Q13 | QA | met | mp3-only TC-Q13 passed (smoke set) |
| TC-Q14 | QA | met | (a) and (b) builds exit 0 with the expected dropdown, default and single fetch; public/music is clean afterwards |
| TC-Q15 | QA | met | AC-FE-04 and AC-FE-05 unit filters exit 0, with 3 and 12 tests |
| TC-Q16 | QA | n/a | Virgo's launch check L3 (ruling G-6) |

## 4. Findings still open in the latest envelopes

| ID | Severity | Lane | Finding | Resolution |
|---|---|---|---|---|
| FE-1-01 | S3-medium | FE | Two of the four review parts are over the 500-line limit. Counted lines (inserted plus deleted, whole deleted files left out, A-512) are: part 1 (T-FE-01..02) about 577, part 2 (T-FE-03..04) about 487, part 3 (T-FE-05) about 821, part 4 (T-FE-06..07) about 323. Part 3 is large because `index.ts`, `mixer.ts`, `cues.ts` and `harness.ts` are rewritten, and the replaced lines count. | [fixed later / accepted by <name>: <reason>] |
| FE-1-02 | S4-low | FE | The intermediate commits hold temporary states that T-FE-05 removes. In T-FE-02/03, a fallback C4 entry carries `fallback_from` but no `tune`. In T-FE-04, a late start can take the place of the old C5/C11 bed while those cues still exist. Each proving command passed on its own commit. | [fixed later / accepted by <name>: <reason>] |
| RV-cr-1-01 | S3-medium | RV[engineering:code-review] | The "whole patch is refused" case calls `o.set({ tune: 'race-beat' as never, clockSeconds: 90 })` without the `!TRACKS.includes` filter the line above uses. AC-FE-02 (b) makes `race-beat.mp3` a legal folder file. Once Virgo drops a `race-beat.mp3` in `public/music/`, `isTrack('race-beat')` is true, the patch is accepted, clockSeconds becomes 90 and `expect(...).toBe(60)` fails, so a valid file turns the unit suite red (the Brief's "a new file needs no test edit", A-482). | [fixed later / accepted by <name>: <reason>] |
| RV-cr-1-02 | S3-medium | RV[engineering:code-review] | The Brief supports a one-file folder (§8 "one file shows a one-entry dropdown"; break-it list names it). With one file `OTHER` is `undefined`: `setTune(undefined)` fetches nothing and the case expects `[NPG, OTHER, NPG]` in `load.mock.calls`, so it fails (actual `[NPG, NPG]`). The `describe.skipIf(!TRACKS[1])` guard covers the older block only, not the new AC-FE-04 to 06 blocks. | [fixed later / accepted by <name>: <reason>] |
| RV-cr-1-03 | S4-low | RV[engineering:code-review] |  | [fixed later / accepted by <name>: <reason>] |
| RV-cr-1-04 | S4-low | RV[engineering:code-review] | After the rewrite `cueActions` reads only `flow` and `command`; `digit`, `finishedCount`, `remainingMs`, `runners` are built every sync (the shell still calls `countdownDigit` for the audio call only) and read by nothing but `music.test.ts`. `CueLogEntry.action` also still lists `'stop'`, which can no longer occur (the log type and `expectLatency` keep it). The Brief says CueView and Hint are kept, so this is not a defect; it is leftover surface. | [fixed later / accepted by <name>: <reason>] |
| RV-cr-1-05 | S4-low | RV[engineering:code-review] | The dev middleware compares `req.url` to `/${x.file}` and ignores Vite's `base`; with a non-root `base` Vite strips it first, so this is fine today, but it is not tested with a base. Not introduced here. | [fixed later / accepted by <name>: <reason>] |
| RV-fe-1-01 | S3-medium | RV[nextjs-reviewer-agent] | 🟡 Closed in 580e4d8. `setup.ts:199` now writes `data-status` from `ctx.musicStatus`; `musicReady` waits for `data-status="ready"`; `app-setup.spec.ts` asserts `fetched` before the tap and `ready` after it | [fixed later / accepted by <name>: <reason>] |
| RV-fe-1-02 | S3-medium | RV[nextjs-reviewer-agent] | 🟡 Closed at 8a334a2. Clause (1) now reads "Race sound is only the race music … No sound is synthesised in code", and clause (3) reads "The default track's file is fetched when the game loads; any other file is fetched only after the host picks its track". `constraints.md` was regenerated with the same text, and AC-DC-02's command exits 0 | [fixed later / accepted by <name>: <reason>] |
| RV-fe-1-03 | S4-low | RV[nextjs-reviewer-agent] | 🟢 Closed in 62558e0. AC-FE-06 (b) is now `it.skipIf(!TRACKS[1])`. `options.test.ts` refuses `NOT_LISTED` (it contains `/`, so it can never be a track) and drops folder names from the bad list | [fixed later / accepted by <name>: <reason>] |
| RV-fe-1-04 | S4-low | RV[nextjs-reviewer-agent] | 🟢 Closed in 95140bb. `FakeNode`, `lastC4` and `nextRace` are gone, and the header and the `c4` comment are rewritten. The one comment it missed is filed as RV-fe-1-05 | [fixed later / accepted by <name>: <reason>] |
| RV-fe-1-05 | S4-low | RV[nextjs-reviewer-agent] | 🟢 Nit: the doc comment on `PAST_GO` still says "all eight runners crossing in Finishing". The views carry no counts since 95140bb, so the comment describes data that no longer exists | [fixed later / accepted by <name>: <reason>] |
| RV-fe-1-06 | S4-low | RV[nextjs-reviewer-agent] | 🟢 Nit: narrowing `CueLogEntry.action` to `'start' \| 'cut' \| 'drop'` turns `e.action === 'stop'` into a no-overlap comparison, which TS2367 flags in an editor. The build misses it only because `e2e/` is outside tsconfig's `include`. The runtime guard still works, since the log is page JSON, but the type now says the case cannot happen | [fixed later / accepted by <name>: <reason>] |
| QA-F1 | S3-medium | QA | Attempt 1's full single pass at 8a334a2 gave 238 passed, 4 timed out and 1 skipped. The 4 were `arena-race-reset.spec.ts:25`, `journey-chrome.spec.ts:123`, and `journey-chrome.spec.ts:176` in vi and en. All 4 passed on a `--last-failed --retries=0` rerun, while the load average was 22 to 26. In attempt 3 the same specs passed in a single pass at normal load (smoke set). Not a product defect. Closed: Virgo waived the full single pass | [fixed later / accepted by <name>: <reason>] |
| QA-F2 | S4-low | QA | In attempt 1 the disk filled (139 MiB free, ENOSPC), so TC-Q14 could not run. Closed: TC-Q14 ran in attempt 3 | [fixed later / accepted by <name>: <reason>] |
| QA-F3 | S3-medium | QA | In attempt 2 another process filled the disk (9.2 GiB down to 0.86 GiB free), and the 1 GiB watchdog stopped the full run; this lane's files were 23 MB. Closed: Virgo freed disk, 24 GiB free at the end of attempt 3 | [fixed later / accepted by <name>: <reason>] |
| QA-F4 | S4-low | QA | run_suite.py has a default global timeout of 3600 s, and the full suite takes about 2 h. When the timeout fires the script crashes (`TypeError: can't concat str to bytes`, because `TimeoutExpired.stdout` is bytes) and leaves the webServer previews running on 4173 and 4174. Open in the skill. This product does not need a fix | [fixed later / accepted by <name>: <reason>] |
| QA-F5 | S4-low | QA | The steps hold the moved files in `test-results/hold/`. Playwright empties `test-results/` when a run starts, so the held files were deleted. They were restored with `git checkout -- public/music` (tracked at 8a334a2), and variant (b) was run again with the files held outside the worktree | [fixed later / accepted by <name>: <reason>] |
| DC-01 | S3-medium | DC | AC-DC-01 shows UNTRACED: the README carries no AC IDs, by house style. All other DC-referenced IDs are traced or belong to other lanes | [fixed later / accepted by <name>: <reason>] |
| OB-FE-1-05 | S3-medium | OB | Still open: review-size point written twice. | [fixed later / accepted by <name>: <reason>] |
| OB-FE-1-06 | S3-medium | OB | Still open: R-024 point told twice. | [fixed later / accepted by <name>: <reason>] |
| OB-FE-1-08 | S3-medium | OB | Still open: "HEAD" means 955d6d8 here and 580e4d8 on the first screen. | [fixed later / accepted by <name>: <reason>] |

## 5. Approvals

| Gate | Approved by |
|---|---|
| G4 | Virgo |

## 6. Rulings and assumptions

**Rulings** (decided by the orchestrator during the build):

- QA G-1: Part 2 runs in a clean worktree of the feature head, so the untracked jingle-bells file is not in the build; three tracks as the Brief says / why: the file is not committed and not part of this item / cost if wrong: if Virgo commits it later, TC-02/03/07 expectations change in that change
- QA G-2: the ramp to silence on mute is proven by the fake-sink unit tests; the browser case checks the muted flag only / why: Chrome exposes no gain; no product change for a test hook / cost if wrong: a ramp bug only a real browser shows would be missed
- QA G-3/G-4/G-5: locked reason unit-only; NFR-60 checked as the line showing, not its timing; no case for fetch-with-sound-off (unreachable) / why: not reachable or not timed in a browser / cost if wrong: timing of the loading line is unmeasured
- QA G-6: Task 8.c and launch checks stay launch rows / why: need Virgo or the deploy / cost if wrong: none before G5
- Four-part review run as two reviewers (nextjs-reviewer-agent, engineering:code-review), each reading the parts in order as separate diffs in review/parts/ (T-FE-01 has no code; part 1 = T-FE-02; part 3 split into source and tests); whole deleted files listed, not reviewed line by line / why: Virgo accepted four parts; one reviewer per side keeps context across parts at half the cost of eight spawns / cost if wrong: a reviewer tired by part 4 reads it less sharply
- Fix before merge (FE, one round): RV-fe-1-01 musicReady helper waits on data-status=ready; RV-fe-1-03/RV-cr S3 tests robust to a one-file folder and a race-beat.mp3; RV-fe-1-04 and RV-cr S4 leftovers removed (unused imports/helpers/comments, unreachable settle arm, unused CueView fields, 'stop' action type) / why: small, inside the Brief; the helper race could make the suite flaky / cost if wrong: one FE round, QA re-runs affected cases
- RV-fe-1-05 (stale comment) and RV-fe-1-06 (always-false 'stop' filter in e2e/audio-music.spec.ts:50) left as follow-ups / why: S4, no behaviour effect; fixing moves the head and costs another full QA run / cost if wrong: an editor shows TS2367 in one e2e spec until fixed
- TC-09 / AC-FE-13: Virgo, 2026-12-21: 'smoke test no need full'. The full-suite single pass is waived; QA runs a smoke set on 8a334a2 instead (QA's mp3-only spec, audio-music, audio-unlock, audio-file, app-setup music cases, journey and audio budgets, arena-race-reset, journey-chrome) plus TC-Q14's two builds / why: Virgo's decision after two full runs were stopped by the disk; attempt 1's full pass had 238 pass and 4 load timeouts that passed on rerun / cost if wrong: specs outside the smoke set are covered only by attempt 1's run

**Assumptions the lanes made:**

- DC-1: constraints.md edited by hand with the same replacement, since the repo has no generator or governance.py.
- DC-1: ADR-010 is untracked in the main checkout, so the README link resolves only once it is committed.
- DC-1: Removed the README's "about 5.5 KB gzipped" claim rather than re-measure; README's "fades within 200 ms" follows the Brief's cut definition.
- DC-1: Approval column cites Virgo's Q-114 acceptance ("Accept delta and R-024") dated 2026-12-21.
- FE-1: Fix round 1 ran its browser tests with a temporary config, `playwright.fe-alt.config.ts` (not committed, deleted). It is the repository config moved to port 4273, because another lane's preview held 4173 and 4174. The build and specs are unchanged. dist/ and test-results/ were removed afterwards.
- FE-1: RV-fe-1-04: removing the four count fields from CueView means the shell no longer computes the countdown digit for the audio module. That is a 2-line change to `shell.ts`, a trunk path. Without the counts, music.test.ts's three race endings differ only by flow path and Skip's command; inv1.test.ts still runs real races that end each way.
- FE-1: **Steering against the Brief (R-024).** `docs/steering/constraints.md` still says, in R-024, "Race sound is synthesised" and that a file is "fetched only after the host picks its track". This Brief removes synthesis and fetches the default at load. The Brief's own DC lane rewrites R-024 under Q-114, and the coordinator's record shows Virgo accepting the delta and the R-024 wording at P2. So I treated this as a rule change already under way, not as a fork to decide. If the orchestrator disagrees, the verdict should become NEEDS-DECISION. See Open questions.
- FE-1: **Shell change (Q-12, Q-10, A-510).** `shell.ts` got one line in `tellAudio`: with no `AudioContext` constructor, audio is marked gone. Without it, the default fetched at load would be requested in a browser that can never decode it, and the RV-fe-2-01 specs (no request) would fail. This is a trunk path.
- FE-1: **`context.ts`.** The `musicStatus` type gained `fetched` as a type follow-up (A-508). It is not in the lane row's file list.
- FE-1: **Cut logging.** A cut is logged only when the music is playing. A Race again after a stop, or after a race whose file never decoded, logs nothing. A cut always clears the "should play" state, so a later decode starts nothing (AC-FE-05 c).
- FE-1: **Late versus catch-up.** A decode after GO always logs `late`. A start on the tab's return logs `catch-up` when the file was decoded at GO, and `late` otherwise (A-509). The start on return happens in the `visibilitychange` handler, not on the next view.
- FE-1: **No API client.** The API sketch is module interfaces only, so there is no HTTP client to mock. The "mock behind a flag" requirement maps to the existing `AudioEnv.load` injection: the real `loadFile` is the default, and tests inject a loader.
- FE-1: **Out-of-scope skill rules.** The nextjs-principal-agent rules on Server Actions, Route Handlers, authentication, IDOR and caching do not apply. This is a Vite and Phaser static site with no server code and no users (Q-03). I did not open the reference files nextjs-core, security and data-state, because none of their sections applies to this stack.
- FE-1: **Base file.** `docs/delivery/WI-20261221-01/` is untracked in the main checkout, so I committed only `merge-base-js-d06c358.json` (identical content) so the budget specs read it from the branch. When the orchestrator commits that folder, the copies will be identical.
- FE-1: **Work that moved between tasks.** Deleting synth.ts forced some T-FE-07 work into T-FE-05: the harness rewrite (file tracks only), inv1 (which imported `noise` from synth.ts and now inlines it as a seeded toggle generator) and the NFR-67 seam check. T-FE-07 then did audio-levels, journey-budget and audio-budget.
- FE-1: **Interim test edits.** visibility.test.ts and unlock.test.ts were edited in T-FE-04 so they picked a decoded file and the full suite stayed green. visibility.test.ts was then deleted in T-FE-05.
- FE-1: **Kept checks from audio-flow.** The TC-10 visual-twin checks (FR-77, which the delta keeps) and TC-07 mute were carried from audio-flow.spec.ts into audio-music.spec.ts, so no kept requirement lost its check.
- QA-1: Ran with `--trace=off` on the command line. The committed config was not changed. With traces retained on failure, the first 8a334a2 attempt wrote a trace of more than 2.9 GB during one test and was filling the disk, so I stopped it and started again. Failure screenshots still apply.
- QA-1: run_suite.py was pointed at the repo root with `--skip-preflight`. The config's webServer builds and serves on 4173 and 4174, so the preflight's reachability check fails before Playwright starts. Both ports were free.
- QA-1: The QA spec changes one line from Part 1: `(e.action as string) === 'stop'`, because the cue-log type no longer has `stop` at 580e4d8.
- QA-1: Rulings G-1 to G-6 were applied as recorded in the run ledger.
- QA-3: Playwright ran with `--trace=off` on the command line. The committed config was not changed.
- QA-3: In attempt 3 Playwright ran directly rather than through run_suite.py, because of QA-F4.
- QA-3: app-setup ran in full (32 tests), which includes its music cases.
- QA-3: The QA spec changes one line from Part 1: `(e.action as string) === 'stop'`, because the cue-log type no longer has `stop` at 580e4d8.
- QA-3: Rulings G-1 to G-6 were applied as recorded in the run ledger.
- RV-cr-1: Branch `feat/WI-20261221-01` was not resolvable by name in the main checkout; I read commit 955d6d8 with `git show`, as the notes allow.
- RV-cr-1: I did not re-run the suite; the lane's recorded exit codes are taken as given.
- RV-fe-1: Attempt 1's assumptions still hold: this is not a Next.js app; CodeGraph was unavailable, so callers were checked with grep; severities map to S1–S4.
- RV-fe-1: I ran typecheck and the four changed unit files because the fix round came with no recorded exit codes. I did not run the whole suite or e2e; those belong to QA.
- RV-fe-1: 8a334a2 has no source change against 580e4d8 outside `docs/`, `README.md` and `CHANGELOG.md`, so the code checks at 8a334a2 cover the fix head.


## 7. Follow-ups

- [New debt items as WI candidates of type `debt`, or "None".]

## 8. Read by a person before the merge

- `src/app/audio/cues.ts` (+11 −45)
- `src/app/audio/index.ts` (+57 −126)
- `src/app/audio/mixer.ts` (+22 −117)
- `src/app/options.ts` (+2 −2)
- `src/app/shell.ts` (+1 −0)
- `src/build/music-files.ts` (+3 −1)

**Recorded at G4:** no: Virgo chose 'Merge, unread' on 2026-12-21

## 9. Launch

Not started. `run_ledger.py launch docs/delivery/WI-20261221-01` writes the checklist.
