# ADR-006: Race sound synthesised in code with the Web Audio API

**Status:** proposed
**Date:** 2026-12-11
**Decision-makers:** Virgo (at G0 of WI-20261204-05; Q-26 is his) · **Consulted:** solution-strategist-agent · **Informed:** delivery-orchestrator, the WI-20261204-05 lanes
**Work item:** WI-20261204-05 · **Analysis record:** kept in this ADR, section "Evaluation" (as ADR-002 to ADR-005 do; no separate file) · **Readiness:** RR-WI-20261204-05-r1 (READY-WITH-ASSUMPTIONS)

> In the context of MA SÓI RACE's version 5 race flow, which now needs a cue at fifteen race moments (requirements v6 delta, cue map C1 to C15), facing a 15 MB download budget, a fairness invariant that sound must never touch (INV-1), no licence record for any sound and no new dependency since WI-01, we decided to synthesise every cue at runtime with the browser's Web Audio API in one `src/app/audio/` module that reads only flow states and snapshots, and neglected sourced sound files, a synthesis library and deferring sound, to achieve 0 audio bytes, no rights risk and an INV-1 we can prove by test, accepting cues that may sound plainer than recorded ones.

## Context and problem statement

The sound toggle exists and plays nothing (`src/app/toggles.ts`, WI-03 A-132). Phaser runs with `audio: { noAudio: true }` (`src/arena/arena.ts:142`). Virgo asked for sound at every race moment (Epic-5; handoff row 3 "music cue is WI-05"). The question is where the sounds come from and what plays them. The answer has to keep the race untouched by sound (R-001, R-003, R-004, BR-11), stay inside R-011's 15 MB, work after iPhone Safari's first-gesture unlock, and be testable without a phone.

## Decision drivers

- DRV-01: INV-1. Over 100 seeded 200-runner races run with sound on, off and toggled, places, crossing times, DNF lists and per-step position hashes are identical; the audio source contains no `Math.random`, `crypto`, `Date.now` or engine command (NFR-28, BR-11)
- DRV-02: requirements delivered: every cue of C1 to C15, the mixer rules, unlock, hidden tab and mute (FR-71 to FR-77)
- DRV-03: bytes: ≤ 30 KB gzipped of code and 0 audio file bytes (NFR-25, R-011)
- DRV-04: rights: every sound is original or carries an origin and licence record (C-02's rule for art, applied to sound)
- DRV-05: levels and latency testable on this Mac: an `OfflineAudioContext` render meets NFR-26; the cue log meets NFR-27
- DRV-06: cost of change: 0 new dependencies (`package.json` and `pnpm-lock.yaml` unchanged, WI-01 TC-Q01, R-015)

## Considered options

- OPT-0 Defer: no sound in WI-05; the toggle stays a pressed state with nothing behind it
- OPT-1 Web Audio synthesis in code: oscillators, filtered noise and envelopes in `src/app/audio/`, one `AudioContext`, no files (requirements A-230)
- OPT-2 Sourced sound files: CC0 or commissioned files with a per-file origin record, decoded by the browser's own `decodeAudioData` and played through the same mixer
- OPT-3 A synthesis library: Tone.js 15.1.22, MIT licence, 5.4 MB unpacked on npm (`npm view tone`, read 2026-12-11; the unpacked package is not the shipped bundle, whose gzipped size was not measured), for instruments, transport and effects

## Decision outcome

Chosen option: "OPT-1 Web Audio synthesis in code", because it is the only option that meets every driver without files Virgo must source or a package the repository must add: 0 bytes of sound (DRV-03), nothing to license (DRV-04), no dependency (DRV-06), and a sound graph small enough to render offline and to guard by source scan (DRV-01, DRV-05). It scores 4.85 against 3.75 (OPT-3), 3.60 (OPT-0) and 3.45 (OPT-2); see Evaluation.

How it works:

1. `cues.ts` is a pure function from the shell's view (previous and current flow state, countdown digit, `finishedCount`, `remainingMs`, runner count, the last host command) to cue actions: start, stop, cut, or nothing. It is the cue map of the delta §2.1 in code and is tested in Node.
2. `mixer.ts` owns the graph: master gain with a −1 dBFS limiter, one music bus (one bed at a time), one crowd bus, up to 4 one-shot voices (a fifth replaces the oldest), and a 6 dB duck on the beds while C3, C7, C9, C12 or C13 plays. It takes an injected sink, so Node tests use a fake.
3. `synth.ts` holds the fifteen recipes. Crowd noise comes from a fixed linear congruential generator inside the module, never `Math.random` or the race seed (A-246).
4. A listener in the shell itself creates or resumes the single `AudioContext` on the first `pointerdown`, `touchend` or `keydown`, so a tap before the audio chunk loads still unlocks; `index.ts` receives that context, drops cues before the unlock, suspends while hidden, follows the mute toggle and keeps the cue log. The shell loads it by dynamic `import()` after the first paint, so it is its own chunk.
5. The shell calls it once per sync. It imports engine types from `src/engine/index.ts` only and sends no engine command. Phaser stays `noAudio` (A-234).

### Consequences

- Good, because sound costs 0 asset bytes and nothing to license, and the room gets every cue at launch.
- Good, because the whole sound path is one module of our own code, so INV-1 is a source guard plus a behaviour test, and the levels are a deterministic offline render.
- Bad, because synthesised cues may sound plain next to the detailed pixel art (requirements RK-18). Files can come later behind NFR-25's 1 MB, through the same mixer.
- Bad, because fifteen recipes are code someone maintains; a timbre change is a code change and a re-render.

### Confirmation

- `src/app/seam.test.ts` scans `src/app/audio/**` for `Math.random`, `crypto`, `Date.now`, `advance(`, `restart(`, `stopRace(`, `skipToResults(` and any engine import other than `src/engine/index.ts`; `src/app/audio/inv1.test.ts` runs the 100-seed three-way comparison (Brief AC-FE-07).
- `e2e/audio-levels.spec.ts` renders every cue and the busiest mix in `audio.html` with an `OfflineAudioContext` (Brief AC-FE-06).
- `e2e/audio-budget.spec.ts` finds no audio file in `dist/` and gzips the audio chunk at ≤ 30 KB (Brief AC-FE-06).
- `git diff --exit-code main -- package.json pnpm-lock.yaml` exits 0 (Brief AC-FE-19).

## Pros and cons of the options

### OPT-0 Defer

- Good, because nothing changes and nothing can break the race.
- Bad, because Epic-5's sound (Story 5.2) and FR-57's FinalStretch music are not delivered, and the toggle keeps promising sound it does not play.

### OPT-1 Web Audio synthesis in code

- Good, because it adds no file, no licence and no dependency, and every part runs in a test.
- Bad, because quality depends on the recipes; there is no recorded crowd or brass.

### OPT-2 Sourced sound files

- Good, because recorded crowd noise and a real fanfare sound like an event.
- Bad, because the lanes cannot source or license files: each file needs Virgo's approval of its origin and a download, the files cost up to 1 MB and a loading state, and levels depend on each file's mastering.

### OPT-3 A synthesis library

- Good, because instruments, scheduling and effects come ready, so cues may sound richer than hand-written recipes.
- Bad, because it adds a runtime dependency and a lockfile change (R-015, TC-Q01), its 5.4 MB unpacked package has an unmeasured shipped size, its own noise sources sit outside the source guard's reach, and its transport adds a layer between our cue log and the context's clock.

Variant considered and dropped inside OPT-1: Phaser's sound manager. It plays files, so it needs OPT-2's assets, and it would put sound in the arena, which calls only `advance` and `snapshot` (R-004).

## Evaluation

This section is the analysis record for WI-20261204-05 (AR-WI-20261204-05).

**Context scan (2026-12-11, `404ee06`; WI-20261210-01 in build).** TypeScript 7.0.2, Vite 8.4.1, Vitest 5.1.2, `@playwright/test` 1.65.2, Phaser 4.2.1, pnpm 12.6.0 (`package.json`). No flag client, no server, nothing persisted. Playwright runs the installed Chrome only and downloads no browser (`playwright.config.ts`, A-113). Vitest runs in Node: no Web Audio. `index.html` has no `viewport-fit`. The app has two media queries, both `prefers-reduced-motion`. `toggles.ts` builds the sound button pressed and inert.

**Frame.** Problem: the race has no sound and no phone or tablet layout. In scope: Epic-5, Stories 5.2 and 5.3, Task 5.a only with a named iPhone. Out of scope: pace-to-clock (built in WI-20261210-01, Story 6.5), recorded music and voice (NG-09), spectators' own phones (NG-10), a native app or PWA (NG-11), a volume slider (NG-12), tuning below 360 px and haptics (NG-13). Constraints: R-001, R-003, R-004, R-010, R-011, R-015, R-016, R-018, no new dependency.

**Drivers as six-part scenarios:**

| ID | Source | Stimulus | Artifact | Environment | Response | Measure |
|---|---|---|---|---|---|---|
| DRV-01 | BR-11, NFR-28 | 100 seeded 200-runner races, sound on, off and toggled | engine with the audio module attached | Node, fake sink | identical races | 0 differences; 0 forbidden tokens in `src/app/audio/**` |
| DRV-02 | FR-71 to FR-77 | a race from Countdown to Final results | audio module | Chrome, sound on | the cue map's cues, in order | every cue row of TC-01 logged |
| DRV-03 | NFR-25, R-011 | `pnpm build` | `dist/` | this Mac | no sound file; small code | 0 audio files; audio chunk ≤ 30 KB gzipped |
| DRV-04 | C-02, R-005 by analogy | a release | every cue | review | provenance known | 100% of cues original, noted in `synth.ts` |
| DRV-05 | NFR-26, NFR-27 | offline render; a logged race | mixer, cue log | Chrome | levels and timing within bounds | peak ≤ −1 dBFS; `startAt − eventAt` ≤ 100 ms |
| DRV-06 | cost of change | the next change to sound | repository | after merge | one module | 0 new dependencies |

**Mode: feature.**

| Field | Content |
|---|---|
| BA source | requirements-delta.md (v6, proposed): cue map C1 to C15, FR-71 to FR-77, BR-11, NFR-25 to NFR-28, Story 5.2 |
| Actors and goals | Host goals AG-03, AG-07 (sound toggle) and AG-13; spectators hear the cues; no actor added |
| Affected contexts | Race Spectacle (core) gains AudioManager, as version 5 D7 names it. Race → Spectacle stays published language; audio reads it and adds nothing to it |
| Data impact | in memory only: the cue log and mute state (Brief §6) |
| UI impact | none new: the existing sound toggle gains a glyph change (design A-274) |
| Rollout | no flag (no flag client); the mute toggle silences at once; kill switch is revert and redeploy (Brief §10) |

**Security lens (OWASP Top 10:2025).** No access control, authentication, cryptography or network change. A03 Software Supply Chain Failures: OPT-3 adds a package, OPT-1 adds none. A08 read as result integrity: sound could only affect the race by calling the engine or by sharing a random stream; the source guard and the INV-1 test cover both. The cue log is published for tests on `window` with cue IDs and times only, no participant data (R-016).

**Matrix.** It scores the six decision drivers only. INV-1 and delivered requirements weigh most: the first is the promise to the room, the second is what Epic-5 is for. Perceived quality (RK-18) and delivery effort are not drivers; they are weighed below under "Outside the matrix".

| Criterion | Weight | OPT-0 | OPT-1 | OPT-2 | OPT-3 |
|---|---|---|---|---|---|
| DRV-01 INV-1 provable | 0.25 | 5: no audio code at all | 5: one module of our own code, guard plus behaviour test | 5: files carry no randomness; the same module plays them | 4: the behaviour test holds, but the guard cannot scan the library's own noise sources |
| DRV-02 requirements delivered | 0.25 | 1: no cue plays | 5: every cue at launch | 3: waits on Virgo sourcing and approving fifteen files | 5: every cue at launch |
| DRV-03 bytes and phone load | 0.10 | 5: nothing added | 5: code only, ≤ 30 KB, no decode memory | 3: up to 1 MB and decoded buffers in phone memory | 3: a 5.4 MB unpacked package, shipped size unmeasured |
| DRV-04 rights | 0.15 | 5: nothing to license | 5: original recipes | 2: a licence and origin record per file, and the risk of a mislabelled stock file | 4: cues original; the library is MIT |
| DRV-05 levels and latency testable | 0.10 | 1: nothing to measure, NFR-26 and NFR-27 unmet | 5: a small graph we own renders offline exactly | 4: offline render works; levels depend on each file | 3: its transport sits between the cue log and the context clock |
| DRV-06 cost of change | 0.15 | 5: nothing added | 4: own code to maintain, no dependency | 3: an asset pipeline and origin records | 2: a dependency and lockfile change |
| **Weighted total** | **1.00** | **3.60** | **4.85** | **3.45** | **3.75** |

The result moved from the first version of this ADR, which also scored quality and effort (OPT-1 4.40, OPT-3 3.60, OPT-0 and OPT-2 3.40): OPT-1 still leads, and OPT-0 now ranks above OPT-2.

**Outside the matrix.** Perceived quality: OPT-1 2 (plain synthetic timbres), OPT-2 4 (recorded crowd and brass), OPT-3 3, OPT-0 1. Delivery effort: OPT-0 none, OPT-1 and OPT-3 medium, OPT-2 the largest (sourcing, licensing, a loader).

**Sensitivity:** OPT-1 leads by 1.10. Adding perceived quality as a seventh criterion with weight w and scaling the six drivers by 1 − w, OPT-2 overtakes OPT-1 only above w = 0.41 (4.85 − 2.85w = 3.45 + 0.55w) and OPT-3 only above w = 0.52. Below that OPT-1 leads, and OPT-2 still cannot start without files Virgo has not chosen.

**Recommendation:** OPT-1. We accept cues that may sound plainer than recorded ones and fifteen recipes to maintain, because sound then costs no bytes, no licence and no dependency, and INV-1 stays provable by our own tests. Files remain possible later through the same mixer, behind NFR-25's 1 MB (Q-26).

**Routing:** none. No new technology needs `technical-researcher-agent` unless Virgo picks OPT-3; no database, process engine or mobile app.

## More information

- Revisit when Virgo answers Q-26 with files (OPT-2 then reuses the mixer, cue map and tests); when a room rehearsal finds the cues too plain (RK-18); or when a second sound consumer appears outside `src/app`.
- Related: ADR-003 (holds: Phaser `noAudio`, HTML text), ADR-004 (holds: the shell owns commands and now also the audio calls), ADR-005 (holds: audio reads its flow states and snapshot fields).
- Brief: `docs/delivery/WI-20261204-05/solution-brief.md`; readiness: `readiness-review-r1.md` in the same folder.
