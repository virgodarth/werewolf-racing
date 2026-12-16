# SB-WI-20261204-05-v2: Solution brief

## 1. Header

**In one line:** the race gets a sound at every race moment, synthesised in code, and every screen of the version 5 flow gets a phone and tablet layout, so a host can run a race from a phone and the room hears it; on phones the standings are one leader row that opens the Top 10, search is a "Tìm người chơi" panel, and the clock and the followed runner's ID stay on screen.
**Decision:** synthesise every cue with the Web Audio API in one `src/app/audio/` module that reads flow states and snapshots only (ADR-006). No files, no licence, no new dependency. Layouts are CSS classes from media queries over the one DOM and the one arena, as the design spec draws them.
**Changes in version 2** (v1 was accepted by Virgo at G0 on 2026-12-11 and is kept as `solution-brief.v1.md`):

- **Virgo's small-screen amendment** (2026-12-11, `ui-proposal-2026-12-11-journey.md` §3): the leader row and Top 10 sheet (AC-FE-20), the "Tìm người chơi" search panel (AC-FE-21), and the clock and followed runner's ID always visible, checked by NFR-34 (AC-FE-22).
- **Re-based on WI-20261210-01's build rows 33 to 37** (Virgo's own answers in the WI-20261210-01 build session, recorded in handoff.md on `feat/WI-20261210-01`, not yet on `main`): every runner in view drawn, rows lane mod 5 in every class, stagger, the followed leader at 0.5x, up to 50 tags. WI-05 adds no drawing rule (A-350): AC-FE-11 now checks NFR-33, `draw.ts` leaves the trunk list and `board.ts` joins it.
- **AC-FE-12** is measured against NFR-31 v2: sheet and panel closed, the leader row is the phone's one ranked list.
- **v1 assumptions superseded or narrowed:** A-305, A-309, A-310 (this Brief); A-240 superseded and A-247 narrowed to its 55% figure (delta); A-265, A-271 on phones, A-288 superseded and A-267, A-280 updated to rows 34 and 36 (design); A-346 withdrawn. v1 decisions 7, 9 and 10 are changed by Virgo's own amendment and his build answers (rows 33 to 37); 11 is narrowed and 12 extended (§12 "Decisions settled").
- **Risk:** a phone may draw up to 181 figures (design measures); NFR-02 stays NOT PROVEN (A-357).
- **New:** A-350 to A-357. A-303's re-check against WI-20261210-01's As built at merge still applies (A-356).

**Decisions for Virgo before G0** (the numbered list in §12; recommendation in brackets):

- Blocking: **1** accept requirements delta v2 at P2 (yes); **2** accept design spec v2 at P3 (yes).
- **3** small-screen rule on phones only, not tablet portrait, Q-36 (yes); **4** the sheet or the panel may cover part of the race while the clock, the ID and ≥ 25% of the race stay visible, Q-37 (yes); **5** phone tags as many as fit, Q-38 (as many as fit).
- **6** the ID line shows the runner's tag text, Q-40 (tag text); **7** in phone landscape the ID sits in the standings overlay, Q-41 (accept); **8** landscape keyboard simulated at 180 px, portrait at 300 px, Q-42 (yes); **9** accept A-350 to A-357 (yes).

**Risk tier:** trunk (it edits the app shell every screen runs through, the shared tokens and `index.html`, the arena's one list (`board.ts`) and stage, and the build configuration; there is no flag, so it is undone only by a revert; eight trunk paths in §10, `board.ts` replacing v1's `draw.ts`)
**Why no flag:** the repository has no flag client; the layouts change nothing at desktop sizes, and the host's mute toggle silences sound at once. Kill switch: revert, rebuild, push to `gh-pages`, a few minutes.
**Scope:** audio and phone and tablet layouts only. Pace-to-clock is not here: Virgo moved it into WI-20261210-01 (handoff row 12; handoff.md line 391, "WI-20261204-05 now keeps audio and mobile only"), where it is Story 6.5.
**Targets:** §4, DRV-01 to DRV-07. Terms, sources and the key to IDs are at the end of §12. NFR-02 on an iPhone stays NOT PROVEN unless Virgo names one: emulation is not proof.
**Brief:** SB-WI-20261204-05-v2
**Work item:** WI-20261204-05
**Type:** feature
**Version:** 2
**Status:** accepted
**Readiness:** RR-WI-20261204-05-r1 (READY-WITH-ASSUMPTIONS); the v2 items are carried by A-350 to A-357
**ADR:** ADR-006 (proposed: OPT-1, Web Audio synthesis in code)
**Analysis record:** AR-WI-20261204-05, kept in ADR-006 section "Evaluation" (no separate file, as ADR-002 to ADR-005)
**Date:** 2026-12-15

## 2. Goal

A host runs the whole race from a phone, tablet or laptop, every screen fits and works by touch, and the room hears a cue at every race moment, with the race identical whether sound is on, off or toggled.

**Done when:** every AC in §5 is met on the merged head; `pnpm install --frozen-lockfile`, `pnpm typecheck`, `pnpm test`, `pnpm build` and `pnpm e2e` exit 0, WI-20261210-01's desktop layout spec included; the Task 5.a report states NFR-02 as PASS, FAIL or NOT PROVEN with Virgo's name; Virgo approves G4. Launch (G5) follows a deployment and one rehearsal race with sound through the room's speakers.

**Order:** WI-05 starts only after WI-20261210-01 merges. Before T-FE-01 the strategist re-checks this Brief against WI-20261210-01's `## 13. As built` and its Task 6.a answer (R-020 may move name tags to the canvas). A changed file, API or tag medium means a new version of this Brief, not a lane ruling (A-303). Rows 33 to 37 are read from `feat/WI-20261210-01`; the re-check compares them with the As built (A-356).
**Sound never changes the race (INV-1):** over 100 seeded 200-runner races run with sound on, off and toggled, places, crossing times, DNF lists and per-step position hashes are identical, and the audio source holds no `Math.random`, `crypto`, `Date.now` or engine command (AC-FE-07).
**Assumptions to confirm:** accepting v2 accepts A-350 to A-357 and the shape assumptions A-320 to A-331 and A-340 to A-345 as listed in §12; A-300 to A-319 stand as accepted at G0 except A-305, A-309 and A-310, which v2 supersedes. To decline one, name it.

**Out of scope:**

- pace-to-clock, effects and celebrations (WI-20261210-01, Story 6.5);
- recorded or licensed music, stock sounds, voice (NG-09, unless Q-26 picks files: then a new Brief version);
- spectators' own phones, casting, second screens (NG-10); a native app, an installable PWA, offline play (NG-11);
- a volume slider, a per-cue mixer, sound settings kept between sessions (NG-12); layouts tuned below 360 px, haptics (NG-13);
- canvas name tags, unless WI-20261210-01's Task 6.a answer already moved them (A-303);
- the journey items (crown and triangle markers, current location, scenery journey, camera modes: NG-14) and the WI-20261210-01 defects fixed in its fix round (NG-15);
- approving steering SR-5 (a governance step for Virgo); deploying and pushing (Virgo's own steps).

## 3. Chosen approach

1. **Audio first** (T-FE-01 to T-FE-07, ADR-006). The cue map as a pure function, the mixer against an injected sink, the fifteen recipes, then the unlock, hidden-tab and mute facade, then the shell wiring with INV-1 proven before any layout work.
2. **Device classes and the arena** (T-FE-08, T-FE-09). Breakpoint tokens and the viewport meta; the shell reads the class from `matchMedia` and gives the arena its stage size (`setDeviceClass`); the arena draws by WI-20261210-01's rules as built and gains no drawing rule (A-350).
3. **Screens** (T-FE-10, T-FE-18 to T-FE-20, T-FE-21, then T-FE-11 to T-FE-15). The leader row and Top 10 sheet, the search panel and the always-visible clock and ID; then the race screen per class, flow screens, iPhone specifics, rotation, wake lock, then the full fit grid over the 12 flow screens and the standings (13 in all).
4. **Proof** (T-FE-16, T-FE-17). The frame rate with sound on, the Task 5.a report, the whole suite.
5. **Seams kept.** The audio module imports only `src/engine/index.ts` types and sends no command (R-004); the arena still calls only `advance` and `snapshot`; Phaser stays `noAudio` (A-234). All text stays HTML (R-010) unless Task 6.a moved tags (A-303). No package is added.

**Figure: one sync feeds the screen, the arena and the audio module; nothing flows back to the engine**

```mermaid
flowchart LR
    subgraph ENG["src/engine (unchanged)"]
        G["Game: snapshot, events"]
    end
    subgraph APP["src/app"]
        SH["shell.ts: sync, flow state, device class"]
        AU["audio/: cues, mixer, synth, unlock, cue log"]
        WK["wake.ts: wake lock"]
        SC["screens and CSS per class"]
    end
    subgraph ARN["src/arena"]
        AR["arena.ts: setDeviceClass, stage size"]
        DR["draw.ts: rows 33 to 37 as built, unchanged"]
        BD["board.ts: leader row and Top 10 sheet on phones"]
    end
    G -->|"snapshot, events"| SH
    SH -->|"flow, digit, snapshot, command"| AU
    SH --> WK
    SH --> SC
    SH -->|"class"| AR --> DR
    AR --> BD
    AR -->|"advance, snapshot only"| G
    AU -.->|"never"| G
```

## 4. Drivers

| ID | Scenario | Measure |
|---|---|---|
| DRV-01 | INV-1 over seeded races (BR-11, NFR-28) | 0 differences over 100 seeds × 3 sound modes; 0 forbidden tokens in `src/app/audio/**` |
| DRV-02 | A race from Countdown to Final results with sound on (FR-71 to FR-77) | every cue of TC-01 logged in order; 0 cues for crossings 4 to N or lead changes |
| DRV-03 | Bytes (NFR-25, R-011) | 0 audio files in `dist/`; audio chunk ≤ 30 KB gzipped |
| DRV-04 | Levels and latency (NFR-26, NFR-27) | peak ≤ −1 dBFS; beds −24 to −18 dBFS RMS; one-shots ≤ −12 dBFS RMS; duck 6 ± 1 dB within 50 ms; `startAt − eventAt` ≤ 100 ms |
| DRV-05 | Every screen at the five sizes and 320 px, both languages (NFR-14, NFR-29 to NFR-31, NFR-33, NFR-34) | 0 px horizontal scroll, 0 clipped strings, targets ≥ 44 px, inputs ≥ 16 px; race area pp ≥ 45%, pl ≥ 70%, tp ≥ 55%, tl ≥ 75%; band ≤ 56 px; on phones (NFR-33, NFR-34) 0 tag collisions, tags ≥ 12 px, ≤ 50 tags, and the clock and the followed runner's ID inside the visual viewport in 100% of frames from Ready to Finishing |
| DRV-06 | Frame rate with sound (NFR-01, NFR-02) | MacBook Pro M4 Pro, Chrome, 1920x1080, 200 runners, sound on: median ≥ 55 fps, 1% low ≥ 45 fps; iPhone Safari median ≥ 30 fps or NOT PROVEN |
| DRV-07 | Cost of change | 0 new dependencies; desktop layout unchanged (WI-10-01 `race-layout.spec.ts` passes) |

## 5. Lane split

| Lane | Skill | Scope in this WI | Acceptance criteria | Depends on | Artifacts expected |
|---|---|---|---|---|---|
| DB | dba-agent | not applicable: no database; nothing persisted, sound settings included (NG-12, R-016) | - | - | - |
| WF | camunda-senior-agent | not applicable: D19 and D20 are analysis models; no process engine | - | - | - |
| BE | backend-principal-agent | not applicable: no server; a static site on GitHub Pages | - | - | - |
| FE | nextjs-principal-agent, the TypeScript lane as in WI-01 to WI-20261210-01 (A-46) | `src/app/**` (new `audio/`, `wake.ts`, `device.ts`), `src/arena/arena.ts`, `src/arena/board.ts` (phone form of the one list), `src/styles/**`, `index.html`, `audio.html`, `vite.config.ts` (one build input), `e2e/**`, `docs/delivery/WI-20261204-05/spike/` | AC-FE-01 to AC-FE-22 | G0; WI-20261210-01 merged with rows 33 to 37 as built (A-356); this Brief re-checked against its §13 and Task 6.a answer (A-303); an iPhone named before T-FE-16 or NOT PROVEN recorded | code, tests, the Task 5.a report, one screenshot per state per class in both languages, `audit_project.py` report |
| MO | mobile-principal-agent | not applicable: no native app, no store build, no PWA (NG-11). "Phone" means the same web page in a phone browser, which is FE work | - | - | - |
| RV | nextjs-reviewer-agent (RV-fe, two slices: audio, layouts) + engineering:code-review (RV-cr, audio slice and `board.ts`) + ui-ux-designer-agent in review mode (RV-ux) + playwright-qa-agent (RV-qa, the e2e specs) | per-slice diffs with break-it passes (trunk). Audio: a call into the engine, a shared random stream, `Date.now`, a one-shot replayed after a hidden tab, a cue before the unlock that plays later, a name in the cue log. Layouts: any change to the built draw rule, a sheet or panel that hides the clock or the ID, a keyboard that opens without a tap, a control that sends an engine command, a target under 44 px, a string clipped in Vietnamese, a desktop size whose layout changed. RV-ux checks every state per class against the design spec, the unrendered screens first | each reviewer PASS; no open S1 or S2; at least three `break-it:` rows per code reviewer | FE | one review envelope per reviewer |
| QA | playwright-qa-agent | TC-01 to TC-20 on the production build served by `vite preview` on this Mac: Chrome at the five sizes and 320 px with touch emulation, 1280x720 and 1920x1080; plus the Task 5.a device row | all TC pass | G3 | run report, JUnit, traces, screenshots |
| DC | technical-writer-agent | `README.md` sections "Sound" and "Phones and tablets"; dated erratum lines in the WI-05 design spec for what the build settles | AC-DC-01, AC-DC-02 | G3 | doc diffs, doc_audit report |

**Acceptance criteria:**

| AC | Statement | Check |
|---|---|---|
| AC-FE-01 | Cue map (FR-71, C1 to C15, A-235, A-307): (a) `cueActions(prev, next)` over the shell's view (flow state, countdown digit, `finishedCount`, `remainingMs`, runner count, last host command) returns the action the delta §2.1 names for each row C1 to C15, and none for Rules, Assembly, Reveal, Ready, the stop dialog, crossings 4 to N and a lead change; (b) C7 plays once per rise of `finishedCount` through 1 to P with that ordinal's chime, 150 ms apart within one sync; (c) C9 fires once in the sync where the clock reaches 0:00 (`remainingMs` reaches 0) while any runner is still running (`finishedCount` < runners), whether or not places are left open, as the delta's C9 row says; a random place gets no chime; (d) C5 replaces C4 for the rest of the race; (e) C10 needs the Skip command; C15 is a flow change from Podium or Results to Ready, Rules or Setup | `pnpm exec vitest run src/app/audio/cues.test.ts` |
| AC-FE-02 | Mixer (FR-76, NFR-26 rules, A-236): (a) at most one music bed (C4, C5 or C11) plus the crowd bed; (b) at most 4 one-shot voices, a fifth stops the oldest; (c) beds duck by 6 dB within 50 ms while C3, C7, C9, C12 or C13 plays and return after; (d) a cut (C2, C13, C15) ramps beds to −60 dB in ≤ 100 ms (200 ms for C13, C15); (e) proven against the fake sink in `test-support/fake-audio.ts` | `pnpm exec vitest run src/app/audio/mixer.test.ts` |
| AC-FE-03 | Unlock (FR-72, A-231, A-300): (a) one `AudioContext` for the page, created or resumed on the first `pointerdown`, `touchend` or `keydown` by a listener in the shell itself, so a gesture before the audio chunk has loaded still unlocks; the module receives that context; (b) a cue before it is dropped, not queued; (c) in Chrome launched with `--autoplay-policy=user-gesture-required`, the context is not `running` before a gesture and is `running` before GO after Continue on the Rules card | `pnpm exec vitest run src/app/audio/unlock.test.ts && pnpm exec playwright test e2e/audio-unlock.spec.ts` |
| AC-FE-04 | Hidden tab (FR-73, A-237, A-306): (a) on `visibilitychange` to hidden the context suspends within 100 ms and no cue starts; (b) on visible it resumes the current flow state's beds only; (c) the first sync after visible plays no one-shot, so the catch-up's events (winner, places, FINISHED) are silent | `pnpm exec vitest run src/app/audio/visibility.test.ts && pnpm exec playwright test e2e/audio-flow.spec.ts -g hidden` |
| AC-FE-05 | Mute (FR-74, FR-75, A-274): (a) toggling off ramps the master to −60 dB in ≤ 100 ms and sets `aria-pressed="false"`; on restores the current state's beds, no missed one-shots; (b) the pressed state lives in memory only; a reload starts with sound on; (c) `prefers-reduced-motion: reduce` does not mute; (d) off shows the crossed-speaker glyph, a shape change, not colour alone | `pnpm exec vitest run src/app/audio/mute.test.ts && pnpm exec playwright test e2e/audio-flow.spec.ts -g mute` |
| AC-FE-06 | Levels and budget (NFR-25, NFR-26, A-301, A-308): (a) `audio.html` renders each cue and the busiest permitted mix with an `OfflineAudioContext` and publishes peak and RMS; master peak ≤ −1 dBFS, beds −24 to −18 dBFS RMS, one-shots ≤ −12 dBFS RMS, duck 6 ± 1 dB within 50 ms; (b) `dist/` holds no `.mp3`, `.ogg`, `.wav`, `.m4a`, `.aac`, `.flac`, `.opus` or `.webm`; (c) the shell loads the audio module by dynamic `import()`; the budget spec finds its chunk from `dist/.vite/manifest.json` (`build.manifest` on) or by the module's entry name, never by a guessed file name, and that chunk is ≤ 30 KB gzipped | `pnpm build && pnpm exec playwright test e2e/audio-levels.spec.ts e2e/audio-budget.spec.ts` |
| AC-FE-07 | INV-1 (BR-11, NFR-28, R-001, R-003, R-004, A-246): (a) for 100 seeds, a 200-runner race at the 30 s preset driven through `createShell` at fixed `nowMs` steps, with the real audio module on a fake sink, run with sound on, off and toggled at seeded test times, and once with an audio module whose `onSync` throws, gives identical places, crossing times, DNF lists and a hash of every step's positions; (b) `seam.test.ts` finds in `src/app/audio/**` no `Math.random`, `crypto`, `Date.now`, `advance(`, `restart(`, `stopRace(`, `skipToResults(` and no import of an engine path other than `src/engine/index.ts`; (c) crowd noise comes from the module's fixed generator; (d) cue-log entries carry only the fields of §6; (e) an `onSync` that throws is caught in the shell, logged, and leaves the sync and the screen unchanged (A-315) | `pnpm exec vitest run src/app/audio/inv1.test.ts src/app/seam.test.ts` |
| AC-FE-08 | Latency and cuts (NFR-27, A-302): over a seeded 8-runner race at the 30 s preset in Chrome: (a) every logged cue has `startAt − eventAt` ≤ 100 ms; (b) Restart countdown at 2 cuts ticks in ≤ 100 ms, plays no C3, and the next countdown ticks from 3; (c) a confirmed stop cuts beds in ≤ 200 ms and logs C13 once; (d) Race again or New race from the Podium silences all in ≤ 200 ms; (e) `outputLatency` is written to the run report, not asserted | `pnpm exec playwright test e2e/audio-flow.spec.ts` |
| AC-FE-09 | Not by sound alone (FR-77): with sound muted, each cued event shows its visual twin of the design's FR-77 table (digits, GO, "Nước rút" panel, winner block, "Đã về đích n / N", Verification, Podium, Cancelled `role="alert"`, Final results) exactly as with sound on | `pnpm exec playwright test e2e/audio-flow.spec.ts -g visual` |
| AC-FE-10 | Device classes (FR-78, A-239, A-262, A-244): (a) `src/styles/tokens.css` holds the design's `bp.*`, `bar.*`, `band.*`, `size.*` tokens; (b) the class comes from `matchMedia` with those queries, never the user agent (no `navigator.userAgent` or `platform` under `src/`); (c) `index.html`'s viewport meta adds `viewport-fit=cover` and `interactive-widget=resizes-content`; (d) at 1280x720 and 1920x1080 the class is desktop and WI-10-01's `race-layout.spec.ts` passes unchanged | `pnpm exec vitest run src/app/device.test.ts && pnpm exec playwright test e2e/race-layout.spec.ts` |
| AC-FE-11 | Arena on phones and tablets (FR-80 v2, restated FR-17, NFR-33, A-321, A-325, A-326, A-343, A-344, A-350): (a) WI-05 changes no drawing rule: rows, stagger, the drawn set, scale, strips and the tag rule stay WI-20261210-01's as built, and `src/arena/draw.ts` is unchanged; (b) the shell gives the arena its stage size per class through `ArenaHandle.setDeviceClass`; `src/arena/index.ts` runtime exports are unchanged; (c) over 3 seeded 200-runner races at the 60 s preset at 360x800 and at 800x360: 0 frames with two visible tags overlapping, every visible tag ≥ 12 px, the leader's and the followed runner's tags visible in 100% of RACING frames, no frame with more than 50 tags; (d) tags and drawn figures per frame are written to the run report, not gated | `git diff --exit-code main -- src/arena/draw.ts && pnpm exec vitest run src/arena/loop.test.ts && pnpm exec playwright test e2e/mobile-tags.spec.ts` |
| AC-FE-12 | Race screen layouts (FR-78, NFR-31 v2, A-261, A-263, A-264, A-266, A-322): from Ready to Finishing with 200 runners and the Top 10 sheet and the search panel closed: (a) pp race area ≥ 45% of the height, pl ≥ 70% of the area net of opaque overlays, tp ≥ 55% of the height with its two-column Top 10 as shown (A-285), tl ≥ 75% (NFR-18) (DRV-05; the design measured 53.1%, 62.5%, 72.3%, 58.0% and 76.1% at the five sizes); (b) control band ≤ 56 px; the pp top bar of 81 px carries the ID line and is not the band (A-341); (c) exactly one ranked list: on phones the leader row, on tp the two-column Top 10, on tl as built; (d) Finishing puts the winner block above the leader row on phones and above the list on tp; "Đã về đích n / N" is the status line on pp, pl and tp and stays a chip on tl (A-266); (e) with the sheet or the panel open, the figures are written to the run report, not gated (the design reports net 36.0% at 360x640 and 38.8% at 360x800 with the Top 10 open; NFR-34's ≥ 25% governs that case) | `pnpm exec playwright test e2e/mobile-race.spec.ts` |
| AC-FE-13 | Flow screens and strings (FR-78, design "Screens and states" and string table, A-276, A-277, A-289, A-341): (a) Rules, Setup, Reveal, Podium, Final results, standings and the stop dialog follow the design per class: one scrolling column, sticky action bar with the primary first; (b) new keys `restart_short`, `following` and `find_panel` exist in both languages, `close` is reused, and a missing key fails `pnpm typecheck`; (c) on phones find is reached only through the search panel (AC-FE-21); (d) on phones `time_left` and `participants` are in the accessibility tree and not visible, and the find result shows as the visible ID line; on tablets `participants` is visible and `time_left` is the clock's accessible name (A-289); desktop is unchanged | `pnpm typecheck && pnpm exec vitest run src/app/strings.test.ts && pnpm exec playwright test e2e/mobile-screens.spec.ts` |
| AC-FE-14 | Fit grid (NFR-14, NFR-29, NFR-30, A-311): for each of the 13 screens, the 12 flow screens (Rules, Setup, Reveal, Ready, Countdown, Racing, FinalStretch, Finishing, Verification, Podium, Final results, Cancelled) and the standings, at each of the five sizes, in Vietnamese and in English, with V060 and the 40-code-point name: 0 px horizontal scroll, 0 clipped strings, every control's hit area ≥ 44x44 px, every text input ≥ 16 px; at 320x640 every screen has 0 px horizontal scroll; on the phone sizes each race screen is also checked with the Top 10 sheet open and with the search panel open. Screens the design marks "not rendered, unverified" (the standings at stop; Final results at 1024x768) are in the grid like the rest, and so are Verification, Podium, Reveal and Cancelled, which the design rendered once | `pnpm exec playwright test e2e/mobile-fit.spec.ts` |
| AC-FE-15 | iPhone specifics (FR-81, FR-82, A-275, A-281): (a) with 47 px side insets and a 21 px home indicator emulated, no control or string sits under an inset; the race canvas may bleed; (b) where `document.fullscreenEnabled` is false the toggle stays `aria-disabled` with its reason, and a tap shows `fullscreen_unavailable` in a polite toast for 3 s; (c) focusing the names field or the search panel's field does not change the visual viewport scale | `pnpm exec playwright test e2e/mobile-iphone.spec.ts` |
| AC-FE-16 | Rotation and memory (FR-79, NFR-32, A-233, A-287): (a) from FinalStretch in portrait with a found runner followed, rotating to landscape settles the layout in ≤ 500 ms with the flow state, clock, followed runner, places, typed names, toggles and an open Top 10 sheet or search panel unchanged, and no reload; (b) JS heap after 20 rotations during a race is within 10% of heap after the tenth; (c) 20 Race again cycles with sound on keep NFR-08 (heap after cycle 20 within 10% of cycle 10); (d) heap is measured through a Chrome DevTools Protocol session: `HeapProfiler.collectGarbage`, then `Runtime.getHeapUsage` `usedSize`, at each measured point | `pnpm exec playwright test e2e/mobile-rotate.spec.ts` |
| AC-FE-17 | Wake lock (FR-83, A-243): (a) where `navigator.wakeLock` exists, a screen lock is requested when Countdown starts and released when Podium, Final results or Cancelled shows; (b) a rejected request shows nothing and the race goes on; (c) where the API is missing nothing is called | `pnpm exec vitest run src/app/wake.test.ts` |
| AC-FE-18 | Frame rate with sound (NFR-01, NFR-02, Task 5.a, A-245, A-316, A-319): (a) `e2e/app-perf.spec.ts`, run with `PERF=1` in headed Chrome with the GPU on the reference MacBook Pro M4 Pro at 1920x1080, plays 3 seeded 200-runner races at the 60 s preset in the app with sound on and fails unless each race's median is ≥ 55 fps and 1% low ≥ 45 fps; it writes the numbers to `spike/task-5a-report.md`; without `PERF=1` it is skipped, so `pnpm e2e` stays device-independent; (b) at 360x800 with Chrome's 4x CPU throttle the same run is reported with drawn figures and tags per frame (up to 181 figures, A-357), marked indicative, not asserted; (c) the report states NFR-02 as PASS or FAIL on the iPhone Virgo named, or `NOT PROVEN (Virgo, <date>)` | `PERF=1 pnpm exec playwright test e2e/app-perf.spec.ts && grep -qF -e 'NFR-02: PASS' -e 'NFR-02: FAIL' -e 'NFR-02: NOT PROVEN (Virgo' docs/delivery/WI-20261204-05/spike/task-5a-report.md` |
| AC-FE-19 | Build and seams (R-004, R-015, R-016, DRV-07): (a) `package.json` and `pnpm-lock.yaml` unchanged; (b) no `localStorage`, `sessionStorage` or request added under `src/app/`; (c) `pnpm install --frozen-lockfile`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm e2e` and `audit_project.py` exit 0 | `git diff --exit-code main -- package.json pnpm-lock.yaml && pnpm install --frozen-lockfile && pnpm typecheck && pnpm test && pnpm build && pnpm e2e` |
| AC-FE-20 | Leader row and Top 10 sheet (FR-85, FR-17 v2, BR-11, A-323, A-340, A-351, A-355): on phones from Ready to Finishing: (a) the standings are one 44 px leader row showing "1", the leader's tag text (18 code points, then "…"), its percentage and a chevron, with `aria-expanded` and an accessible name that includes "Top 10"; no crown (NG-14); (b) a tap opens the full Top 10: in pp in place above the band, scrolling, with the race keeping ≥ 25% of the visual viewport (AC-FE-22 c); in pl the overlay grows downwards and scrolls; (c) a second tap, a tap outside, Escape or Đóng closes it and focus returns to the leader row; every screen starts with it closed; (d) the leader row changes in place when the leader changes, and FR-61's row animation runs inside the open Top 10; (e) two runs of one seed, one with the sheet opened and closed at set times, give the same places and crossing times | `pnpm exec vitest run src/arena/board.test.ts && pnpm exec playwright test e2e/mobile-sheet.spec.ts` |
| AC-FE-21 | Search panel (FR-86, FR-26, BR-11, A-324, A-329, A-342, A-355): on phones in Assembly and from Ready to Finishing: (a) find is offered only through a 44 px control named "Tìm người chơi" / "Find a player"; (b) it opens a panel with its field focused, and while the panel is closed no text field holds focus (the Assembly names field excepted when the host taps it); (c) matching is FR-26's (A-66), up to 10 matches; with the keyboard simulated (300 px in portrait, 180 px in landscape, Q-42) the panel is one row (field and Đóng) with a match window of 2 rows in pp and 1 in pl, matches 3 to 10 scrolling inside it, the field, Đóng and the window fully visible, and the pp progress strip yields; (d) pp: the panel replaces the leader row and the band while open; pl: it floats where the standings overlay is and repeats the ID line; (e) selecting a match follows that runner as FR-26 does; selecting, Đóng or Escape closes it and returns focus to the control; (f) two runs of one seed, one with searches at set times, give the same places and crossing times; tablets keep the design's find field | `pnpm exec playwright test e2e/mobile-search.spec.ts` |
| AC-FE-22 | Clock and followed ID always visible (FR-84, NFR-34, A-322, A-330, A-331, A-341, A-345, A-352, A-353): (a) the ID line "Đang theo dõi {tên}" / "Following {name}" is a polite live region showing the followed runner's tag text, and the leader's when nobody was found; it sits on the pp top bar's second line and in the pl standings overlay under the leader row (A-341; the pl placement departs from delta A-322 and hangs on Q-41); tablets have no ID line and stay as in v1 (design A-341, A-346 withdrawn); (b) at 360x640, 360x800 and 800x360, in 100% of sampled frames from Ready to Finishing, the race clock and the ID line lie fully inside `window.visualViewport`, with the sheet open, the panel open, the keyboard simulated at 300 px in portrait and 180 px in landscape (A-331, Q-42) and the stop dialog open (in pl the scrim stops short of the standings overlay, A-345); (c) with the sheet or the panel open the visible race area is ≥ 25% of the visual viewport height; (d) failing frames are counted and must be 0 | `pnpm exec playwright test e2e/mobile-visible.spec.ts` |
| AC-DC-01 | `README.md` gains "Sound" (what plays when, the first-tap unlock, mute, synthesised and original cues, how to render levels with `audio.html`) and "Phones and tablets" (the device classes, the five checked sizes, NFR-02's status); nothing calls a role official | `python3 <technical-writer-agent>/scripts/doc_audit.py README.md && grep -qx '## Sound' README.md && grep -qx '## Phones and tablets' README.md && test "$(grep -ci official README.md)" = "$(grep -ci unofficial README.md)"` (every line that says official says unofficial) |
| AC-DC-02 | `design/wi-20261204-05/design-spec.md` gains dated erratum lines only, for what the build settles: the fit results on the screens the design did not render, the expanded-list figures, any margin that moved | `git diff --numstat main -- docs/discovery/werewolf-chase/design/wi-20261204-05/design-spec.md \| awk '{d+=$2} END{exit d>0}'` (0 deleted lines; passes when the file is unchanged) |

**Tasks:**

In command cells, `\|` is Markdown's escape for a shell pipe `|`; no command uses a regex alternation.

Build order. Nothing starts before the re-check of A-303. T-DC-01 and T-DC-02 run after G3. T-FE-05 proves INV-1 before any layout task. T-FE-10 builds the bars and band per class first; T-FE-18 to T-FE-20 then build the leader row, the search panel and the ID line; T-FE-21 runs the full AC-FE-12 measurement last, so every proving spec passes in task order (the split the observer named T-FE-10a and 10b; T-FE-21 because task IDs are T-<LANE>-nn). The table lists them in that order. Each task commits on its own with its ID.

| Task | Lane | AC | Files or area | Proving command |
|---|---|---|---|---|
| T-FE-01 | FE | AC-FE-01 | `src/app/audio/cues.ts`, `cues.test.ts` | `pnpm exec vitest run src/app/audio/cues.test.ts` |
| T-FE-02 | FE | AC-FE-02 | `src/app/audio/mixer.ts`, `test-support/fake-audio.ts`, `mixer.test.ts` | `pnpm exec vitest run src/app/audio/mixer.test.ts` |
| T-FE-03 | FE | AC-FE-06 | `src/app/audio/synth.ts` (fifteen recipes, fixed noise generator, provenance note), `audio.html`, `src/app/audio/harness.ts`, `vite.config.ts` (input `audio`, `build.manifest: true`), `e2e/audio-levels.spec.ts` | `pnpm exec playwright test e2e/audio-levels.spec.ts` |
| T-FE-04 | FE | AC-FE-03, AC-FE-04, AC-FE-05 | `src/app/audio/index.ts` (context, unlock, visibility, mute, cue log), `src/app/toggles.ts` (wire the button, glyph states), `unlock.test.ts`, `visibility.test.ts`, `mute.test.ts` | `pnpm exec vitest run src/app/audio` |
| T-FE-05 | FE | AC-FE-07 | `src/app/shell.ts` (dynamic import, one call per sync, command hints), `src/app/audio/inv1.test.ts`, `src/app/seam.test.ts` (audio guards) | `pnpm exec vitest run src/app/audio/inv1.test.ts src/app/seam.test.ts` |
| T-FE-06 | FE | AC-FE-03, AC-FE-04, AC-FE-05, AC-FE-08, AC-FE-09 | `e2e/audio-unlock.spec.ts`, `e2e/audio-flow.spec.ts` (per-file `launchOptions` with the autoplay flag) | `pnpm exec playwright test e2e/audio-unlock.spec.ts e2e/audio-flow.spec.ts` |
| T-FE-07 | FE | AC-FE-06 | `e2e/audio-budget.spec.ts` (Node-side: walks `dist/`, gzips the audio chunk) | `pnpm build && pnpm exec playwright test e2e/audio-budget.spec.ts` |
| T-FE-08 | FE | AC-FE-10 | `src/styles/tokens.css` (breakpoint and size tokens), `index.html` (viewport meta), `src/app/device.ts`, `device.test.ts` | `pnpm exec vitest run src/app/device.test.ts && pnpm exec playwright test e2e/race-layout.spec.ts` |
| T-FE-09 | FE | AC-FE-11 | `src/arena/arena.ts` (`setDeviceClass`: stage size per class), `loop.test.ts`, new `e2e/mobile-tags.spec.ts` (NFR-33 over 3 seeded races at 360x800 and 800x360) | `git diff --exit-code main -- src/arena/draw.ts && pnpm exec vitest run src/arena/loop.test.ts && pnpm exec playwright test e2e/mobile-tags.spec.ts` |
| T-FE-10 | FE | AC-FE-12 | `src/styles/app.css` and `arena.css` race-screen bars and band per class, `src/app/screens/arena.ts` (band, progress strip, top bar per class), new `e2e/mobile-race.spec.ts` with its bars-and-band cases (AC-FE-12 b) | `pnpm exec playwright test e2e/mobile-race.spec.ts -g bars` |
| T-FE-18 | FE | AC-FE-20 | `src/arena/board.ts` (phone form: leader row, Top 10 sheet), `board.test.ts`, the sheet's CSS, new `e2e/mobile-sheet.spec.ts` | `pnpm exec vitest run src/arena/board.test.ts && pnpm exec playwright test e2e/mobile-sheet.spec.ts` |
| T-FE-19 | FE | AC-FE-21 | new `src/app/screens/search-panel.ts` (reusing the built find matching), its CSS, the Assembly and race-screen controls, new `e2e/mobile-search.spec.ts` | `pnpm exec playwright test e2e/mobile-search.spec.ts` |
| T-FE-20 | FE | AC-FE-22 | the ID line in `src/app/screens/arena.ts` per class, the pl stop-dialog scrim, new `e2e/mobile-visible.spec.ts` (test-only frame sampler, A-353) | `pnpm exec playwright test e2e/mobile-visible.spec.ts` |
| T-FE-21 | FE | AC-FE-12 | the AC-FE-12 measurement cases in `e2e/mobile-race.spec.ts` (race area, one ranked list, Finishing, open-sheet report) | `pnpm exec playwright test e2e/mobile-race.spec.ts` |
| T-FE-11 | FE | AC-FE-13 | flow-screen CSS per class, `src/app/strings.ts` (`restart_short`, `following`, `find_panel`), `strings.test.ts`, new `e2e/mobile-screens.spec.ts` | `pnpm typecheck && pnpm exec vitest run src/app/strings.test.ts && pnpm exec playwright test e2e/mobile-screens.spec.ts` |
| T-FE-12 | FE | AC-FE-15 | safe-area padding with `env()`, the fullscreen toast in `toggles.ts`, 16 px inputs, new `e2e/mobile-iphone.spec.ts` | `pnpm exec playwright test e2e/mobile-iphone.spec.ts` |
| T-FE-13 | FE | AC-FE-16 | resize handling in `shell.ts` and `arena.ts` (camera cut on rotation), new `e2e/mobile-rotate.spec.ts` | `pnpm exec playwright test e2e/mobile-rotate.spec.ts` |
| T-FE-14 | FE | AC-FE-17 | `src/app/wake.ts`, its call in `shell.ts`, `wake.test.ts` | `pnpm exec vitest run src/app/wake.test.ts` |
| T-FE-15 | FE | AC-FE-14 | new `e2e/mobile-fit.spec.ts` (13 screens × 5 sizes × 2 languages, plus 320 px) | `pnpm exec playwright test e2e/mobile-fit.spec.ts` |
| T-FE-16 | FE | AC-FE-18 | new `e2e/app-perf.spec.ts` (skipped without `PERF=1`), `docs/delivery/WI-20261204-05/spike/task-5a-report.md` | `PERF=1 pnpm exec playwright test e2e/app-perf.spec.ts && grep -qF -e 'NFR-02: PASS' -e 'NFR-02: FAIL' -e 'NFR-02: NOT PROVEN (Virgo' docs/delivery/WI-20261204-05/spike/task-5a-report.md` |
| T-FE-17 | FE | AC-FE-19 | the whole suite; `playwright.config.ts` timeouts only if a spec needs them | `git diff --exit-code main -- package.json pnpm-lock.yaml && pnpm install --frozen-lockfile && pnpm typecheck && pnpm test && pnpm build && pnpm e2e` |
| T-DC-01 | DC | AC-DC-01 | `README.md` sections "Sound" and "Phones and tablets" | `python3 <technical-writer-agent>/scripts/doc_audit.py README.md && grep -qx '## Sound' README.md && grep -qx '## Phones and tablets' README.md` |
| T-DC-02 | DC | AC-DC-02 | erratum lines in `docs/discovery/werewolf-chase/design/wi-20261204-05/design-spec.md` | `git diff --numstat main -- docs/discovery/werewolf-chase/design/wi-20261204-05/design-spec.md \| awk '{d+=$2} END{exit d>0}'` |

## 6. Data delta

**Migration intent:** none: nothing is stored. The cue log and the mute state live in memory for one page load (NG-12, R-016).

```dbml
// In memory only; published read-only as window.__audioLog for the e2e specs
Table cue_log_entry {
  seq int [pk, note: 'order of logging']
  cue varchar [not null, note: 'C1 to C15']
  action varchar [not null, note: 'start | stop | cut | drop']
  event_at double [not null, note: 'performance.now() of the sync that shows the event']
  start_at double [note: 'performance.now() when the source started or the ramp began; null for drop']
  ramp_end_at double [note: 'when a mute or cut reaches -60 dB']
  reason varchar [note: 'drop reason: locked | hidden | catch-up; no participant data, R-016']
}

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
| `cueActions(prev, next)` | `src/app/audio/cues.ts` (pure) | two shell views: flow, digit, `finishedCount`, `remainingMs`, runners, command | cue actions | none |
| `createAudio()` | `src/app/audio/index.ts`, loaded by dynamic `import()` | - | `{ onSync(view), setMuted(on), log }` | a missing `AudioContext` returns a silent instance; nothing throws into the shell |
| `onSync(view)` | audio instance | the shell's view after each sync | plays, cuts or drops cues | none |
| `setDeviceClass(cls)` (new handle method) | `ArenaHandle`, `src/arena/arena.ts` | `phone`, `tablet` or `desktop` plus orientation | the stage size for that class from the next frame; no drawing rule changes (A-350) | none; runtime exports of `src/arena/index.ts` unchanged |
| `deviceClass()` | `src/app/device.ts` | - | class and orientation from `matchMedia` | none |
| `holdWake()`, `releaseWake()` | `src/app/wake.ts` | - | - | a rejected request is swallowed (FR-83) |

## 8. UI states

**Design:** `docs/discovery/werewolf-chase/design/wi-20261204-05/design-spec.md` version 2 (proposed, final revision dated 2026-12-15), sections "Changes in version 2", "Chosen direction", "Screens and states", "Tokens", "Accessibility", with its boards and `measures.json`; binding for the FE lane once Virgo accepts it at P3 (decision 2). That revision carries its observer errata: tablets get no ID line and stay as in v1 (A-346 withdrawn); the keyboard is 300 px with 180 px proposed for landscape (Q-42); Top 10-open figures are reported net (36.0%, 38.8%). Departures from the delta: A-341's phone-landscape ID placement (Q-41), the 180 px landscape keyboard against A-331's 300 px (Q-42) and A-289 (v1 decision 11). An erratum that changes an AC means a new Brief version. Desktop screens stay as design v3 and WI-20261210-01 built them.

| Screen or component | Loading | Empty | Error | Success |
|---|---|---|---|---|
| Sound toggle | silent until the first gesture; no "locked" state shown (A-274) | - | no `AudioContext`: the toggle still works and nothing plays | speaker with waves, `aria-pressed="true"`; off: crossed speaker |
| Race screens, pp | placeholders until strips load; Ready waits for the drawn runners' art (row 37) | search with no text shows nothing | search not found or several matches in the panel; the stop dialog full width below the top bar | race on top, progress strip, leader row, 56 px band; 81 px top bar with clock and ID line |
| Race screens, pl | as pp | as pp | as pp, the stop dialog in the left of the race (A-345) | one 46 px top bar holds every control and the progress bar; standings overlay with the leader row and the ID line |
| Race screens, tp | as built | as v1 | as v1 | as v1: race on top, two-column Top 10, 56 px band with the find field |
| Top 10 sheet (phones) | - | fewer than 10 runners: as many rows | - | opens from the leader row; closes by tap, outside tap, Escape or Đóng; focus back to the row |
| Search panel (phones) | - | empty field: no list | no match or several: up to 10 listed (2 or 1 with the keyboard) | field focused on open; a match follows that runner and closes the panel |
| Race screens, tl | as desktop | as desktop | as desktop | desktop rules re-flowed, not scaled (A-284) |
| Flow screens (Rules, Setup, Reveal, Podium, Final results, standings) | Setup usable at once; Reveal "Đang chia vai…" | Setup "0 / 200", Chia vai `aria-disabled` with its reason | Setup's issue list scrolls into view above the textarea | one column, sticky action bar, primary first and full width on phones |
| Verification, Cancelled | nothing loads | - | Cancelled within 1 s of the confirm | referee panel over the list region (pp) or the right 60% (pl); Cancelled `role="alert"` |
| Fullscreen toggle | - | - | unavailable: `aria-disabled`, dashed edge, toast for 3 s on tap | `aria-pressed` follows `fullscreenchange` |

## 9. Test cases

TC-01 covers: AC-FE-01, AC-FE-08

```gherkin
Scenario: Cues follow the flow
  Given sound on and unlocked, and an 8-runner race at the 30 s preset on the seed the spec fixes, chosen so that FinalStretch starts, three runners cross and the clock reaches 0:00 with runners still running
  When the race runs from Countdown to Final results
  Then the cue log is exactly C1, C1, C1, C3, C4, C6, C5, C7, C7, C7, C9, C11, C12, C14, in that order
  And no cue is logged for crossings 4 to 8 or a lead change
  And every logged cue started within 100 ms of its event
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
  And given Finishing with places decided, when the host selects Skip to results, C10 is logged and the beds stop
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
  Then the master reaches -60 dB within 100 ms and aria-pressed is "false"
  And with reduced motion emulated the toggle alone decides
  And after a reload aria-pressed is "true"
```

TC-08 covers: AC-FE-07

```gherkin
Scenario: Sound never changes the race (INV-1)
  Given 100 seeds and 200 runners at the 30 s preset
  When each race runs with sound on, with sound off and with sound toggled at seeded times
  Then places, crossing times, DNF lists and per-step position hashes are identical
  And the audio source has no Math.random, crypto, Date.now, engine command or engine path other than index.ts
```

TC-09 covers: AC-FE-06

```gherkin
Scenario: Levels and budget
  Given audio.html rendering every cue and the busiest mix offline
  Then the master peak is at most -1 dBFS, beds are -24 to -18 dBFS RMS and one-shots at most -12 dBFS RMS
  And the production build holds no audio file and an audio chunk of at most 30 KB gzipped
```

TC-10 covers: AC-FE-09

```gherkin
Scenario: Not by sound alone
  Given sound muted
  When each cued event occurs
  Then its visual state shows exactly as with sound on
```

TC-11 covers: AC-FE-10, AC-FE-13, AC-FE-14

```gherkin
Scenario Outline: Every screen fits
  Given the viewport <size> in <lang>, with V060 and the 40-code-point name
  When each of Rules, Setup, Reveal, Ready, Countdown, Racing, FinalStretch, Finishing, Verification, Podium, Final results, Cancelled and the standings shows
  Then there is no horizontal scroll and no clipped string, also with the Top 10 sheet open and with the search panel open on each race screen at the phone sizes
  And every control is at least 44x44 px and every text input at least 16 px
  Examples:
    | size     | lang |
    | 360x640  | vi   |
    | 360x640  | en   |
    | 360x800  | vi   |
    | 360x800  | en   |
    | 800x360  | vi   |
    | 800x360  | en   |
    | 768x1024 | vi   |
    | 768x1024 | en   |
    | 1024x768 | vi   |
    | 1024x768 | en   |
```

TC-18 covers: AC-FE-13, AC-FE-20

```gherkin
Scenario: Leader row and Top 10 sheet
  Given 200 runners racing at 360x800 in Vietnamese
  Then the standings are one 44 px leader row with aria-expanded "false" and an accessible name that includes "Top 10"
  When the host taps the leader row
  Then aria-expanded is "true" and ten rows show
  When the host presses Escape
  Then the sheet closes and focus is on the leader row
  And "Thời gian còn lại" and "{n} người tham gia" are accessible names and not visible
  And switching to English shows "Restart" with the accessible name "Restart countdown" and the ID line reads "Following {name}"
  And a second run of the same seed without opening the sheet gives the same places and crossing times
```

TC-19 covers: AC-FE-21

```gherkin
Scenario: Search panel
  Given Racing at 360x800 with no text field focused
  When the host taps "Tìm người chơi"
  Then a panel opens with its field focused
  When the host types a prefix that matches one runner and selects it
  Then that runner is followed, the panel closes and focus returns to the control
  And with the keyboard simulated at 300 px the panel shows one row with a 2-row match window, and at 800x360 with 180 px the field, Đóng and the ID stay visible
  And a second run of the same seed without searching gives the same places and crossing times
```

TC-20 covers: AC-FE-22

```gherkin
Scenario: Clock and followed ID always visible
  Given Ready to Finishing at 360x640, 360x800 and 800x360 with a frame sampler
  When the Top 10 sheet is open, the search panel is open with the keyboard simulated (300 px at 360x640 and 360x800, 180 px at 800x360), and the stop dialog is open, each in turn
  Then in every sampled frame the clock and the "Đang theo dõi" line lie inside the visual viewport
  And with the sheet or the panel open at least 25% of the visual viewport height shows the race
  And with nobody found the ID line shows the leader's tag text
```

TC-12 covers: AC-FE-11, AC-FE-12

```gherkin
Scenario: The race on a phone follows the built arena
  Given 3 seeded 200-runner races at the 60 s preset at 360x800 and at 800x360
  Then no frame shows two visible tags overlapping or more than 50 tags, every tag is at least 12 px, and the leader's and the followed runner's tags show in every RACING frame
  And src/arena/draw.ts is unchanged
  And with the Top 10 sheet and the search panel closed the race area is at least 45% of the height at 360x800 and 70% of the area at 800x360, the band is at most 56 px and the leader row is the one ranked list
  And at 768x1024 the race area is at least 55% of the height with the two-column Top 10 as shown
```

TC-13 covers: AC-FE-16

```gherkin
Scenario: Rotate mid-race
  Given FinalStretch at 360x800 with a found runner followed and the Top 10 sheet open
  When the viewport changes to 800x360
  Then the layout settles within 500 ms and the flow state, clock, followed runner, places, toggles and the open Top 10 sheet are unchanged
  And after 20 rotations the heap is within 10% of the heap after the tenth
```

TC-14 covers: AC-FE-15

```gherkin
Scenario: iPhone specifics
  Given 800x360 with 47 px side insets and a 21 px home indicator, and fullscreen unavailable
  Then no control or string sits under an inset
  And the fullscreen toggle is aria-disabled and a tap shows its reason for 3 s
  And focusing the names field or the search panel's field does not zoom the page
```

TC-15 covers: AC-FE-17

```gherkin
Scenario: Screen stays awake
  Given a browser with Screen Wake Lock
  When Countdown starts
  Then a wake lock is held until Podium, Final results or Cancelled shows
  And a rejected request shows nothing and the race goes on
```

TC-16 covers: AC-FE-14

```gherkin
Scenario: 320 px reflow
  Given a 320x640 viewport in Vietnamese
  Then every screen reflows with no horizontal scroll
```

TC-17 covers: AC-FE-18, AC-FE-19

```gherkin
Scenario: Frame rate with sound and the build
  Given the MacBook Pro M4 Pro in Chrome at 1920x1080 and 200 runners at the 60 s preset with sound on
  Then the median is at least 55 fps and the 1% low at least 45 fps over 3 seeded races
  And the Task 5.a report states NFR-02 as PASS, FAIL or NOT PROVEN with Virgo's name
  When pnpm install --frozen-lockfile, typecheck, test, build and e2e run
  Then each exits 0 and package.json and pnpm-lock.yaml are unchanged
```

## 10. Risks and irreversible steps

| Risk | Likelihood | Impact | Mitigation | Owner |
|---|---|---|---|---|
| WI-20261210-01's As built differs from rows 33 to 37 as read on `feat/WI-20261210-01`, or changes a file, API or the tag medium this Brief names | medium | ACs aimed at code that does not exist | re-check at merge before T-FE-01; a change means a new Brief version (A-303, A-356) | strategist, orchestrator |
| Synthesised cues sound cheap next to the art (RK-18) | medium | the room hears a toy | one rehearsal at room volume is a launch check; files later through the same mixer (Q-26) | Virgo at launch |
| iOS audio stays silent: no unlock, silent switch, suspended after lock (RK-15) | medium | silence at an event run from an iPhone | FR-72, FR-73, A-238; Chrome autoplay test; device check only with a named iPhone | FE lane, Virgo |
| Sound adds CPU on a phone that is already NOT PROVEN (RK-16) | medium | dropped frames on the phone | 4 voices; desktop measured with sound on; throttled run reported as indicative; NFR-02 NOT PROVEN unless Q-28 | Virgo |
| A phone draws every runner in the camera window, up to 181 figures in a dense frame, and up to 50 DOM tags (RK-20) | high | NFR-02 fails on a real iPhone | half-size strips (row 37); tags as many as fit (A-326); counts reported in Task 5.a; NFR-02 stays NOT PROVEN without a named iPhone (A-357) | Virgo |
| Thin layout margins: 1.1 points at 1024x768 (76.1%) and 2.3 at 800x360 (72.3%), measured on one seed with one long name | medium | a longer role name breaks NFR-31 at launch | the fit and race specs run V060 and the 40-code-point name; a miss goes back to the design step | FE lane, RV-ux |
| The standings at stop and tablet-landscape Final results were never rendered; Verification, Podium, Reveal and Cancelled once, at one seed | medium | an unseen misfit | they are in the fit grid and the RV-ux screenshots (A-311) | FE lane, QA, RV-ux |
| The open Top 10 sheet or search panel shrinks the race (net 36.0% and 38.8% in pp with the Top 10 open) | certain while open | a smaller race while the host reads | NFR-31 judged with both closed; NFR-34 keeps the clock, the ID and ≥ 25% of the race (A-322, Q-37) | Virgo |
| A short desktop window (height under 600 px) takes the phone landscape layout | low | a surprise on a small laptop window | standard by A-239; FAQ Q-07 | - |
| `pnpm e2e` grows by the fit grid (13 screens × 10 runs) | high | slow feedback | 30 s preset with Skip; one browser context per size | FE lane, QA |

**Irreversible steps needing human approval:** none in the build: no package or browser is downloaded, nothing is migrated. G0; G4; every commit and push only when Virgo asks (R-006). A WebKit download for Playwright happens only if Virgo approves it (v1 decision 14: no download).

**Trunk paths:** `src/app/audio/index.ts`, `src/app/audio/cues.ts`, `src/app/shell.ts`, `src/app/toggles.ts`, `src/arena/board.ts`, `src/arena/arena.ts`, `index.html`, `vite.config.ts`

### Rollout

**Flag:** none: the repository has no flag client; the layouts are media-query classes that leave desktop sizes unchanged (proven by WI-10-01's layout spec in AC-FE-10 d), and at runtime the host's own mute toggle already turns sound off at once; a build-time flag would keep two shells in the trunk for a game with one host (A-304)
**Kill switch:** revert the merge commit, `pnpm build`, push the build to `gh-pages` by the README's rollback step: about 1 minute to build and a few minutes for Pages (estimates). During an event, the mute toggle silences sound within 100 ms
**Exposure steps:** production build on this Mac (`vite preview`) → Chrome at the five sizes → deploy → one rehearsal race on the event laptop with sound through the room's speakers → a race from a phone browser if Virgo names one → the first event
**Launch checks:**
- the DRV-06 desktop frame rate on the deployed site, 60 s preset, sound on
- one rehearsal race at room volume: no clipping heard, every cue of TC-01 heard in order, Virgo's verdict on the sound (DRV-02, RK-18)
- the DRV-03 byte budget on the deployed build
- desktop layout unchanged at 1280x720 and 1920x1080 on the deployed site (DRV-07)
- NFR-02 on an iPhone in Safari, or recorded NOT PROVEN with Virgo's name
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
| FR-78, A-239, DRV-07 | AC-FE-10 | TC-11 |
| Story 5.3, FR-80 v2, restated FR-17, NFR-33, rows 33 to 37 | AC-FE-11 | TC-12 |
| FR-78, NFR-31 v2, NFR-18, DRV-05 | AC-FE-12 | TC-12 |
| FR-78, Q-34 | AC-FE-13 | TC-11, TC-18 |
| NFR-14, NFR-29, NFR-30, DRV-05 | AC-FE-14 | TC-11, TC-16 |
| FR-81, FR-82 | AC-FE-15 | TC-14 |
| FR-79, NFR-32, NFR-08 | AC-FE-16 | TC-13 |
| FR-85, FR-17 v2, BR-11 | AC-FE-20 | TC-18 |
| FR-86, FR-26, BR-11 | AC-FE-21 | TC-19 |
| FR-84, NFR-34, DRV-05 | AC-FE-22 | TC-20 |
| FR-83 | AC-FE-17 | TC-15 |
| NFR-01, NFR-02, Task 5.a, Q-28, DRV-06 | AC-FE-18 | TC-17 |
| R-004, R-015, R-016, DRV-07 | AC-FE-19 | TC-17 |
| Epic-5 documentation | AC-DC-01, AC-DC-02 | - |

**Acceptance criteria of earlier Briefs this Brief amends.** WI-20261204-03 A-131 and A-132 close: 360 px layouts are built (AC-FE-14) and the mute plays sound (AC-FE-05). v2 amends no WI-20261210-01 criterion: its rows 33 to 37 are taken as built (A-350); its FE-26 stays the desktop measure. Nothing else changes.

## 12. Open questions and assumptions

### Decisions for v2 (answered by Virgo 2026-12-15: "Accept v2")

Virgo's decisions for v2, one numbered list (the first screen refers to these numbers; delta and design ids in brackets):

1. **P2: accept requirements delta v2** (FR-84 to FR-86, restated FR-17, FR-80, NFR-02 and NFR-31, NFR-33, NFR-34, NG-14, NG-15, RK-20, A-320 to A-331). Recommendation: accept. (blocking; answered: accepted by Virgo 2026-12-15)
2. **P3: accept design spec v2** (version 2 of 2026-12-15: A-340 to A-345, A-346 withdrawn, Q-40 to Q-42). Recommendation: accept. (blocking; answered: accepted by Virgo 2026-12-15)
3. **Small screens on phones only (Q-36).** Does the leader row and search panel rule also apply to a tablet in portrait? Recommendation: no; tablet portrait keeps its two-column Top 10 and find field (A-320, design A-285). (non-blocking; answered: as recommended, Virgo 2026-12-15)
4. **Sheet and panel over the race (Q-37).** May the open Top 10 or the search panel with the keyboard cover part of the race, provided the clock, the followed runner's ID and ≥ 25% of the race stay visible? Recommendation: yes (A-322). (non-blocking; answered: as recommended, Virgo 2026-12-15)
5. **Phone tags (Q-38).** Row 36 allows up to 50 tags; a phone fits far fewer at 12 px. "As many as fit, leader and followed always", or only those two? Recommendation: as many as fit, matching row 36 (A-326). (non-blocking; answered: as recommended, Virgo 2026-12-15)
6. **What the ID shows (Q-40).** The runner's tag text ("Người chạy 148" for a generated name), or a new start number for every runner? Recommendation: the tag text; a start number is a new data field. (non-blocking; answered: as recommended, Virgo 2026-12-15)
7. **ID in phone landscape (Q-41).** At 800x360 the top bar has no room, so the ID sits in the standings overlay under the leader row, a departure from delta A-322's "top bar". Accept? Recommendation: accept. (non-blocking; answered: as recommended, Virgo 2026-12-15)
8. **Keyboard size in landscape (Q-42).** A-331 simulates the keyboard as 300 px. At 800x360 that leaves 14 px of race and hides the field, Đóng and the ID; at 180 px everything fits (134 px, 74.4%). Simulate 300 px in portrait and 180 px in landscape? Recommendation: yes; AC-FE-21, AC-FE-22 and TC-20 are written to that answer. If Virgo says no, landscape is gated at 300 px, the landscape panel fails it as drawn, and the design needs a v3 of the panel and a new Brief version before the build. (non-blocking; answered: as recommended, Virgo 2026-12-15)
9. **Assumptions.** Accept A-350 to A-357. Recommendation: yes. (non-blocking; answered: as recommended, Virgo 2026-12-15)

### Decisions settled (not reopened)

Virgo approved v1 at G0 on 2026-12-11 ("Approve all as listed", handoff.md "WI-20261204-05 shape: Virgo's answers of 2026-12-11"). v2 reopens none of them by its own choice, but five of the 16 are changed by Virgo's later word: 7, 9 and 10 by his small-screen amendment of 2026-12-11 and his WI-20261210-01 build answers (handoff rows 33 to 37 on `feat/WI-20261210-01`, each confirmed by him in that build session), 11 narrowed and 12 extended as a result.

| v1 decision | Answer of 2026-12-11 | In v2 |
|---|---|---|
| 1 P2, requirements delta v1 | accepted | stands; decision 1 adds the v2 items |
| 2 P3, design spec v1 | accepted | stands; decision 2 adds the v2 items |
| 3 audio source (Q-26) | synthesised (ADR-006) | stands; ADR-006 unaffected |
| 4 sound at load (Q-27) | on | stands |
| 5 an iPhone (Q-28) | none named: NFR-02 NOT PROVEN | stands |
| 6 phone as host (Q-29) | yes | stands |
| 7 five figures and a collapsed list on a portrait phone (Q-30) | yes | changed by Virgo: his amendment replaces the list with the leader row (FR-85), and rows 33 and 34 draw everyone in view |
| 8 56 px band (Q-31) | yes | stands (NFR-31 v2) |
| 9 tags follow FR-52's hide rule (Q-32) | yes | changed by Virgo's row 36: up to 50 tags by rank, leader and followed always (FR-80 v2); A-305 superseded |
| 10 five rows in phone landscape (Q-33) | yes | changed by Virgo's row 34: lane mod 5 in every class; A-309 superseded |
| 11 three strings by screen reader only on phones (Q-34) | accept | stands, narrowed: the find result is now the visible ID line (A-341), so only `time_left` and `participants` stay screen-reader-only |
| 12 NFR-31 judged with the list collapsed (Q-35) | yes | stands, extended: judged with the sheet and the panel closed (NFR-31 v2); A-310 superseded by A-322 |
| 13 wake lock | yes | stands |
| 14 WebKit download | no | stands |
| 15 steering SR-5 | yes, separately | stands; the governance step is still Virgo's |
| 16 order and A-300 to A-319 | yes | stands, except A-305, A-309 and A-310 |

Housekeeping, no decision: handoff.md line 24 ("It ships with WI-05") is stale; the orchestrator corrects it when the delta is folded into the package.

Assumptions new in v2 (awaiting Virgo's confirmation, decision 8):

- A-350: WI-05 adds no drawing rule. Rows, stagger, the drawn set, scale, strips and the tag rule are WI-20261210-01's as built; WI-05 only gives the arena its stage size per class through `setDeviceClass`.
- A-351: The leader row and the Top 10 sheet are the phone form of the arena's one list (`src/arena/board.ts` as built), chosen by device class; tablets and desktop keep the built list.
- A-352: The ID line is a shell element (string `following`) fed from the followed runner of the shell's find state, or the leader when nobody was found; it shows the tag text (Q-40). Tablets have none.
- A-353: NFR-34 is measured in e2e by a test-only frame sampler added with `page.addInitScript`: each `requestAnimationFrame` compares the clock's and the ID line's boxes with `window.visualViewport` and counts failures. The keyboard is simulated by `page.setViewportSize` with the height reduced by 300 px in portrait and 180 px in landscape while the search field has focus (A-331 as Q-42 recommends).
- A-354: NFR-33 runs in `e2e/mobile-tags.spec.ts` inside `pnpm e2e`: 3 seeded races at the 60 s preset at two sizes, about 6 minutes (estimate).
- A-355: Places and crossing times depend only on the seed and the fixed steps, so two e2e runs of one seed, one with the sheet or the panel used at set times, must give the same places and crossing times (BR-11 for the new controls).
- A-356: Rows 33 to 37 are read from handoff.md on `feat/WI-20261210-01`. The A-303 re-check at merge compares them with WI-20261210-01's As built; a difference means a new Brief version.
- A-357: Up to 181 figures in a dense phone frame (design measures, a find at rank 60 inside the pack) and the tag count are reported in the Task 5.a report, not gated; NFR-02 keeps its target and stays NOT PROVEN without a named iPhone.

Assumptions of v1 (accepted at G0 on 2026-12-11; three superseded by v2):

- A-300: The unlock is proven in Chrome launched with `--autoplay-policy=user-gesture-required`, set per spec file; no WebKit download. Chrome device emulation is layout evidence only.
- A-301: The cue map, mixer rules and INV-1 run in Vitest under Node against a fake sink (`test-support/fake-audio.ts`); levels render in Chrome through `audio.html` (a build input beside `arena.html`); latency comes from the cue log in Chrome.
- A-302: NFR-27 is `startAt − eventAt` in the cue log, both on `performance.now()`; `outputLatency` is reported, not asserted.
- A-303: WI-05 starts after WI-20261210-01 merges; before T-FE-01 the strategist re-checks this Brief against its §13 and Task 6.a answer; a changed file, API or tag medium means a new Brief version. Still required in v2 (A-356).
- A-304: No flag (no flag client; mute is the runtime off switch for sound).
- A-305: superseded in v2 by FR-80 v2 and A-326 (row 36's tag rule). Was: tags follow FR-52's hide rule in every class.
- A-306: The first sync after the tab becomes visible plays no one-shot.
- A-307: C7 reads `finishedCount`; several chimes in one sync play 150 ms apart; the chime follows the crossing ordinal, not a tie-broken place.
- A-308: The audio module is loaded by dynamic `import()` and is its own chunk, ≤ 30 KB gzipped.
- A-309: superseded in v2 by A-325 and A-350 (row 34: lane mod 5 in every class, built in WI-20261210-01). Was: lane mod 5 on phones, mod 10 elsewhere.
- A-310: superseded in v2 by NFR-31 v2 and A-322 (judged with the sheet and the panel closed). Was: judged with the list collapsed.
- A-311: The fit grid covers the screens the design never rendered.
- A-312: The INV-1 test uses the 30 s preset and fixed `nowMs` steps and runs in `pnpm test`; a run over 60 s triggers a new Brief version, and this Brief has no fallback command: AC-FE-07 and AC-FE-19 run it as written.
- A-313: The cue log is published as `window.__audioLog` in every build, holding cue IDs and times only (R-016).
- A-314: Cue recipes are original; `synth.ts` notes their provenance in one comment (C-02 by analogy).
- A-315: The audio module degrades to silence where `AudioContext` is missing and never throws into the shell.
- A-316: The desktop frame run uses the app page, not `arena.html`, because sound lives in the shell; Chrome's 4x CPU throttle at 360x800 is indicative only.
- A-317: E2E specs set viewport, touch and insets with `test.use` per file; `playwright.config.ts` changes only for timeouts.
- A-318: The fit grid uses the 30 s preset with Skip to results to reach the later screens.
- A-319: This Mac is the reference MacBook Pro M4 Pro (Virgo's choice of 2026-12-09); the frame-rate spec runs headed with the GPU there and only there.

**Shape assumptions, requirements delta (proposed with it at P2):**

| ID | Assumption | Note |
|---|---|---|
| A-230 | Cues synthesised with Web Audio in `src/app`; no files, no licence, no dependency, ≤ 30 KB | decided in ADR-006 |
| A-231 | Sound on by default, unlocked on the first gesture | Q-27 |
| A-232 | The host may run the whole flow from a phone, pasting up to 200 names | Q-29 |
| A-233 | Both orientations, portrait primary, no rotate prompt, re-layout ≤ 500 ms | AC-FE-16 |
| A-234 | One audio context in `src/app`; Phaser stays `noAudio` | AC-FE-03 |
| A-235 | No cue for crossings 4 to N, lead changes or random picks; Results gets a chord; reduced motion does not mute | AC-FE-01, AC-FE-05 |
| A-236 | Mix figures (peak, RMS, duck, 4 voices, fades) are proposals checked by render and log, not by ear | AC-FE-02, AC-FE-06 |
| A-237 | Hidden tab: suspend and drop; never replay a burst | AC-FE-04 |
| A-238 | The iPhone silent switch is honoured (`navigator.audioSession` not set to playback); verify on a device | unverified without a phone |
| A-239 | Device classes by the shorter side: phone under 600, tablet 600 or more with the longer side under 1280, desktop the rest | AC-FE-10 |
| A-240 | Only phone portrait draws 5; other classes draw 10 | Q-30 |
| A-241 | Phone race-area figures replace NFR-18's 10% band | Q-31 |
| A-242 | Touch targets 44 px | AC-FE-14 |
| A-243 | Wake lock from Countdown to the result, no prompt | v1 decision 13 |
| A-244 | `viewport-fit=cover`, `env()` insets, 16 px inputs | AC-FE-10, AC-FE-15 |
| A-245 | NFR-02 NOT PROVEN without a named phone; emulation is not proof | Q-28 |
| A-246 | Crowd noise from a fixed generator in the audio module, never `Math.random`, `crypto` or the seed | AC-FE-07 |
| A-247 | Tablet landscape follows NFR-18; tablet portrait uses the phone portrait layout with 10 figures and ≥ 55% | AC-FE-12 |
| A-248 | NFR-10 unchanged at phone sizes; phone figures for NFR-15, NFR-19 to NFR-21 come with the design | A-268, A-269 |
| A-249 | CodeGraph unavailable; code read with grep | process |

**Shape assumptions, requirements delta v2 (proposed with it, decision 1):**

| ID | Assumption | Note |
|---|---|---|
| A-320 | "Small screens" are phones in both orientations; tablet portrait keeps its Top 10 and find field | Q-36 |
| A-321 | Rows 33 to 37 are read from `feat/WI-20261210-01`; FR-80, NFR-33 and NFR-02 are re-checked against the As built | A-356 |
| A-322 | The sheet and the panel open over the lower screen, never over the clock and ID; ≥ 25% race; NFR-31 judged with both closed | Q-37; supersedes A-310 |
| A-323 | Leader row: 44 px, `aria-expanded`, "1", tag text, percentage, no crown; closes by tap, outside tap, Escape or Đóng | AC-FE-20 |
| A-324 | Search panel in Assembly and Ready to Finishing, FR-26 matching, up to 10 matches, opens focused; replaces design A-271 on phones | AC-FE-21 |
| A-325 | Phones draw by WI-20261210-01's rules; lane mod 5 in every class; v1's cap of 5 and A-305 superseded | AC-FE-11 |
| A-326 | Phone tags: row 36's rule at the phone's size, as many as fit, count reported | Q-38 |
| A-327 | Half-size strips on phones; Ready waits for the drawn runners' art; the wait is reported against NFR-17 | row 37 |
| A-328 | No cap raises the phone's drawing load; NFR-02 stays NOT PROVEN; throttled Chrome is indicative | A-357 |
| A-329 | English label "Find a player"; the close control reuses "Đóng" / "Close" | AC-FE-21 |
| A-330 | With nobody found, the ID slot shows the leader's ID | AC-FE-22 |
| A-331 | The keyboard is simulated by shrinking the visual viewport by 300 px while the search field has focus; the design's Q-42 proposes 180 px in landscape | A-353, decision 8 |

v1's A-240 (only portrait draws 5) is superseded by A-325, and A-247 is narrowed to its 55% figure and NFR-18 scoping.

A-250 to A-259 were not used.

**Shape assumptions, design spec (proposed with it at P3).** Routine, within the delta: A-260 direction B kept, no new directions; A-261 stacked portrait, one top bar in landscape; A-262 classes from media queries, never the user agent; A-263 state actions in the bottom band (pp, tp) or the top bar (pl); A-266 the winner card heads the list on phones and tablets; A-267 rows lane mod 5 on phones, mod 10 on tablets; A-268 pack cells 64 px, followed 128 px, scene pixel 2 or 3 px; A-269 v3's NFR-19 to NFR-21 thresholds on phones, proven only by a build run; A-270 clock sizes per class; A-271 phone find bar above the keyboard; A-272 pressed Follow with border and dot; A-273 the three toggles at 44 px on every class, brand plate dropped on phone race screens; A-274 no visible "locked" sound state; A-275 fullscreen reason toast for 3 s; A-276 one column and a sticky action bar; A-277 EN "Restart" at phone width; A-278 the banner wraps and is a tag obstacle; A-281 the canvas bleeds under insets, controls clamp inside; A-282 at 320 px bars may wrap and NFR-31 does not apply; A-283 reduced motion turns disclosure, expansion and rotation into cuts; A-284 tablet landscape re-flowed, not scaled; A-285 tablet portrait shows the full Top 10 in two columns; A-286 the design-log entry kept beside the spec; A-287 no rotate prompt, camera cuts on rotation. The spec revision of 2026-12-11 (00:06) and its later revision (00:10) merge A-262, A-268, A-270, A-272, A-273, A-277, A-279, A-281, A-282 and A-286 into its Tokens, Screens and states, Accessibility, string table, Key and design log; their content stands as listed here.

**Shape assumptions, design spec v2 (proposed with it, decision 2):** A-340 the phone standings are one 44 px leader row that is the disclosure; A-341 the ID line "Đang theo dõi {tên}", on the pp top bar's second line (bar 81 px) and in the pl standings overlay; A-342 the phone search panel, collapsing to one row with the keyboard open; A-343 every runner meeting the camera window drawn, painted by on-screen y; A-344 half-size strips at 0.5x, full strip only for a found runner; A-345 in pl the stop dialog sits left and its scrim stops short of the standings overlay. A-346 (an ID line in the tablet band) is withdrawn in the 2026-12-15 revision: tablets stay as in v1. v2 marks v1's A-265, A-271 (on phones) and A-288 superseded, and A-267 and A-280 updated to rows 34 and 36.

Departures from the delta in v2: A-341's phone-landscape ID placement (Q-41, decision 7), the 180 px landscape keyboard against A-331's 300 px (Q-42, decision 8) and A-289 (v1 decision 11). The v1 departures below are kept for the record; A-265, A-267's phone-landscape note, A-280 and A-288 are closed by v2.

Departures from the delta in v1, each tied to a question:

- A-264: the portrait progress strip counts as neither race area nor band, and in landscape the progress bar sits in the top bar without its start and finish words (measurement rule for NFR-31; AC-FE-12).
- A-265: phone lists (pp and pl) load collapsed; NFR-31 is judged collapsed; expanded it fails: net 39.8% and 41.9% in pp, 59.7% in pl (Q-35, A-310).
- A-279: the race area is reported as race box ÷ viewport and as A-176's net figure (AC-FE-12 reports both).
- A-280: FR-80's "each with its tag" and A-247's "10 tagged" read as subject to FR-52 in every class; over the race states, tags of drawn are pp 2–5 of 3–5, pl 5–8 of 8–10, tp 6–9 of 9–10, tl 7–9 of 9–10; in Ready and Countdown tags equal drawn (Q-32, A-305).
- A-267 (with A-309): phone landscape uses 5 rows like phone portrait, so its start line draws 5 of 10 and racing draws 8 to 10; the delta (A-240, Q-30) keeps phone landscape at FR-17's 10 (decision 10, Q-33).
- A-288: on phones the find result is the outlined list row, the ring and the tag, with `find_selected` in a live region, not a visible chip (Q-34).
- A-289: on phones "Thời gian còn lại" and "{n} người tham gia" are accessible names only (Q-34).

**Assumptions from the package and earlier Briefs that the build depends on** (status as recorded in their sources; unchanged here): A-11 nothing stored; A-16, A-34 60 Hz steps and the 5 s catch-up cap; A-18 the reference phone is an iPhone in Safari (confirmed 2026-12-09); A-22, A-23 desktop ≥ 55 fps, phone ≥ 30 fps (accepted 2026-12-09); A-25 heap within 10% after 20 cycles; A-28, A-29 contrast, digits, names ≥ 12 px; WI-01 A-46 the engine and app in the FE lane; WI-02 A-113 no browser downloaded; WI-03 A-131, A-132 closed by this Brief; WI-20261210-01 A-176 the race-area measure, A-213 handle methods not exports.

### Implementation FAQ

| Q | Question | Answer | Status |
|---|---|---|---|
| Q-01 | Deletion cascade: what goes on Race again, New race or a reload? | Nothing is stored. Race again and New race cut all sound (C15) and leave the cue log growing; a reload starts a new context, an empty cue log and sound on (FR-74) | answered |
| Q-02 | Conflicting state: the host mutes in the same sync a one-shot starts | The mute wins: the master ramps to −60 dB; the one-shot is logged as started and is silent. Unmuting later never replays it | answered |
| Q-03 | Conflicting state: Restart countdown at the GO frame | WI-20261210-01 ignores the restart if the state is RACING (its Q-04), so the flow change is Countdown → Racing and C3 plays; C2 plays only on Countdown → Ready | answered |
| Q-04 | Conflicting state: the stop dialog is open when the winner crosses | The dialog closes (WI-10-01 FE-21 b); C7 plays; the dialog itself never changes what plays | answered |
| Q-05 | Access-control edge: who else can act? | n/a: one host on one device, no accounts, no server (A-11, NG-10) | answered |
| Q-06 | Which event starts C11 and how long does it last? | The flow change to Verification; it plays for Verification's 2.5 s and stops at the change to Podium, trimmed to the beat's real length | answered |
| Q-07 | A laptop window shorter than 600 px | It is the phone class by A-239 and takes the phone landscape layout; that is intended, and desktop sizes from 1280x720 keep the desktop layout | answered |
| Q-08 | A window resized across 600 px mid-race | The class changes and the layout and stage size switch; rows stay lane mod 5 in every class (A-350), so no runner changes row; places and movement are untouched | answered |
| Q-09 | What does the shell pass the audio module? | After each sync: flow state, countdown digit, `finishedCount`, `remainingMs`, runner count and the last host command (`restart`, `stop`, `skip`, `raceAgain`, `newRace` or none). Never names or roles | answered |
| Q-10 | Where does the audio module get time? | `AudioContext.currentTime` for scheduling and `performance.now()` for the log; never `Date.now` (AC-FE-07 b) | answered |
| Q-11 | Does INV-1 need a real `AudioContext`? | No. The module talks to an injected sink; the test uses the fake. The race cannot read the sink, which is the point being proven | answered |
| Q-12 | What if `AudioContext` creation throws (old browser, policy)? | The module becomes silent, the toggle still toggles, nothing throws into the shell (A-315) | answered |
| Q-13 | Tags moved to the canvas by Task 6.a: what changes here? | The Brief is re-checked first (A-303). AC-FE-11 (c) and (d) then test the canvas tags with the same rules; R-020's 64 MB budget applies | answered |
| Q-14 | Which design file binds, and which version? | `design/wi-20261204-05/design-spec.md` version 2 as Virgo accepts it (decision 2), with its observer errata; desktop stays design v3 | answered |
| Q-15 | Where do e2e specs get device sizes and insets? | `test.use` per file: viewport, `hasTouch`, `isMobile` for Chrome, and CSS custom properties standing in for `env()` insets in the iPhone spec (A-317) | answered |
| Q-16 | The tab is hidden during Verification and shown during the Podium | The first sync after visible plays no one-shot, so C12 does not play late; no bed belongs to the Podium, so nothing resumes (A-306) | answered |
| Q-17 | One or two runners | P = min(3, runners); C7 plays for each crossing up to P; Skip never shows with two runners, so C10 never plays | answered |
| Q-18 | Conflicting state: the Top 10 sheet or the search panel is open when the flow moves on (Countdown to Racing, a winner, Verification) | The sheet and the panel close at Verification, Cancelled and any screen change; inside Ready to Finishing they stay open and their content updates; a stop dialog opens over them without closing them | answered |
| Q-19 | Does picking a search result send an engine command? | No. It sets the arena's follow through the built find path (FR-26); the arena still calls only `advance` and `snapshot` (R-004); AC-FE-21 (f) checks places | answered |
| Q-20 | The followed runner crosses while the panel is open | The ID line keeps that runner until the find's follow ends as built, then shows the leader; the panel stays open | answered |

### Key to IDs, terms and sources

**Source:** `docs/discovery/werewolf-chase/wi-20261204-05/requirements-delta.md` version 2 (proposed; v1 accepted 2026-12-11), backlog item Epic-5 (Stories 5.2, 5.3; Task 5.a); `docs/discovery/werewolf-chase/design/wi-20261204-05/design-spec.md` version 2 (proposed, final revision dated 2026-12-15); `docs/discovery/werewolf-chase/ui-proposal-2026-12-11-journey.md` §3 and "Virgo's answers"; handoff.md rows 33 to 37 on `feat/WI-20261210-01`; `discovery-package.md` v5 (accepted); handoff.md answers of 2026-12-09 to 2026-12-11
**Terms:** "the shell" is `src/main.ts` plus `src/app/**`; "the arena" `src/arena`; "the audio module" `src/app/audio/**`. A "flow state" is one of D19's states as WI-20261210-01 builds them. "Device class" is phone, tablet or desktop by the shorter viewport side (A-239): pp, pl, tp, tl are phone portrait, phone landscape, tablet portrait, tablet landscape. "The five sizes" are 360x640, 360x800, 800x360, 768x1024 and 1024x768. "Cue log" is the in-memory list of §6.

**Key to IDs:**

| ID | Meaning | Defined in |
|---|---|---|
| FR-71 to FR-86, NFR-25 to NFR-34, BR-11, NG-09 to NG-15, C1 to C15 | requirements v6 delta and its cue map | requirements-delta.md §2 |
| FR-nn, NFR-nn below 71 and 25 | version 5 requirements, some restated in the delta | discovery-package.md v5; delta §2.2 |
| Q-26 to Q-31, Q-36 to Q-38 (delta); Q-32 to Q-35, Q-40 to Q-42 (design); Q-39 is not used | open questions of the delta and of the design spec | delta §5; design-spec "Open questions" |
| Q-01 onward | this Brief's Implementation FAQ rows (not the package questions) | §12 |
| A-230 to A-249, A-320 to A-331; A-260 to A-289, A-340 to A-346; A-300 to A-319, A-350 to A-357 | delta, design spec, this Brief | §12 lists every one |
| CH-nn | readiness challenges | readiness-review-r1.md |
| WI-10-01 FE-nn | acceptance criteria of SB-WI-20261210-01-v1 (written without the AC prefix here, so they are not read as this Brief’s) | that Brief §5 |
| R-0nn | steering rules (R-017 to R-020 active since 2026-12-10) | `docs/steering/` |
| RK-15 to RK-20 | the delta's risks | delta §6 |
| A-66 | find by folded prefix (FR-26's matching) | discovery-package.md v5 §7 |
| SR-5 | a proposed steering rule extending R-018 to phones and tablets with NFR-31's figures; not a build item | v1 decision 15 |
| 1 to 9 (bold) | Virgo's open v2 decisions | §12 "Decisions open for v2" |
| v1 decision 1 to 16 | decisions Virgo settled on 2026-12-11 | §12 "Decisions settled" |
| rows 33 to 37 | WI-20261210-01 build answers (leader same size, everyone in view, stagger, up to 50 tags, half-size strips) | handoff.md on `feat/WI-20261210-01` |
