# Requirements version 6 delta for WI-20261204-05

2026-12-10 · ba-discovery stage 2 (shape phase, discovery step) · Stage reached: 5 · Status: **proposed**, not accepted by Virgo · Addendum to `discovery-package.md` version 5 (accepted 2026-12-10). It is folded into that file after WI-20261210-01 merges, and it is written against the version 5 flow as WI-20261210-01 builds it: Rules, Assembly, Ready, Countdown (with Restart countdown), Racing, FinalStretch, Finishing, Verification, Podium, Results, Cancelled and Skip to results (D19, R-017).

## 1. Executive summary

WI-20261204-05 (Epic-5) adds two things to the version 5 game: **sound** at every race event, and **phone and tablet layouts** for every screen of the flow.

**Slicing finding.** Pace-to-clock is no longer in this work item. Virgo moved it into WI-20261210-01 (handoff.md row 12: "Yes, into this WI"; line 391: "WI-20261204-05 now keeps audio and mobile only"). It is built there as Story 6.5, with FR-34 and A-04 rewritten to the 90% target and rows 15 and 21 setting the windows. Handoff.md line 24 ("It ships with WI-05") is stale. WI-05 is audio plus phone and tablet, and nothing else.

**Recommendation.** Synthesise every cue in code with the Web Audio API. That means no audio files, no licence, no download bytes and no new dependency (A-230), which mirrors C-02's code-drawn art. Sound is on by default and unlocks on the host's first tap (A-231). The phone gets its own layouts in both orientations, with portrait primary (A-233). The design step (ui-ux-designer-agent) draws those layouts for all 12 screens of the flow (the 11 flow states plus the Reveal). Audio needs no new screen: the sound toggle already exists (`src/app/toggles.ts`, A-132).

**Cost.** Audio is one module in `src/app` plus a cue log for tests. Phones need a design pass over 12 screens in phone portrait, phone landscape and tablet portrait (tablet landscape keeps the desktop rules), then CSS and arena-layout work. No engine change is needed.

**Targets.** Cue latency ≤ 100 ms (NFR-27); master peak ≤ −1 dBFS (NFR-26); 0 audio file bytes (NFR-25); identical results with sound on, off or toggled over 100 seeds (INV-1, NFR-28); 44 px touch targets and no horizontal scroll at 360 px (NFR-29, NFR-30); phone median ≥ 30 fps (NFR-02, unproven).

**Virgo decides** (§5, none blocks P2): audio source (Q-26), sound on by default (Q-27), a phone to measure or NOT PROVEN (Q-28), the phone as a supported host (Q-29), 5 drawn characters on a portrait phone (Q-30), and the phone control band (Q-31).

**Biggest risk.** The phone has never been measured. Virgo has no iPhone (handoff.md 2026-12-09; row 27, 2026-12-10), so NFR-02 (≥ 30 fps on the phone) stays NOT PROVEN, and running sound on the phone adds CPU load. Emulation is not proof (A-245, Q-28).

## 2. Requirements register (D6 format)

### 2.1 Cue map (the event table FR-71 refers to)

Every cue is original and synthesised at runtime (A-230). "Bed" means a looping layer. At most one music bed plays at a time (FR-76).

| # | Flow event (source) | Cue | Kind | Ends |
|---|---|---|---|---|
| C1 | Countdown shows 3, 2 and 1 (FR-13) | a short tick, with the last one higher | one-shot ×3 | - |
| C2 | Restart countdown (FR-56) | the remaining ticks cut within 100 ms; no GO; the new countdown ticks again from 3 | cut | - |
| C3 | Race time 0, GO (FR-13) | a start horn | one-shot | - |
| C4 | Racing (GO) | running loop, a rhythmic music bed | bed | C5, every runner stopped, C9, C10 or C13; once C5 starts, C4 does not come back in that race |
| C5 | FinalStretch entered (D20-2, FR-57) | FinalStretch music replaces the running loop for the rest of the race, through Finishing | bed | every runner stopped, C9, C10 or C13 |
| C6 | Racing, FinalStretch and Finishing | crowd ambience under the music bed, swelling by 3 dB in FinalStretch | bed | every runner stopped, C9, C10 or C13 |
| C7 | 1st, 2nd and 3rd crossing (FR-68) | a finish bell plus a crowd cheer for 1st; shorter chimes for 2nd and 3rd, each pitched differently | one-shot | - |
| C8 | Crossings 4 to N; a lead change (FR-61) | no cue (A-235) | - | - |
| C9 | Clock reaches 0:00 with any runner still running, whether or not places are left open (BR-04, FR-68) | a time-up buzzer, once. A random pick gets no crossing cue | one-shot | - |
| C10 | Skip to results (FR-70) | a short whoosh; the beds stop | one-shot | - |
| C11 | Verification (FR-58) | a drum roll for Verification's 2.5 s, trimmed to the beat's actual length | bed | Podium |
| C12 | Podium (FR-59) | a fanfare of about 4 s | one-shot | - |
| C13 | Stop race confirmed, Cancelled (FR-40) | every bed cut within 200 ms, then a low descending "stopped" tone; nothing celebratory | one-shot | - |
| C14 | Final results (FR-60) | a soft closing chord | one-shot | - |
| C15 | Race again or New race (FR-23, FR-24) | all sound stops within 200 ms | cut | - |
| - | Rules, Assembly, Reveal, Ready, the stop dialog open | no cue; the stop dialog does not change what plays | - | - |

### 2.2 Register

| ID | Statement | Type | Source | Linked goal |
|---|---|---|---|---|
| FR-71 | WHERE sound is on and unlocked (FR-74, FR-72), WHEN a flow event in the cue map (§2.1) occurs, THE SYSTEM SHALL start, stop or cut the cue that the map names for that event, and SHALL play nothing for an event the map gives no cue | FR | spec §9; supersedes FR-29; FR-57 ("music cue is Epic-5"); handoff.md row 3; A-235 | G-04 |
| FR-72 | WHEN the host makes the first gesture on the page (pointerdown, touchend or keydown), THE SYSTEM SHALL create or resume the single audio context; IF a cue fires before that, THE SYSTEM SHALL drop it and SHALL NOT queue it | FR | iOS Safari autoplay policy; A-231 | G-04 |
| FR-73 | WHILE the document is hidden, THE SYSTEM SHALL play no cue and SHALL suspend the audio context; WHEN the document becomes visible again, THE SYSTEM SHALL resume only the beds of the current flow state and SHALL NOT play one-shot cues for events that occurred while hidden or during the catch-up (A-16) | FR | A-16, A-34; A-237 | G-04 |
| FR-74 | WHEN the host toggles sound, THE SYSTEM SHALL ramp all output to silence (off) or restore the current flow state's beds (on), keep the toggle's `aria-pressed` state in memory only, and start every page load with sound on | FR | FR-28; R-016; A-132; `toggles.ts` (built pressed = true); A-231 | G-04 |
| FR-75 | WHILE `prefers-reduced-motion: reduce` is set, THE SYSTEM SHALL keep playing cues as the sound toggle says; only the host's toggle mutes | FR | FR-61 (reduced motion is about motion, not sound); A-235 | G-04 |
| FR-76 | THE SYSTEM SHALL play at most one music bed (C4, C5 or C11) plus the crowd bed, at most 4 one-shot voices at once (a fifth replaces the oldest), and SHALL duck the beds by 6 dB while a one-shot of C3, C7, C9, C12 or C13 plays; C5 replaces C4 for good, so the two never play together and C4 never resumes | FR | A-236 | G-04 |
| FR-77 | THE SYSTEM SHALL carry no information by sound alone: every cued event SHALL also have its visual state (countdown digits, GO, FinalStretch clock, winner card, "finished n / N", Verification, Podium, Cancelled notice) | FR | WCAG 2.2 SC 1.1.1, 1.3.3; FR-57 to FR-60, FR-65 | G-04, G-08 |
| FR-78 | WHERE the viewport is in the phone or tablet class of A-239 (phone: shorter side under 600 CSS px, in either orientation; tablet: shorter side 600 CSS px or more and longer side under 1280), THE SYSTEM SHALL show every version 5 flow screen in the layout the design step draws for that width class and orientation, with every control and string of the desktop screen reachable | FR | Epic-5; WI-03 A-131; design A-175; A-239 | G-01, G-04 |
| FR-79 | WHEN the device rotates or the viewport is resized, THE SYSTEM SHALL lay out the current screen for the new size without a reload, without leaving the flow state and without changing the race, the followed runner, the typed names or the toggles | FR | A-233 | G-04 |
| FR-17 | (restated for phone portrait) WHILE RACING on a phone in portrait, THE SYSTEM SHALL draw at most 5 characters (FR-80) and SHALL show the one leaderboard collapsed to the top 3 plus the followed runner, with a 44 px control that expands it to the top 10; FR-61's row animation SHALL apply to the rows shown. Elsewhere FR-17 and FR-61 stand unchanged | FR | FR-17, FR-61; NFR-31; A-240; Q-30 | G-04 |
| FR-80 | WHILE the arena shows on a phone in portrait, THE SYSTEM SHALL draw at most 5 characters (the top 5, under the design A-169 draw rule, with the leader and the followed runner always drawn), each with its floating name tag; in phone landscape and on tablets in either orientation, FR-17's 10 apply, tablet portrait included | FR | FR-17, FR-52; Q-22 (tag on every drawn character); A-240, A-247; Q-30 | G-04 |
| FR-81 | THE SYSTEM SHALL keep every control and every string inside the safe area (`env(safe-area-inset-*)` with `viewport-fit=cover`) on devices with a notch or a home indicator | FR | `index.html:5` has no `viewport-fit`; A-244 | G-04 |
| FR-82 | WHERE `document.fullscreenEnabled` is false (iPhone Safari), THE SYSTEM SHALL keep the built `aria-disabled` fullscreen toggle with its reason, and the phone layout SHALL meet NFR-31 without fullscreen | FR | A-132; `toggles.ts` | G-04 |
| FR-83 | WHERE the Screen Wake Lock API exists, WHEN Countdown starts, THE SYSTEM SHALL request a screen wake lock, and SHALL release it when Podium, Results or Cancelled shows; IF the request fails, THE SYSTEM SHALL go on without it and show nothing | FR | A-243 | G-04 |
| BR-11 | Sound, layout, orientation and the wake lock are presentation. None reads role, name, lane or track row to pick a place, draws randomness, reads time inside the engine, or changes the seed, the deal, movement or the places. Audio reads flow events and snapshots only, through `src/engine/index.ts`, and never calls `advance`, `restart` or a seed function (INV-1) | BR | BR-01, BR-09; R-001, R-003, R-004, R-017 | G-03 |
| NFR-02 | (restated) With 200 runners on the reference iPhone in Safari, using the version 5 race screen in the phone layout with sound on, the median frame rate is ≥ 30 fps over a 60 s race. NOT PROVEN unless measured on a phone that Virgo names (Task 5.a); emulation does not count | NFR | A-18, A-23; handoff.md row 27; A-245 | G-04 |
| NFR-14 | (extended) Also checked at 360x640, 360x800, 800x360, 768x1024 and 1024x768, in both languages, with V060 and a 40-code-point name | NFR | A-239 | G-08 |
| NFR-18 | (scoped) Applies at 1280x720 and 1920x1080, and on tablet landscape at 1024x768. Phones in both orientations and tablet portrait use NFR-31 | NFR | R-018 ("on desktop"); design A-175 | G-04 |
| NFR-25 | Audio adds ≤ 30 KB gzipped (A-230) to the initial download and 0 bytes of audio files (A-230). If Q-26 chooses files, all audio files total ≤ 1 MB, load behind Setup and are excluded from the initial download. Either way NFR-11's 15 MB holds | NFR | NFR-11, R-011; A-230 | G-01 |
| NFR-26 | In a cue-by-cue `OfflineAudioContext` render of the mixer: master sample peak ≤ −1 dBFS with all permitted layers at once; music bed RMS −24 to −18 dBFS; one-shot RMS ≤ −12 dBFS; ducking 6 ± 1 dB, reached within 50 ms | NFR | A-236 | G-04 |
| NFR-27 | Per the cue log: a cue starts ≤ 100 ms after the frame that shows its event; a mute, a cut (C2, C13, C15) or a hide silences output ≤ 100 ms after the press, the event or `visibilitychange`, except that C13 and C15 allow 200 ms | NFR | A-236 | G-04 |
| NFR-28 | INV-1: over 100 seeded 200-runner races, each run three ways (sound on, sound off, sound toggled at random wall times), places, crossing times, DNF lists and a hash of every step's snapshot positions are identical; and a source guard in `seam.test.ts` finds 0 occurrences of `Math.random`, `crypto`, `advance(`, `restart(` or an engine path other than `index.ts` in the audio module | NFR | BR-11; R-001, R-003, R-004; A-246 | G-03 |
| NFR-29 | On phone and tablet, every control's hit area is ≥ 44x44 CSS px (above WCAG 2.2 SC 2.5.8's 24 px floor), and text inputs use ≥ 16 px type so iOS does not zoom on focus | NFR | design-spec v3 `size.target` 44 px; A-242, A-244 | G-01 |
| NFR-30 | 0 px of horizontal scroll and 0 clipped strings on every flow screen at 360x640, 360x800, 800x360, 768x1024 and 1024x768; content reflows without horizontal scroll at 320 CSS px (WCAG 2.2 SC 1.4.10) | NFR | WCAG 1.4.10; A-239 | G-04 |
| NFR-31 | Ready to Finishing, on a phone and on a tablet in portrait: phone portrait, the race area is ≥ 45% of the viewport height at full width; phone landscape, ≥ 70% of the viewport area; tablet portrait, ≥ 55% of the viewport height at full width; in all three, the control band is ≤ 56 px tall (one 44 px row plus padding), and exactly one ranked list is on screen (it may be collapsed to the top 3 and the followed runner) | NFR | steering R-018, NFR-18; A-241, A-247; Q-31 | G-04 |
| NFR-32 | A rotation completes its re-layout within 500 ms (A-233); JS heap after 20 rotations during a race is within 10% of heap after the tenth; JS heap after 20 Race again cycles with sound on meets NFR-08 | NFR | NFR-08, NFR-16; A-233 | G-05 |
| NG-09 | Recorded or licensed music, stock sound files and voice-over or announcer speech (unless Q-26 chooses files) | NG | A-230 | - |
| NG-10 | Spectators' own phones, second screens or casting. The race runs on one device (NG-03); "phone" means the host's device | NG | NG-03; Q-29 | - |
| NG-11 | A native app, an installable PWA or offline play | NG | WI-20261210-01 MO lane "not applicable" | - |
| NG-12 | A volume slider, a per-cue mixer or a sound setting kept between sessions (system volume plus the mute toggle only; R-016) | NG | R-016; A-11 | - |
| NG-13 | Layouts tuned below 360 CSS px (only reflow at 320 is checked), and haptics | NG | A-239 | - |

**Edge cases no row covers.** A stop dialog over a playing race leaves the sound unchanged. The iPhone silent switch is honoured (A-238).

## 3. Stories (Epic-5)

Epic-5's scope line becomes: audio cues and mute (FR-71 to FR-77), and phone and tablet layouts (FR-78 to FR-83, NFR-29 to NFR-32). Story 5.1 stays as a history heading ("moved to Epic-6 as Story 6.5").

**Story 5.2: Sound (restated).** As a spectator, I want sound at every race moment so that the race feels like a show.

```gherkin
Feature: Sound
  Scenario: Cues follow the flow
    Given sound on and unlocked, and a seeded 8-runner race at the 30 s preset
    When the race runs from Countdown to Final results
    Then the cue log lists C1 x3, C3, C4, C6, C5 if D20-2 fired, C7 for each of places 1 to 3 that crossed, C9 if the clock reached 0:00 with runners still running, C11, C12 and C14, in event order
    And no cue is logged for crossings 4 to 8 or for a lead change

  Scenario: Locked until the first gesture
    Given a fresh page load in WebKit emulation of iPhone Safari
    When no gesture has been made
    Then the audio context is not running and no cue is queued
    And after Continue on the Rules card, the context is running before GO

  Scenario: False start and stop
    Given Countdown at 2
    When the host selects Restart countdown
    Then ticks cut within 100 ms, no GO plays, and the next countdown ticks from 3
    And given Racing, when the host confirms Stop race, the beds cut within 200 ms and C13 plays once

  Scenario: Time up, skip and reset
    Given Racing with runners still running
    When the clock reaches 0:00
    Then C9 plays once, the beds stop, and a randomly filled place gets no crossing cue
    And given Finishing with places decided, when the host selects Skip to results, C10 plays and the beds stop
    And given the Podium, when the host selects Race again or New race, all sound stops within 200 ms (C15)

  Scenario: One bed and ducking
    Given FinalStretch with its music bed and the crowd bed playing
    When the 1st crossing fires C7
    Then the cue log shows at most one music bed, at most 4 one-shot voices, and the beds ducked by 6 ± 1 dB during C7 (FR-76, NFR-26)

  Scenario: Hidden tab
    Given Racing with sound on
    When the tab is hidden for 10 s and shown again
    Then nothing plays while hidden, no one-shot is played for events while hidden, and the current state's beds resume

  Scenario: Mute
    Given any flow state with sound on
    When the host toggles sound off
    Then output is silent within 100 ms, aria-pressed is "false", and a reload starts with sound on

  Scenario: Sound never changes the race (INV-1)
    Given 100 seeds
    When each race runs with sound on, with sound off and with random toggles
    Then places, crossing times, DNF lists and per-step position hashes are identical (NFR-28)

  Scenario: Levels and budget
    Given an OfflineAudioContext render of every cue and the busiest mix
    Then NFR-26 holds, and the production build adds no audio file and at most 30 KB gzipped (NFR-25)

  Scenario: Not by sound alone
    Given sound muted
    When any cued event occurs
    Then its visual state shows as with sound on (FR-77)
```

**Story 5.3: Phone and tablet layouts (new).** As a host with only a phone or tablet, I want every screen to fit and work by touch so that I can run the whole race from it.

```gherkin
Feature: Phone and tablet layouts
  Scenario Outline: Every screen fits
    Given the viewport <size> in <lang>
    When each of Rules, Assembly, Reveal, Ready, Countdown, Racing, FinalStretch, Finishing, Verification, Podium, Results and Cancelled shows
    Then there is no horizontal scroll and no clipped string, and every control is at least 44x44 px (NFR-29, NFR-30, NFR-14)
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

  Scenario: Race area on a phone
    Given 200 runners racing at 360x800 portrait and at 800x360 landscape
    Then NFR-31 holds, and in portrait at most 5 characters are drawn, each tagged, with the leader and the followed runner always drawn (FR-80)

  Scenario: Rotate mid-race
    Given FinalStretch in portrait with a found runner followed
    When the device rotates to landscape
    Then the layout settles within 500 ms, and the flow state, the clock, the followed runner and the places are unchanged (FR-79, NFR-32)

  Scenario: iPhone specifics
    Given iPhone Safari emulation with a notch
    Then no control sits under a safe-area inset, the fullscreen toggle is aria-disabled with its reason, and focusing the names field does not zoom the page (FR-81, FR-82, NFR-29)

  Scenario: Screen stays awake
    Given a browser with Screen Wake Lock
    When Countdown starts
    Then a wake lock is held until Podium, Results or Cancelled shows (FR-83)

  Scenario: 320 px reflow
    Given a 320 CSS px wide viewport
    Then every screen reflows with no horizontal scroll (NFR-30)
```

**Task 5.a: iPhone frame-rate measurement (only if Virgo names a phone, Q-28).** Task 6.a of WI-20261210-01 measures the desktop, and the iPhone only if one exists before its task T-FE-14 (`docs/delivery/WI-20261210-01/solution-brief.md`; handoff.md row 27: none). Task 5.a owns the iPhone measurement with the WI-05 phone layout. Three seeded 200-runner races at the 60 s and 300 s presets, in Safari, with the phone layout and sound on: median fps, 1% low and peak texture MB (≤ 64 MB, R-011). It reports NFR-02 as PASS or FAIL. Without a phone, the report states NFR-02 NOT PROVEN with Virgo's name, as WI-02 and WI-20261210-01 did. Playwright device emulation is layout evidence only.

## 4. Assumptions

| ID | Assumption | Source | Status |
|---|---|---|---|
| A-230 | Cues are synthesised at runtime with the Web Audio API in `src/app`: no audio files, no licence, 0 asset bytes, no new dependency, about 30 KB gzipped of code at most. The melodies and timbres are original and their provenance is noted in the module (mirrors C-02) | standard practice; C-02; Q-26 | proposed |
| A-231 | Sound is on by default (the built toggle starts pressed, `toggles.ts`) and unlocks on the first gesture. Continue on the Rules card or Deal the roles always precedes GO, so a normal race is unlocked before C1 | `toggles.ts`; FR-42; Q-27 | proposed |
| A-232 | The host may run the whole flow from a phone, including pasting up to 200 names (Epic-5 benefit hypothesis) | discovery-package Epic-5; Q-29 | proposed |
| A-233 | The phone arena works in both orientations, portrait primary; no "rotate your device" block; a rotation re-lays out within 500 ms, a chosen margin above the design's 400 ms pan | standard practice | proposed |
| A-234 | One audio context, owned by `src/app`; Phaser stays at `audio: { noAudio: true }` (`src/arena/arena.ts:142`) | code | proposed |
| A-235 | No cue for crossings 4 to N, lead changes or random picks, which avoids noise at 200 runners; Results gets a soft chord; reduced motion does not mute | standard practice | proposed |
| A-236 | Mix figures: peak ≤ −1 dBFS, beds −24 to −18 dBFS RMS, one-shots ≤ −12 dBFS RMS, 6 dB ducking, 4 voices, 100 ms latency and fades (200 ms for C13 and C15). These are proposals, checked by an offline render and the cue log, not by ear | standard broadcast-safe practice | proposed |
| A-237 | Hidden tab: suspend the context and drop events; never replay a burst after the catch-up (A-16) | A-16, A-34 | proposed |
| A-238 | The iPhone ring/silent switch is honoured: `navigator.audioSession.type` is not set to `playback`. Verify on a device | standard practice | proposed |
| A-239 | Device classes by the shorter side, so a phone in landscape (often 800 px or more wide) stays a phone: phone = shorter side under 600 CSS px (360 minimum width in portrait); tablet = shorter side 600 or more and longer side under 1280; desktop = the rest (1280x720 and up). Checked at 360x640, 360x800, 800x360, 768x1024 and 1024x768; reflow at 320 | WCAG 1.4.10; design A-175 | proposed |
| A-240 | Only a phone in portrait draws the top 5, with tags; phone landscape and tablets in both orientations, tablet portrait included, keep FR-17's 10. The drawn count is presentation (BR-09) | FR-17, Q-22; design-spec v3 low finding "2 to 9 tags at 360"; NFR-18, steering R-018, design A-175; observer finding C-01 (round 1); proposed for Virgo in Q-30 | proposed |
| A-241 | Phone race-area figures (≥ 45% of the height in portrait, ≥ 70% of the area in landscape, a 56 px band) replace NFR-18's 10% band, which at 360 px tall is 36 px, under the 44 px target | steering R-018 is desktop-only; NFR-29; Q-31 | proposed |
| A-242 | Touch targets are 44 px, the design's `size.target` token | design-spec v3 line 391 | proposed |
| A-243 | A screen wake lock from Countdown to the result, with no prompt; it is released when hidden (the browser does this) | Screen Wake Lock API (Safari 16.4+) | proposed |
| A-244 | `index.html` gains `viewport-fit=cover`; layouts use `env(safe-area-inset-*)`; inputs use ≥ 16 px type | `index.html:5` | proposed |
| A-245 | NFR-02 stays NOT PROVEN without a named phone; emulation and desktop throttling are not proof | handoff.md 2026-12-09, row 27 | proposed |
| A-246 | Crowd noise uses a fixed deterministic generator inside the audio module: no `Math.random`, no `crypto`, never the race seed | R-003, BR-11 | proposed |
| A-247 | Tablet landscape (1024x768) follows NFR-18 as it stands. Tablet portrait uses the phone portrait layout (race area on top, one collapsible list, 56 px band) but draws 10 tagged characters as FR-17 says, with its own race-area figure of ≥ 55% of the height (NFR-31) | NFR-18; steering R-018; design A-175; observer finding C-01 (round 1); proposed for Virgo with Q-30 and Q-31 | proposed |
| A-248 | At phone sizes NFR-10 (names ≥ 12 px) applies unchanged; NFR-15 and NFR-19 to NFR-21 apply at desktop and tablet only, and the design step proposes phone figures for them, which Virgo accepts with the design | NFR-10, NFR-15, NFR-19 to NFR-21; design A-175 | proposed |
| A-249 | CodeGraph unavailable: current behaviour read with grep and by reading `src/app/toggles.ts`, `src/arena/arena.ts`, `index.html` and `src/app/seam.test.ts` | ba-discovery tool fallback | adopted |

## 5. Open questions for Virgo

| ID | Question | Recommended answer | Gate impact | Owner | Status |
|---|---|---|---|---|---|
| Q-26 | Audio source: cues synthesised in code (no files, no licence), or sourced sound files with an origin and licence record per file? | Synthesised (A-230). It is free, adds 0 bytes and carries no rights risk. Files can come later behind NFR-25's 1 MB | blocks P2: no | Virgo | open |
| Q-27 | Sound on or off when the page opens? | On, unlocked by the first tap (A-231). An event room expects sound | blocks P2: no | Virgo | open |
| Q-28 | You have no iPhone (2026-12-09, row 27). Ship WI-05 with NFR-02 NOT PROVEN, or name an iPhone in Safari (A-18) to measure in Task 5.a? | Name an iPhone if a host will run events from one; otherwise accept NOT PROVEN and keep laptops as the event device | blocks P2: no; blocks a phone-host launch | Virgo | open |
| Q-29 | On the one device (NG-03): is a phone a supported host device for the whole flow, or only a fallback viewer of a race set up elsewhere? | Supported host for the whole flow (A-232); the layouts are needed either way | blocks P2: no | Virgo | open |
| Q-30 | On a portrait phone, may the camera draw at most 5 tagged characters instead of FR-17's 10, and may the leaderboard collapse to the top 3 plus the followed runner, expandable to 10 (FR-17 restated, FR-80, A-240)? Tablets and phone landscape keep 10 | Yes, as a hypothesis for the design step to confirm: design-spec v3's 360 px renders already showed only 2 to 9 tags; the leader and the followed runner are always drawn | blocks P2: no | Virgo | open |
| Q-31 | On phones, may a control band of at most 56 px and the race-area shares of NFR-31 replace NFR-18's 10% band (A-241)? | Yes: 10% of a 360 px landscape height is 36 px, below the 44 px touch target | blocks P2: no | Virgo | open |

## 6. Risks and traceability

| ID | Risk (RK-nn; steering rules are R-0nn) | Mitigation |
|---|---|---|
| RK-15 | iOS audio: a cue before the unlock, the silent switch or a suspended context after a lock leaves the room in silence | FR-72, FR-73, A-238; checked on a device only if Q-28 names one |
| RK-16 | Sound adds CPU load on a phone already NOT PROVEN for NFR-02 | synthesised voices capped at 4 (FR-76); Task 5.a; A-245 |
| RK-17 | Portrait race area too small for readable tags even at 5 drawn | A-240; the design step checks NFR-10 at 360 px; landscape fallback |
| RK-18 | Synthesised cues sound cheap next to the art | Q-26 leaves room for files later; NFR-25 budget |
| RK-19 | Screen auto-lock mid-race hides the tab; the cues for that span are lost | FR-83 wake lock; the race still catches up correctly (A-16) |

| Goal | AG | UC | Requirements | Story |
|---|---|---|---|---|
| G-04 | AG-03, AG-13 | UC-03 | FR-71 to FR-73, FR-76, NFR-25 to NFR-27 | 5.2 |
| G-04, G-08 | AG-07 | UC-07 | FR-74, FR-75, FR-77 | 5.2 |
| G-03 | AG-03 | UC-03 | BR-11, NFR-28 | 5.2 |
| G-01, G-04 | AG-01 to AG-07, AG-10 to AG-13 (every flow step) | UC-01 to UC-04, UC-11 to UC-13 | FR-78 to FR-83, NFR-14, NFR-18, NFR-29 to NFR-32 | 5.3 |
| G-04 | AG-13 | UC-03 | NFR-02 | Task 5.a |

## 7. Effect on other work

| Item | Change in version 6 |
|---|---|
| Version 5 FR-28, FR-29, FR-57 | FR-29 is superseded by FR-71 and the cue map; FR-28's mute gains FR-74; FR-57's music cue is C5 |
| Version 5 NFR-02, NFR-14, NFR-18 | restated, extended and scoped as in §2.2 |
| Version 5 FR-17, FR-61; NFR-10, NFR-15, NFR-19 to NFR-21 | on a portrait phone FR-17 draws 5 (FR-80) and the one list may collapse to the top 3 plus the followed runner (NFR-31), so FR-61 animates only the rows shown; the NFRs follow A-248 |
| G-04 | its wording "on the reference desktop" gains "and, for layout, at the phone and tablet sizes of A-239" |
| UC-07, Epic-5, Story 5.2 | UC-07 adds unlock and hidden-tab behaviour; Epic-5 scope and Story 5.2 are replaced by §3; Story 5.3 and Task 5.a are added |
| WI-03 A-131, A-132 | both closed by this work item: the 360 px layouts are FR-78; mute plays sound (FR-74) |
| Design (`design-spec.md` v3, A-175) | a design pass (ui-ux-designer-agent) is needed for phone portrait, phone landscape and tablet portrait layouts of every version 5 screen, with NFR-31's geometry. Audio needs no new screen: the existing sound toggle is used |
| `index.html` | the viewport meta gains `viewport-fit=cover` (A-244) |
| Engine, arena boundary | no engine change; the arena keeps `noAudio` and gains a portrait layout and a drawn count of 5 (FR-80) |
| Delivery lanes | FE only; MO stays not applicable (no native app, NG-11) |
| handoff.md line 24 | stale ("ships with WI-05"); correct it when the delta is folded in |

## 8. Discovery items in this delta

A delta inherits every D-item of version 5 unchanged unless it is listed here as changed.

- D1: changed - G-04's wording gains the phone and tablet sizes of A-239 (§7); non-goals NG-09 to NG-13 added (§2.2); Epic-5's benefit hypothesis stands.
- D2: not applicable - no new stakeholder or actor; the host and spectators of version 5 D2.
- D3: not applicable - no new elicitation; sources are handoff.md and the v5 package.
- D4: not applicable - AG-07 (sound, fullscreen, language) and AG-13 stand; no new actor goal.
- D5: changed - two terms: cue (an entry of the §2.1 cue map) and device class (phone, tablet or desktop by the shorter side, A-239).
- D6: changed - section 2.
- D7: not applicable - Race Spectacle subdomain stands; audio sits in it (AudioManager, version 5 D7).
- D8: not applicable - impact map unchanged; G-04 is the goal served.
- D9: not applicable - event timeline unchanged; section 2.1 maps cues onto its events.
- D10: not applicable - Option B stands; no new option set.
- D11: not applicable - no new use case or actor; UC-07 keeps its place in the diagram.
- D12: changed - UC-07's spec adds the unlock on the first gesture (FR-72) and hidden-tab behaviour (FR-73) (§7).
- D13: not applicable - context map unchanged; audio stays in `src/app` (R-004).
- D14: not applicable - no core-context canvas changes.
- D15: not applicable - no data change: sound and layout add no stored data.
- D16: not applicable - scores of version 5 stand (Epic-5 WSJF 2.0).
- D17: PO recommendation - build WI-20261204-05 after WI-20261210-01 merges, as one work item: synthesised sound (A-230) and phone and tablet layouts for the 12 screens after a design pass, with NFR-02 recorded NOT PROVEN unless Virgo names a phone (Q-28).
- D18: backlog - Epic-5: Story 5.2 Sound, Story 5.3 Phone and tablet layouts, Task 5.a iPhone frame rate (only with a named phone). Story 5.1 stays moved to Epic-6.
- D19: changed - no new flow state or command; the cue hooks of §2.1 attach to the version 5 flow states and to Restart countdown, Stop race, Skip to results, Race again and New race; the sound toggle stays accepted in every state.
- D20: not applicable - no decision table changes; C5 reads D20-2's start as it stands, and no cue reads D20-1 or D20-3 beyond their outcomes.
