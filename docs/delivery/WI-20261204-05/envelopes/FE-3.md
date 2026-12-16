## Stage return: WI-20261204-05/FE attempt 3

**Verdict:** PASS
**Brief:** SB-WI-20261204-05-v3 · **Skill:** nextjs-principal-agent · **Date:** 2026-12-15T16:45:00Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| F-01 | S3-medium | `index.html` | TC-Q33 failed on base `c5d02c5` and on the FE-1 head: Chrome 159 requests `/favicon.ico` on its own, gets a 404 and logs it as a console error. | Closed. Fixed by the orchestrator's ruling, option (a): `<link rel="icon" href="data:," />` in `index.html`, commit `3ec1b2a`. TC-Q33 passes in the T-FE-17 runs of attempts 2 and 3 | AC-FE-19 (c) |
| F-06 | S4-low | `e2e/app-finish.spec.ts:8`, `:36`, `:51` | In attempt 2's T-FE-17 run, these three stalled in Countdown or never showed the winner card. They took 2.4, 7.8 and 5.6 min against a 90 s test timeout, so the browser itself was stalled (load average about 5; this suite took 1.2 h against 55 min in FE-1). On the same commit, run alone straight afterwards, all 3 pass in 1.8 min (exit 0); all 3 also passed in FE-1's full run. I can't rule out audio fully, but nothing in the failures points to it. | Closed for this run: in attempt 3's full run on the same commit (load average 5.74 at start, 7.40 at end) all three passed (35.6, 33.5 and 35.3 s). Watch for it: a long stall under load is a known risk of this machine. No code changed | AC-FE-19 (c) |
| F-03 | S4-low | `e2e/audio-flow.spec.ts` TC-06 | The bed assertion only runs while the flow is still Finishing and C9 has not fired. With the tab shown after place 3 crosses (about 0:01 left), it may be skipped, so AC-FE-04 (b) rests mainly on `visibility.test.ts`. | Show the tab right after the winner crosses, assert `bed === 'C5'` unconditionally, and assert only that the first C7 is a drop | AC-FE-04 |
| F-04 | S4-low | `e2e/audio-flow.spec.ts` TC-10 | The test compares two whole frame-sampled lists for equality. A different frame cadence could show one `finished-count` value in one run and not the other (the count jumped from 5 to 7 in one frame), so it may flake with retries at 0 | Compare only the FR-77 twin set, not the intermediate counts | AC-FE-09 |
| F-05 | S4-low | `src/app/audio/mixer.ts` `setMuted` | Mute ramps over a full 100 ms starting after the press, the same latency class I fixed for the cuts. Nothing measures it from the press. | Ramp over 80 ms; log the mute press and its ramp end | AC-FE-05 (a) |
| F-02 | S4-low | `src/engine/names.test.ts:6`, `src/engine/restart-replay.test.ts:24` | Neither test sets a timeout, so both run under Vitest's 5 s default. Both failed in my baseline run on the untouched base while this Mac was loaded by other sessions (7.1 s, and a 1023 s wall time). Both passed in the T-FE-17 run (453/453). | Give both tests an explicit timeout, as `inv1.test.ts` does. This is an engine-lane change. | AC-FE-19 (c) |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| `feat/WI-20261204-05-fe` @ `3ec1b2a3fcb22c1ddb60b9bda6b9732eeb8c3d2c` | branch | from `feat/WI-20261204-05` at `c5d02c5`; 9 commits (one per task, plus the T-FE-17 icon fix); not pushed, not merged |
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
| AC-FE-01 | met | `cues.test.ts` 15/15, exit 0; TC-01 in Chrome logs exactly C1 C1 C1 C3 C4 C6 C5 C7 C7 C7 C9 C11 C12 C14 (`audio-flow.spec.ts`, exit 0) |
| AC-FE-02 | met | `mixer.test.ts` 9/9, exit 0, against `test-support/fake-audio.ts` |
| AC-FE-03 | met | `unlock.test.ts` (createAudio hand-over, attach, held mute, listener phase and options, Q-12), exit 0; `audio-unlock.spec.ts` 2/2 with `--autoplay-policy=user-gesture-required`, exit 0 |
| AC-FE-04 | met | `visibility.test.ts` exit 0 (suspend, drops, the current beds only); `audio-flow.spec.ts -g hidden` (TC-06) passed in the 10/10 run, proving no C7 start while hidden or in the catch-up; its bed check is conditional (F-03). Hidden is emulated (Assumptions) |
| AC-FE-05 | met | `mute.test.ts` exit 0 (−60 dB within 100 ms, no late one-shot, nothing stored, no reduced-motion read); `-g mute` (TC-07) passed: aria-pressed, glyph `data-sound`, reduced motion, reload |
| AC-FE-06 | met | `audio-levels.spec.ts` exit 0; `audio-budget.spec.ts` exit 0 (no audio files in dist; 3,492 B ≤ 30 KB from the manifest); seam guard: shell loads the audio module only by `import()`, and the audio module imports engine types only |
| AC-FE-07 | met | `inv1.test.ts` (100 seeds × on, off, toggled, throwing: identical places, crossings, DNF lists and position hashes; fixed noise; log fields), `seam.test.ts`, `shell.test.ts`: exit 0 |
| AC-FE-08 | met | `audio-flow.spec.ts` 8/8 (in the 10/10 run), exit 0: start latency net of offset ≤ 100 ms; C2 cut ≤ 100 ms, no C3, the next countdown ticks from 3; C13 once, cut ≤ 200 ms; C15 ≤ 200 ms after Race again and after New race; outputLatency 32 ms reported only |
| AC-FE-09 | met | `-g visual`: the twins recorded every frame are identical muted and on, and include digits 3/2/1, "Đang diễn ra", "Nước rút", the winner card, "Đã về đích 1 / 8", clock 0:00, Verification, Podium and "Kết quả chung cuộc"; Cancelled `role="alert"` with sound muted |
| AC-FE-18 | met | PERF=1 run exit 0; the report says `NFR-01: PASS` |
| AC-FE-19 | met | Attempt 3's run at `3ec1b2a`, exit 0: (a) lockfile diff 0; (b) the seam guards pass in `pnpm test`; (c) frozen install, typecheck, test (453/453), build and e2e (125 passed, 1 skipped) all 0. Attempt 2's run at the same commit exited 1 on the `app-finish` stalls (F-06); both runs are in Checks run |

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
- `index.html` changed in this attempt (one icon line, commit `3ec1b2a`), added to the changed files.
- QA:
  - The cue log is `window.__audioLog` (Brief §6 fields, snake_case) and the state is `window.__audioState`.
  - `e2e/audio-helpers.ts` has `AUTOPLAY_LAUNCH` (Q-24), `expectLatency` and `setVisibility`.
  - TC-01 uses `?seed=4602` with `names(8)` at 30 s and no Skip.
- Reviewers, trunk files to read line by line: `src/app/shell.ts` (the hint is cleared before `update`; `listenForUnlock`), `src/app/toggles.ts`, `vite.config.ts`, `src/app/audio/index.ts` and `src/app/audio/cues.ts`.
- DC: `audio.html` is a third build input, beside `arena.html`.
