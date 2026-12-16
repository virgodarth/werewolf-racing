# SB-WI-20261204-05-v3: Solution brief

## 1. Header

**In one line:** the race gets a sound at every race moment, synthesised in code by one `src/app/audio/` module that the shell feeds once per sync; phone and tablet layouts are parked for a later design step and Brief version.
**Decision:** synthesise every cue with the Web Audio API in one `src/app/audio/` module that reads flow states and snapshots only (ADR-006). No files, no licence, no new dependency. The race is identical with sound on, off or toggled (INV-1).
**Changes in version 3** (v2 was accepted by Virgo on 2026-12-15 and is kept as `solution-brief.v2.md`; v1 as `solution-brief.v1.md`):

- **Audio only.** Virgo's word after the v2 re-check, relayed by the parent session on 2026-12-15: "Audio now, phones later". The re-check (`recheck-2026-12-15.md`) found that v2's layout half does not hold against `main` at `c5d02c5`: every screen is one fixed 1280x720 stage scaled by `fitStage` (`src/app/dom.ts`), the race screen's HTML lives in `src/arena/overlay.ts`, which v2 never names, and `setDeviceClass` has no defined geometry. It found the audio half unaffected.
- **Parked with the phone half:** phone and tablet layouts, the iPhone frame rate (NFR-02) and the design-spec errata wait for a later design step and a new version of this Brief; §12 "Parked with the phone half" lists every parked ID.
- **Kept with their v2 IDs:** AC-FE-01 to AC-FE-09, AC-FE-18 (v2's part (a), the desktop run), AC-FE-19, AC-DC-01 (Sound only); T-FE-01 to T-FE-07, T-FE-16, T-FE-17, T-DC-01; TC-01 to TC-10, TC-17.
- **Re-checked against the code on `main` at `c5d02c5`:** ten departures from v2, each a dated assumption, A-360 to A-369 (§12). The largest: the shell's existing `onSync` hook is unguarded, so `createShell` gains a guard around it (A-361); the countdown digit and the host command live in `startApp`, not in `createShell`, so the cue view is assembled there (A-362); the sound glyph is a text "♪" with no callback (A-365).

**Decisions for Virgo before G0** (§12):

- Blocking: **1** accept v3 at G0 (yes). Its audio-only scope follows Virgo's settled "Audio now, phones later".
- Non-blocking: **2** accept A-360 to A-369 (yes).

**Risk tier:** trunk (it edits the app shell every screen runs through (`shell.ts`), the shared toggle element (`toggles.ts`) and the build configuration (`vite.config.ts`); there is no flag, so it is undone only by a revert; five trunk paths in §10)
**Why no flag:** the repository has no flag client, and the host's mute toggle silences sound at runtime within 100 ms. Kill switch: revert, rebuild, push to `gh-pages`, a few minutes.
**Scope:** audio cues, the mixer, the unlock, mute and the hidden tab, and a desktop frame-rate check with sound on. Not phone or tablet layouts (parked), not pace-to-clock (built in WI-20261210-01, Story 6.5).
**Targets:** §4, DRV-01 to DRV-04, DRV-06, DRV-07. Terms, sources and the key to IDs are at the end of §12.
**Brief:** SB-WI-20261204-05-v3
**Work item:** WI-20261204-05
**Type:** feature
**Version:** 3
**Status:** accepted
**Readiness:** RR-WI-20261204-05-r1 (READY-WITH-ASSUMPTIONS); the v3 items are carried by A-360 to A-369
**ADR:** ADR-006 (proposed: OPT-1, Web Audio synthesis in code); unchanged by v3
**Analysis record:** AR-WI-20261204-05, kept in ADR-006 section "Evaluation" (no separate file, as ADR-002 to ADR-005)
**Date:** 2026-12-15

## 2. Goal

The room hears a cue at every race moment, the host can mute it, and the race is identical whether sound is on, off or toggled.

**Done when:** every AC in §5 is met on the merged head; `pnpm install --frozen-lockfile`, `pnpm typecheck`, `pnpm test`, `pnpm build` and `pnpm e2e` exit 0, WI-20261210-01's `race-layout.spec.ts` included; the frame-rate report states NFR-01 with sound on; Virgo approves G4. Launch (G5) follows a deployment and one rehearsal race with sound through the room's speakers. WI-20261204-05 stays open after this merge for the parked phone half (FAQ Q-23).

**Order:** WI-20261210-01 is merged (`c5d02c5`). A-303's re-check ran on 2026-12-15 (`recheck-2026-12-15.md`) and this version re-reads the audio half against that commit (A-360 to A-369). T-FE-01 may start at G0.
**Sound never changes the race (INV-1):** over 100 seeded 200-runner races run with sound on, off and toggled, places, crossing times, DNF lists and per-step position hashes are identical, and the audio source holds no `Math.random`, `crypto`, `Date.now` or engine command (AC-FE-07).
**Assumptions to confirm:** accepting v3 accepts A-360 to A-369 (decision 2). A-300 to A-319 stand as accepted at G0 on 2026-12-11 where they concern audio; the layout ones are parked (§12). To decline one, name it.

**Out of scope:**

- phone and tablet layouts, the leader row, the search panel, the ID line, wake lock, rotation, iPhone specifics, NFR-02 on an iPhone (parked; a later design step and Brief version);
- pace-to-clock, effects and celebrations (WI-20261210-01, Story 6.5);
- recorded or licensed music, stock sounds, voice (NG-09, unless Q-26 picks files: then a new Brief version);
- a volume slider, a per-cue mixer, sound settings kept between sessions (NG-12);
- approving steering SR-5 (parked with phones); deploying and pushing (Virgo's own steps).

## 3. Chosen approach

1. **Pure cue map** (T-FE-01). `cueView` builds the view from one snapshot, flow, countdown digit and host command; `cueActions(prev, next)` turns two views into start, stop, cut or drop actions per the delta's C1 to C15.
2. **Mixer and recipes** (T-FE-02, T-FE-03). The mixer against an injected sink, tested with a fake in Node; the fifteen recipes rendered offline in `audio.html` for levels.
3. **Facade and shell wiring** (T-FE-04, T-FE-05). `createAudio` owns unlock, hidden tab, mute and the cue log; the shell's one unlock listener creates the context; `startApp`'s `onSync` callback assembles the view and calls the module, and `createShell` guards that callback (A-361, A-362); the toggle gains a sound callback (A-365). INV-1 is proven before the browser specs.
4. **Proof** (T-FE-06, T-FE-07, T-FE-16, T-FE-17). Unlock, flow, latency and twin specs in Chrome; the byte budget; the desktop frame rate with sound on; the whole suite.
5. **Seams kept.** The audio module imports only `src/engine/index.ts` types and sends no command (R-004); the arena still calls only `advance` and `snapshot`; Phaser stays `noAudio` (`src/arena/arena.ts:316`, A-234). No package is added.

**Figure: one sync feeds the screens, the arena and the audio module; nothing flows back to the engine**

```mermaid
flowchart LR
    subgraph ENG["src/engine (unchanged)"]
        G["Game: snapshot, events"]
    end
    subgraph APP["src/app"]
        SH["shell.ts createShell: sync, flow"]
        SA["shell.ts startApp: onSync callback, act handlers, unlock listener"]
        AU["audio/: cueView, cueActions, mixer, synth, cue log"]
        TG["toggles.ts: sound button"]
    end
    subgraph ARN["src/arena (unchanged)"]
        AR["arena.ts: noAudio"]
    end
    G -->|"snapshot, events"| SH
    SH -->|"onSync(snap, flow)"| SA
    SA -->|"view: flow, digit, finishedCount, remainingMs, runners, command"| AU
    TG -->|"onSound(on)"| AU
    SH --> AR
    AR -->|"advance, snapshot only"| G
    AU -.->|"never"| G
```

## 4. Drivers

| ID | Scenario | Measure |
|---|---|---|
| DRV-01 | INV-1 over seeded races (BR-11, NFR-28) | 0 differences over 100 seeds × 3 sound modes; 0 forbidden tokens in `src/app/audio/**` |
| DRV-02 | A race from Countdown to Final results with sound on (FR-71 to FR-77) | every cue of TC-01 logged in order; 0 cues for crossings 4 to N or lead changes |
| DRV-03 | Bytes (NFR-25, R-011) | 0 audio files in `dist/`; audio payload (dynamic entry plus its static imports) ≤ 30 KB gzipped |
| DRV-04 | Levels and latency (NFR-26, NFR-27) | peak ≤ −1 dBFS; beds −24 to −18 dBFS RMS; one-shots ≤ −12 dBFS RMS; duck 6 ± 1 dB within 50 ms; `startAt − eventAt − offset` ≤ 100 ms |
| DRV-06 | Desktop frame rate with sound (NFR-01) | MacBook Pro M4 Pro, Chrome, 1920x1080, 200 runners, sound on: median ≥ 55 fps, 1% low ≥ 45 fps |
| DRV-07 | Cost of change | 0 new dependencies; `package.json` and `pnpm-lock.yaml` unchanged |

## 5. Lane split

| Lane | Skill | Scope in this WI | Acceptance criteria | Depends on | Artifacts expected |
|---|---|---|---|---|---|
| DB | dba-agent | not applicable: no database; nothing persisted, sound settings included (NG-12, R-016) | - | - | - |
| WF | camunda-senior-agent | not applicable: D19 and D20 are analysis models; no process engine | - | - | - |
| BE | backend-principal-agent | not applicable: no server; a static site on GitHub Pages | - | - | - |
| FE | nextjs-principal-agent, the TypeScript lane as in WI-01 to WI-20261210-01 (A-46) | new `src/app/audio/**` (with `test-support/fake-audio.ts`, A-360), `src/app/shell.ts`, `src/app/toggles.ts`, `src/app/seam.test.ts`, `src/app/shell.test.ts`, new `audio.html`, `vite.config.ts` (one build input, the manifest), new `e2e/audio-*.spec.ts` and `e2e/app-perf.spec.ts`, the existing sound-toggle cases in `e2e/app-setup.spec.ts` and `e2e/app-qa.spec.ts` (only if the glyph change needs it), `docs/delivery/WI-20261204-05/spike/` | AC-FE-01 to AC-FE-09, AC-FE-18, AC-FE-19 | G0 | code, tests, `spike/frame-rate-sound.md`, `audit_project.py` report |
| MO | mobile-principal-agent | not applicable: no native app, no store build (NG-11); phone layouts are parked | - | - | - |
| RV | nextjs-reviewer-agent (RV-fe) + engineering:code-review (RV-cr) + playwright-qa-agent (RV-qa, the e2e specs) | the diff with break-it passes (trunk): a call into the engine, a shared random stream, `Date.now`, a one-shot replayed after a hidden tab, a cue before the unlock that plays later, a name in the cue log, an audio throw that skips a screen update, a hint set for a command that was refused, an unlock listener that changes another handler's behaviour | each reviewer PASS; no open S1 or S2; at least three `break-it:` rows per code reviewer | FE | one review envelope per reviewer |
| QA | playwright-qa-agent | TC-01 to TC-10 and TC-17 on the production build served by `vite preview` on this Mac, Chrome at 1280x720 and 1920x1080 | all TC pass | G3 | run report, JUnit, traces |
| DC | technical-writer-agent | `README.md` section "Sound" | AC-DC-01 | G3 | doc diff, doc_audit report |

**Acceptance criteria:**

| AC | Statement | Check |
|---|---|---|
| AC-FE-01 | Cue map (FR-71, C1 to C15, A-235, A-307, A-362, A-363, A-367): (a) `cueActions(prev, next)` over two `cueView` results (flow, countdown digit, `finishedCount`, `remainingMs`, runner count, last host command) returns the action the delta §2.1 names for each row C1 to C15, and none for Rules, Assembly, Ready, the open stop dialog, crossings 4 to N and a lead change; (b) C7 plays once per rise of `finishedCount` through 1 to P with that ordinal's chime, 150 ms apart within one sync (A-368); (c) C9 fires once, in the view where the previous flow is Racing, FinalStretch or Finishing, `remainingMs` ≤ 0, `finishedCount` < runners and the hint is neither `stop` nor `skip`, whether or not places are left open; it never fires after Skip or a stop (A-367); a random place gets no chime; (d) C5 replaces C4 for the rest of the race; (e) C2 needs the `restartCountdown` hint and a flow change Countdown → Ready; C10 needs the `skip` hint; C13 needs the `stop` hint and a flow change to Cancelled; C15 is a flow change from Podium, Results or Cancelled to Ready, Rules or Assembly with the `raceAgain` or `newRace` hint | `pnpm exec vitest run src/app/audio/cues.test.ts` |
| AC-FE-02 | Mixer (FR-76, NFR-26 rules, A-236, A-360): (a) at most one music bed (C4, C5 or C11) plus the crowd bed; (b) at most 4 one-shot voices, a fifth stops the oldest; (c) beds duck by 6 dB within 50 ms while C3, C7, C9, C12 or C13 plays and return after; (d) a cut (C2, C13, C15) ramps beds to −60 dB in ≤ 100 ms (200 ms for C13, C15); (e) proven against the fake sink in `src/app/audio/test-support/fake-audio.ts` | `pnpm exec vitest run src/app/audio/mixer.test.ts` |
| AC-FE-03 | Unlock (FR-72, A-231, A-300): (a) one `AudioContext` for the page, created or resumed on the first `pointerdown`, `touchend` or `keydown` by a capture-phase passive listener that `startApp` adds to `document`, so a gesture before the audio chunk has loaded still unlocks; the shell hands the context over at creation (`createAudio(ctx, muted)`) when the gesture came first, or by `attach(ctx)` when the chunk came first; a mute pressed before the chunk loads is held by the toggle and passed as `muted`; (b) a cue before it is dropped, not queued; (c) in Chrome launched with `--autoplay-policy=user-gesture-required`, the context is not `running` before a gesture and is `running` before GO after Continue on the Rules card (`src/app/screens/rules.ts:42`, shown at every load by default, `src/app/options.ts`) | `pnpm exec vitest run src/app/audio/unlock.test.ts && pnpm exec playwright test e2e/audio-unlock.spec.ts` |
| AC-FE-04 | Hidden tab (FR-73, A-237, A-306): (a) on `visibilitychange` to hidden the context suspends within 100 ms and no cue starts; (b) on visible it resumes the current flow state's beds only; (c) the first view after visible plays no one-shot, so the catch-up's events (winner, places, FINISHED) are silent | `pnpm exec vitest run src/app/audio/visibility.test.ts && pnpm exec playwright test e2e/audio-flow.spec.ts -g hidden` |
| AC-FE-05 | Mute (FR-74, FR-75, A-274, A-365): (a) toggling off ramps the master to −60 dB in ≤ 100 ms and sets `aria-pressed="false"`; on restores the current state's beds, no missed one-shots; (b) the pressed state lives in memory only; a reload starts with sound on; (c) `prefers-reduced-motion: reduce` does not mute; (d) the built "♪" glyph is replaced: on shows a speaker with waves, off a speaker with a cross, a shape change, not colour alone (design spec v2, Sound row) | `pnpm exec vitest run src/app/audio/mute.test.ts && pnpm exec playwright test e2e/audio-flow.spec.ts -g mute` |
| AC-FE-06 | Levels and budget (NFR-25, NFR-26, A-301, A-308): (a) `audio.html` renders each cue and the busiest permitted mix with an `OfflineAudioContext` and publishes peak and RMS; master peak ≤ −1 dBFS, beds −24 to −18 dBFS RMS, one-shots ≤ −12 dBFS RMS, duck 6 ± 1 dB within 50 ms; (b) `dist/` holds no `.mp3`, `.ogg`, `.wav`, `.m4a`, `.aac`, `.flac`, `.opus` or `.webm`; (c) the shell loads the audio module by dynamic `import()`; the budget spec reads `dist/.vite/manifest.json` (`build.manifest: true`), never a guessed file name, takes the entry `src/app/audio/index.ts` (`isDynamicEntry`) plus every chunk reachable through its `imports`, leaves out chunks that `index.html`'s own static imports already reach, and the gzipped sum is ≤ 30 KB (A-369); the audio module imports engine types with `import type` only, so no engine runtime enters that sum | `pnpm build && pnpm exec playwright test e2e/audio-levels.spec.ts e2e/audio-budget.spec.ts` |
| AC-FE-07 | INV-1 (BR-11, NFR-28, R-001, R-003, R-004, A-246, A-361, A-362): (a) for 100 seeds, a 200-runner race at the 30 s preset driven through `createShell` at fixed `nowMs` steps, whose `onSync` builds `cueView` and calls the real audio module on a fake sink, run with sound on, off and toggled at seeded test times, and with an audio module whose `update` throws on every call, gives identical places, crossing times, DNF lists and a hash of every step's positions; (b) `seam.test.ts` finds in `src/app/audio/**` (shipped files) no `Math.random`, `crypto`, `Date.now`, `advance(`, `restart(`, `stopRace(`, `skipToResults(` and no import of an engine path other than `src/engine/index.ts`; (c) crowd noise comes from the module's fixed generator; (d) cue-log entries carry only the fields of §6; (e) `syncPage` sets `ctx.flow`, `root.dataset.state` and `root.dataset.flow` first and calls `update` last inside its own `try`: with an `update` that throws, all three are still set for that sync and the throw is logged; and `createShell` calls `opts.onSync` inside a `try`, so a throwing callback leaves the screen update of that sync done through `tick()`, `apply()` and the public `sync()` (`shell.test.ts` cases) | `pnpm exec vitest run src/app/audio/inv1.test.ts src/app/seam.test.ts src/app/shell.test.ts` |
| AC-FE-08 | Latency and cuts (NFR-27, A-302, A-368): over a seeded 8-runner race at the 30 s preset in Chrome: (a) every logged cue has `startAt − eventAt − offset` ≤ 100 ms, where `offset` is the chime's planned 150 ms stagger and 0 for every other cue; (b) Restart countdown at 2 cuts ticks in ≤ 100 ms, plays no C3, and the next countdown ticks from 3; (c) a confirmed stop cuts beds in ≤ 200 ms and logs C13 once; (d) Race again or New race from the Podium silences all in ≤ 200 ms; (e) `outputLatency` is written to the run report, not asserted | `pnpm exec playwright test e2e/audio-flow.spec.ts` |
| AC-FE-09 | Not by sound alone (FR-77, A-364): with sound muted, each cued event shows its visual twin of the design's FR-77 table as built, exactly as with sound on: the countdown digits; at GO the overlay ends and the status reads "Đang diễn ra"; the `final-stretch` "Nước rút" panel; the `winner-card` for a finish; the `finished-count` "Đã về đích n / N"; the clock at 0:00 then Verification; the Podium; the Cancelled notice with `role="alert"`; the Final results title | `pnpm exec playwright test e2e/audio-flow.spec.ts -g visual` |
| AC-FE-18 | Frame rate with sound, desktop (NFR-01, A-316, A-319, A-366): `e2e/app-perf.spec.ts`, run with `PERF=1` in headed Chrome with the GPU on the reference MacBook Pro M4 Pro at 1920x1080, plays 3 seeded 200-runner races at the 60 s preset in the app page with sound on, samples frames with a test-only `requestAnimationFrame` counter, and fails unless each race's median is ≥ 55 fps and 1% low ≥ 45 fps; it writes the numbers and the line `NFR-01: PASS` or `NFR-01: FAIL` to `spike/frame-rate-sound.md`; without `PERF=1` it is skipped, so `pnpm e2e` stays device-independent | `PERF=1 pnpm exec playwright test e2e/app-perf.spec.ts && grep -qF 'NFR-01: PASS' docs/delivery/WI-20261204-05/spike/frame-rate-sound.md` |
| AC-FE-19 | Build and seams (R-004, R-015, R-016, DRV-07): (a) `package.json` and `pnpm-lock.yaml` unchanged; (b) no `localStorage`, `sessionStorage` or request added under `src/app/` (the existing `seam.test.ts` guards); (c) `pnpm install --frozen-lockfile`, `pnpm typecheck`, `pnpm test`, `pnpm build` and `pnpm e2e` exit 0 | `git diff --exit-code main -- package.json pnpm-lock.yaml && pnpm install --frozen-lockfile && pnpm typecheck && pnpm test && pnpm build && pnpm e2e` |
| AC-DC-01 | `README.md` gains "Sound": what plays when, the first-tap unlock, mute, synthesised and original cues, how to render levels with `audio.html`, how to run the frame-rate check with `PERF=1`; nothing calls a role official | `python3 <technical-writer-agent>/scripts/doc_audit.py README.md && grep -qx '## Sound' README.md && test "$(grep -ci official README.md)" = "$(grep -ci unofficial README.md)"` (every line that says official says unofficial) |

**Tasks:**

Build order. T-FE-05 proves INV-1 before the browser specs. T-DC-01 runs after G3. Each task commits on its own with its ID.

| Task | Lane | AC | Files or area | Proving command |
|---|---|---|---|---|
| T-FE-01 | FE | AC-FE-01 | `src/app/audio/cues.ts` (`cueView`, `cueActions`), `cues.test.ts` | `pnpm exec vitest run src/app/audio/cues.test.ts` |
| T-FE-02 | FE | AC-FE-02 | `src/app/audio/mixer.ts`, `src/app/audio/test-support/fake-audio.ts`, `mixer.test.ts` | `pnpm exec vitest run src/app/audio/mixer.test.ts` |
| T-FE-03 | FE | AC-FE-06 | `src/app/audio/synth.ts` (fifteen recipes, fixed noise generator, provenance note), `audio.html`, `src/app/audio/harness.ts`, `vite.config.ts` (`rolldownOptions.input.audio`, `build.manifest: true`), `e2e/audio-levels.spec.ts` | `pnpm exec playwright test e2e/audio-levels.spec.ts` |
| T-FE-04 | FE | AC-FE-03, AC-FE-04, AC-FE-05 | `src/app/audio/index.ts` (`createAudio`: context hand-over, visibility, mute, cue log; publishes `window.__audioLog` and `window.__audioState` read-only, §6), `src/app/toggles.ts` (optional `onSound` callback, so `shell.ts:294` still compiles until T-FE-05; speaker glyphs; the existing `e2e/app-setup.spec.ts` and `e2e/app-qa.spec.ts` sound-toggle cases must still pass, proved at T-FE-17's `pnpm e2e`), `unlock.test.ts`, `visibility.test.ts`, `mute.test.ts` | `pnpm exec vitest run src/app/audio` |
| T-FE-05 | FE | AC-FE-07 | `src/app/shell.ts` (`createShell`: a `try` around `opts.onSync`; exported `syncPage`: dataset and `ctx.flow` first, then `update` last in its own `try`; `startApp`: unlock listener, dynamic import and context hand-over, `syncPage` as the `onSync` callback, command hints in the `act` handlers, `createToggles` call), `src/app/audio/inv1.test.ts`, `src/app/seam.test.ts` (audio guards), `src/app/shell.test.ts` (throwing `onSync`; throwing `update` leaves the dataset and `ctx.flow` set) | `pnpm exec vitest run src/app/audio/inv1.test.ts src/app/seam.test.ts src/app/shell.test.ts` |
| T-FE-06 | FE | AC-FE-03, AC-FE-04, AC-FE-05, AC-FE-08, AC-FE-09 | `e2e/audio-unlock.spec.ts` (reads the context state from `window.__audioState`, published by T-FE-04), `e2e/audio-flow.spec.ts` (per-file `launchOptions` with the autoplay flag, FAQ Q-24) | `pnpm exec playwright test e2e/audio-unlock.spec.ts e2e/audio-flow.spec.ts` |
| T-FE-07 | FE | AC-FE-06 | `e2e/audio-budget.spec.ts` (Node-side: reads the manifest, sums the gzipped dynamic entry and its static imports per AC-FE-06 c, walks `dist/` for audio files) | `pnpm build && pnpm exec playwright test e2e/audio-budget.spec.ts` |
| T-FE-16 | FE | AC-FE-18 | new `e2e/app-perf.spec.ts` (skipped without `PERF=1`), `docs/delivery/WI-20261204-05/spike/frame-rate-sound.md` | `PERF=1 pnpm exec playwright test e2e/app-perf.spec.ts && grep -qF 'NFR-01: PASS' docs/delivery/WI-20261204-05/spike/frame-rate-sound.md` |
| T-FE-17 | FE | AC-FE-19 | the whole suite; `playwright.config.ts` timeouts only if a spec needs them | `git diff --exit-code main -- package.json pnpm-lock.yaml && pnpm install --frozen-lockfile && pnpm typecheck && pnpm test && pnpm build && pnpm e2e` |
| T-DC-01 | DC | AC-DC-01 | `README.md` section "Sound" | `python3 <technical-writer-agent>/scripts/doc_audit.py README.md && grep -qx '## Sound' README.md` |

## 6. Data delta

**Migration intent:** none: nothing is stored. The cue log and the mute state live in memory for one page load (NG-12, R-016).

```dbml
// In memory only; published read-only as window.__audioLog for the e2e specs
Table cue_log_entry {
  seq int [pk, note: 'order of logging']
  cue varchar [not null, note: 'C1 to C15']
  action varchar [not null, note: 'start | stop | cut | drop']
  event_at double [not null, note: 'performance.now() of the sync that shows the event']
  offset_ms double [not null, note: 'planned stagger: 150 x k for the k-th chime of one sync, else 0 (A-368)']
  start_at double [note: 'performance.now() when the source started or the ramp began; null for drop']
  ramp_end_at double [note: 'when a mute or cut reaches -60 dB']
  reason varchar [note: 'drop reason: locked | hidden | catch-up; no participant data, R-016']
}

// Published read-only as window.__audioState for the unlock spec
Table audio_state {
  context_state varchar [note: 'none | suspended | running']
  muted boolean [not null, note: 'false at every load (FR-74)']
  bed varchar [note: 'C4 | C5 | C11 | null']
  voices int [note: '0 to 4 one-shots playing']
  output_latency_ms double [note: 'reported only (A-302)']
}
```

### Process delta

not applicable

## 7. API sketch

Modules, not HTTP: Method = function, Path = module, Errors = how a failure shows.

| Method | Path | Request | Response | Errors |
|---|---|---|---|---|
| `cueView(snap, flow, digit, command)` | `src/app/audio/cues.ts` (pure) | a `Snapshot`, a `Flow` (`src/app/flow.ts`), `countdownDigit(...)` or null, a hint `restartCountdown`, `stop`, `skip`, `raceAgain`, `newRace` or null | `{ flow, digit, finishedCount, remainingMs, runners, command }` | none |
| `cueActions(prev, next)` | `src/app/audio/cues.ts` (pure) | two views | cue actions with offsets | none |
| `createAudio(ctx, muted)` | `src/app/audio/index.ts`, loaded by dynamic `import()` | the page's `AudioContext` if a gesture already created it, else null; the toggle's current mute state | `{ update(view), attach(ctx), setMuted(on), log }` | until a context is attached every cue is dropped as `locked`; a failing context leaves the instance silent; nothing throws into the shell (A-315) |
| `attach(ctx)` | audio instance | the context the unlock listener created after the chunk loaded | cues play from the next view | none |
| `update(view)` | audio instance | the view built in `startApp`'s `onSync` callback after each sync | plays, cuts or drops cues | a throw is caught by `syncPage`'s own `try`, after the dataset and `ctx.flow` are set (A-361) |
| `createToggles(lang, onLang, onSound?)` (changed) | `src/app/toggles.ts` | optional `onSound(on: boolean)` added | the toggles element, sound pressed at load | none |
| `onSync(snap, flow)` (existing option, now guarded) | `createShell`, `src/app/shell.ts:92` | - | called once per sync before the screens update (`shell.ts:101`) | a throw is logged and the sync goes on (A-361) |

## 8. UI states

**Design:** `docs/discovery/werewolf-chase/design/wi-20261204-05/design-spec.md` version 2 (accepted by Virgo 2026-12-15), the Sound row of its toggle table and its FR-77 table of visual twins only. Its phone and tablet screens are parked with the layout half. Desktop screens stay as design v3 and WI-20261210-01 built them.

| Screen or component | Loading | Empty | Error | Success |
|---|---|---|---|---|
| Sound toggle | silent until the first gesture; no "locked" state shown (A-274) | - | no `AudioContext`: the toggle still works and nothing plays | speaker with waves, `aria-pressed="true"`; off: speaker with a cross, `aria-pressed="false"` |
| Visual twins (FR-77) | as built | as built | as built | unchanged by sound: digits, status "Đang diễn ra" at GO, "Nước rút", winner card, "Đã về đích n / N", Verification, Podium, Cancelled `role="alert"`, Final results |

## 9. Test cases

TC-01 covers: AC-FE-01, AC-FE-08

```gherkin
Scenario: Cues follow the flow
  Given sound on and unlocked, and an 8-runner race at the 30 s preset on the seed the spec fixes, chosen so that FinalStretch starts, three runners cross and the clock reaches 0:00 with runners still running
  When the race runs from Countdown to Final results
  Then the cue log's start actions are exactly C1, C1, C1, C3, C4, C6, C5, C7, C7, C7, C9, C11, C12, C14, in that order
  And no cue is logged for crossings 4 to 8 or a lead change
  And every logged cue started within 100 ms of its event plus its planned offset
```

TC-02 covers: AC-FE-03

```gherkin
Scenario: Locked until the first gesture
  Given Chrome launched with --autoplay-policy=user-gesture-required and a fresh page load
  When no gesture has been made
  Then the audio context is not running and no cue is queued
  And after Continue on the Rules card the context is running before GO
```

TC-03 covers: AC-FE-01, AC-FE-08

```gherkin
Scenario: False start and stop
  Given Countdown at 2
  When the host selects Restart countdown
  Then the ticks are cut within 100 ms, no GO plays, and the next countdown ticks from 3
  And given Racing, when the host confirms Stop race, the beds are cut within 200 ms and C13 is logged once
```

TC-04 covers: AC-FE-01, AC-FE-08

```gherkin
Scenario: Time up, skip and reset
  Given Racing with runners still running when the clock reaches 0:00
  Then C9 is logged once, the beds stop, and a randomly filled place gets no chime
  And given Finishing with places decided, when the host selects Skip to results, C10 is logged, C9 is not, and the beds stop
  And given the Podium, when the host selects Race again, all sound stops within 200 ms
```

TC-05 covers: AC-FE-02, AC-FE-06

```gherkin
Scenario: One bed and ducking
  Given FinalStretch with its music bed and the crowd bed playing
  When the 1st crossing plays C7
  Then at most one music bed and at most 4 one-shot voices play
  And the beds are 6 ± 1 dB lower during C7 within 50 ms
```

TC-06 covers: AC-FE-04

```gherkin
Scenario: Hidden tab
  Given Racing with sound on
  When the tab is hidden for 10 s, during which the winner crosses, and shown again
  Then nothing plays while hidden, no one-shot plays for the winner, and the current state's beds resume
```

TC-07 covers: AC-FE-05

```gherkin
Scenario: Mute
  Given any flow state with sound on
  When the host toggles sound off
  Then the master reaches -60 dB within 100 ms, aria-pressed is "false" and the glyph is the speaker with a cross
  And with reduced motion emulated the toggle alone decides
  And after a reload aria-pressed is "true"
```

TC-08 covers: AC-FE-07

```gherkin
Scenario: Sound never changes the race (INV-1)
  Given 100 seeds and 200 runners at the 30 s preset
  When each race runs with sound on, with sound off, with sound toggled at seeded times, and with an audio module that throws on every call
  Then places, crossing times, DNF lists and per-step position hashes are identical
  And the audio source has no Math.random, crypto, Date.now, engine command or engine path other than index.ts
```

TC-09 covers: AC-FE-06

```gherkin
Scenario: Levels and budget
  Given audio.html rendering every cue and the busiest mix offline
  Then the master peak is at most -1 dBFS, beds are -24 to -18 dBFS RMS and one-shots at most -12 dBFS RMS
  And the production build holds no audio file, and the audio payload (dynamic entry plus its static imports) is at most 30 KB gzipped
```

TC-10 covers: AC-FE-09

```gherkin
Scenario: Not by sound alone
  Given sound muted
  When each cued event occurs
  Then its visual twin shows exactly as with sound on
```

TC-17 covers: AC-FE-18, AC-FE-19

```gherkin
Scenario: Frame rate with sound and the build
  Given the MacBook Pro M4 Pro in headed Chrome at 1920x1080 and 200 runners at the 60 s preset with sound on
  Then the median is at least 55 fps and the 1% low at least 45 fps over 3 seeded races
  And the frame-rate report says "NFR-01: PASS"
  When pnpm install --frozen-lockfile, typecheck, test, build and e2e run
  Then each exits 0 and package.json and pnpm-lock.yaml are unchanged
```

## 10. Risks and irreversible steps

| Risk | Likelihood | Impact | Mitigation | Owner |
|---|---|---|---|---|
| Synthesised cues sound cheap next to the art (RK-18) | medium | the room hears a toy | one rehearsal at room volume is a launch check; files later through the same mixer (Q-26) | Virgo at launch |
| An audio error breaks a screen update through the unguarded `onSync` and the public `sync()` (`shell.ts:101`, `shell.ts:132`) | medium without A-361 | a frozen screen mid-race | `createShell` guards `opts.onSync`; AC-FE-07 (e) proves it through `tick()`, `apply()` and the public `sync()`; RV break-it | FE lane, RV |
| A command hint set for a refused command (a stop that lost to a finish, a restart after GO) plays a false cue | medium | a "stopped" tone on a finished race | hints are set only when the command took effect (A-362); TC-03, TC-04 | FE lane |
| The document-level unlock listener interferes with the stop dialog's `keydown` (`src/app/screens/stop-dialog.ts:53`) | low | Escape stops working in the dialog | capture phase, passive, never stops propagation (FAQ Q-21) | FE lane, RV |
| iOS audio stays silent: no unlock, silent switch, suspended after lock (RK-15) | medium | silence if a host uses an iPhone or iPad | FR-72, FR-73, A-238; Chrome autoplay test; device proof is parked with phones; the event laptop is the supported host until then | Virgo |
| Sound adds main-thread work on the desktop | low | NFR-01 regresses | 4 voices; AC-FE-18 measures with sound on | FE lane |

**Irreversible steps needing human approval:** none in the build: no package or browser is downloaded, nothing is migrated. G0; G4; every commit and push only when Virgo asks (R-006). No WebKit download (v1 decision 14).

**Trunk paths:** `src/app/audio/index.ts`, `src/app/audio/cues.ts`, `src/app/shell.ts`, `src/app/toggles.ts`, `vite.config.ts`

### Rollout

**Flag:** none: the repository has no flag client; at runtime the host's own mute toggle turns sound off at once; a build-time flag would keep two shells in the trunk for a game with one host (A-304)
**Kill switch:** revert the merge commit, `pnpm build`, push the build to `gh-pages` by the README's rollback step: about 1 minute to build and a few minutes for Pages (estimates). During an event, the mute toggle silences sound within 100 ms
**Exposure steps:** production build on this Mac (`vite preview`) → Chrome at 1280x720 and 1920x1080 → deploy → one rehearsal race on the event laptop with sound through the room's speakers → the first event
**Launch checks:**
- the DRV-06 desktop frame rate on the deployed site, 60 s preset, sound on
- one rehearsal race at room volume: no clipping heard, every cue of TC-01 heard in order, Virgo's verdict on the sound (DRV-02, RK-18)
- the DRV-03 byte budget on the deployed build
**Flag cleanup:** n/a

## 11. Traceability

| Source (BA / DRV) | AC | TC |
|---|---|---|
| Story 5.2, FR-71, C1 to C15, DRV-02 | AC-FE-01 | TC-01, TC-03, TC-04 |
| FR-76, NFR-26, DRV-04 | AC-FE-02 | TC-05 |
| FR-72, Q-27 | AC-FE-03 | TC-02 |
| FR-73 | AC-FE-04 | TC-06 |
| FR-74, FR-75, FR-28 | AC-FE-05 | TC-07 |
| NFR-25, NFR-26, R-011, DRV-03, DRV-04 | AC-FE-06 | TC-05, TC-09 |
| BR-11, NFR-28, R-001, R-003, R-004, DRV-01 | AC-FE-07 | TC-08 |
| NFR-27, DRV-04 | AC-FE-08 | TC-01, TC-03, TC-04 |
| FR-77 | AC-FE-09 | TC-10 |
| NFR-01, DRV-06 | AC-FE-18 | TC-17 |
| R-004, R-015, R-016, DRV-07 | AC-FE-19 | TC-17 |
| Epic-5 documentation | AC-DC-01 | - |

**Acceptance criteria of earlier Briefs this Brief amends.** WI-20261204-03 A-132 closes: the mute plays sound (AC-FE-05). A-131 (360 px layouts) stays open with the parked half. No WI-20261210-01 criterion changes.

## 12. Open questions and assumptions

### Decisions for v3

1. **Accept v3 at G0.** The scope, ACs, tasks and tests above. The audio-only split is Virgo's settled word (table below), so this is the G0 acceptance itself, not a question about the split. Recommendation: accept. (blocking; answered: accepted by Virgo 2026-12-15, "Accept v3", confirmed in the WI-05 session)
2. **Accept A-360 to A-369.** The departures the code re-check found. Recommendation: yes. (non-blocking; answered: accepted by Virgo 2026-12-15, with the event laptop as the only supported host until phones return)

### Decisions settled (not reopened)

| Decision | Answer | In v3 |
|---|---|---|
| v1 3, audio source (Q-26) | synthesised (ADR-006), 2026-12-11 | stands |
| v1 4, sound at load (Q-27) | on, 2026-12-11 | stands |
| v1 5, an iPhone (Q-28) | none named: NFR-02 NOT PROVEN, 2026-12-11 | parked (§12 "Parked with the phone half") |
| v1 14, WebKit download | no, 2026-12-11 | stands |
| v1 15, steering SR-5 | yes, separately | parked (§12 "Parked with the phone half") |
| v1 16, A-300 to A-319 | accepted, 2026-12-11 | audio ones stand (below); the layout ones are parked (§12 "Parked with the phone half") |
| v2 1 and 2, delta v2 and design spec v2 | accepted, 2026-12-15 | stand; v3 builds their audio items (FR-71 to FR-77, NFR-25 to NFR-28, the Sound row, the FR-77 table) |
| v2 3 to 9 | answered 2026-12-15 | parked (§12 "Parked with the phone half"), kept in `solution-brief.v2.md` |
| Split | "Audio now, phones later", Virgo 2026-12-15, relayed by the parent session | this version |

### Assumptions new in v3 (decision 2), from the re-check of `main` at `c5d02c5` on 2026-12-15

- A-360: The fake sink lives at `src/app/audio/test-support/fake-audio.ts`. There is no top-level `test-support/` (v2's path); Vitest includes only `src/**/*.test.ts` (`vite.config.ts`), the house folder is `src/engine/test-support/`, and `seam.test.ts:5` already treats `/test-support/` as not shipped.
- A-361: The audio call runs inside `startApp`'s `onSync` callback (`shell.ts:358`). `createShell` calls `opts.onSync` once per sync at `shell.ts:101`, before the screens update and outside any guard of its own; the public `sync()` (`shell.ts:132`), used by Continue, To the start line, Final results and the art refresh, is not wrapped by `safeSync`. So the audio call gets its own `try` and comes last in the callback, after the lines that set `ctx.flow`, `root.dataset.state` and `root.dataset.flow`, so a throw cannot leave the screens reading a stale `ctx.flow`. The callback body becomes an exported function `syncPage(snap, flow, ctx, root, audio)` in `shell.ts`, so a Node test can call it with a plain `{ dataset: {} }` root; `startApp` itself needs a DOM that Vitest here does not have. `createShell` also gains a `try` around `opts.onSync`, so any other throw there leaves the sync's screen update done. The audio method is named `update` so it does not read as the existing `onSync`.
- A-362: The cue view is assembled in `startApp`, not in `createShell`: the digit is `countdownDigit(ctx.startedAt, performance.now())` (`countdown.ts:8`; `ctx.startedAt` set at `shell.ts:242`, cleared at `shell.ts:251`); the command hint is set by the `ctx.act` handlers (`shell.ts:247` to `shell.ts:281`) because `Shell.command(run)` receives an anonymous closure. A hint is set only when the command took effect: `stop` when `stopStep` reports `cancelled`; `skip` when `skipToResults` returned events and `remainingMs` is still above 0 after it. `skipToResults` returns `[]` exactly when it refuses (not RACING, an invalid time, fewer than P crossed, or every runner crossed: `src/engine/game.ts:197`, `game.ts:199`) and otherwise always returns events, because `finish` pushes `places` and the FINISHED state (`game.ts:201`, `game.ts:172`). One accepted skip is not a skip in effect: when its catch-up reaches the clock's end, `advance` finishes the race by expiry first (`game.ts:200`); `remainingMs` is then 0, no `skip` hint is set, and C9 plays, not C10. `restartCountdown` is set when the state is READY after it; `raceAgain` and `newRace` always. The next view consumes it. INV-1 tests drive `createShell` with their own `onSync` calling the pure `cueView`. `tick()` syncs every frame only on the race, Verification and Cancelled screens (`shell.ts:52`, `shell.ts:139`) and elsewhere on a flow change or a command, which covers every cue: C12, C14 and C15 are flow changes.
- A-363: Flow names follow `src/app/flow.ts:5` to `flow.ts:16`: Setup and Reveal are both `Assembly`, Final results is `Results`. C15 includes New race from Cancelled (`cancelled.ts:31`), because the delta's C15 row names New race (FR-24); v2 named only Podium and Results. Hint names are the handler names; `restartCountdown` is not the engine's `restart()`, which Race again calls (`shell.ts:274`).
- A-364: The visual twins as built: there is no "GO" string; at GO the countdown overlay hides (`countdown.ts:32` to `countdown.ts:39`) and the status chip reads `st_racing` "Đang diễn ra" (`src/arena/strings.ts:11`), as the design's FR-77 table says. The winner block is the `winner-card` (`screens/arena.ts:76`), shown only for a finish (`screens/arena.ts:30`); with nobody across, C9's twin is the clock at 0:00 then Verification. "Đã về đích n / N" is `finished-count` (`src/app/screens/arena.ts:57`, `src/app/strings.ts:68`); "Nước rút" is `final-stretch` (`screens/arena.ts:69`); Cancelled is `role="alert"` (`cancelled.ts:18`); Final results is the `results-title` (`results.ts:17`).
- A-365: The sound button shows a text "♪" and only flips `aria-pressed` (`toggles.ts:27` to `toggles.ts:31`); `createToggles(lang, onLang)` has no sound callback. T-FE-04 adds an optional `onSound` and the design's two speaker glyphs; the call at `shell.ts:294` changes.
- A-366: The desktop frame-rate run needs its own sampler: `window.__arenaPerf` exists only in the arena harness (`src/arena/harness.ts:228`), not on the app page. The spec adds a test-only `requestAnimationFrame` counter by `page.addInitScript`. `PERF=1` is a new convention. The spec sets its own headed `launchOptions`, which replace the config's SwiftShader flags (`playwright.config.ts:23`). The report is `spike/frame-rate-sound.md`, not v2's Task 5.a report: Task 5.a is the iPhone measurement (delta line 203) and is parked.
- A-367: C9 reads `remainingMs` safely: once places exist the snapshot reads clock minus the end step (`src/engine/game.ts:244`), so it reaches 0 only at expiry, and after Skip it stays above 0. A confirmed stop drops the setup (`game.ts:232`), so the next snapshot has `remainingMs` 0 and no participants; `finishedCount` < runners is then false, and the `stop` hint excludes it as well. v2 did not state the rule this exactly.
- A-368: Several chimes in one sync are planned 150 ms apart (A-307), so NFR-27 is checked as `startAt − eventAt − offset_ms` ≤ 100 ms, with `offset_ms` in the cue log. v2's AC-FE-08 (a) would have failed its own second and third chimes.

- A-369: The audio payload is measured as a set of chunks, not one. A probe build on 2026-12-15 (a scratch copy of `c5d02c5` with stub audio files and `audio.html` as a third `rolldownOptions.input`, built to the scratchpad) showed rolldown moving `synth.ts` into a shared chunk (`_synth-*.js`) imported by both the `audio.html` entry and the dynamic entry `src/app/audio/index.ts`; the dynamic entry's own file then holds only part of the audio code. v2's "its chunk" would have under-counted. The probe was a scratch run, kept outside the repository and not reproducible from it; the real chunk list appears in `pnpm build`'s output and in `dist/.vite/manifest.json` at T-FE-07, and the budget rule of AC-FE-06 (c) holds however rolldown splits.

A-358 and A-359 are not used. ADR-006's context cites `src/arena/arena.ts:142` for `noAudio`; it is at `arena.ts:316` on `c5d02c5`. The ADR is not edited; the decision is unaffected.

### Assumptions of v1 that v3 keeps (accepted at G0 on 2026-12-11)

- A-300: The unlock is proven in Chrome launched with `--autoplay-policy=user-gesture-required`, set per spec file; no WebKit download.
- A-301: The cue map, mixer rules and INV-1 run in Vitest under Node against a fake sink (path per A-360); levels render in Chrome through `audio.html` (a build input beside `arena.html`); latency comes from the cue log in Chrome.
- A-302: NFR-27 is measured from the cue log on `performance.now()` (with A-368's offset); `outputLatency` is reported, not asserted.
- A-303: The re-check against WI-20261210-01's As built ran on 2026-12-15 (`recheck-2026-12-15.md`); closed for the audio half by this version.
- A-304: No flag (no flag client; mute is the runtime off switch).
- A-306: The first view after the tab becomes visible plays no one-shot.
- A-307: C7 reads `finishedCount`; several chimes in one sync play 150 ms apart; the chime follows the crossing ordinal, not a tie-broken place.
- A-308: The audio module is loaded by dynamic `import()`; the audio payload (dynamic entry plus its static imports) is ≤ 30 KB gzipped (A-369).
- A-312: The INV-1 test uses the 30 s preset and fixed `nowMs` steps and runs in `pnpm test`; a run over 60 s triggers a new Brief version.
- A-313: The cue log is published as `window.__audioLog` in every build, holding cue IDs and times only (R-016).
- A-314: Cue recipes are original; `synth.ts` notes their provenance in one comment.
- A-315: The audio module degrades to silence where `AudioContext` is missing and never throws into the shell.
- A-316: The desktop frame run uses the app page, not `arena.html`, because sound lives in the shell.
- A-319: This Mac is the reference MacBook Pro M4 Pro (Virgo's choice of 2026-12-09); the frame-rate spec runs headed with the GPU there and only there.

### Parked with the phone half

Waiting for a later design step and a new version of this Brief (reason: `recheck-2026-12-15.md`): v2's criteria FE-10 to FE-17 and FE-20 to FE-22 and DC-02 (design-spec errata), written here without the AC prefix so they are not read as this version's; their tasks T-FE-08 to T-FE-15, T-FE-18 to T-FE-21 and T-DC-02; TC-11 to TC-16 and TC-18 to TC-20; v2's AC-FE-18 parts (b) and (c), the 4x-throttled phone run and NFR-02 on an iPhone; AC-DC-01's "Phones and tablets" section; DRV-05, and DRV-06's and DRV-07's phone and layout parts; the layout risks, UI states and FAQ rows; v1 decisions 5, 6 to 13 and 15, v2 decisions 3 to 9; A-305, A-309, A-310 (already superseded in v2), A-311, A-317, A-318, A-350 to A-357, and the delta's and design's layout assumptions.

**Shape assumptions, requirements delta, that the audio half keeps:** A-230 cues synthesised with Web Audio, no files, ≤ 30 KB (ADR-006); A-231 sound on by default, unlocked on the first gesture; A-234 one audio context in `src/app`, Phaser `noAudio`; A-235 no cue for crossings 4 to N, lead changes or random picks, reduced motion does not mute; A-236 mix figures are proposals checked by render and log, not by ear; A-237 hidden tab: suspend and drop, never replay; A-238 the iPhone silent switch is honoured, unverified without a phone (parked); A-246 crowd noise from a fixed generator. Design: A-274 no visible "locked" sound state. The other delta and design assumptions belong to the parked layout half.

**Assumptions from the package and earlier Briefs that the build depends on** (status as recorded in their sources): A-11 nothing stored; A-16, A-34 60 Hz steps and the 5 s catch-up cap; A-22 desktop ≥ 55 fps (accepted 2026-12-09); WI-01 A-46 the engine and app in the FE lane; WI-02 A-113 no browser downloaded; WI-03 A-132 closed by this Brief.

### Implementation FAQ

| Q | Question | Answer | Status |
|---|---|---|---|
| Q-01 | Deletion cascade: what goes on Race again, New race or a reload? | Nothing is stored. Race again and New race cut all sound (C15) and leave the cue log growing; a reload starts a new context, an empty cue log and sound on (FR-74) | answered |
| Q-02 | Conflicting state: the host mutes in the same sync a one-shot starts | The mute wins: the master ramps to −60 dB; the one-shot is logged as started and is silent. Unmuting later never replays it | answered |
| Q-03 | Conflicting state: Restart countdown at the GO frame | `restartStep` catches up first and restarts only if the state is still START_COUNTDOWN (`shell.ts:165`); otherwise no hint is set (A-362), the flow is Countdown → Racing and C3 plays | answered |
| Q-04 | Conflicting state: the stop dialog is open when the winner crosses | The dialog closes (`shell.ts:319`); C7 plays; a stop confirmed in that frame is discarded, `cancelled` is false, so no `stop` hint and no C13 | answered |
| Q-05 | Access-control edge: who else can act? | n/a: one host on one device, no accounts, no server (A-11, NG-10) | answered |
| Q-06 | Which event starts C11 and how long does it last? | The flow change to Verification; it plays for Verification's 2.5 s (`VERIFICATION_MS`, `flow.ts:19`) and stops at the change to Podium | answered |
| Q-09 | What does the shell pass the audio module? | The `cueView` of A-362: flow, countdown digit, `finishedCount`, `remainingMs`, runner count and the last host command (`restartCountdown`, `stop`, `skip`, `raceAgain`, `newRace` or null). Never names or roles | answered |
| Q-10 | Where does the audio module get time? | `AudioContext.currentTime` for scheduling and `performance.now()` for the log; never `Date.now` (AC-FE-07 b, and the existing `seam.test.ts` guard over `src/app`) | answered |
| Q-11 | Does INV-1 need a real `AudioContext`? | No. The module talks to an injected sink; the test uses the fake. The race cannot read the sink, which is the point being proven | answered |
| Q-12 | What if `AudioContext` creation throws (old browser, policy)? | The listener catches it and attaches nothing, so every cue is dropped as `locked`; the toggle still toggles, nothing throws into the shell (A-315) | answered |
| Q-16 | The tab is hidden during Verification and shown during the Podium | The first view after visible plays no one-shot, so C12 does not play late; no bed belongs to the Podium, so nothing resumes (A-306) | answered |
| Q-17 | One or two runners | P = min(3, runners); C7 plays for each crossing up to P; Skip is never offered with two runners (`screens/arena.ts:36`), so C10 never plays | answered |
| Q-21 | Does the unlock listener clash with existing `keydown` handlers (stop dialog, find fields)? | It is added on `document` in the capture phase with `passive: true`, calls only `create` or `resume` on the context, never `preventDefault` or `stopPropagation`, and removes itself once the context runs | answered |
| Q-22 | Chimes 150 ms apart against the 100 ms latency limit | Latency is measured net of the planned stagger (`offset_ms`, A-368) | answered |
| Q-23 | Does WI-20261204-05 close when the audio half merges? | No. G4 and the launch cover the audio half; the work item stays open for the parked phone half, which needs a design step and a new version of this Brief | answered |
| Q-24 | How does a spec add the autoplay flag without losing the config's flags? | `test.use({ launchOptions: { args: [...] } })` replaces the config's `args`, so the spec lists `--enable-unsafe-swiftshader`, `--ignore-gpu-blocklist` and `--autoplay-policy=user-gesture-required` together | answered |
| Q-25 | How is TC-01's seed found? | By a search over seeds in Node with the engine alone (deterministic), for an 8-runner race at 30 s where FinalStretch starts before the first crossing, three runners cross and the clock reaches 0:00 with runners left; the seed is fixed in the spec with a comment | answered |

### Key to IDs, terms and sources

**Source:** `docs/discovery/werewolf-chase/wi-20261204-05/requirements-delta.md` version 2 (accepted 2026-12-15), backlog item Epic-5 (Story 5.2); `docs/discovery/werewolf-chase/design/wi-20261204-05/design-spec.md` version 2 (accepted 2026-12-15), Sound row and FR-77 table; `docs/delivery/WI-20261204-05/recheck-2026-12-15.md`; `solution-brief.v2.md`; the code on `main` at `c5d02c5`
**Terms:** "the shell" is `src/main.ts` plus `src/app/**`; "the arena" `src/arena`; "the audio module" `src/app/audio/**`. A "flow state" is one of `src/app/flow.ts`'s `Rules`, `Assembly`, `Ready`, `Countdown`, `Racing`, `FinalStretch`, `Finishing`, `Verification`, `Podium`, `Results`, `Cancelled`. "Cue log" is the in-memory list of §6. "View" is the `cueView` result.

**Key to IDs:**

| ID | Meaning | Defined in |
|---|---|---|
| FR-71 to FR-77, NFR-25 to NFR-28, BR-11, NG-09, NG-12, C1 to C15 | requirements delta: audio items and the cue map | requirements-delta.md §2 |
| FR-nn, NFR-nn below 71 and 25 | version 5 requirements | discovery-package.md v5 |
| Q-26, Q-27 | open questions of the delta, answered at v1 G0 | delta §5 |
| Q-01 onward | this Brief's Implementation FAQ rows (not the package questions) | §12 |
| A-230 to A-246; A-274; A-300 to A-319; A-360 to A-369 | delta, design spec, this Brief | §12 |
| R-0nn | steering rules | `docs/steering/` |
| RK-15, RK-18 | the delta's risks | delta §6 |
| 1, 2 (bold) | Virgo's open v3 decisions | §12 "Decisions for v3" |
| v1 n, v2 n | decisions Virgo settled on 2026-12-11 and 2026-12-15 | `solution-brief.v1.md`, `solution-brief.v2.md` §12 |

## 13. As built

Written by `run_ledger.py report` for RUN-WI-20261204-05-20261215T0950; don't edit by hand.

**Rulings** (decided by the orchestrator during the build):

- QA gaps 1, 2, 3, 5, 10: test IDs, the audio.html levels global, cue-log action names, seeds, button labels and chunk names are the FE lane's; QA Part 2 adapts its draft specs to what FE ships / why: the Brief names behaviour and measures, not identifiers; FE owns src/ and e2e/ / cost if wrong: one spec edit pass in wave 3
- QA gaps 4, 6, 7, 8: ducking is proven offline in audio.html (AC-FE-06 a); AC-FE-09 compares the same visible text and test IDs muted vs on; TC-17 runs headed with the GPU on this Mac (the reference device); touchend is emulation only and Q10 stays manual / why: matches the ACs' own checks; reversible test choices inside the Brief / cost if wrong: a looser check, fixed in the spec
- FE-1 NEEDS-DECISION on AC-FE-19 c: FE adds <link rel="icon" href="data:,"> to index.html so Chrome stops requesting /favicon.ico (404 console error fails TC-Q33 on base c5d02c5 and head alike) / why: pre-existing base failure, not caused by audio; one reversible line; index.html is not a v3 trunk path and no AC, API or approval point changes / cost if wrong: a one-line revert if a real favicon is wanted later
- AC-FE-19 (c) is met only by a full pnpm e2e exit 0 on the lane head; a separate re-run of the 3 app-finish tests that stalled under load (~5) does not stand in. FE re-runs the full suite once more / why: The AC names the full suite; the stalls look environmental but a partial run cannot prove audio did not cause them / cost if wrong: About 55 min more wall-clock; if load persists the gate stays BLOCKED(env) until Virgo decides
- Review of the 1,623-line diff (SPLIT line) runs as two reviewers in one work item: RV-fe-a on the sound engine (synth, mixer, harness and their tests), RV-fe-b on the trunk wiring (audio/index, cues, shell, toggles, vite config, audio.html, index.html) with their unit and e2e tests / why: Virgo chose 'Two reviewers' over one shallow pass or splitting the work item (AskUserQuestion, 2026-12-16) / cost if wrong: Two reviewer spawns; findings across the seam between the halves may be missed, so RV-fe-b also reads the audio/index.ts imports
- OB-02: README keeps the heading 'Deploy to GitHub Pages'; the DC rename is reverted and launch-runbook.md is left alone / why: The runbook links to that heading, and the name was an accepted ruling in WI-03 (DC1-01) / cost if wrong: One doc_audit warning about the heading stays
- F-03 reverses the OB-02 ruling: README keeps DC's heading 'Deploy the production build to GitHub Pages', and DC updates the pointer on line 3 of docs/delivery/launch-runbook.md to match / why: The old heading cannot pass AC-DC-01's doc_audit check, and changing the AC's command is a Brief change, not a ruling; the WI-03 heading name was a ruling, so it can be undone / cost if wrong: One extra line changed in the runbook; anyone linking to the old heading anchor from outside the repo gets the top of the README
- The G3 fix loop also takes the two S3 sound-engine findings RV1a-01 (lost crowd swell, a real bug) and RV1a-02 (missing overlapping-duck test); the S3/S4 nits RV1a-03 to RV1a-05 stay open as follow-ups. FE gates its fixes with typecheck, pnpm test and the audio e2e specs; the full e2e is QA's on the fixed head / why: RV1a-01 loses the final-stretch swell in reachable races and is a one-line fix; a second full e2e by FE would duplicate QA's run on an overloaded machine / cost if wrong: If the fix breaks a non-audio e2e, it surfaces in QA's rerun rather than FE's envelope
- QA's own extra cases TC-Q01 to TC-Q28 are not gate rows: the Brief's TC-01 to TC-10 and TC-17 are. TC-Q cases without a spec become a follow-up; the manual ones (TC-Q05, Q10 touchend, Q14, Q26 audible clipping on room speakers) go into launch.md as launch checks / why: They were designed in Part 1 beyond the Brief; the Brief's cases cover every AC, and the manual ones need a person and the event room / cost if wrong: Edge cases in TC-Q stay unproven until the follow-up or the launch checks run
- NFR-26's bed range (−24 to −18 dBFS RMS) is read per bed, as AC-FE-06 (a) words it ('renders each cue'); the final-stretch layer of C5 plus the swollen crowd at −17.46 dBFS RMS is not a defect (RV1a-04 stays an S4 note) / why: The AC text renders and measures each cue; master peak ≤ −1 dBFS still bounds the layered mix / cost if wrong: If Virgo meant the combined layer, the final stretch is about 0.5 dB too loud: a one-constant change in mixer.ts

**Assumptions the lanes made:**

- DC-1: Cue descriptions come from `src/app/audio/cues.ts`, `harness.ts` and the FE-3 envelope; the Brief's cue map C1 to C15 was not opened. Cue sounds are described by moment, not by recipe.
- DC-1: Placed "Sound" before the Deploy section. Reference files release-docs.md and the other references were not read end to end; this is a short README edit.
- DC-1: Facts taken from the FE-3 envelope: payload 3,492 B gzipped, levels limits, PERF report path. Not re-measured here.
- DC-1: Not edited: README line 6 "Not in scope" (WI-03 era text), ADR-006 (Brief says no edit).
- DC-1: No sub-agent observer run (single-agent mode); self-review done: no em dashes, no "official" without "unofficial".
- DC-2: Used `--max-warnings 1` only as a diagnostic, not as a pass.
- DC-2: Only README.md changed; the runbook and ADR are untouched. Nothing outside the four findings changed.
- DC-3: Left WI-20261204-03's records as history; they quote the old heading as it was in that run.
- DC-3: Only README.md and launch-runbook.md were committed; QA's files in the checkout were not touched.
- DC-4: The 3.5 KB audio payload figure comes from FE-3's T-FE-07 run and was not re-measured after the RV-B code changes (index.ts grew by about 30 lines); the README says "about".
- DC-4: The runbook was not touched.
- FE-1: This is a Vite + TypeScript app with no Next.js, Server Actions or Route Handlers, so "authenticate, authorize, Zod-validate" is n/a. Nothing new is sent or stored: the `seam.test.ts` guards pass over `src/app/audio/**`. Of the reference files I read only `references/security.md`, in full; `nextjs-core.md` and `data-state.md` don't apply to this stack.
- FE-1: The Brief, the requirements delta (§2.1 cue map) and the design spec v2 Sound row are not on the branch. I read them from the main checkout's paths that the prompt names, read-only.
- FE-1: R-006: this run's prompt asks for one commit per task, as earlier lane runs did. Nothing was pushed or merged.
- FE-1: I did not run the `/simplify` skill, to avoid fanning out sub-agents in delivery mode. I read my own diff instead.
- FE-1: Cue map choices the delta leaves open:
- FE-1: Entering Verification stops the crowd (C6) as C11 starts, so there is one bed after the race.
- FE-1: A GO that lands straight in FinalStretch starts C5, not C4.
- FE-1: "Every runner stopped" means `finishedCount` reaching the runner count.
- FE-1: C13 is logged as one `start` whose mixer step cuts the beds first.
- FE-1: After a hidden spell, the first view drops one-shots as `catch-up` and runs exactly the beds of the current flow state. C11 is never restarted late.
- FE-1: NFR-27 is timed from the event's frame, so the cut ramps are shorter than their limits to leave room for the sync's own time: C2 80 ms, C13 and C15 180 ms. Ramps use `setTargetAtTime` towards 0 with τ = duration / 7.5, which is below −60 dB at the end.
- FE-1: "Fifteen recipes": twelve cues make a sound (C1, C3 to C7, C9 to C14; with C1 and C7's variants, 15 rendered sounds). C2 and C15 are silent cuts, and C8 has no cue.
- FE-1: Levels: one-shot RMS is measured over each cue's own length. The "busiest permitted mix" is C4 then C5 with the swollen crowd, plus C3 and three C7 chimes at once (four voices).
- FE-1: Duck depth is measured by subtraction (bed with C7, minus C7 alone) over 1.05 to 1.5 s, with the duck starting at 1.0 s.
- FE-1: `cues.ts` is imported statically by the shell, so it sits in the app chunk and falls outside the audio payload by AC-FE-06 (c)'s rule.
- FE-1: `syncPage` takes the audio step as a callback `(snap, flow) => void`, so it is testable in Node; `startApp`'s `playCues` builds the view and calls `update`. `listenForUnlock` lives in `shell.ts`.
- FE-1: When `AudioContext` is missing, the listener logs `console.error('shell: no audio context')` once and attaches nothing.
- FE-1: Headless Chrome never truly hides a tab. TC-06 overrides `document.visibilityState` and dispatches `visibilitychange`.
- FE-1: TC-01 seed 4602 (Q-25): it is the first of 4 seeds in 1 to 20,000 for 8 runners at 30 s where the race ends by the clock with a runner still running. The other 19,995 seeds end with all 8 runners across. FinalStretch starts at race time 17 s, before the first crossing at about 27 s.
- FE-1: The frame-rate numbers are identical across seeds because frames are paced to the 120 Hz display. The spec ran headed with the GPU on this Mac (A-319).
- FE-1: Screenshots are in `/var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261204-05-20261215T0950/evidence/fe/`. Section 8 lists no empty state for the toggle and calls the twins' other states "as built", so I took no other shots.
- FE-1: My audio-levels screenshot was not saved (that run had no `EVIDENCE_DIR`). The levels are in the T-FE-03 row and in the spec's console output.
- FE-2: This is a Vite + TypeScript app with no Next.js, Server Actions or Route Handlers, so "authenticate, authorize, Zod-validate" is n/a. Nothing new is sent or stored: the `seam.test.ts` guards pass over `src/app/audio/**`. Of the reference files I read only `references/security.md`, in full; `nextjs-core.md` and `data-state.md` don't apply to this stack.
- FE-2: The Brief, the requirements delta (§2.1 cue map) and the design spec v2 Sound row are not on the branch. I read them from the main checkout's paths that the prompt names, read-only.
- FE-2: R-006: this run's prompt asks for one commit per task, as earlier lane runs did. Nothing was pushed or merged.
- FE-2: I did not run the `/simplify` skill, to avoid fanning out sub-agents in delivery mode. I read my own diff instead.
- FE-2: Cue map choices the delta leaves open:
- FE-2: Entering Verification stops the crowd (C6) as C11 starts, so there is one bed after the race.
- FE-2: A GO that lands straight in FinalStretch starts C5, not C4.
- FE-2: "Every runner stopped" means `finishedCount` reaching the runner count.
- FE-2: C13 is logged as one `start` whose mixer step cuts the beds first.
- FE-2: After a hidden spell, the first view drops one-shots as `catch-up` and runs exactly the beds of the current flow state. C11 is never restarted late.
- FE-2: NFR-27 is timed from the event's frame, so the cut ramps are shorter than their limits to leave room for the sync's own time: C2 80 ms, C13 and C15 180 ms. Ramps use `setTargetAtTime` towards 0 with τ = duration / 7.5, which is below −60 dB at the end.
- FE-2: "Fifteen recipes": twelve cues make a sound (C1, C3 to C7, C9 to C14; with C1 and C7's variants, 15 rendered sounds). C2 and C15 are silent cuts, and C8 has no cue.
- FE-2: Levels: one-shot RMS is measured over each cue's own length. The "busiest permitted mix" is C4 then C5 with the swollen crowd, plus C3 and three C7 chimes at once (four voices).
- FE-2: Duck depth is measured by subtraction (bed with C7, minus C7 alone) over 1.05 to 1.5 s, with the duck starting at 1.0 s.
- FE-2: `cues.ts` is imported statically by the shell, so it sits in the app chunk and falls outside the audio payload by AC-FE-06 (c)'s rule.
- FE-2: `syncPage` takes the audio step as a callback `(snap, flow) => void`, so it is testable in Node; `startApp`'s `playCues` builds the view and calls `update`. `listenForUnlock` lives in `shell.ts`.
- FE-2: When `AudioContext` is missing, the listener logs `console.error('shell: no audio context')` once and attaches nothing.
- FE-2: Headless Chrome never truly hides a tab. TC-06 overrides `document.visibilityState` and dispatches `visibilitychange`.
- FE-2: TC-01 seed 4602 (Q-25): it is the first of 4 seeds in 1 to 20,000 for 8 runners at 30 s where the race ends by the clock with a runner still running. The other 19,995 seeds end with all 8 runners across. FinalStretch starts at race time 17 s, before the first crossing at about 27 s.
- FE-2: The frame-rate numbers are identical across seeds because frames are paced to the 120 Hz display. The spec ran headed with the GPU on this Mac (A-319).
- FE-2: Screenshots are in `/var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261204-05-20261215T0950/evidence/fe/`. Section 8 lists no empty state for the toggle and calls the twins' other states "as built", so I took no other shots.
- FE-2: My audio-levels screenshot was not saved (that run had no `EVIDENCE_DIR`). The levels are in the T-FE-03 row and in the spec's console output.
- FE-3: This is a Vite + TypeScript app with no Next.js, Server Actions or Route Handlers, so "authenticate, authorize, Zod-validate" is n/a. Nothing new is sent or stored: the `seam.test.ts` guards pass over `src/app/audio/**`. Of the reference files I read only `references/security.md`, in full; `nextjs-core.md` and `data-state.md` don't apply to this stack.
- FE-3: The Brief, the requirements delta (§2.1 cue map) and the design spec v2 Sound row are not on the branch. I read them from the main checkout's paths that the prompt names, read-only.
- FE-3: R-006: this run's prompt asks for one commit per task, as earlier lane runs did. Nothing was pushed or merged.
- FE-3: I did not run the `/simplify` skill, to avoid fanning out sub-agents in delivery mode. I read my own diff instead.
- FE-3: Cue map choices the delta leaves open:
- FE-3: Entering Verification stops the crowd (C6) as C11 starts, so there is one bed after the race.
- FE-3: A GO that lands straight in FinalStretch starts C5, not C4.
- FE-3: "Every runner stopped" means `finishedCount` reaching the runner count.
- FE-3: C13 is logged as one `start` whose mixer step cuts the beds first.
- FE-3: After a hidden spell, the first view drops one-shots as `catch-up` and runs exactly the beds of the current flow state. C11 is never restarted late.
- FE-3: NFR-27 is timed from the event's frame, so the cut ramps are shorter than their limits to leave room for the sync's own time: C2 80 ms, C13 and C15 180 ms. Ramps use `setTargetAtTime` towards 0 with τ = duration / 7.5, which is below −60 dB at the end.
- FE-3: "Fifteen recipes": twelve cues make a sound (C1, C3 to C7, C9 to C14; with C1 and C7's variants, 15 rendered sounds). C2 and C15 are silent cuts, and C8 has no cue.
- FE-3: Levels: one-shot RMS is measured over each cue's own length. The "busiest permitted mix" is C4 then C5 with the swollen crowd, plus C3 and three C7 chimes at once (four voices).
- FE-3: Duck depth is measured by subtraction (bed with C7, minus C7 alone) over 1.05 to 1.5 s, with the duck starting at 1.0 s.
- FE-3: `cues.ts` is imported statically by the shell, so it sits in the app chunk and falls outside the audio payload by AC-FE-06 (c)'s rule.
- FE-3: `syncPage` takes the audio step as a callback `(snap, flow) => void`, so it is testable in Node; `startApp`'s `playCues` builds the view and calls `update`. `listenForUnlock` lives in `shell.ts`.
- FE-3: When `AudioContext` is missing, the listener logs `console.error('shell: no audio context')` once and attaches nothing.
- FE-3: Headless Chrome never truly hides a tab. TC-06 overrides `document.visibilityState` and dispatches `visibilitychange`.
- FE-3: TC-01 seed 4602 (Q-25): it is the first of 4 seeds in 1 to 20,000 for 8 runners at 30 s where the race ends by the clock with a runner still running. The other 19,995 seeds end with all 8 runners across. FinalStretch starts at race time 17 s, before the first crossing at about 27 s.
- FE-3: The frame-rate numbers are identical across seeds because frames are paced to the 120 Hz display. The spec ran headed with the GPU on this Mac (A-319).
- FE-3: Screenshots are in `/var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261204-05-20261215T0950/evidence/fe/`. Section 8 lists no empty state for the toggle and calls the twins' other states "as built", so I took no other shots.
- FE-3: My audio-levels screenshot was not saved (that run had no `EVIDENCE_DIR`). The levels are in the T-FE-03 row and in the spec's console output.
- FE-4: This is a Vite + TypeScript app with no Next.js, Server Actions or Route Handlers, so "authenticate, authorize, Zod-validate" is n/a. Nothing new is sent or stored: the `seam.test.ts` guards pass over `src/app/audio/**`. Of the reference files I read only `references/security.md`, in full; `nextjs-core.md` and `data-state.md` don't apply to this stack.
- FE-4: The Brief, the requirements delta (§2.1 cue map) and the design spec v2 Sound row are not on the branch. I read them from the main checkout's paths that the prompt names, read-only.
- FE-4: R-006: this run's prompt asks for one commit per task, as earlier lane runs did. Nothing was pushed or merged.
- FE-4: I did not run the `/simplify` skill, to avoid fanning out sub-agents in delivery mode. I read my own diff instead.
- FE-4: Cue map choices the delta leaves open:
- FE-4: Entering Verification stops the crowd (C6) as C11 starts, so there is one bed after the race.
- FE-4: A GO that lands straight in FinalStretch starts C5, not C4.
- FE-4: "Every runner stopped" means `finishedCount` reaching the runner count.
- FE-4: C13 is logged as one `start` whose mixer step cuts the beds first.
- FE-4: After a hidden spell, the first view drops one-shots as `catch-up` and runs exactly the beds of the current flow state. C11 is never restarted late.
- FE-4: NFR-27 is timed from the event's frame, so the cut ramps are shorter than their limits to leave room for the sync's own time: C2 80 ms, C13 and C15 180 ms. Ramps use `setTargetAtTime` towards 0 with τ = duration / 7.5, which is below −60 dB at the end.
- FE-4: "Fifteen recipes": twelve cues make a sound (C1, C3 to C7, C9 to C14; with C1 and C7's variants, 15 rendered sounds). C2 and C15 are silent cuts, and C8 has no cue.
- FE-4: Levels: one-shot RMS is measured over each cue's own length. The "busiest permitted mix" is C4 then C5 with the swollen crowd, plus C3 and three C7 chimes at once (four voices).
- FE-4: Duck depth is measured by subtraction (bed with C7, minus C7 alone) over 1.05 to 1.5 s, with the duck starting at 1.0 s.
- FE-4: `cues.ts` is imported statically by the shell, so it sits in the app chunk and falls outside the audio payload by AC-FE-06 (c)'s rule.
- FE-4: `syncPage` takes the audio step as a callback `(snap, flow) => void`, so it is testable in Node; `startApp`'s `playCues` builds the view and calls `update`. `listenForUnlock` lives in `shell.ts`.
- FE-4: When `AudioContext` is missing, the listener logs `console.error('shell: no audio context')` once and attaches nothing.
- FE-4: Headless Chrome never truly hides a tab. TC-06 overrides `document.visibilityState` and dispatches `visibilitychange`.
- FE-4: TC-01 seed 4602 (Q-25): it is the first of 4 seeds in 1 to 20,000 for 8 runners at 30 s where the race ends by the clock with a runner still running. The other 19,995 seeds end with all 8 runners across. FinalStretch starts at race time 17 s, before the first crossing at about 27 s.
- FE-4: The frame-rate numbers are identical across seeds because frames are paced to the 120 Hz display. The spec ran headed with the GPU on this Mac (A-319).
- FE-4: Screenshots are in `/var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261204-05-20261215T0950/evidence/fe/`. Section 8 lists no empty state for the toggle and calls the twins' other states "as built", so I took no other shots.
- FE-4: My audio-levels screenshot was not saved (that run had no `EVIDENCE_DIR`). The levels are in the T-FE-03 row and in the spec's console output.
- FE-5: This is a Vite + TypeScript app with no Next.js, Server Actions or Route Handlers, so "authenticate, authorize, Zod-validate" is n/a. Nothing new is sent or stored: the `seam.test.ts` guards pass over `src/app/audio/**`. Of the reference files I read only `references/security.md`, in full; `nextjs-core.md` and `data-state.md` don't apply to this stack.
- FE-5: The Brief, the requirements delta (§2.1 cue map) and the design spec v2 Sound row are not on the branch. I read them from the main checkout's paths that the prompt names, read-only.
- FE-5: R-006: this run's prompt asks for one commit per task, as earlier lane runs did. Nothing was pushed or merged.
- FE-5: I did not run the `/simplify` skill, to avoid fanning out sub-agents in delivery mode. I read my own diff instead.
- FE-5: Cue map choices the delta leaves open:
- FE-5: Entering Verification stops the crowd (C6) as C11 starts, so there is one bed after the race.
- FE-5: A GO that lands straight in FinalStretch starts C5, not C4.
- FE-5: "Every runner stopped" means `finishedCount` reaching the runner count.
- FE-5: C13 is logged as one `start` whose mixer step cuts the beds first.
- FE-5: After a hidden spell, the first view drops one-shots as `catch-up` and runs exactly the beds of the current flow state. C11 is never restarted late.
- FE-5: NFR-27 is timed from the event's frame, so the cut ramps are shorter than their limits to leave room for the sync's own time: C2 80 ms, C13 and C15 180 ms. Ramps use `setTargetAtTime` towards 0 with τ = duration / 7.5, which is below −60 dB at the end.
- FE-5: "Fifteen recipes": twelve cues make a sound (C1, C3 to C7, C9 to C14; with C1 and C7's variants, 15 rendered sounds). C2 and C15 are silent cuts, and C8 has no cue.
- FE-5: Levels: one-shot RMS is measured over each cue's own length. The "busiest permitted mix" is C4 then C5 with the swollen crowd, plus C3 and three C7 chimes at once (four voices).
- FE-5: Duck depth is measured by subtraction (bed with C7, minus C7 alone) over 1.05 to 1.5 s, with the duck starting at 1.0 s.
- FE-5: `cues.ts` is imported statically by the shell, so it sits in the app chunk and falls outside the audio payload by AC-FE-06 (c)'s rule.
- FE-5: `syncPage` takes the audio step as a callback `(snap, flow) => void`, so it is testable in Node; `startApp`'s `playCues` builds the view and calls `update`. `listenForUnlock` lives in `shell.ts`.
- FE-5: When `AudioContext` is missing, the listener logs `console.error('shell: no audio context')` once and attaches nothing.
- FE-5: Headless Chrome never truly hides a tab. TC-06 overrides `document.visibilityState` and dispatches `visibilitychange`.
- FE-5: TC-01 seed 4602 (Q-25): it is the first of 4 seeds in 1 to 20,000 for 8 runners at 30 s where the race ends by the clock with a runner still running. The other 19,995 seeds end with all 8 runners across. FinalStretch starts at race time 17 s, before the first crossing at about 27 s.
- FE-5: The frame-rate numbers are identical across seeds because frames are paced to the 120 Hz display. The spec ran headed with the GPU on this Mac (A-319).
- FE-5: Screenshots are in `/var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261204-05-20261215T0950/evidence/fe/`. Section 8 lists no empty state for the toggle and calls the twins' other states "as built", so I took no other shots.
- FE-5: My audio-levels screenshot was not saved (that run had no `EVIDENCE_DIR`). The levels are in the T-FE-03 row and in the spec's console output.
- QA-1: I did not move my Part 1 drafts into e2e: FE's specs with FE's identifiers already exist on the branch.
- QA-1: No commit made: no spec changed.
- QA-1: Timeouts that pass in isolation are classed as environment, per the coordinator's note.
- QA-2: I ran FE's e2e specs rather than my Part 1 drafts: coordinator ruled the identifiers are FE's.
- QA-2: No commit made: I changed no spec. The PERF run rewrote spike/frame-rate-sound.md (uncommitted).
- QA-2: Cases that touch the mixer's crowd, C5 and C6 path, to be rerun on the head that carries FE's S3 crowd-swell fix (mixer.ts): TC-01 (C6 then C5 order, bed log), TC-05 (one bed, duck, crowd), TC-09 (bed RMS -24..-18 dBFS and master peak, audio-levels spec), TC-Q04 (C5 replaces C4), plus mixer.test.ts and TC-17 (frame rate, sound load). TC-07 and TC-06 resume beds, so rerun them too (cheap).
- QA-3: A full `pnpm e2e` was not repeated on 4416661: the changed files are audio and shell, and the audio specs plus the full unit suite were re-run; the earlier full run covers the rest on 8fff0fd.
- QA-3: TC-Q cases are not gate rows (coordinator ruling), so they are listed below, not in the table.
- QA-4: A full `pnpm e2e` was not repeated on ac1c465: the changed files are audio and shell, and the audio specs plus the full unit suite were re-run; the earlier full run covers the rest on 8fff0fd.
- QA-4: TC-Q cases are not gate rows (coordinator ruling), so they are listed below, not in the table.
- QA-5: No e2e or PERF run on 7c68aa6: the only change since ac1c465 is one README paragraph; those rows are attempt 4's results.
- QA-5: TC-Q cases are not gate rows (coordinator ruling), so they are listed below, not in the table.
- RV-fe-1: This is a Vite and TypeScript single-page app: no Next.js, Server Actions, Route Handlers, cookies or server. The security checklist reduces to the client boundary: no secrets, no `innerHTML`, no storage, no request added. R-016 holds: `cueView` drops names and roles, and the log has the §6 fields only.
- RV-fe-1: `createAudio`'s optional `env` parameter and its `state` getter go beyond the §7 sketch, but I counted them within the contract. The caller's `createAudio(ctx, muted)` is unchanged, `state` backs §6 `audio_state`, and `env` is the Q-11 test seam. `syncPage` takes an audio callback instead of the instance A-361 names; the behaviour is the same.
- RV-fe-1: Severity of RV-B-01: S2, because it fails an accepted AC in the Brief's own TC-06 scenario in a real browser, and the recorded proofs cannot see it. It does not touch the race result (INV-1 holds).
- RV-fe-1: The e2e spec quality (TC-06's conditional bed check F-03, TC-10's frame cadence F-04) is RV-qa's lane. RV-B-01 adds one fact for them: `setVisibility` does not stop rAF.
- RV-fe-1: No CodeGraph. Blast radius came from `fe.impact.md` plus grep (`LIVE`, `FrameLoop.onEvents`, the rAF registration order, `MAX_STEPS_PER_CALL`).
- RV-fe-2: FE's point stands: `remainingMs` follows the wall clock, so the view cannot show when the engine has caught up, and a step count would widen Q-09's view. My fix keeps the time window and only bounds it with fields the view already holds (`flow`, `remainingMs` at the hide). It needs no Brief change.
- RV-fe-2: Repros A and B drive `createAudio` with views at the times the shell would make them, not through `createShell`. The shell-level timing is read from code: the Podium is not a LIVE screen, so a click makes the first view after return (`shell.ts:55`, `loop.ts:18`). The finish beat is `FINISH_SHOWN_MS` = 1500 (`arena/animation.ts:9`) and Verification lasts 2.5 s (`flow.ts:19`).
- RV-fe-2: RV-B-04 is S2: it was introduced by the fix and silences the countdown, GO and the celebration in a realistic event flow. It does not touch the race result.
- RV-fe-2: No CodeGraph: blast radius by reading the diff and grep.
- RV-fe-3: The window is still a time shortcut, marked with a `shortcut:` comment at `index.ts:56` to `:64`. One limit remains. When the tab returns mid-race and the race is still running, the window outlasts the real catch-up by about 1.7% of the hidden time (about 2 s after 2 minutes away). A place chime or the C9 buzzer that falls in that stretch stays silent. Silence is the direction A-237 prefers, and the code comment names the upgrade path. I did not count it as a finding.
- RV-fe-3: `hiddenAt = hidden ? env.now() : 0` (`index.ts:82`) no longer changes the outcome, because `atHide` is `null` on a page loaded hidden, so the lag is 0 anyway. The line is harmless.
- RV-fe-3: Repros A and B drive `createAudio` with views timed as the shell would make them. The RV-B-01 repro and the race-ends-while-hidden repro run through `createShell` on the real engine. The real hidden-tab first-frame delay could not be measured (headless).
- RV-fe-3: The coordinator's note says this was the last G3 fix loop. It leaves no open S1 or S2.
