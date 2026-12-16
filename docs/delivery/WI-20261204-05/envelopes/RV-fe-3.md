## Stage return: WI-20261204-05/RV attempt 3

**Verdict:** PASS
**Brief:** SB-WI-20261204-05-v3 · **Skill:** nextjs-reviewer-agent · **Date:** 2026-12-16T02:58:26Z


> Combined by the orchestrator from RV-fe-2a.md (sound engine, PASS; its half is unchanged since 4416661: ac1c465 touches only index.ts and visibility.test.ts) and RV-fe-3b.md (trunk wiring, PASS). Rows copied unchanged except AC-FE-02/05/06, which merge both halves.

### Findings
None

| RV1a-03 | S3-medium | `src/app/audio/test-support/fake-audio.ts:16-31`, `:39-50`, `:66-70`, `:95`, `:112-126`, `:145-147` | 🟡 Extra. About 45 lines of the fake have no caller in any file (grep across `src/app`): `linearRampToValueAtTime`, `exponentialRampToValueAtTime` ("close enough"), `cancelAndHoldAtTime`, the `linear` branch of `FakeParam.at`, the `frequency`/`detune`/`Q`/`playbackRate`/`pan` params, `setPeriodicWave`, `createOscillator`/`createBiquadFilter`/`createStereoPanner`/`createDynamicsCompressor`, and `playing()`. The `linear` branch also models Web Audio wrongly: when a `setTarget` precedes a linear ramp, it returns the target curve and ignores the ramp. A later test that uses it would pass against a wrong model. Test-only, so it changes no contract. | Delete the unused members. Keep `setValueAtTime`, `setTargetAtTime`, `cancelScheduledValues`, `at` (set and target only), `createGain`, `createBufferSource`, `createBuffer`, `resume`, `suspend`, `state`, `calls` and `outputLatency`. | AC-FE-02 (e) |
| RV1a-04 | S4-low | `src/app/audio/synth.ts:51` (`CROWD_RMS = -23`) with `src/app/audio/mixer.ts:28` (`SWELL` +3 dB); `src/app/audio/harness.ts:23`, `:28-31` | 🟢 Nit, depending on how NFR-26 is read. Each bed meets −24 to −18 dBFS RMS alone, and that is what the harness and the spec measure. The bed layer the room hears in FinalStretch is C5 plus the swollen crowd, which sums to −17.46 dBFS RMS (computed from the recipes over 12.8 s; C4 plus the crowd is −18.84). If NFR-26's range applies to the layer, it is 0.54 dB over. With RV1a-01 fixed (`e9ba7a4`), every FinalStretch reaches this level. The harness never measures the crowd swollen or the layer. | If the layer reading holds, set `CROWD_RMS = -25` (layer −18.46 dBFS) and add a 'C5 + swollen C6' row to `harness.ts` and to the spec's bed range. Otherwise, no change. See Open questions. | AC-FE-06 (a), NFR-26 |
| RV1a-05 | S4-low | `src/app/audio/mixer.test.ts:153`, `:22`, `:18-21`; `src/app/audio/test-support/fake-audio.ts:150` | 🟢 Nit. `expect(ctx.destination.outputs).toEqual([])` asserts nothing, because the destination never connects anywhere (the test's other assertions do prove the mute). The `playing` helper returned by `setup()` is unused. `level` duplicates `gainToOut` in `test-support/audio-env.ts:25`. The doc comment "−60 dB, the floor a mute or a cut ramps to." sits on `dB`, a gain-to-decibel function, not a −60 dB constant. | Delete line 153, or replace it with what was meant: the C12 voice's gain is disconnected after its `onended`. Drop `playing`, import `gainToOut` instead of `level`, and reword the comment to "Gain to decibels." | AC-FE-02 |
### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| `git diff 4416661 ac1c465` | diff | 2 files, +76/−6: `src/app/audio/index.ts` and `visibility.test.ts`, both reviewed |
| `feat/WI-20261204-05` @ `ac1c465` | code | review checkout `/private/tmp/claude-502/s/648344628981/scratchpad/wi05-feat`, clean before and after my throwaway file |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| audit (copied from FE-5) | `python3 .../nextjs-principal-agent/scripts/audit_project.py .` | 0 | 0 findings, as FE-5 records. Not re-run: no FE code changed after that envelope, and this commit touches no dependency, config or version |
| RV-B-04 (attempt 2) closed: repro A, unchanged | throwaway `vitest run src/app/audio/zz-rv3-throwaway.test.ts` (deleted): Ready, Podium, hidden 300 s, visible; Race again at +1.5 s, Countdown 3/2/1, Racing at +5.5 s | 0 | the countdown and GO now play live: `C15:cut C1:start C1:start C1:start C3:start C4:start C6:start`, bed C4 |
| RV-B-04 (attempt 2) closed: repro B, unchanged | same file: Racing with 40 s left, hidden 300 s; Finishing at +16 ms, Verification at +1.6 s, Podium at +4.2 s | 0 | the catch-up is silent and the celebration is live: `C7:drop:catch-up ×3 C9:drop:catch-up C11:start C11:stop C12:start`; the bed at Verification is C11 |
| RV-B-01 (attempt 1) still holds: the shell-level multi-frame repro | same file: `createShell` with the real engine, `syncPage`, `createAudio` on the fake sink; seed 4602, 8 runners, 30 s; hidden from race time 20 s to 30 s with no frames; 480 frames after return, with `onFinishShown`'s 1.5 s finish beat simulated | 0 | the catch-up chimes are still dropped, and the live beats now play: `C9:drop:catch-up C5:stop C6:stop C7:drop:catch-up ×3 C11:start C11:stop C12:start`; the flow ends on Podium |
| RV-B-04 shell-level, race ends while hidden | same file: hidden from race time 20 s for 40 s | 0 | same log as the row above. Lag = min(40 s, 10 s + 3 s) = 13 s, so the window is 300 ms; the catch-up takes 2 frames. The exit rule ends the catch-up at Verification, so C11 and C12 play |
| break-it: the exit rule ends a catch-up while the engine is still catching up | read `index.ts:49`, `:157`; `flow.ts:40` to `:60`; `game.ts:102` to `:114` | 0 | held: `advance` runs only in START_COUNTDOWN and RACING. `flowFor` maps those only to Countdown, Racing, FinalStretch and Finishing, which is exactly `ADVANCING`. Any other flow (Verification, Podium, Results, Cancelled, Ready, Rules, Assembly) means the engine is idle, so ending the catch-up there drops nothing it should have kept |
| break-it: the lag bound under-estimates the engine's real lag, so the window closes early | read `index.ts:66`, `:186` to `:191`; `game.ts:239` to `:247`; `engine/clock.ts` (`remainingMs`, `stepsDue`) | 0 | held: in RACING, `atHide.remainingMs` follows the wall clock, so it is at least the race time left to simulate. In the countdown it is the full clock (`game.ts:247`), and 3000 covers the countdown. `stepsDue` caps the catch-up at step T, so the true lag is never above `min(hidden, remainingMs + 3000)` |
| break-it: a visible-then-hidden flicker with no frame resets `hiddenAt`, so the window is sized from the second spell only | same file: hidden at race time 20 s, visible and hidden again at 22 s with no frame, shown at 30 s | 0 | held: `C7:drop:catch-up ×3`, then the live C11 and C12. The window (200 ms here) gives 100 ms per 5 s of lag, against 8 to 17 ms real frames. That absorbs about a 6x under-estimate at 60 fps. `atHide` keeps the view from before the first hide, because no view ran in between |
| break-it: INV-1 after the fix | read the full diff | 0 | held: only `index.ts` changed. It reads `env.now()` and views, sends no engine command, draws nothing and reads no `Date.now`. FE-5's `pnpm test` (465/465, `inv1.test.ts` included) is green at `ac1c465` |

| RV1a-01 closed (`e9ba7a4`) | read `git show e9ba7a4`; `vitest run --root <scratch>/rv-fe-1a r2-probe.test.ts` | 0 | closed. `mixer.ts:102` now sets the crowd bus to `SWELL` when C6 starts while C5 is the music bed, and to 1 otherwise. My repro gives +3.00 dB in both orders (C3, C5, C6 and C3, C6, C5), where attempt 1 gave 0.00 dB for the first. The new test, "RV1a-01: GO straight into FinalStretch", plays C3, C5, C6 at one time and asserts +3 dB against a C4 reference; it would fail on the old line, which gave 0 dB. The condition reads the current `music`, which `stop` and `cut` set to null, so a crowd started under C4, or after C5 has ended, stays at unity. The step to `SWELL` lands at the moment the new crowd voice starts, so no level jump is heard |
| RV1a-02 closed (`a2f8a8e`) | read `git show a2f8a8e` | 0 | closed. The new test, "RV1a-02 (c): overlapping duckers", plays C4, then C7 at 1 s (ends 2.5 s) and C9 at 2 s (ends 3.2 s). It asserts −7 to −5 dB at 2.7 and 3.0 s and above −0.5 dB at 3.5 s. A regression that lifted the duck at the first ducker's end would read about −0.1 dB at 2.7 s and fail, so the test discriminates |
| mixer tests at the fix head | `pnpm exec vitest run src/app/audio/mixer.test.ts` (worktree at `4416661`) | 0 | 11/11: the 9 earlier cases plus the 2 new ones |
| audit (re-run: code changed after the FE-3 envelope) | `python3 .../nextjs-reviewer-agent/scripts/audit_project.py .` (worktree at `4416661`) | 0 | no findings; the script notes `floors.json` is 35 days old |
| break-it: the fixed swell pushes a reachable four-voice mix above −1 dBFS (the crowd now swells in GO-into-FinalStretch races too) | `vitest run ... r2-stop.test.ts`: C5 with swollen crowd, chimes 1 to 3 at 150 ms with C9 in the same sync, beds stopped at C9 as `cues.ts:68-74` does, 40 offsets | 0 | held: worst peak −4.97 dBFS, unchanged. Attempt 1's sweeps already assumed a fully swollen crowd |
| break-it: voice nodes leak across races at the fix head | `vitest run ... r2-leak.test.ts`: 50 races, `onended` fired for every ended source | 0 | held: 1,445 nodes created, 4 still connected (the permanent master, beds, crowd and shots buses) |
| break-it: overlapping duckers end early or never return, at the fix head | `vitest run ... r2-probe.test.ts`: C4 at 0, C7 at 1, C9 at 2 | 0 | held: −6.00 dB at 2.7 s, 0.00 dB at 3.5 s; now also pinned by the RV1a-02 test |
| break-it: a suspended or closed AudioContext makes the mixer misbehave | read the `e9ba7a4` diff (one line in `mixer.ts`); attempt 1's read of `mixer.ts` and `synth.ts` stands | 0 | held: the fix adds no clock or `ctx.state` read; every time is still a context time the caller passes |
### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | repros A and B play C1 ×3, C3, C11 and C12 live (rows above); `skipStep` (RV-B-02, closed in attempt 2); `cues.test.ts` |
| AC-FE-02 | met | `mixer.test.ts` 11/11 at `4416661`, exit 0. (c) now includes the overlapping-duck case (RV1a-02 closed); the C5 swell holds in either start order (RV1a-01 closed) |
| AC-FE-03 | met | unchanged since attempt 1 |
| AC-FE-04 | met | (c): the multi-frame catch-up is silent (shell-level repro, and FE's `visibility.test.ts:62` case). (b): after the catch-up, the current beds and the live C11 play (repro B). Host cues play (RV-B-03, closed in attempt 2) |
| AC-FE-05 | met | unchanged ; mixer part (RV-fe-2a): mute case in mixer.test.ts 11/11 |
| AC-FE-06 | met | (a) RV-fe-2a: audio-levels spec unchanged, offline render peak −1.86 dBFS, beds −21 to −23, duck −6.00 dB (per-bed reading of NFR-26 by ruling). (b) `e2e/audio-budget.spec.ts:24` walks `dist/`; QA-3: no audio file in dist. (c) RV-fe-3b: unchanged |
| AC-FE-07 | met | INV-1 break-it row; FE-5 `pnpm test` green |
| AC-FE-08 | met | Reviewer's qualifier: as the Brief defines it. unchanged |
| AC-FE-09 | met | unchanged |
| AC-FE-18 | met | Reviewer's qualifier: claim. unchanged |
| AC-FE-19 | met | Reviewer's qualifier: claim. FE-5: typecheck 0, test 465/465, audio e2e 13/13 at `ac1c465`; QA runs the full `pnpm e2e` on the merged branch |
| AC-DC-01 | n/a | DC lane |

### Assumptions
- The window is still a time shortcut, marked with a `shortcut:` comment at `index.ts:56` to `:64`. One limit remains. When the tab returns mid-race and the race is still running, the window outlasts the real catch-up by about 1.7% of the hidden time (about 2 s after 2 minutes away). A place chime or the C9 buzzer that falls in that stretch stays silent. Silence is the direction A-237 prefers, and the code comment names the upgrade path. I did not count it as a finding.
- `hiddenAt = hidden ? env.now() : 0` (`index.ts:82`) no longer changes the outcome, because `atHide` is `null` on a page loaded hidden, so the lag is 0 anyway. The line is harmless.
- Repros A and B drive `createAudio` with views timed as the shell would make them. The RV-B-01 repro and the race-ends-while-hidden repro run through `createShell` on the real engine. The real hidden-tab first-frame delay could not be measured (headless).
- The coordinator's note says this was the last G3 fix loop. It leaves no open S1 or S2.

### Open questions
- None

### Handoff notes for next lane
- Tier: trunk; this review covers the trunk-wiring half only. RV-B-01 to RV-B-04 are all closed; my half has no open findings.
- Read these yourself before the merge: `src/app/audio/index.ts:45` to `:66` and `:150` to `:193` (catch-up window, exit rule, visibility); `src/app/shell.ts:168` to `:175` (`skipStep`); `src/app/shell.ts:254` to `:390` and `:101` to `:108` (hints, the unlock listener, the `onSync` guard).
- QA: TC-06's `setVisibility` keeps rAF running, so the multi-frame catch-up is proven only by the Vitest cases (`visibility.test.ts:62` and `:142`), not by e2e.
