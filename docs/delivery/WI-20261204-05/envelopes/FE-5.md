## Stage return: WI-20261204-05/FE attempt 5

**Verdict:** PASS
**Brief:** SB-WI-20261204-05-v3 · **Skill:** nextjs-principal-agent · **Date:** 2026-12-16T02:58:00Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV-B-02 | S3-medium | `src/app/shell.ts` (`act.skip`) | The skip hint rule (C9 vs C10, A-362) had no test: it sat inline in `startApp`. | Closed, commit `9b2c8ca`. `skipStep(game, t)` is exported beside `stopStep` and `act.skip` calls it. Three `shell.test.ts` cases on the real engine: accepted (`skipped` true), catch-up reaching expiry (events, remainingMs 0, `skipped` false), refused (`[]`, false); red first (exit 1) | AC-FE-01, A-362 |
| RV-B-03 | S4-low | `src/app/audio/index.ts` | After a hidden spell on the Podium, the C14 from a Final results press was dropped as catch-up. | Closed, commit `4416661`. Host cues C10, C13 and C14 always run during the catch-up. Tests: C14 after a hidden Podium; C10 from a Skip pressed inside the window; C13 from a confirmed stop; a C7 chime inside the window is still dropped. Red first (exit 1, 2 failed) | AC-FE-04 |
| RV1a-01 | S3-medium | `src/app/audio/mixer.ts` (C6 start) | Starting C6 reset the crowd bus to unity, so a C5 started first at the same time lost the +3 dB swell. | Closed, commit `e9ba7a4`: `setValueAtTime(music?.cue === 'C5' ? SWELL : 1, at)`. Test: C3, C5 and C6 at one time give the crowd +3 dB at t+2 against the C4 reference. Red first (exit 1) | AC-FE-02 |
| RV1a-02 | S3-medium | `src/app/audio/mixer.test.ts` | The overlapping-duck branch had no test. | Closed, commit `a2f8a8e`. Test: `play('C4',0)`, `play('C7',1,1)`, `play('C9',2)`; the bed sits between −7 and −5 dB at 2.7 s and 3.0 s, and above −0.5 dB at 3.5 s. The code was already right, so the test passed first. I proved it can fail by commenting out the duck's `cancelScheduledValues` (exit 1), then restored the code (exit 0) | AC-FE-02 (c), TC-05 |
| F-01 | S3-medium | `index.html` | TC-Q33 failed on base `c5d02c5` and on the FE-1 head: Chrome 159 requests `/favicon.ico` on its own, gets a 404 and logs it as a console error. | Closed. Fixed by the orchestrator's ruling, option (a): `<link rel="icon" href="data:," />` in `index.html`, commit `3ec1b2a`. TC-Q33 passes in the T-FE-17 runs of attempts 2 and 3 | AC-FE-19 (c) |
| F-06 | S4-low | `e2e/app-finish.spec.ts:8`, `:36`, `:51` | In attempt 2's T-FE-17 run, these three stalled in Countdown or never showed the winner card. They took 2.4, 7.8 and 5.6 min against a 90 s test timeout, so the browser itself was stalled (load average about 5; this suite took 1.2 h against 55 min in FE-1). On the same commit, run alone straight afterwards, all 3 pass in 1.8 min (exit 0); all 3 also passed in FE-1's full run. I can't rule out audio fully, but nothing in the failures points to it. | Closed for this run: in attempt 3's full run on the same commit (load average 5.74 at start, 7.40 at end) all three passed (35.6, 33.5 and 35.3 s). Watch for it: a long stall under load is a known risk of this machine. No code changed | AC-FE-19 (c) |
| F-03 | S4-low | `e2e/audio-flow.spec.ts` TC-06 | The bed assertion only runs while the flow is still Finishing and C9 has not fired. With the tab shown after place 3 crosses (about 0:01 left), it may be skipped, so AC-FE-04 (b) rests mainly on `visibility.test.ts`. | Show the tab right after the winner crosses, assert `bed === 'C5'` unconditionally, and assert only that the first C7 is a drop | AC-FE-04 |
| F-04 | S4-low | `e2e/audio-flow.spec.ts` TC-10 | The test compares two whole frame-sampled lists for equality. A different frame cadence could show one `finished-count` value in one run and not the other (the count jumped from 5 to 7 in one frame), so it may flake with retries at 0 | Compare only the FR-77 twin set, not the intermediate counts | AC-FE-09 |
| F-05 | S4-low | `src/app/audio/mixer.ts` `setMuted` | Mute ramps over a full 100 ms starting after the press, the same latency class I fixed for the cuts. Nothing measures it from the press. | Ramp over 80 ms; log the mute press and its ramp end | AC-FE-05 (a) |
| F-02 | S4-low | `src/engine/names.test.ts:6`, `src/engine/restart-replay.test.ts:24` | Neither test sets a timeout, so both run under Vitest's 5 s default. Both failed in my baseline run on the untouched base while this Mac was loaded by other sessions (7.1 s, and a 1023 s wall time). Both passed in the T-FE-17 run (453/453). | Give both tests an explicit timeout, as `inv1.test.ts` does. This is an engine-lane change. | AC-FE-19 (c) |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| `feat/WI-20261204-05-fe` @ `ac1c46571b0ba9ff49a97fd8e6ba9651c4000120` | branch | attempt 4's five review-finding commits (`e9ba7a4`, `a2f8a8e`, `9b2c8ca`, `a8bdb37`, `4416661`), then attempt 5's one commit for RV-B-04 (`ac1c465`); `feat/WI-20261204-05` was already at `4416661`, so nothing was merged; not pushed, not merged |
| `index.html` | code (changed) | one line: `<link rel="icon" href="data:," />`, so Chrome makes no `/favicon.ico` request (F-01, the orchestrator's ruling (a)); commit `3ec1b2a` |
| `src/app/audio/cues.ts`, `cues.test.ts` | code, test | `cueView` and `cueActions`, C1 to C15 |
| `src/app/audio/mixer.ts`, `mixer.test.ts` | code, test | one bed plus the crowd, at most 4 voices, 6 dB duck, cuts, mute (not a §10 trunk file; `index.ts` and `cues.ts` are) |
| `src/app/audio/synth.ts` | code | original recipes, fixed noise generator (mulberry32 on constant seeds), provenance comment (A-314) |
| `src/app/audio/index.ts` | code (trunk) | `createAudio(ctx, muted)`: hand-over, `attach`, hidden tab, mute, cue log; publishes `window.__audioLog` and `window.__audioState` read-only |
| `src/app/audio/harness.ts`, `audio.html` | code | offline levels render (A-301) |
| `src/app/audio/test-support/fake-audio.ts`, `test-support/audio-env.ts` | test | fake `BaseAudioContext` sink (A-360) and shared test helpers |
| `src/app/audio/unlock.test.ts`, `visibility.test.ts`, `mute.test.ts`, `inv1.test.ts` | test | AC-FE-03, 04, 05, 07 |
| `src/app/shell.ts` | code (trunk) | `try` around `opts.onSync`; exported `syncPage` and `listenForUnlock`; dynamic `import('./audio')`; command hints; `createToggles` with `onSound` |
| `src/app/toggles.ts` | code (trunk) | optional `onSound`; SVG speaker with waves or with a cross (`data-sound` on/off) |
| `src/app/seam.test.ts`, `src/app/shell.test.ts` | test | audio guards; throwing `onSync` and throwing `update` cases |
| `vite.config.ts` | config (trunk) | `build.manifest: true`; third input `audio: 'audio.html'` |
| `e2e/audio-helpers.ts`, `audio-unlock.spec.ts`, `audio-flow.spec.ts`, `audio-levels.spec.ts`, `audio-budget.spec.ts`, `app-perf.spec.ts` | test | browser proofs |
| `docs/delivery/WI-20261204-05/spike/frame-rate-sound.md` | doc | NFR-01 report, written by `app-perf.spec.ts` |
| `evidence/fe/sound-toggle-loading.png` | screenshot | Sound toggle, loading: before any gesture, the speaker with waves shows and no locked state is visible (A-274) |
| `evidence/fe/sound-toggle-success-on.png` | screenshot | Sound toggle, success on: speaker with waves, `aria-pressed="true"`, racing |
| `evidence/fe/sound-toggle-success-off.png` | screenshot | Sound toggle, success off: speaker with a cross, `aria-pressed="false"` |
| `evidence/fe/sound-toggle-error.png` | screenshot | Sound toggle, error: no `AudioContext` in the browser; the toggle still works and nothing plays |
| `evidence/fe/visual-twins-final-stretch-muted.png` | screenshot | FR-77 twins, success, muted: "Nước rút" panel |
| `evidence/fe/visual-twins-winner-card-muted.png` | screenshot | FR-77 twins, success, muted: winner card and "Đã về đích n / 8" |
| `evidence/fe/visual-twins-results-muted.png` | screenshot | FR-77 twins, success, muted: Final results title |
| `evidence/fe/visual-twins-cancelled-muted.png` | screenshot | FR-77 twins, success, muted: Cancelled notice, `role="alert"` |


### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| RV-B-04 test (red) | pnpm exec vitest run src/app/audio/visibility.test.ts | 1 | head `4416661` plus the 3 new tests: all 3 fail (repro A, repro B, background-tab load); load 4.36 / 5.19 / 4.63 |
| RV-B-04 | pnpm exec vitest run src/app/audio/visibility.test.ts | 0 | 10/10, `ac1c465`; the whole `src/app/audio` folder 49/49 |
| Gate: typecheck (attempt 5) | pnpm typecheck | 0 | head `ac1c465`; load 4.03 / 4.92 / 4.56 at start (02:47:35Z) |
| Gate: test (attempt 5) | pnpm test | 0 | head `ac1c465`: 52 files, 465/465 (inv1 included); load 5.44 / 5.15 / 4.67 at end (02:48:24Z) |
| Gate: audio e2e (attempt 5) | pnpm exec playwright test e2e/audio-flow.spec.ts e2e/audio-unlock.spec.ts e2e/audio-levels.spec.ts e2e/audio-budget.spec.ts | 0 | head `ac1c465`, 13/13, 4.5 min. `lsof -iTCP:4173` and `:4174` at 02:48:33Z showed QA's preview listening, so the run waited for both ports to free. Load 2.71 / 4.11 / 4.33 at start (02:51:33Z), 3.45 / 4.36 / 4.45 at end (02:56:03Z); payload 3,645 B gzipped; outputLatency 32 ms |
| RV1a-01 test (red) | pnpm exec vitest run src/app/audio/mixer.test.ts | 1 | the swell test, before the fix (load 2.81) |
| RV1a-01 | pnpm exec vitest run src/app/audio/mixer.test.ts | 0 | 10/10, `e9ba7a4` |
| RV1a-02 | pnpm exec vitest run src/app/audio/mixer.test.ts | 0 | 11/11, `a2f8a8e`; passed first on correct code; with the duck's `cancelScheduledValues` commented out, `-t RV1a-02` exits 1; restored |
| RV-B-02 test (red) | pnpm exec vitest run src/app/shell.test.ts | 1 | no `skipStep` |
| RV-B-02 | pnpm exec vitest run src/app/shell.test.ts | 0 | 18/18, `9b2c8ca` |
| RV-B-01 test (red) | pnpm exec vitest run src/app/audio/visibility.test.ts | 1 | the reviewer's repro: 3 C7 starts after return |
| RV-B-01 | pnpm exec vitest run src/app/audio/visibility.test.ts | 0 | `a8bdb37` |
| RV-B-03 test (red) | pnpm exec vitest run src/app/audio/visibility.test.ts | 1 | 2 failed (C14; C10 and C13) |
| RV-B-03 | pnpm exec vitest run src/app/audio/visibility.test.ts | 0 | `4416661` (amended once, before the gates, to move the `HOST_CUES` constant above the `catchUpWindowMs` doc comment; no code change) |
| Gate: typecheck | pnpm typecheck | 0 | head `4416661`; load average 3.84 / 3.65 / 3.90 at start (02:38:31Z) |
| Gate: test | pnpm test | 0 | head `4416661`: 52 files, 462/462 (inv1 included); load average at end 5.20 / 4.18 / 4.09 (02:39:22Z); exit code taken from a second run straight after, also 0 (load 5.54) |
| Gate: audio e2e | pnpm exec playwright test e2e/audio-flow.spec.ts e2e/audio-unlock.spec.ts e2e/audio-levels.spec.ts e2e/audio-budget.spec.ts | 0 | head `4416661`, 13/13, 4.5 min; started once QA's preview released ports 4173 and 4174; load average 4.76 / 3.62 / 3.99 at start (02:33:50Z), 4.36 / 3.74 / 3.94 at end (02:38:21Z); payload 3,571 B gzipped; outputLatency 32 ms |
| Full `pnpm e2e` | - | - | not run in this attempt, by the coordinator's instruction (QA runs it on the merged branch) |
| T-FE-01 test (red) | pnpm exec vitest run src/app/audio/cues.test.ts | 1 | before `cues.ts` existed |
| T-FE-01 | pnpm exec vitest run src/app/audio/cues.test.ts | 0 | 15/15, `be8a48c` |
| T-FE-02 test (red) | pnpm exec vitest run src/app/audio/mixer.test.ts | 1 | before `mixer.ts` existed |
| T-FE-02 | pnpm exec vitest run src/app/audio/mixer.test.ts | 0 | 9/9, `9970edb` |
| T-FE-03 | pnpm exec playwright test e2e/audio-levels.spec.ts | 0 | `a7d4163`. The first try exited 1 on a type error in the web server's `tsc` build, so there was no red test run. Peak −1.86 dBFS; beds −21.0 / −21.0 / −23.0 / −21.0 dBFS RMS; one-shots −16.3 to −28.1 dBFS RMS; duck −6.00 dB |
| T-FE-04 test (red) | pnpm exec vitest run src/app/audio/unlock.test.ts src/app/audio/visibility.test.ts src/app/audio/mute.test.ts | 1 | before `index.ts` existed |
| T-FE-04 | pnpm exec vitest run src/app/audio | 0 | `da1439e` |
| T-FE-05 test (red) | the proving command below, with `shell.ts` set back to HEAD | 1 | no `syncPage` |
| T-FE-05 | pnpm exec vitest run src/app/audio/inv1.test.ts src/app/seam.test.ts src/app/shell.test.ts | 0 | `6802402`; INV-1 file 46.4 s (A-312 cap 60 s) |
| T-FE-06 (first run) | pnpm exec playwright test e2e/audio-unlock.spec.ts e2e/audio-flow.spec.ts | 1 | 3 failed: C13 ramp 200.2 ms (the 200 ms ramp started after the sync's own time); the hidden spec showed the tab before places 2 and 3 had crossed; the twins were read one frame too early |
| T-FE-06 | pnpm exec playwright test e2e/audio-unlock.spec.ts e2e/audio-flow.spec.ts | 0 | 10/10, `e44abc9`; outputLatency 32 ms |
| T-FE-07 | pnpm build && pnpm exec playwright test e2e/audio-budget.spec.ts | 0 | the Playwright web server runs `pnpm build`; payload 3,492 B gzipped (`audio-*.js` 1,333 + `synth-*.js` 2,159); `d8701f1` |
| T-FE-16 | PERF=1 pnpm exec playwright test e2e/app-perf.spec.ts && grep -qF 'NFR-01: PASS' docs/delivery/WI-20261204-05/spike/frame-rate-sound.md | 0 | headed, GPU, Apple M4 Pro; median 120.5 fps, 1% low 106.4 fps in each of 3 races; `8a5504b` |
| T-FE-17 (FE-1 run) | git diff --exit-code main -- package.json pnpm-lock.yaml && pnpm install --frozen-lockfile && pnpm typecheck && pnpm test && pnpm build && pnpm e2e | 1 | head `8a5504b`: every step 0 except e2e 1 (124 passed, 1 failed: TC-Q33, F-01; 1 skipped) |
| T-FE-17 (attempt 2 run) | git diff --exit-code main -- package.json pnpm-lock.yaml && pnpm install --frozen-lockfile && pnpm typecheck && pnpm test && pnpm build && pnpm e2e | 1 | head `3ec1b2a`: diff, install, typecheck, test (453/453), build all 0; e2e 1: 122 passed, 3 failed (`app-finish.spec.ts` stalls, F-06), 1 skipped (`app-perf` without PERF); TC-Q33 passed; 1.2 h |
| app-finish on its own | pnpm exec playwright test e2e/app-finish.spec.ts | 0 | head `3ec1b2a`, straight after the attempt 2 run: 3/3 pass in 1.8 min |
| T-FE-17 (attempt 3, the ruled run) | git diff --exit-code main -- package.json pnpm-lock.yaml && pnpm install --frozen-lockfile && pnpm typecheck && pnpm test && pnpm build && pnpm e2e | 0 | head `3ec1b2a`: diff, install, typecheck, test (453/453), build all 0; e2e 0: 125 passed, 1 skipped (`app-perf` without PERF), 55.1 min; TC-Q33 and the three `app-finish` tests passed. Load average 5.74 / 5.31 / 4.78 at start (15:46:20Z), 7.40 / 7.33 / 6.76 at end (16:42:22Z) |
| TC-Q33 on base | the same spec in a temporary worktree at `c5d02c5` | 1 | fails the same way: favicon 404 |
| F-01 fix probe | `<link rel="icon" href="data:," />` added to `index.html` uncommitted, then pnpm exec playwright test e2e/app-qa.spec.ts -g TC-Q33; then `git checkout index.html` | 0 | TC-Q33 passes, its off-origin list stays empty; tree clean afterwards |
| audit | python3 ".../nextjs-principal-agent/scripts/audit_project.py" . (run from the worktree) | 0 | 0 findings; the script notes `floors.json` is 34 days old |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | RV-B-04: after a hidden spell outside the race, the next race's countdown and GO play (repro A), and Verification and the Podium play C11 and C12 (repro B), `visibility.test.ts` exit 0; RV-B-02: `skipStep` and its three cases in `shell.test.ts`, exit 0; `cues.test.ts` 15/15, exit 0; TC-01 in Chrome logs exactly C1 C1 C1 C3 C4 C6 C5 C7 C7 C7 C9 C11 C12 C14 (`audio-flow.spec.ts`, exit 0) |
| AC-FE-02 | met | RV1a-01 and RV1a-02 cases added, `mixer.test.ts` 11/11, exit 0; `mixer.test.ts` 9/9, exit 0, against `test-support/fake-audio.ts` |
| AC-FE-03 | met | `unlock.test.ts` (createAudio hand-over, attach, held mute, listener phase and options, Q-12), exit 0; `audio-unlock.spec.ts` 2/2 with `--autoplay-policy=user-gesture-required`, exit 0 |
| AC-FE-04 | met | RV-B-04: the window is sized by the engine's lag, not the hidden time, and ends outside the countdown and race flows; a page loaded hidden counts from creation; 3 regression tests, exit 0; audio e2e 13/13 at `ac1c465`. RV-B-01 and RV-B-03: the multi-frame catch-up regression on the real engine and the host-cue cases in `visibility.test.ts`, exit 0; audio e2e 13/13 at `4416661`; `visibility.test.ts` exit 0 (suspend, drops, the current beds only); `audio-flow.spec.ts -g hidden` (TC-06) passed in the 10/10 run, proving no C7 start while hidden or in the catch-up; its bed check is conditional (F-03). Hidden is emulated (Assumptions) |
| AC-FE-05 | met | `mute.test.ts` exit 0 (−60 dB within 100 ms, no late one-shot, nothing stored, no reduced-motion read); `-g mute` (TC-07) passed: aria-pressed, glyph `data-sound`, reduced motion, reload |
| AC-FE-06 | met | `audio-levels.spec.ts` exit 0; `audio-budget.spec.ts` exit 0 (no audio files in dist; 3,492 B ≤ 30 KB from the manifest); seam guard: shell loads the audio module only by `import()`, and the audio module imports engine types only |
| AC-FE-07 | met | `inv1.test.ts` (100 seeds × on, off, toggled, throwing: identical places, crossings, DNF lists and position hashes; fixed noise; log fields), `seam.test.ts`, `shell.test.ts`: exit 0 |
| AC-FE-08 | met | `audio-flow.spec.ts` 8/8 (in the 10/10 run), exit 0: start latency net of offset ≤ 100 ms; C2 cut ≤ 100 ms, no C3, the next countdown ticks from 3; C13 once, cut ≤ 200 ms; C15 ≤ 200 ms after Race again and after New race; outputLatency 32 ms reported only |
| AC-FE-09 | met | `-g visual`: the twins recorded every frame are identical muted and on, and include digits 3/2/1, "Đang diễn ra", "Nước rút", the winner card, "Đã về đích 1 / 8", clock 0:00, Verification, Podium and "Kết quả chung cuộc"; Cancelled `role="alert"` with sound muted |
| AC-FE-18 | met | PERF=1 run exit 0; the report says `NFR-01: PASS` |
| AC-FE-19 | met | Attempt 5 at `ac1c465`: typecheck 0 and test 0 (465/465); full `pnpm e2e` was not re-run, by instruction. Attempt 3's run at `3ec1b2a`, exit 0: (a) lockfile diff 0; (b) the seam guards pass in `pnpm test`; (c) frozen install, typecheck, test (453/453), build and e2e (125 passed, 1 skipped) all 0. Attempt 2's run at the same commit exited 1 on the `app-finish` stalls (F-06); both runs are in Checks run |

### Assumptions
- This is a Vite + TypeScript app with no Next.js, Server Actions or Route Handlers, so "authenticate, authorize, Zod-validate" is n/a. Nothing new is sent or stored: the `seam.test.ts` guards pass over `src/app/audio/**`. Of the reference files I read only `references/security.md`, in full; `nextjs-core.md` and `data-state.md` don't apply to this stack.
- The Brief, the requirements delta (§2.1 cue map) and the design spec v2 Sound row are not on the branch. I read them from the main checkout's paths that the prompt names, read-only.
- R-006: this run's prompt asks for one commit per task, as earlier lane runs did. Nothing was pushed or merged.
- I did not run the `/simplify` skill, to avoid fanning out sub-agents in delivery mode. I read my own diff instead.
- Cue map choices the delta leaves open:
  - Entering Verification stops the crowd (C6) as C11 starts, so there is one bed after the race.
  - A GO that lands straight in FinalStretch starts C5, not C4.
  - "Every runner stopped" means `finishedCount` reaching the runner count.
  - C13 is logged as one `start` whose mixer step cuts the beds first.
- After a hidden spell, the first view drops one-shots as `catch-up` and runs exactly the beds of the current flow state. C11 is never restarted late.
- NFR-27 is timed from the event's frame, so the cut ramps are shorter than their limits to leave room for the sync's own time: C2 80 ms, C13 and C15 180 ms. Ramps use `setTargetAtTime` towards 0 with τ = duration / 7.5, which is below −60 dB at the end.
- "Fifteen recipes": twelve cues make a sound (C1, C3 to C7, C9 to C14; with C1 and C7's variants, 15 rendered sounds). C2 and C15 are silent cuts, and C8 has no cue.
- Levels: one-shot RMS is measured over each cue's own length. The "busiest permitted mix" is C4 then C5 with the swollen crowd, plus C3 and three C7 chimes at once (four voices).
- Duck depth is measured by subtraction (bed with C7, minus C7 alone) over 1.05 to 1.5 s, with the duck starting at 1.0 s.
- `cues.ts` is imported statically by the shell, so it sits in the app chunk and falls outside the audio payload by AC-FE-06 (c)'s rule.
- `syncPage` takes the audio step as a callback `(snap, flow) => void`, so it is testable in Node; `startApp`'s `playCues` builds the view and calls `update`. `listenForUnlock` lives in `shell.ts`.
- When `AudioContext` is missing, the listener logs `console.error('shell: no audio context')` once and attaches nothing.
- Headless Chrome never truly hides a tab. TC-06 overrides `document.visibilityState` and dispatches `visibilitychange`.
- TC-01 seed 4602 (Q-25): it is the first of 4 seeds in 1 to 20,000 for 8 runners at 30 s where the race ends by the clock with a runner still running. The other 19,995 seeds end with all 8 runners across. FinalStretch starts at race time 17 s, before the first crossing at about 27 s.
- The frame-rate numbers are identical across seeds because frames are paced to the 120 Hz display. The spec ran headed with the GPU on this Mac (A-319).
- Screenshots are in `/var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261204-05-20261215T0950/evidence/fe/`. Section 8 lists no empty state for the toggle and calls the twins' other states "as built", so I took no other shots.
- My audio-levels screenshot was not saved (that run had no `EVIDENCE_DIR`). The levels are in the T-FE-03 row and in the spec's console output.

### Open questions
- None

### Handoff notes for next lane
- RV-B-04 (S2-high, from the second G3 review) is fixed in commit `ac1c465`. RV-B-01's window was sized from the whole hidden time, so after a long hidden spell it silenced live cues. Repro A: the next race's countdown and GO after Race again. Repro B: C11 and C12 after a race that ended while hidden. A page loaded in a background tab also left `hiddenAt` at 0.
  - Fix, as the reviewer proposed: the lag is `min(hiddenMs, remainingMs + 3000)` taken from the last view before the tab hid, when that view was in Countdown or a race flow, and 0 otherwise. The catch-up also ends once a view's flow leaves Countdown and the race flows. The first view after the return still always counts (A-306). `hiddenAt` starts at creation when the page loads hidden.
  - Regression tests in `visibility.test.ts`: repro A, repro B and the background-tab load. All 3 red first (exit 1), then green.
  - Only `src/app/audio/index.ts` and `visibility.test.ts` changed.
- RV-B-01 (S2-high, from the G3 review) is fixed in commit `a8bdb37`. A real hidden tab runs no frames, and on return the engine catches up at most 300 steps (5 s) per frame, so the winner, places and time-up arrive over several views; only the first view was treated as catch-up, and the reviewer's repro played `C7:start ×3` after a 10 s hidden spell. Fix: the catch-up stays open for `ceil(hiddenMs / 5000) × 100 ms` after visible, and the first view always counts; marked with a `shortcut:` comment. The 'race time stops jumping' alternative fails because `remainingMs` follows the wall clock and the view carries no step count. Regression test in `visibility.test.ts` (seed 4602, 8 runners, 30 s, hidden from race time 20 s to 30 s, through `createShell` with the real engine): red first (exit 1), then green. AC-FE-04 (c), TC-06.
- Attempt 4 changed only the review findings' own files: `src/app/audio/index.ts`, `mixer.ts`, `mixer.test.ts`, `visibility.test.ts`, `src/app/shell.ts`, `shell.test.ts`. Nothing outside the findings changed.
- RV-B-01 is a time-based shortcut (see its row and the `shortcut:` comment in `index.ts`). On return from a hidden spell, cues are dropped for `ceil(hidden / 5 s) × 100 ms`. This assumes frames of at most 100 ms during the catch-up, so a chime that genuinely happens inside that window is silent; host cues still play. A step count in the view would allow an exact end, but would widen Q-09's view fields; that is a Brief change.
- TC-06 (e2e) still emulates hiding with a running rAF, so the RV-B-01 multi-frame case is covered by the Vitest regression, not by e2e.
- `index.html` changed in attempt 2 (one icon line, commit `3ec1b2a`), added to the changed files.
- QA:
  - The cue log is `window.__audioLog` (Brief §6 fields, snake_case) and the state is `window.__audioState`.
  - `e2e/audio-helpers.ts` has `AUTOPLAY_LAUNCH` (Q-24), `expectLatency` and `setVisibility`.
  - TC-01 uses `?seed=4602` with `names(8)` at 30 s and no Skip.
- Reviewers, trunk files to read line by line: `src/app/shell.ts` (the hint is cleared before `update`; `listenForUnlock`), `src/app/toggles.ts`, `vite.config.ts`, `src/app/audio/index.ts` and `src/app/audio/cues.ts`.
- DC: `audio.html` is a third build input, beside `arena.html`.
