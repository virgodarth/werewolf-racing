# WI-20261204-05 test cases (audio half), Brief SB-WI-20261204-05-v3

Source: Brief v3 §5 (AC-FE-01 to 09, 18, 19, AC-DC-01), §6 cue log, §7 API sketch, §8 UI states, §9 TC-01 to TC-10, TC-17; requirements-delta v2 Story 5.2 (FR-71 to FR-77, NFR-25 to NFR-28, cue map C1 to C15). Phone half parked: no cases.
Target: production build by `vite preview` (http://127.0.0.1:4173/), Chrome 1280x720 and 1920x1080. Common data: `?seed=<fixed>`; names `names(8)` from `e2e/app-helpers.ts`; clock preset 30 s unless stated. Observables: `window.__audioLog` (§6 entries: seq, cue, action, event_at, offset_ms, start_at, ramp_end_at, reason) and `window.__audioState` (context_state, muted, bed, voices, output_latency_ms).
Mode: **A-pw** = Playwright spec drafted in `qa/specs/`; **A-vt** = Vitest owned by the FE lane (QA runs it in Part 2, does not redraft); **manual** = run by hand in Part 2.

## Brief cases

| TC | Proves (AC / story) | Preconditions, data | Steps | Expected | Mode |
|---|---|---|---|---|---|
| TC-01 | AC-FE-01, AC-FE-08 / 5.2 cues follow the flow | Sound on, unlocked (Continue on Rules); 8 runners, 30 s, seed S1 found by Node search (Q-25): FinalStretch starts, 3 cross, clock hits 0:00 with runners left | Start the race; let it run to Final results | Cue log start actions are exactly C1,C1,C1,C3,C4,C6,C5,C7,C7,C7,C9,C11,C12,C14 in order; nothing for crossings 4 to 8 or a lead change; each `start_at - event_at - offset_ms` <= 100 | A-pw `audio-flow.spec.ts` + A-vt `cues.test.ts` |
| TC-02 | AC-FE-03 / unlock | Chrome with `--autoplay-policy=user-gesture-required`, fresh load | Load; read state; Continue on Rules; read state before GO | Before gesture: `context_state` not running, no entries other than `drop/locked`, nothing queued. After Continue: `running` before GO | A-pw `audio-unlock.spec.ts` + A-vt `unlock.test.ts` |
| TC-03 | AC-FE-01, AC-FE-08 / false start, stop | Countdown at 2; then Racing | Restart countdown; later Stop race, confirm | C2 cut: ramp_end_at - event_at <= 100; no C3; next countdown C1 x3 from 3. Stop: C13 logged once, beds ramp end <= 200 ms | A-pw |
| TC-04 | AC-FE-01, AC-FE-08 / time up, skip, reset | seed S1 (time up); seed S2 (Finishing, places decided, Skip offered) | Let clock reach 0:00; separately Skip to results; then Race again from Podium | C9 once, beds stop, random place no chime; Skip: C10, no C9, beds stop; Race again: C15, silence <= 200 ms | A-pw |
| TC-05 | AC-FE-02, AC-FE-06 / one bed, ducking | FinalStretch, C5 + crowd bed; 1st crossing | Watch `__audioState` and offline render | <= 1 music bed, <= 4 voices; duck 6 +/- 1 dB within 50 ms | A-vt `mixer.test.ts` + A-pw `audio-levels.spec.ts` (render) |
| TC-06 | AC-FE-04 / hidden tab | Racing, sound on, winner will cross during hide | Emulate hidden 10 s (override `document.visibilityState`, dispatch `visibilitychange`), then visible | Suspended <= 100 ms, no cue starts while hidden; after visible no one-shot for winner (`drop/catch-up`), current beds resume | A-pw + A-vt `visibility.test.ts` |
| TC-07 | AC-FE-05 / mute | Any flow state, sound on; second run with reduced motion emulated | Press Sound toggle; reload | master at -60 dB <= 100 ms (`ramp_end_at`), `aria-pressed=false`, cross glyph; reduced motion alone does not mute; after reload `aria-pressed=true` | A-pw + A-vt `mute.test.ts` |
| TC-08 | AC-FE-07 / INV-1 | 100 seeds, 200 runners, 30 s | Run on, off, toggled, throwing audio | Identical places, crossing times, DNF, per-step hashes; `seam.test.ts` clean; `shell.test.ts` syncPage cases pass | A-vt (inv1, seam, shell) |
| TC-09 | AC-FE-06 / levels, budget | `pnpm build` done | Open `audio.html`, render all cues + busiest mix; read dist manifest | peak <= -1 dBFS; beds -24..-18 RMS; one-shots <= -12 RMS; duck OK; no audio file in dist; dynamic entry + reachable chunks (minus index.html static) <= 30 KB gzip | A-pw `audio-levels.spec.ts`, `audio-budget.spec.ts` |
| TC-10 | AC-FE-09 / not by sound alone (FR-77) | Sound muted, seed S1 | Run the race | Digits 3/2/1; at GO overlay hidden and status "Đang diễn ra"; `final-stretch` "Nước rút"; `winner-card`; `finished-count` "Đã về đích n / N"; clock 0:00 then Verification; Podium; Cancelled `role=alert`; `results-title`. Same with sound on | A-pw `audio-flow.spec.ts -g visual` |
| TC-17 | AC-FE-18, AC-FE-19 / frame rate and build | Reference MacBook Pro M4 Pro, headed Chrome, 1920x1080, `PERF=1`; 200 runners 60 s, 3 seeds | Run `app-perf.spec.ts`; then install/typecheck/test/build/e2e | each race median >= 55 fps, 1% low >= 45; report line `NFR-01: PASS`; all commands exit 0; package.json and lockfile unchanged vs main | A-pw `app-perf.spec.ts` + commands |

## Added cases

| TC | Proves | Preconditions / data | Steps | Expected | Mode |
|---|---|---|---|---|---|
| TC-Q01 | AC-FE-01(a) negative: no cue in Rules, Assembly, Ready, open stop dialog | Sound on, unlocked | Walk Rules to Ready; open and cancel stop dialog | `__audioLog` has no start entries | A-pw + A-vt |
| TC-Q02 | AC-FE-01(c), Q-17 two runners | 2 runners | Race to end | C7 for 1st and 2nd only, no C10 (Skip not offered) | A-pw |
| TC-Q03 | AC-FE-01(c) C9 not after skip/stop | seed S2; then stop | Skip; separate run Stop | no C9 in either log | A-pw |
| TC-Q04 | AC-FE-01(d) C5 replaces C4, never returns | S1 | read bed over time | `bed` goes C4 -> C5 -> null->C11; C4 never again | A-pw |
| TC-Q05 | AC-FE-01(e), Q-03 restart at GO frame | Countdown at last frame | Press Restart at GO | No C2 if flow moved to Racing; C3 plays | manual: timing at one frame not reliably reproducible |
| TC-Q06 | AC-FE-01 C15 from Cancelled, Results | Cancelled via stop; Results | New race; Race again | C15 each, all sound <= 200 ms | A-pw |
| TC-Q07 | AC-FE-02(b) 5th voice stops oldest | fake sink | 5 one-shots | voices <= 4 | A-vt |
| TC-Q08 | AC-FE-03(b) cue before gesture dropped, not queued | autoplay flag, no gesture | press nothing; later gesture | no replay of earlier cues | A-pw (in TC-02 spec) |
| TC-Q09 | AC-FE-03(a) gesture before audio chunk loads | throttle chunk request (route delay) | pointerdown early, then load | context hands over via `createAudio(ctx, muted)`, state running | A-pw |
| TC-Q10 | AC-FE-03 each gesture type (pointerdown, touchend, keydown) | fresh page x3 | one gesture each | running; no handler's behaviour changed (Q-21: Esc in stop dialog still closes) | A-pw (pointer, key); touch manual: no touch device |
| TC-Q11 | AC-FE-03 / Q-12 `AudioContext` missing | `addInitScript` delete `window.AudioContext` | run to Racing; toggle sound | nothing throws (no pageerror), toggle toggles, log only drops | A-pw |
| TC-Q12 | AC-FE-05 mute before chunk loads | delay chunk; press mute first | then gesture, race | context starts muted (`muted=true`), no sound | A-pw |
| TC-Q13 | AC-FE-05(a) unmute restores beds, no missed one-shots; Q-02 mute in same sync as one-shot | Racing | mute, winner crosses, unmute | beds back; no replay of the muted one-shot | A-pw |
| TC-Q14 | AC-FE-05(d) glyph shape not colour | toggle on/off | screenshot + inspect SVG/glyph differs | shape differs; `aria-label` unchanged | A-pw (compare glyph markup) + manual visual |
| TC-Q15 | AC-FE-04 hidden during Verification, visible at Podium (Q-16) | S1 | hide in Verification, show at Podium | no C12 late; no bed | A-pw |
| TC-Q16 | AC-FE-04 hidden + muted then visible | | | stays silent | A-vt |
| TC-Q17 | AC-FE-06(a) boundaries | audio.html | each cue | numbers within limits at both bounds; report values | A-pw |
| TC-Q18 | AC-FE-06(b) dist has no audio file | build | list dist | none of listed extensions | A-pw |
| TC-Q19 | AC-FE-06(c) audio chunk lazy, not in initial load | load `/` | network list | audio chunk requested only after load via dynamic import; not an index.html static import | A-pw |
| TC-Q20 | AC-FE-07(d) log carries no names/roles | race with names containing `Người chạy` | stringify log | no runner name or role string | A-pw |
| TC-Q21 | AC-FE-07(e) throwing `update` leaves screens updated | A-vt shell.test | tick/apply/sync | dataset set; throw logged | A-vt |
| TC-Q22 | AC-FE-08(e) outputLatency in report | race | read `__audioState.output_latency_ms` | value written to run report, not asserted | A-pw (annotation) |
| TC-Q23 | AC-FE-09 1920x1080 and 1280x720, vi and en | TC-10 | repeat | same twins | A-pw |
| TC-Q24 | AC-FE-19(b) no storage/request added | race | check `localStorage.length`, `sessionStorage.length`, URL unchanged, no non-asset request | zero / unchanged | A-pw |
| TC-Q25 | AC-DC-01 README | README.md | run the three AC-DC-01 commands | `## Sound` exists; every "official" line is "unofficial"; doc_audit passes; mentions unlock, mute, audio.html, PERF=1 | manual: shell checks |
| TC-Q26 | NFR-26 audible clipping, RK-18 | event laptop, room speakers | rehearsal race | no clipping heard, all cues in order, Virgo's verdict | manual: needs ears and speakers (launch check DRV-02) |
| TC-Q27 | Existing sound-toggle cases (`app-setup`, `app-qa`) still pass after glyph change | | `pnpm e2e` | green | A-pw (existing) |
| TC-Q28 | Reload starts with sound on (FR-74) | muted then reload | | `aria-pressed=true`, `muted=false` | in TC-07 spec |

## Gaps (to the user)

1. **Section 8 gives no test ID for the sound toggle**; specs use `getByRole('button',{name:/^(Âm thanh|Sound)$/})` (strings.ts). Confirm.
2. **No contract for `audio.html` output** (how peak/RMS/duck are published, e.g. `window.__audioLevels`). The levels spec draft assumes `window.__audioLevels = { cues: {C1:{peak,rms,kind}...}, mix:{peak}, duck:{db,ms} }`; needs FE confirmation.
3. **No way to force a hidden tab or the seed S1/S2 in the Brief.** Seeds are found by FE in T-FE-06 (Q-25); specs carry placeholders `SEED_S1`, `SEED_S2`. TC-04 needs a seed where Skip is offered with places decided, not named in the Brief.
4. **AC-FE-02(c) timing (duck in 50 ms)** is only checkable offline; the log has no duck entries. Live ducking is not observable in Chrome.
5. **AC-FE-08(b)** "next countdown ticks from 3" and AC-FE-08 offsets rely on log actions `cut`, `start`, `stop`; a "ramp" for mute is `ramp_end_at` only; action names for a mute are not given.
6. **AC-FE-05(a) -60 dB** is read from `ramp_end_at`, not the real gain; a real sink read is not exposed.
7. **AC-FE-09** "exactly as with sound on": no definition of the comparison (assumed same visible text and test IDs).
8. **AC-FE-18** asks for headed GPU Chrome; the QA environment brief says 1280x720 and 1920x1080 only for TC-01 to 10. Confirm that TC-17 runs on the reference Mac only, and that `NFR-01` cannot be proven in headless.
9. **Touch unlock (`touchend`)** cannot be exercised without a touch device; emulated touch only (TC-Q10).
10. **Story 5.2 "Overlays do not change the sound"** (Top 10 sheet, search panel) is phone-parked: no case.
11. **Cue C2 vs C15 ramp** (100 vs 200 ms) mentioned in AC-FE-02(d) but log field for which cue is the cut is the `cue` id, fine; no gap beyond (5).
12. TC-17 asks "package.json and lockfile unchanged" against `main`; Part 2 uses `git diff main`.
