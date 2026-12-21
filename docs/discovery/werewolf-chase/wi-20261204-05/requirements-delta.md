# Requirements version 6 delta for WI-20261204-05

2026-12-11 · ba-discovery stage 2 (shape phase, discovery step) · Stage reached: 5 · **Version 2 (accepted by Virgo at P2 on 2026-12-15) · v1 accepted 2026-12-11** (handoff.md, "WI-20261204-05 shape: Virgo's answers of 2026-12-11"; v1 kept as `requirements-delta.v1.md`) · Addendum to `discovery-package.md` version 5. It is folded into that file after WI-20261210-01 merges, and it is written against the version 5 flow as WI-20261210-01 builds it: Rules, Assembly, Ready, Countdown (with Restart countdown), Racing, FinalStretch, Finishing, Verification, Podium, Results, Cancelled and Skip to results (D19, R-017).

## Changes in version 2

1. **Small screens (Virgo's amendment of 2026-12-11).** Virgo asked for three things, in `ui-proposal-2026-12-11-journey.md` ("Virgo's answers" and §3 "Small screens"):
   - the timer, the followed runner's ID and the race stay visible (FR-84);
   - the standings collapse to a tappable leader row that opens the Top 10 (FR-85). This replaces v1's "top 3 plus the followed runner";
   - search moves into a "Tìm người chơi" panel, so opening the keyboard is deliberate (FR-86). This replaces design A-271's find bar.

   Everything else is proposed, not his: "small screens" read as phones in both orientations, with tablet portrait left out (A-320, Q-36); the overlay cases and the 25% race floor (A-322, Q-37); the leader row's content and how the sheet closes (A-323); the panel's behaviour, also in Assembly (A-324); the followed slot when nobody was found (A-330); the keyboard check (A-331).
2. **Re-based on WI-20261210-01 as built** (handoff.md rows 33 to 37 on branch `feat/WI-20261210-01`, A-321).
   - Phones draw every runner in the camera window. Rows are lane mod 5, depth is staggered, and the leader is drawn at 0.5x when followed.
   - Tags follow row 36's rule at the phone's size, so fewer than 50 fit.
   - Strips are half size, and the start line waits for loaded art.
   - v1's FR-80 cap of 5, A-240, A-247, the Brief's A-305 hide rule, and Brief questions Q-32 and Q-33 are superseded; Brief Q-35 (NFR-31 judged collapsed) is kept and extended to the panel. FR-17 and FR-80 are restated; NFR-31 is recounted; NFR-33 and NFR-34 are new.
3. **Non-goals NG-14 and NG-15.** The journey items and the defects stay out of WI-05.
4. **Q-26 to Q-31 are closed** by Virgo's answers of 2026-12-11. Q-36 to Q-38 are new, and none blocks P2.
5. **v1 items changed or narrowed** (besides those in item 2):
   - §2.1: the last cue-map row adds the Top 10 sheet and the search panel (no cue);
   - FR-79, NFR-14 and BR-11 are extended to the sheet and the panel;
   - NFR-31 is recounted (item 2), and A-247 is narrowed to its 55% figure and NFR-18 scoping;
   - Story 5.3: "Race area on a phone" (5 drawn) is replaced by "The race on a phone follows the built arena"; "Rotate mid-race" also keeps the sheet open; "iPhone specifics" checks both the names field and the search field for zoom;
   - Story 5.2 gains one scenario; RK-17 is rewritten from "portrait area at 5 drawn" to tag readability at 12 px;
   - Task 5.a now says emulation "does not count", matching NFR-02.
6. **New risk RK-20.** More figures and tags on a phone raise the frame-rate risk; NFR-02 stays NOT PROVEN.

## 1. Executive summary

WI-20261204-05 (Epic-5) adds **sound** at every race event and **phone and tablet layouts** for every screen of the flow. Pace-to-clock is not in it: it moved to WI-20261210-01, where it is Story 6.5 (handoff.md row 12 and line 391).

**Recommendation (accepted in v1).**
- Cues are synthesised in code with the Web Audio API (A-230). Sound is on at load and unlocks on the first tap (A-231).
- The phone gets its own layouts in both orientations, portrait primary (A-233).
- Version 2 adds the small-screen rule: the timer, the followed runner's ID and the race always show, the standings become one leader row, and search moves into a panel. Phone drawing follows the WI-20261210-01 build instead of v1's cap of 5.

**Cost.** Audio is one `src/app` module with a cue log. Phones need a design update for the leader row, the Top 10 sheet and the search panel. The arena gains no phone-specific drawing rule. No engine change is needed.

**Targets.**
- Cue latency ≤ 100 ms (NFR-27); peak ≤ −1 dBFS (NFR-26); 0 audio file bytes (NFR-25); INV-1 over 100 seeds (NFR-28).
- 44 px touch targets; no horizontal scroll at 360 px (NFR-29, NFR-30).
- On a phone, 0 tag collisions (NFR-33), and the timer and the followed runner's ID visible in 100% of race frames (NFR-34).
- Phone median ≥ 30 fps (NFR-02, NOT PROVEN).

**Virgo decides** (§5, none blocks P2):
- Q-36: does tablet portrait take the small-screen rule?
- Q-37: may the opened Top 10 cover part of the race?
- Q-38: is "as many tags as fit" right on a phone?

**Biggest risk.** No phone has been measured (handoff row 27; G0 decision 5). Version 2 removes the cap of 5, so a phone now draws every runner in the camera window and up to 50 tags. That raises the frame-rate risk (RK-20), and NFR-02 stays NOT PROVEN.

## 2. Requirements register (D6 format)

### 2.1 Cue map (FR-71 refers to it; unchanged from v1 except the last row, marked v2)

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
| - | **v2** Rules, Assembly, Reveal, Ready, the stop dialog open, the Top 10 sheet or the search panel open | no cue; opening an overlay does not change what plays | - | - |

### 2.2 Register

Rows marked **v2** are new or changed in this version. All other rows are as accepted in v1.

| ID | Statement | Type | Source | Linked goal |
|---|---|---|---|---|
| FR-71 | WHERE sound is on and unlocked (FR-74, FR-72), WHEN a flow event in the cue map (§2.1) occurs, THE SYSTEM SHALL start, stop or cut the cue that the map names for that event, and SHALL play nothing for an event the map gives no cue | FR | spec §9; supersedes FR-29; FR-57 ("music cue is Epic-5"); handoff.md row 3; A-235 | G-04 |
| FR-72 | WHEN the host makes the first gesture on the page (pointerdown, touchend or keydown), THE SYSTEM SHALL create or resume the single audio context; IF a cue fires before that, THE SYSTEM SHALL drop it and SHALL NOT queue it | FR | iOS Safari autoplay policy; A-231 | G-04 |
| FR-73 | WHILE the document is hidden, THE SYSTEM SHALL play no cue and SHALL suspend the audio context; WHEN the document becomes visible again, THE SYSTEM SHALL resume only the beds of the current flow state and SHALL NOT play one-shot cues for events that occurred while hidden or during the catch-up (A-16) | FR | A-16, A-34; A-237 | G-04 |
| FR-74 | WHEN the host toggles sound, THE SYSTEM SHALL ramp all output to silence (off) or restore the current flow state's beds (on), keep the toggle's `aria-pressed` state in memory only, and start every page load with sound on | FR | FR-28; R-016; A-132; `toggles.ts`; A-231 | G-04 |
| FR-75 | WHILE `prefers-reduced-motion: reduce` is set, THE SYSTEM SHALL keep playing cues as the sound toggle says; only the host's toggle mutes | FR | FR-61; A-235 | G-04 |
| FR-76 | THE SYSTEM SHALL play at most one music bed (C4, C5 or C11) plus the crowd bed, at most 4 one-shot voices at once (a fifth replaces the oldest), and SHALL duck the beds by 6 dB while a one-shot of C3, C7, C9, C12 or C13 plays; C5 replaces C4 for good, so the two never play together and C4 never resumes | FR | A-236 | G-04 |
| FR-77 | THE SYSTEM SHALL carry no information by sound alone: every cued event SHALL also have its visual state (countdown digits, GO, FinalStretch clock, winner card, "finished n / N", Verification, Podium, Cancelled notice) | FR | WCAG 2.2 SC 1.1.1, 1.3.3; FR-57 to FR-60, FR-65 | G-04, G-08 |
| FR-78 | WHERE the viewport is in the phone or tablet class of A-239, THE SYSTEM SHALL show every version 5 flow screen in the layout the design step draws for that class and orientation, with every control and string of the desktop screen reachable | FR | Epic-5; WI-03 A-131; design A-175; A-239 | G-01, G-04 |
| FR-79 | WHEN the device rotates or the viewport is resized, THE SYSTEM SHALL lay out the current screen for the new size without a reload, without leaving the flow state and without changing the race, the followed runner, the typed names, the toggles or whether the Top 10 sheet or the search panel is open | FR | A-233; v2: FR-85, FR-86 | G-04 |
| FR-17 | **v2** (restated for phones) WHILE Ready to Finishing on a phone, in either orientation, THE SYSTEM SHALL draw the race as FR-80 states and SHALL show the one ranked list as the leader row of FR-85, which opens the full Top 10. Ranks stay Top 10 (row 36). FR-61's row animation SHALL apply inside the opened Top 10, and the leader row SHALL change in place when the leader changes. On tablets and desktop, FR-17 and FR-61 stand as built in WI-20261210-01 | FR | FR-17, FR-61; Virgo 2026-12-11 (ui-proposal §3 "Small screens"); handoff rows 34, 36; A-320 | G-04 |
| FR-80 | **v2** (restated) WHILE the arena shows on a phone or a tablet, THE SYSTEM SHALL draw the race by the WI-20261210-01 rules: every runner in the camera window drawn, with no hide rule for figures (row 34); track rows of lane mod 5 with a lane-derived stagger and draw order by on-screen y (rows 34, 35); the leader at 0.5x when followed, and only a found runner at 1.0x (row 33); half-size strips for 0.5x runners (row 37). Name tags follow row 36's rule at the device's stage size: at least 12 px, 0 collisions, priority by rank, the leader's and the followed runner's tags always shown, and up to 50, as many as fit | FR | handoff rows 33 to 37 (branch `feat/WI-20261210-01`); A-321, A-325, A-326; supersedes v1 FR-80, A-240, A-247, Brief A-305 | G-04 |
| FR-81 | THE SYSTEM SHALL keep every control and every string inside the safe area (`env(safe-area-inset-*)` with `viewport-fit=cover`) on devices with a notch or a home indicator | FR | `index.html:5`; A-244 | G-04 |
| FR-82 | WHERE `document.fullscreenEnabled` is false (iPhone Safari), THE SYSTEM SHALL keep the built `aria-disabled` fullscreen toggle with its reason, and the phone layout SHALL meet NFR-31 without fullscreen | FR | A-132; `toggles.ts` | G-04 |
| FR-83 | WHERE the Screen Wake Lock API exists, WHEN Countdown starts, THE SYSTEM SHALL request a screen wake lock, and SHALL release it when Podium, Results or Cancelled shows; IF the request fails, THE SYSTEM SHALL go on without it and show nothing | FR | A-243; G0 decision 13 | G-04 |
| FR-84 | **v2** WHILE Ready to Finishing on a phone, THE SYSTEM SHALL keep the race clock, the followed runner's ID and part of the race area visible at all times, in the overlay cases of A-322; WHEN no runner has been found, the followed runner is the leader (FR-27) and THE SYSTEM SHALL show the leader's ID in that slot (A-330) | FR | Virgo 2026-12-11 (timer, followed-runner ID and race stay visible); proposed: phone scope A-320, overlay cases A-322, default A-330 | G-04 |
| FR-85 | **v2** WHILE Ready to Finishing on a phone, THE SYSTEM SHALL show the standings as one tappable leader row, and WHEN the host taps it, THE SYSTEM SHALL open the full Top 10, which closes and returns focus as A-323 states (including by "Đóng" / "Close") | FR | Virgo 2026-12-11 (tappable leader row opens the Top 10); replaces v1's "top 3 plus the followed runner"; proposed: A-320, A-322, A-323 | G-04 |
| FR-86 | **v2** WHERE the device is a phone, THE SYSTEM SHALL offer find (FR-26), in Assembly and from Ready to Finishing, only through a "Tìm người chơi" / "Find a player" control that opens a search panel, so the keyboard opens only after the host taps it; the panel behaves as A-324 states | FR | Virgo 2026-12-11 (search moves into a "Tìm người chơi" panel, keyboard deliberate); replaces design A-271; proposed: A-320, A-324, A-329 | G-04 |
| BR-11 | Sound, layout, orientation, the wake lock, the leader row, the Top 10 sheet and the search panel are presentation. None reads role, name, lane or track row to pick a place, draws randomness, reads time inside the engine, or changes the seed, the deal, movement or the places. Audio reads flow events and snapshots only, through `src/engine/index.ts`, and never calls `advance`, `restart` or a seed function (INV-1) | BR | BR-01, BR-09; R-001, R-003, R-004, R-017 | G-03 |
| NFR-02 | **v2** (restated) With 200 runners on the reference iPhone in Safari, using the WI-20261210-01 race screen as built (rows 33 to 37) in the phone layout with sound on, the median frame rate is ≥ 30 fps over a 60 s race. NOT PROVEN unless measured on an iPhone that Virgo names (Task 5.a); emulation does not count | NFR | A-18, A-23; handoff row 27; G0 decision 5; A-245, A-328 | G-04 |
| NFR-14 | (extended) Also checked at 360x640, 360x800, 800x360, 768x1024 and 1024x768, in both languages, with V060 and a 40-code-point name; on phones, also with the Top 10 sheet and the search panel open | NFR | A-239; v2: FR-85, FR-86 | G-08 |
| NFR-18 | (scoped) Applies at 1280x720 and 1920x1080, and on tablet landscape at 1024x768. Phones in both orientations and tablet portrait use NFR-31 | NFR | steering R-018; design A-175 | G-04 |
| NFR-25 | Audio adds ≤ 30 KB gzipped (A-230) to the initial download and 0 bytes of audio files. NFR-11's 15 MB holds | NFR | NFR-11, R-011; A-230; Q-26 closed | G-01 |
| NFR-26 | In a cue-by-cue `OfflineAudioContext` render of the mixer: master sample peak ≤ −1 dBFS with all permitted layers at once; music bed RMS −24 to −18 dBFS; one-shot RMS ≤ −12 dBFS; ducking 6 ± 1 dB, reached within 50 ms | NFR | A-236 | G-04 |
| NFR-27 | Per the cue log: a cue starts ≤ 100 ms after the frame that shows its event; a mute, a cut (C2, C13, C15) or a hide silences output ≤ 100 ms after the press, the event or `visibilitychange`, except that C13 and C15 allow 200 ms | NFR | A-236 | G-04 |
| NFR-28 | INV-1: over 100 seeded 200-runner races, each run three ways (sound on, sound off, sound toggled at random wall times), places, crossing times, DNF lists and a hash of every step's snapshot positions are identical; and a source guard in `seam.test.ts` finds 0 occurrences of `Math.random`, `crypto`, `advance(`, `restart(` or an engine path other than `index.ts` in the audio module | NFR | BR-11; R-001, R-003, R-004; A-246 | G-03 |
| NFR-29 | On phone and tablet, every control's hit area is ≥ 44x44 CSS px (above WCAG 2.2 SC 2.5.8's 24 px floor), and text inputs use ≥ 16 px type so iOS does not zoom on focus | NFR | design-spec v3 `size.target`; A-242, A-244 | G-01 |
| NFR-30 | 0 px of horizontal scroll and 0 clipped strings on every flow screen at 360x640, 360x800, 800x360, 768x1024 and 1024x768; content reflows without horizontal scroll at 320 CSS px (WCAG 2.2 SC 1.4.10) | NFR | WCAG 1.4.10; A-239 | G-04 |
| NFR-31 | **v2** (recounted) Ready to Finishing, with the Top 10 sheet and the search panel closed: phone portrait, the race area is ≥ 45% of the viewport height at full width; phone landscape, ≥ 70% of the viewport area; tablet portrait, ≥ 55% of the viewport height at full width. In all three, the control band is ≤ 56 px tall and exactly one ranked list is on screen: on a phone the single leader row, on tablet portrait the full Top 10 (A-320); the tablet portrait band with the design's find field is re-checked in the design update. On a phone, so v1's collapsed list of four rows no longer counts against the race area. With the sheet or the panel open, the figures are reported and not gated (FR-84 and NFR-34 govern that case) | NFR | steering R-018, NFR-18; A-241, A-247 (tablet figure kept); Brief A-310; Q-31 closed | G-04 |
| NFR-32 | A rotation completes its re-layout within 500 ms (A-233); JS heap after 20 rotations during a race is within 10% of heap after the tenth; JS heap after 20 Race again cycles with sound on meets NFR-08 | NFR | NFR-08, NFR-16; A-233 | G-05 |
| NFR-33 | **v2** Over 3 seeded 200-runner races at the 60 s preset at 360x800 and at 800x360, these hold:<br>• 0 frames show two visible name tags overlapping;<br>• every visible tag is ≥ 12 px tall;<br>• the leader's and the followed runner's tags are visible in 100% of RACING frames;<br>• no frame shows more than 50 tags.<br>The tag count and the drawn-figure count per frame are reported, not gated | NFR | handoff row 36; NFR-10, NFR-20; A-326 | G-04 |
| NFR-34 | **v2** At 360x640, 360x800 and 800x360, in 100% of frames from Ready to Finishing, the race clock and the followed runner's ID lie fully inside the visual viewport. This holds with the Top 10 sheet open, the search panel open, an emulated on-screen keyboard, or the stop dialog open. With the sheet or the panel open, the visible race area is ≥ 25% of the visual viewport height. Checked in e2e by sampling the element boxes against `window.visualViewport` on every rendered frame and counting the frames that fail, with the keyboard emulated as in A-331 | NFR | FR-84; proposed: A-322, A-331 | G-04 |
| NG-09 | Recorded or licensed music, stock sound files and voice-over or announcer speech | NG | A-230; Q-26 closed | - |
| NG-10 | Spectators' own phones, second screens or casting. The race runs on one device (NG-03); "phone" means the host's device | NG | NG-03; Q-29 closed | - |
| NG-11 | A native app, an installable PWA or offline play | NG | WI-20261210-01 MO lane "not applicable" | - |
| NG-12 | A volume slider, a per-cue mixer or a sound setting kept between sessions (system volume plus the mute toggle only; R-016) | NG | R-016; A-11 | - |
| NG-13 | Layouts tuned below 360 CSS px (only reflow at 320 is checked), and haptics | NG | A-239 | - |
| NG-14 | **v2** These belong to a new work item, shaped now and built after WI-20261210-01 merges, and not to WI-05:<br>• the crown and triangle markers for the leader and the followed runner;<br>• the current location in the header;<br>• the scenery journey of five places;<br>• camera behaviour ("Theo dõi dẫn đầu" as a mode, easing to a found runner) | NG | Virgo 2026-12-11 (ui-proposal, "Virgo's answers": "The rest ... a new work item") | - |
| NG-15 | **v2** The defects (overlapping ranks, the clipped footer, conflicting leader and followed markers). They are fixed in WI-20261210-01's fix round, and WI-05 builds on the fixed screen | NG | Virgo 2026-12-11 (ui-proposal, "Virgo's answers": "Defects ... go into the running WI-20261210-01 fix round") | - |

**Edge cases no row covers.**
- A stop dialog over a playing race leaves the sound unchanged.
- The iPhone silent switch is honoured (A-238).
- If a find selects a runner while the Top 10 sheet is open on a phone, the sheet stays open and the followed runner's ID updates.

## 3. Stories (Epic-5)

Epic-5's scope line becomes: audio cues and mute (FR-71 to FR-77), and phone and tablet layouts (FR-78 to FR-86, NFR-29 to NFR-34). Story 5.1 stays as a history heading ("moved to Epic-6 as Story 6.5").

**Story 5.2: Sound.** The cue map, the requirements and the Gherkin are unchanged from v1 (`requirements-delta.v1.md`, §3, Story 5.2), with one scenario added:

```gherkin
  Scenario: Overlays do not change the sound
    Given Racing on a phone with sound on
    When the host opens and closes the Top 10 sheet and the search panel
    Then the cue log shows no cue for either overlay and the beds keep playing
```

**Story 5.3: Phone and tablet layouts (v2).** As a host with only a phone or tablet, I want every screen to fit and work by touch so that I can run the whole race from it.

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

  Scenario: The race on a phone follows the built arena
    Given 200 runners racing at 360x800 and at 800x360
    Then every runner in the camera window is drawn in rows of lane mod 5, the followed leader at 0.5x (FR-80)
    And NFR-31 holds with the sheet and the panel closed, and NFR-33 holds for the tags

  Scenario: Leader row and Top 10
    Given Racing on a phone with the leader row showing rank 1
    When the host taps the leader row
    Then the full Top 10 opens with aria-expanded "true", and the clock, the followed runner's ID and part of the race stay visible (FR-84, FR-85, NFR-34)
    And when the host taps outside the sheet, it closes and focus returns to the leader row

  Scenario: Search panel opens the keyboard only on purpose
    Given Racing on a phone with the search panel closed
    Then no text field holds focus
    When the host taps "Tìm người chơi" and types "148"
    Then the panel lists the match; selecting it closes the panel, makes it the followed runner, and returns focus to the control (FR-86, FR-26)
    And while the keyboard shows, the clock and the followed runner's ID stay inside the visual viewport (NFR-34)

  Scenario: Tablet portrait keeps its list
    Given Racing at 768x1024
    Then the full Top 10 shows without a leader row, and find is the design's tablet field (A-320)

  Scenario: Rotate mid-race
    Given FinalStretch in portrait with the Top 10 sheet open and a found runner followed
    When the device rotates to landscape
    Then the layout settles within 500 ms, the sheet stays open, and the flow state, the clock, the followed runner and the places are unchanged (FR-79, NFR-32)

  Scenario: iPhone specifics
    Given iPhone Safari emulation with a notch
    Then no control sits under a safe-area inset, the fullscreen toggle is aria-disabled with its reason, and focusing the names field in Assembly or the search field does not zoom the page (FR-81, FR-82, NFR-29)

  Scenario: Screen stays awake
    Given a browser with Screen Wake Lock
    When Countdown starts
    Then a wake lock is held until Podium, Results or Cancelled shows (FR-83)

  Scenario: 320 px reflow
    Given a 320 CSS px wide viewport
    Then every screen reflows with no horizontal scroll (NFR-30)
```

**Task 5.a: iPhone frame-rate measurement** (only if Virgo names an iPhone; G0 decision 5: none). Task 6.a of WI-20261210-01 measures the desktop. Task 5.a owns the iPhone measurement, with the WI-05 phone layout and the row 33 to 37 arena.

The run is three seeded 200-runner races at the 60 s and 300 s presets, in Safari, with sound on. It reports:
- median fps and 1% low;
- peak texture MB (≤ 64 MB, R-011);
- tags and figures drawn per frame.

Without a phone, the report states NFR-02 NOT PROVEN with Virgo's name. Emulation and Chrome's CPU throttle do not count, as NFR-02 says.

## 4. Assumptions

A-230 to A-249 are accepted as in v1 (handoff 2026-12-11), except that A-240 and A-247 change status below. New rows start at A-320.

| ID | Assumption | Source | Status |
|---|---|---|---|
| A-240 | v1: a portrait phone draws the top 5. **Superseded in v2** by FR-80 (rows 34 and 36) | observer finding C-01 (round 1); handoff rows 34, 36 | superseded |
| A-247 | v1: tablet landscape follows NFR-18, and tablet portrait uses the phone portrait layout with 10 tagged characters at ≥ 55% height. **v2:** only two parts stand: tablet landscape follows NFR-18, and tablet portrait's race area is ≥ 55% of the height. Tablet portrait's list is the full Top 10 with the design's find field (A-320); its drawing follows FR-80 | NFR-18; steering R-018; design A-175, A-285; observer finding C-01 (round 1) | partly superseded |
| A-320 | "Small screens" means the phone class (shorter side under 600 CSS px) in both orientations. Tablet portrait is not included: it shows the full Top 10 (design A-285 measured it fitting at 58.0% worst case) and keeps the design's find field | ui-proposal §3; design A-285; Q-36 | accepted 2026-12-15 |
| A-321 | Rows 33 to 37 are read from handoff.md on branch `feat/WI-20261210-01` (not yet on `main`). If WI-20261210-01's As built differs at merge, FR-80, NFR-33 and NFR-02 are re-checked when the delta is folded in | handoff.md on `feat/WI-20261210-01`, lines 463 to 467 (row 32, strip residency, adds no requirement here) | accepted 2026-12-15 |
| A-322 | The overlay cases of FR-84: the Top 10 sheet and the search panel open over the lower part of the screen and never cover the top bar (clock and followed runner's ID); the same holds with the on-screen keyboard shown and with the stop dialog open. The race stays visible at ≥ 25% of the visual viewport height. NFR-31 is judged with both closed, as Brief A-310 judged the collapsed list | FR-84; Brief A-310; Q-37 | accepted 2026-12-15; per Q-41 the phone-landscape ID sits in the standings overlay (design A-341) |
| A-323 | The leader row is a 44 px target with `aria-expanded`, showing "1", the leader's name or ID (18 code points, then "…", as FR-52) and its progress percentage, with no crown (NG-14); its accessible name includes "Top 10". Each phone screen starts with the sheet closed. A second tap, a tap outside the sheet, Escape or "Đóng" / "Close" closes it, and focus returns to the leader row | FR-52, FR-85; NG-14 | accepted 2026-12-15 |
| A-324 | On a phone the search panel serves find in Assembly and from Ready to Finishing. It uses FR-26's matching (A-66) and lists up to 10 matches. It opens with its field focused, so the keyboard opens only after the tap; while it is closed, no text field on that screen holds focus (the names field in Assembly excepted, which the host taps on purpose). Selecting a result, "Đóng" / "Close" or Escape closes it and returns focus to the control. Design A-271's find bar is replaced on phones | FR-26; ui-proposal §3; design A-271 | accepted 2026-12-15 |
| A-325 | Phones draw by the WI-20261210-01 rules as built. Rows are lane mod 5 in every class (row 34), so Brief A-309's lane mod 10 on tablets and design A-267 are superseded. The v1 cap of 5 and Brief A-305 are superseded | handoff rows 33 to 35, 37 | accepted 2026-12-15 |
| A-326 | Phone tags follow row 36's rule at the phone's stage size: at least 12 px, 0 collisions, priority by rank, leader and followed always, and up to 50, as many as fit. A phone shows far fewer than 50, and the count is reported, not gated | handoff row 36; NFR-10; Q-38 | accepted 2026-12-15 |
| A-327 | Half-size strips (512x64) apply on phones, and Ready waits for the drawn runners' art there too (row 37). The wait on a phone network is reported against NFR-17 | handoff row 37; NFR-17 | accepted 2026-12-15 |
| A-328 | Dropping the cap of 5 raises the phone's per-frame drawing load. NFR-02 keeps its target and stays NOT PROVEN without an iPhone; Chrome throttling at 360x800 is indicative (Brief A-316) | G0 decision 5; Brief A-316 | accepted 2026-12-15 |
| A-329 | The English label is "Find a player". The panel's close control reuses the built "Đóng" / "Close" | ui-proposal §3; design A-271 | accepted 2026-12-15 |
| A-330 | When no runner has been found, the followed-runner slot shows the leader's ID, since the leader is followed by default (FR-27), rather than the words "Theo dõi dẫn đầu". The slot always holds an ID, and the follow-the-leader control keeps its own label | FR-27; FR-84 | accepted 2026-12-15 |
| A-331 | The on-screen keyboard is emulated in e2e by shrinking the visual viewport by 300 CSS px while the search field has focus. No real keyboard is tested without a phone | NFR-34; G0 decision 5 | accepted 2026-12-15; per Q-42 the keyboard is 300 px in portrait and 180 px in landscape |

## 5. Open questions for Virgo

| ID | Question | Recommended answer | Gate impact | Owner | Status |
|---|---|---|---|---|---|
| Q-26 to Q-31 | Audio source, sound default, iPhone, phone as host, 5 figures in portrait, 56 px band | - | - | Virgo | closed 2026-12-11 ("Approve all as listed"): synthesised; on at load; no iPhone, NOT PROVEN; phone as host; Q-30 yes, then superseded by v2 (FR-80, FR-85); Q-31 yes |
| Q-36 | Does the small-screen rule (leader row, search panel) also apply to a tablet in portrait? | No (A-320). At 768 px wide the full Top 10 fits beside a race area of 58% or more (design A-285), and a field there does not crowd the screen | blocks P2: no | Virgo | answered: as recommended, Virgo 2026-12-15 |
| Q-37 | On a phone, may the opened Top 10 (or the search panel with the keyboard) cover part of the race, provided the clock, the followed runner's ID and at least 25% of the race stay visible? | Yes (A-322). A full-screen list would hide the race, and a list beside the race does not fit at 360 px | blocks P2: no | Virgo | answered: as recommended, Virgo 2026-12-15 |
| Q-38 | Row 36 allows up to 50 tags. On a phone far fewer fit at 12 px with 0 collisions. Is "as many as fit, leader and followed always" right, or should a phone show only the leader's and the followed runner's tags? | As many as fit (A-326), matching your row 36 choice; the count is reported in Task 5.a and the desktop re-measure | blocks P2: no | Virgo | answered: as recommended, Virgo 2026-12-15 |
| Q-40 | (raised by design v2, design-spec Q-40) The phone ID line shows the runner's tag text (the name cut at 18 code points, e.g. "Người chạy 148"), not a start number. Is that right, or should every runner carry a start number? | Design: the tag text; a start number would be a new data field. Two names that share their first 18 code points show the same line | blocks P2: no | Virgo | answered: as recommended, Virgo 2026-12-15 |
| Q-41 | (raised by design v2, design A-341) In phone landscape the followed runner's ID sits in the standings overlay under the leader row, not in the top bar as A-322 and FR-84 say. Accept? | Design: accept. The 46 px landscape top bar has no room, and moving the ID there costs the progress bar or the 70% race area | blocks P2: no | Virgo | answered: as recommended, Virgo 2026-12-15 |
| Q-42 | (raised by design v2) A-331 emulates the keyboard at 300 CSS px; at 800x360 that leaves 14 px of race, and the field, Đóng and the ID cannot all show. Use 300 px in portrait and 180 px in landscape? | Design: yes. A landscape phone keyboard is about 160 to 200 CSS px, and at 180 px everything fits | blocks P2: no | Virgo | answered: as recommended, Virgo 2026-12-15 |

## 6. Risks and traceability

| ID | Risk (RK-nn; steering rules are R-0nn) | Mitigation |
|---|---|---|
| RK-15 | iOS audio: a cue before the unlock, the silent switch or a suspended context after a lock leaves the room in silence | FR-72, FR-73, A-238 |
| RK-16 | Sound adds CPU load on a phone already NOT PROVEN for NFR-02 | voices capped at 4 (FR-76); Task 5.a; A-245 |
| RK-17 | Phone tags at 12 px with 0 collisions leave only a few names readable; spectators cannot find their runner on the track | FR-86 search panel; the leader row; NFR-33 reports the count; Q-38 |
| RK-18 | Synthesised cues sound cheap next to the art | NFR-25 budget; files would need a new decision |
| RK-19 | Screen auto-lock mid-race hides the tab, and the cues for that span are lost | FR-83 wake lock; the race still catches up correctly (A-16) |
| RK-20 | **v2** With no cap, a phone draws every runner in the camera window and up to 50 tags. Drawing and DOM tag cost rise on an unmeasured phone, so NFR-02 may fail | half-size strips (row 37); tags as many as fit (A-326); Task 5.a if an iPhone is named; else NOT PROVEN (A-328) |

| Goal | AG | UC | Requirements | Story |
|---|---|---|---|---|
| G-04 | AG-03, AG-13 | UC-03 | FR-71 to FR-73, FR-76, NFR-25 to NFR-27 | 5.2 |
| G-04, G-08 | AG-07 | UC-07 | FR-74, FR-75, FR-77 | 5.2 |
| G-03 | AG-03 | UC-03 | BR-11, NFR-28 | 5.2 |
| G-01, G-04 | AG-01 to AG-07, AG-10 to AG-13 | UC-01 to UC-04, UC-11 to UC-13 | FR-78 to FR-83, NFR-14, NFR-18, NFR-29 to NFR-32 | 5.3 |
| G-04 | AG-06, AG-13 | UC-03, UC-06 | FR-17 (phones), FR-80, FR-84 to FR-86, NFR-33, NFR-34 | 5.3 |
| G-04 | AG-13 | UC-03 | NFR-02 | Task 5.a |

## 7. Effect on other work

| Item | Change |
|---|---|
| Version 5 FR-28, FR-29, FR-57 | FR-29 is superseded by FR-71 and the cue map; FR-28's mute gains FR-74; FR-57's music cue is C5 |
| Version 5 NFR-02, NFR-14, NFR-18 | restated, extended and scoped as in §2.2 |
| Version 5 FR-17, FR-61, FR-26 | **v2:** on phones the ranked list is the leader row with a Top 10 sheet (FR-17 restated, FR-85), and find is the search panel (FR-86). Tablets and desktop are as WI-20261210-01 builds them |
| Version 5 FR-52 (tag hide rule) | **v2:** on phones and tablets, tags follow row 36's rule as built (FR-80); Brief A-305 is superseded |
| v1 FR-80, A-240, A-247, Q-30 | **v2:** superseded as listed in §4 and §5 |
| WI-05 Brief SB-WI-20261204-05-v1 | needs v2 for A-305 and A-309 (superseded), A-310 (kept, extended to the panel), Q-32 and Q-33 (superseded), Q-35 (kept, extended), G0 decisions 7, 9, 10 and 12, AC-FE-12, and the find and list ACs; A-303's re-check after the merge covers it |
| WI-05 design (`design/wi-20261204-05/design-spec.md`) | needs an update for phones: the leader row and the Top 10 sheet (replacing A-265's collapsed list), the search panel (replacing A-271), A-267 (lane mod 5 everywhere), A-280 (tags per row 36), and NFR-34's visibility with the keyboard shown. Tablet portrait is unchanged (A-320) |
| G-04 | its wording "on the reference desktop" gains "and, for layout, at the phone and tablet sizes of A-239" |
| UC-06, UC-07, Epic-5 | UC-06 on a phone finds through the search panel; UC-07 adds unlock and hidden-tab behaviour; Epic-5 scope is §3 |
| WI-03 A-131, A-132 | both closed by this work item |
| New work item (journey) | takes NG-14's items; WI-05 does not wait for it |
| `index.html` | the viewport meta gains `viewport-fit=cover` (A-244) |
| Engine, arena boundary | no engine change; the arena gains no phone-only drawing rule; Phaser keeps `noAudio` |
| Delivery lanes | FE only; MO not applicable (NG-11) |

## 8. Discovery items in this delta

A delta inherits every D-item of version 5 unchanged unless it is listed here as changed.

- D1: changed - G-04's wording gains the phone and tablet sizes (§7); non-goals NG-09 to NG-15 (v2 adds NG-14 and NG-15); Epic-5's benefit hypothesis stands.
- D2: not applicable - no new stakeholder or actor.
- D3: changed (v2) - new sources: Virgo's answers and §3 of `ui-proposal-2026-12-11-journey.md`, and handoff rows 33 to 37 on `feat/WI-20261210-01` (A-321).
- D4: not applicable - AG-06, AG-07 and AG-13 stand; no new actor goal.
- D5: changed - terms: cue (§2.1), device class (A-239), leader row (FR-85), search panel (FR-86).
- D6: changed - section 2.
- D7: not applicable - Race Spectacle subdomain stands.
- D8: not applicable - impact map unchanged; G-04 is the goal served.
- D9: not applicable - event timeline unchanged; §2.1 maps cues onto its events.
- D10: not applicable - Option B stands.
- D11: not applicable - no new use case or actor.
- D12: changed - UC-07 adds the unlock (FR-72) and hidden-tab behaviour (FR-73); v2: UC-06 on a phone runs through the search panel (FR-86).
- D13: not applicable - context map unchanged; audio stays in `src/app` (R-004).
- D14: not applicable - no core-context canvas changes.
- D15: not applicable - no data change: sound and layout add no stored data.
- D16: not applicable - scores of version 5 stand (Epic-5 WSJF 2.0).
- D17: PO recommendation - build WI-20261204-05 after WI-20261210-01 merges, including its fix round (NG-15). Synthesised sound; phone and tablet layouts with the v2 small-screen rule; phone drawing as built in WI-20261210-01; NFR-02 recorded NOT PROVEN.
- D18: backlog - Epic-5: Story 5.2 Sound, Story 5.3 Phone and tablet layouts (v2), Task 5.a iPhone frame rate (only with a named iPhone). Story 5.1 stays moved to Epic-6. NG-14's items go to the new journey work item.
- D19: changed - no new flow state or command. The cue hooks of §2.1 attach to the version 5 flow states and commands. v2: on phones, the Top 10 sheet and the search panel are overlays inside Ready to Finishing (search also in Assembly, as FR-26). The command table's "Find a name" runs through the panel, and opening or closing an overlay changes no flow state.
- D20: not applicable - no decision table changes; C5 reads D20-2's start as it stands.
