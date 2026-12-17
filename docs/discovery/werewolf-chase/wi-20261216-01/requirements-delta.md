# Requirements version 8 delta for WI-20261216-01: race music picker

2026-12-16 · ba-discovery stage 2 (shape phase, discovery step) · Stage reached: 5 · **Status:** amendment 1 (§11) accepted at P2 by Virgo on 2026-12-16, "Accept as recommended", typed in the WI-20261216-01 session.

**History:** version 1 accepted at P2 (kept as `requirements-delta.v1.md`); amendment 1 edits §1 to §10 in place where marked "(am. 1)". Version 1 accepted by Virgo on 2026-12-16, "Accept as recommended" (relayed word for word by the parent session after he was shown the nine decisions with their recommendations; confirmed by him in this session, "Allow and retry") · Addendum to `discovery-package.md` version 5, the WI-20261204-05 delta (sound) and the WI-20261211-01 delta (journey; `handoff.md` slicing row and section of 2026-12-16).

## 1. Executive summary

Virgo asked: "new requirements, I can select the audio by name like merry christmas when play". He chose code-played tunes, race music only, and a picker on the setup screen (2026-12-16).

**What changes.**
- The setup screen gets one dropdown, "Nhạc cuộc đua" / "Race music", by the race clock. It lists seven tracks: today's race beat, five public-domain tunes (§3.1) and, from amendment 1, Virgo's own "North Pole GP", played from a music file (§11).
- The picked track plays as the race music bed. That is cue C4 of WI-05, which runs from GO until the final stretch. C5, the final-stretch bed, still takes over as today, and every other cue is unchanged.

**Recommendation.**
- The default is today's race beat, so a host who never opens the dropdown hears what WI-05 shipped (Q-60).
- The pick is kept for the session (FR-121) and repeats for as long as the race music plays (FR-124).
- Each tune is a public-domain melody with a new accompaniment, synthesised in code like the existing cues, and no audio library is added. The one audio file is Virgo's own track of §11, pending his approval (Q-85, Q-86), fetched only when picked (am. 1; R-024 proposed, superseding R-023).

**Targets.**
- Each track meets WI-05's bed levels (NFR-50), and the melodies with a named public-domain print match it note for note (NFR-52).
- The race is unchanged by the pick over 100 seeds. This is INV-1, the fairness invariant (NFR-53).
- The tunes add ≤ 8 KB gzipped (NFR-54).

**Cost.** App-layer changes only: the audio recipes, the audio module (which receives the pick and records its ID in the cue log, FR-127), the session options, the setup screen and the strings. No engine change and no new cue.

**Amendment 1 (§11)** adds the music-file track; Virgo decides P2 for it, Q-80 to Q-86, and the rule change R-024; the file's approval rests on Q-85 and Q-86.

**Version 1 decisions** (§6, answered): Q-60, the default; Q-61, the list; Q-62, the Vietnamese names; Q-63, whether to keep the two melodies with no print before 1931 ("We Wish You a Merry Christmas" and today's Jingle Bells chorus); Q-64, skipping the design step.

**Biggest risk.** On the 30 s preset the race music plays about 17 s, 8 to 11 bars, before C5 replaces it, so a loop longer than 17 s does not finish once (RK-31).

## 2. As-is (local `main` at 267ef30)

| Fact | Where |
|---|---|
| The race clock is a radiogroup of six presets (30 to 300 s); there is no dropdown anywhere in `src` | `src/app/screens/setup.ts:30-67`, `src/app/options.ts:4` |
| Session options (`clockSeconds`, `showRules`) live in memory, are kept across New race, and are locked from Start the race until the result | `src/app/options.ts`; A-152, A-207 |
| C4 is one recipe: 120 bpm, 2 bars (4 s) of kick, hats and bass, looped and levelled to −21 dBFS RMS | `src/app/audio/synth.ts` |
| C4 starts at GO. It stops when C5 starts at the final stretch (for good, FR-76), when C9, C10, C13 or C15 fires, or when every runner has finished | `src/app/audio/cues.ts` |
| The final stretch starts when `remainingMs ≤ 100 × clockSeconds + 10,000` | `src/app/flow.ts:63` |
| While muted, the beds keep running under a silent master, so unmuting brings C4 back where it is. After a hidden spell, a C4 that was playing resumes where it paused; C4 is started afresh only in Racing before the final stretch when no music bed is playing; in FinalStretch and Finishing C5 plays | `src/app/audio/index.ts` `setMuted`, `reconcile`; FR-74; A-306 |
| Recipes are cached by `cue:note:rate` | `src/app/audio/synth.ts` |
| The audio chunks are 3,645 B gzipped at ac1c465 | WI-05 delivery report, TC-09 |
| Every screen is one fixed 1280×720 stage, scaled; WI-05's phone and tablet layouts are parked | `src/app/dom.ts` `fitStage`; WI-05 Brief v3 |

How long the race music plays before C5 if nobody finishes first, about 0.9 × clock − 10 s:

| Preset | 30 s | 60 s | 90 s | 120 s | 180 s | 300 s |
|---|---|---|---|---|---|---|
| Race music heard | 17 s | 44 s | 71 s | 98 s | 152 s | 260 s |

## 3. Requirements register (D6 format)

### 3.1 The tracks

A **track** is one entry of the dropdown. A **tune** is one of the five public-domain melodies (every track but `race-beat`). Only each tune's melody line is taken; its bass, drums, harmony, tempo and timbre are written new for this game, as `synth.ts`'s provenance note already requires. Public-domain rule applied: a work first published before 1931 is public domain in the United States, and the composers named below died before 1956, so their works are public domain where the term is life plus 70 years. This is a reading of public sources, not legal advice.

| ID | English name | Vietnamese name (Q-62) | Public-domain basis | Print the note table is typed from |
|---|---|---|---|---|
| `race-beat` | Race beat | Nhịp đua | Original to this project: WI-05's C4 recipe, unchanged | none (no note table) |
| `merry-christmas` | We Wish You a Merry Christmas | Chúc mừng Giáng sinh | Traditional English (West Country) carol, authorship unknown ([Wikipedia](https://en.wikipedia.org/wiki/We_Wish_You_a_Merry_Christmas); [University of Bristol](https://bristol.ac.uk/news/2017/december/we-wish-merry-christmas.html)). The earliest known print is Arthur Warrell's four-part arrangement (OUP, 1935), which [IMSLP](https://imslp.org/wiki/We_Wish_You_a_Merry_Christmas_(Warrell,_Arthur_Sydney)) notes is probably still protected in the US | **None known before 1931.** Only the traditional tune line is taken, with none of Warrell's harmony, voicing or words. Q-63 |
| `jingle-bells` | Jingle Bells | Chuông ngân vang | James Lord Pierpont, "The One Horse Open Sleigh", Oliver Ditson & Co., Boston, 1857 ([IMSLP](https://imslp.org/wiki/The_One_Horse_Open_Sleigh_(Pierpont,_James)); [Project Gutenberg 10535](https://www.gutenberg.org/ebooks/10535)) | The chorus is looped (A-403). The 1857 Ditson print holds the 1857 chorus; today's chorus differs from it; it was in use by 1898 (Edison recording), but no print of it was found (A-404, Q-63) |
| `deck-the-halls` | Deck the Halls | Trang hoàng nhà cửa | Welsh tune "Nos Galan", first printed by Edward Jones in 1784 or 1794; sources differ ([Wikipedia](https://en.wikipedia.org/wiki/Deck_the_Halls)) | Jones's print ([IMSLP](https://imslp.org/wiki/Deck_the_Halls_(Welsh_Folk_Music))) |
| `william-tell` | William Tell Overture (finale) | Khúc dạo đầu William Tell (phần cuối) | Gioachino Rossini (died 13 November 1868); opera premiered in Paris on 3 August 1829 ([Wikipedia](https://en.wikipedia.org/wiki/William_Tell_(opera))) | The overture's full score, Mainz: B. Schott's Söhne, about 1830 ([IMSLP](https://imslp.org/wiki/Guillaume_Tell_(Rossini,_Gioachino))) |
| `mountain-king` | In the Hall of the Mountain King | Trong cung điện vua núi | Edvard Grieg (1843–1907); incidental music to "Peer Gynt", 1875, premiered in Christiania on 24 February 1876; Suite No. 1, Op. 46 ([Wikipedia](https://en.wikipedia.org/wiki/In_the_Hall_of_the_Mountain_King)) | Suite No. 1, Op. 46, first edition, Leipzig: C.F. Peters, 1888 ([IMSLP](https://imslp.org/wiki/Peer_Gynt_Suite_No.1,_Op.46_(Grieg,_Edvard))) |

### 3.2 Register

| ID | Requirement | Type | Source | Goal |
|---|---|---|---|---|
| FR-120 | THE SYSTEM SHALL show on the setup screen, by the race clock and before the names field, one dropdown labelled "Nhạc cuộc đua" / "Race music" that lists the tracks of §3.1 and §11.1 (seven, am. 1) by display name in the current language, in §3.1's order, with the current pick selected | FR | Virgo's answer 3 | G-04 |
| FR-121 | WHEN the host picks a track, THE SYSTEM SHALL keep it in the session options beside the race clock, keep it across Race again and New race, start every page load with the default track (Q-60), and SHALL NOT write it to storage or the address, nor send it in any request other than FR-129's fetch of a picked file track (am. 1) | FR | R-016; `options.ts` | G-04 |
| FR-122 | WHILE the session options are locked (from Start the race until the result or the standings), THE SYSTEM SHALL ignore a change of track, as it ignores a change of clock | FR | `options.ts` `lock` | G-03 |
| FR-123 | WHERE sound is on and unlocked, WHEN C4 starts, THE SYSTEM SHALL play the picked track from its first bar, from a buffer rendered when the track was picked or the audio context unlocked and never on the GO frame; for `race-beat` it SHALL play WI-05's C4 recipe unchanged | FR | Virgo's answer 2; FR-71; NFR-27 | G-04 |
| FR-124 | WHILE C4 plays, THE SYSTEM SHALL repeat the picked track from its first bar each time it ends, never cut it short to fit the clock and never change its tempo | FR | "when play"; A-402 | G-04 |
| FR-125 | THE SYSTEM SHALL treat the picked track exactly as WI-05 treats C4: it stops, mutes, keeps running under the mute, pauses while hidden and resumes as C4 does (FR-73, FR-74, A-306). It SHALL play C5, C6, C11 and every one-shot as WI-05 built them, whichever track is picked | FR | Virgo's answer 2; FR-73, FR-74, FR-76 | G-04 |
| FR-126 | WHEN the host changes the language, THE SYSTEM SHALL show the dropdown's label, track names and any FR-129 or FR-130 status line in the new language (am. 1) and SHALL keep the pick | FR | R-010 | G-04 |
| FR-127 | WHEN C4 starts, THE SYSTEM SHALL record in that cue-log entry, as `tune`, the ID of the track that plays (the picked track, or `race-beat` on a fallback, FR-131), and never a display name | FR | WI-05 cue log (FR-71, NFR-27); R-016 | G-04 |
| BR-20 | The track pick is presentation. The engine, `drawSeed` and `createGame` never receive it; it draws no randomness, reads no time inside the engine, and never changes the seed, the deal, movement or the places (INV-1). No text calls a tune, an arrangement or a role official, and no track name claims a performer or a recording | BR | BR-11; R-001 to R-004, R-023 | G-03 |
| NFR-50 | In WI-05's `OfflineAudioContext` render (`audio.html`), for each track (seven, am. 1; the file track at its fixed gain): bed RMS −24 to −18 dBFS; master peak ≤ −1 dBFS with the track, the crowd and 4 one-shots at once; ducking 6 ± 1 dB within 50 ms; and at the loop seam the step between the last and first sample is no larger than the largest step inside the buffer (no click) | NFR | NFR-26 | G-04 |
| NFR-52 | For `deck-the-halls`, `william-tell`, `mountain-king`, and `jingle-bells` when it uses the 1857 chorus, the note table (pitch and length of every note) equals a reference written in its test as note names and lengths, typed from the print §3.1 names and parsed independently of the table's encoding: 0 differences. `merry-christmas` and the modern `jingle-bells` chorus have no such print; they rest on Q-63 and the listening check (Task 8.a) | NFR | §3.1; [readiness review RR-WI-20261216-01-r1](../../../delivery/WI-20261216-01/readiness-review-r1.md), challenge CH-02 | G-04 |
| NFR-53 | Over 100 seeded 200-runner races, each run with sound off and with track `seed mod 6` picked and sound on, places, crossing times, DNF lists and a hash of every step's snapshot positions are identical. A source guard finds 0 references to the track option in `src/engine` and in `drawSeed` | NFR | NFR-28; BR-20; RR-WI-20261216-01-r1, challenge CH-01 | G-03 |
| NFR-54 | The five tunes add ≤ 8 KB gzipped to the audio chunks (3,645 B today), so NFR-25's 30 KB holds, and `dist/` holds no audio file other than §11's approved music file (am. 1; NFR-57 bounds that file) | NFR | NFR-25; R-023 | G-01 |
| NFR-56 | The dropdown has a programmatic label, works by keyboard, shows a visible focus ring, has text contrast ≥ 4.5:1, and shows 0 clipped strings, the FR-129 and FR-130 status lines included (am. 1), in both languages on the setup stage at 1280×720 and 1920×1080 | NFR | WCAG 2.2 AA (1.3.1, 2.1.1, 2.4.7, 1.4.3); R-010 | G-04 |

WI-05's NFR-27 (a cue starts ≤ 100 ms after its event's frame) applies to C4 with every track unchanged (FR-123). WI-05's phone and tablet requirements (NFR-29, NFR-30) are parked with its phone half and apply to this dropdown when that half is built.

### 3.3 Non-goals

| ID | Not in this item | Why |
|---|---|---|
| NG-30 | A "random track" option | It would bring randomness into the audio module, which NFR-28's guard keeps out |
| NG-31 | A preview or "listen" button | Not asked for; a second control and a play path outside the cue map |
| NG-32 | Changing C5, C11, the countdown, the finish, the crowd or any one-shot | Virgo's answer 2 |
| NG-33 | Audio uploads, streaming, an audio library, or any audio file other than an approved race-music file (am. 1) | Virgo's answer 1; R-023, superseded by R-024 if approved |
| NG-34 | Remembering the pick after a reload | R-016 |

## 4. Stories (Epic-8)

Epic-8 "Race music picker": FR-120 to FR-134, BR-20, BR-23, NFR-50, NFR-52 to NFR-54, NFR-56 to NFR-60.

**Story 8.1: Pick the race music.** As the host, I want to pick the race music by name before Start, so that the room hears a tune that fits the event.

```gherkin
Feature: Pick the race music
  Scenario: The dropdown lists the tracks
    Given the setup screen in English
    Then a dropdown labelled "Race music" sits by the race clock
    And it lists "Race beat", "We Wish You a Merry Christmas", "Jingle Bells", "Deck the Halls", "William Tell Overture (finale)", "In the Hall of the Mountain King" and "North Pole GP" in that order
    And "Race beat" is selected on a fresh page load

  Scenario: The pick is kept for the session only
    Given the host picks "Jingle Bells" and runs a race
    When the host presses Race again, and later New race
    Then "Jingle Bells" is still selected each time
    And after a page reload "Race beat" is selected
    And localStorage, sessionStorage and the address hold no track

  Scenario: Language toggle
    Given "Jingle Bells" is picked
    When the host switches to Vietnamese
    Then the label reads "Nhạc cuộc đua" and the pick reads "Chuông ngân vang"

  Scenario: Keyboard
    When the host tabs through the setup screen
    Then focus reaches the dropdown with a visible ring
    And the arrow keys change the pick

  Scenario: No change once the race starts
    Given the host has pressed Start the race
    When the host tries to change the pick
    Then the race keeps the track it started with
```

**Story 8.2: The picked track plays as the race music.** As a spectator, I want to hear the chosen tune while the runners race, so that the event sounds like the occasion.

```gherkin
Feature: Picked track as the race music
  Scenario: The tune replaces the race beat only
    Given "We Wish You a Merry Christmas" is picked and sound is on
    When GO shows
    Then the cue log shows C4 started with track ID "merry-christmas" (FR-127) within 100 ms of the GO frame
    And at the final stretch the cue log shows C4 stopped and C5 started
    And C1, C3, C6, C7, C11 and C12 are logged exactly as with "Race beat"

  Scenario: The tune repeats on a long clock
    Given the 300 s preset, "Deck the Halls" and nobody finishing before the final stretch
    Then the tune repeats from its first bar until C5 starts at about 260 s

  Scenario: Sound off, then on
    Given sound is off and "Jingle Bells" is picked
    Then nothing is heard
    And turning sound on in Racing before the final stretch brings the tune back where it is, as C4 does today (FR-74)

  Scenario: Hidden tab
    Given "William Tell Overture (finale)" plays in Racing
    When the tab is hidden and shown again before the final stretch
    Then the tune resumes where it paused, as C4 does today (A-306), and no one-shot from the hidden spell plays

  Scenario: The pick never changes the race
    Given 100 seeds
    Then NFR-53 holds
```

**Task 8.a: Listening check.** Virgo hears each tune once at room volume on the event laptop and keeps, drops or renames it. A launch check, not a build gate.

## 5. Assumptions

| ID | Assumption | Source | Status |
|---|---|---|---|
| A-401 | "Persists between races" means within one page load; R-016 settles reloads | R-016 | adopted |
| A-402 | "When play" means the track plays for as long as C4 would | Virgo's ask; FR-76 | accepted (Virgo, 2026-12-16) |
| A-403 | Each tune loops one recognisable section (a verse, a chorus or the main theme), a whole number of bars, at least 8 and at most 24 s long, at a fixed tempo between 110 and 160 bpm, so that it sounds like a race. The time cap keeps each rendered buffer under about 4.6 MB (mono, 32-bit float samples at 48 kHz). "Jingle Bells" loops its chorus. "In the Hall of the Mountain King" uses its theme at a fixed tempo, without the score's accelerando | BA proposal; C4's 120 bpm | accepted (Virgo, 2026-12-16) |
| A-404 | "Jingle Bells" loops its chorus: today's chorus, as sung and found in no print (in use by 1898), if Virgo accepts Q-63; otherwise the 1857 chorus, typed from the 1857 print | [Wikipedia](https://en.wikipedia.org/wiki/Jingle_Bells): the chorus melody changed after 1857; the oldest surviving recording is from 1898 | accepted (Virgo, 2026-12-16) |
| A-405 | 8 KB gzipped holds five note tables and their accompaniment. The budget is unmeasured until the build | BA proposal against NFR-25 | accepted (Virgo, 2026-12-16) |
| A-407 | The dropdown is one native `select` styled with the existing tokens (Be Vietnam Pro, field borders, the yellow accent only for focus, R-019), so keyboard and screen-reader support come with it | R-019; `setup.ts` | accepted (Virgo, 2026-12-16) |
| A-408 | A tune sounds like a race: the melody over a kick and bass in the C4 style, not a solo carol | BA proposal | accepted (Virgo, 2026-12-16) |
| A-409 | The Vietnamese names are the BA's. "Chuông ngân vang" is a common Vietnamese title for Jingle Bells; the others are translations | BA proposal | accepted (Virgo, 2026-12-16) |

## 6. Open questions for Virgo

None of these stops P2. Each has a recommended answer.

| ID | Question | Recommended answer | Gate impact | Owner | Status |
|---|---|---|---|---|---|
| Q-60 | Which track is the default, and does today's race music stay in the list? | **"Race beat" stays and is the default.** A host who does nothing hears what WI-05 shipped. Make "We Wish You a Merry Christmas" the default instead if the December events should sound festive out of the box | FR-121 | Virgo | answered: as recommended (Virgo, 2026-12-16) |
| Q-61 | Is the list right? You named carols; the list adds two classical chase themes | **Yes.** Three carols for the season, two classical race themes for the rest of the year, and today's beat. More can follow by the same route | §3.1 | Virgo | answered: as recommended (Virgo, 2026-12-16) |
| Q-62 | Are the Vietnamese names right? | **Use §3.1's names and correct any that read wrong** | strings | Virgo | answered: as recommended (Virgo, 2026-12-16) |
| Q-63 | Two melodies rest on a traditional shape with no print before 1931. (1) "We Wish You a Merry Christmas": no print before Warrell's 1935 arrangement is known, and a 2017 University of Bristol search found none in earlier collections; Warrell's arrangement may still be protected in the US. (2) The "Jingle Bells" chorus as sung today: in use by 1898, found in no print; the 1857 print has a different chorus. Keep both as sung, melody line only? | **Keep both, melody line only.** Both are long-standing sung melodies, and neither Warrell's harmony nor any arrangement is used. This is a reading of public sources, not legal advice: drop the carol, or use the 1857 chorus, if that risk matters for your events | §3.1 | Virgo | answered: as recommended (Virgo, 2026-12-16) |
| Q-64 | Skip the design step for one dropdown in the setup screen's existing style? (Still holds with amendment 1's status line, which is one line of text in the same style.) | **Yes.** It is one native control styled with the existing tokens (A-407). The Brief's acceptance checks still measure fit, focus, contrast and tokens in both languages | design step | Virgo | answered: as recommended (Virgo, 2026-12-16) |

## 7. Risks

| ID | Risk | Mitigation |
|---|---|---|
| RK-30 | A synthesised carol sounds cheap or off-key in the room | NFR-52 checks the notes; Task 8.a; a track can be dropped without other change |
| RK-31 | On the 30 s preset the race music plays about 17 s, 8 to 11 bars, before C5 takes over, so a loop longer than 17 s does not finish once | Virgo's answer 2 keeps C5; the README's Sound section says so |
| RK-32 | A note table typed from a modern arrangement would carry that arrangement's copyright | Where a print exists, NFR-52's reference is typed from it; only the melody line is taken; Q-63 covers the carol and the modern Jingle Bells chorus, which have none |

## 8. Effect on other work

- **WI-20261204-05 (sound, merged, not launched).** This item changes its recipes and the setup screen. Its launch checks (rehearsal at room volume, desktop frame rate with sound on) should run once with a tune picked if this item merges first.
- **WI-20261204-05's parked phone half.** Its phone setup layout must place this dropdown and meet NFR-29 and NFR-30 when it is designed.
- **WI-20261211-01 (journey, accepted at G0 on 2026-12-16 per `handoff.md`; its session is shaping or building it).** It touches the arena and `handoff.md`, not `src/app/audio`, `options.ts` or the setup screen. No file overlap is expected.

## 9. Traceability

| Goal | Requirements | Story |
|---|---|---|
| G-04 (a lively race for the room) | FR-120, FR-121, FR-126 | 8.1 |
| G-04 | FR-123 to FR-125, FR-127 | 8.2 |
| G-04 | NFR-50, NFR-52, NFR-56 | none: checked in tests (Brief AC-FE-01, AC-FE-02, AC-FE-05) |
| G-03 (fairness) | FR-122 | 8.1 |
| G-03 | BR-20, NFR-53 | 8.2 |
| G-01 (light download) | NFR-54 | none: a build check (Brief AC-FE-08) |
| G-04 (am. 1) | FR-128 to FR-134, NFR-58, NFR-60 | 8.3 |
| G-03 (am. 1) | BR-23, NFR-59 | 8.3 |
| G-01 (am. 1) | NFR-57 | 8.3 |

## 10. Discovery items in this delta

A delta inherits every D-item of version 5 and the later deltas unchanged unless it is listed here as changed.

- D1: changed - the frame is §1. Non-goals NG-30 to NG-34 (§3.3) and NG-35, NG-36 (§11.3).
- D2: not applicable - no new stakeholder or actor.
- D3: not applicable - the sources are Virgo's request and his three answers of 2026-12-16, and his amendment request with three answers (§11).
- D4: not applicable - the host's goal of running the race for the room covers it.
- D5: changed - two terms: track and tune (§3.1).
- D6: changed - section 3.
- D7: not applicable - Race Spectacle subdomain unchanged.
- D8: not applicable - impact map unchanged; G-04 is the goal served.
- D9: not applicable - C4's existing start and stop events are reused.
- D10: not applicable - Option B stands.
- D11: not applicable - no new use case; set-up gains one choice.
- D12: changed - the set-up use case gains the track pick (FR-120, FR-121).
- D13: not applicable - the pick never crosses into the engine (BR-20).
- D14: not applicable - no core-context canvas change.
- D15: not applicable - no stored data; the session options gain one in-memory field.
- D16: not applicable - one small item, scored by the strategist.
- D17: PO recommendation - build the pick as a parameter of the C4 recipe, with "Race beat" as the default, the six tracks of §3.1 and the file track of §11.
- D18: backlog - Epic-8: Story 8.1 Pick the race music, Story 8.2 The picked track plays as the race music, Story 8.3 Pick Virgo's own track (am. 1), Task 8.a Listening check.
- D19: not applicable - no new flow state or command.
- D20: not applicable - no decision table changes.

## 11. Amendment 1 (accepted by Virgo, 2026-12-16): a music file as a seventh track

**Virgo's request,** relayed word for word by the parent session: "use this audio as one option audio when racing". The file is `North-Pole-GP.mp3`, 3,073,329 bytes; Virgo copied it to `public/music/north-pole-gp.mp3`. His answers to three follow-up questions, typed in the parent session:

| Question | Virgo's answer | Effect |
|---|---|---|
| Rights | "I made or commissioned it" | He may ship it in a public web game (A-450) |
| Rule R-023 | "Allow your own tracks" | Code-generated sound stays the default; host-approved music files in a fixed folder are allowed for the race-music picker only. This delta reads "host-approved" as approved by Virgo, who owns the project and hosts the events, and the folder as `public/music/` (Q-86; R-024 proposed) |
| Loading | "Only when picked" | The file is fetched when the host picks it on setup, never at page load |

**What changes from version 1.** The dropdown gains a seventh track, "North Pole GP", which plays a music file instead of a synthesised tune. §1 to §10 are edited in place where marked "(am. 1)" or listed here: §1, FR-120, FR-121, FR-126, NFR-50, NFR-54, NFR-56, NG-33, Story 8.1, §4, §9 and D1, D3, D17, D18. The default is still "Race beat", the pick still plays as C4 only, and C5 still takes over at the final stretch.

### 11.1 The seventh track

| ID | English name | Vietnamese name (Q-80) | Basis | Source |
|---|---|---|---|---|
| `north-pole-gp` | North Pole GP (taken from the file name, Q-80) | North Pole GP (recommended); "Giải đua Bắc Cực" if translated (Q-80) | Virgo: "I made or commissioned it"; it may ship in a public web game (A-450, Q-85) | `public/music/north-pole-gp.mp3`, 3,073,329 bytes; 128.0 s, stereo, 44.1 kHz, 192 kbit/s (A-451) |

### 11.2 Register additions

| ID | Requirement | Type | Source | Goal |
|---|---|---|---|---|
| FR-128 | THE SYSTEM SHALL list "North Pole GP" (in both languages, per Q-80's recommendation) as the seventh track of the dropdown, after the six of §3.1; FR-120 reads "seven tracks" | FR | Virgo's request | G-04 |
| FR-129 | WHEN the host picks a file track, THE SYSTEM SHALL show "Đang tải nhạc…" / "Loading music…" by the dropdown at once, in a polite live region, whether sound is on or off. The audio module, which loads at page start whatever the sound state, SHALL fetch the file from its fixed same-origin path under `music/` (relative to the app's base URL), unless it is already decoded, and SHALL decode it with the Web Audio API once the audio context exists; the context is created at the host's first gesture, which the pick itself is. The status SHALL clear when the file is decoded. THE SYSTEM SHALL NOT fetch any music file at page load or for another track, and the request SHALL carry no participant data | FR | "Only when picked"; R-016 | G-01, G-04 |
| FR-130 | IF the fetch or the decode fails, THE SYSTEM SHALL show "Không tải được nhạc, sẽ phát Nhịp đua. Chọn lại để thử lại." / "Couldn't load the music; Race beat will play. Pick it again to retry." by the dropdown and keep the pick; WHEN the host later picks the file track again after picking another track, THE SYSTEM SHALL retry the fetch | FR | Q-84 | G-04 |
| FR-131 | WHEN C4 starts and the picked file track is not decoded, THE SYSTEM SHALL play `race-beat` for that race and record in the C4 cue-log entry `tune: "race-beat"` (FR-127) and `fallback_from: "north-pole-gp"` (the picked track that was not ready); Start and GO SHALL never wait for a download | FR | Q-84; NFR-27 | G-04 |
| FR-132 | WHILE C4 plays a file track, THE SYSTEM SHALL loop the file's sounding part (from the first to the last sample above −60 dBFS) from its start, at its recorded speed, and SHALL treat it as FR-124 and FR-125 treat a tune (stops, mute, hidden tab, C5 takeover) | FR | "when racing"; A-452 | G-04 |
| FR-133 | THE SYSTEM SHALL play a file track at one fixed gain, measured at build and stored with the track, so that it meets NFR-58 | FR | NFR-50 | G-04 |
| FR-134 | WHEN the host picks another track, THE SYSTEM SHALL release the decoded file and abort or discard any fetch or decode still running for the file track, so a decoded file is held only while its track is picked; picking the file track again during its fetch SHALL reuse that fetch | FR | RK-33 | G-04 |
| BR-23 | A file track is presentation, as BR-20 says of every track: its fetch, decode, fallback and failure never change the seed, the deal, movement or the places, and never read or send a participant name. BR-20's "no performer or recording" does not bar the credit Virgo gives for his own track (Q-81) | BR | BR-20; R-001, R-016, R-023 (amended) | G-03 |
| NFR-57 | The initial download gains 0 bytes of music: in a Chrome run from page load to GO with `race-beat` picked, no request to `music/` is made. The file in `dist/` is ≤ 4 MB | NFR | "Only when picked"; NFR-11 | G-01 |
| NFR-58 | NFR-50 holds for `north-pole-gp` at its fixed gain (FR-133), with NFR-50's mix and seam rule; the build may fade 10 ms at both loop ends of the decoded buffer (never the file) to meet the seam rule, and Task 8.a's listening check judges the musical join | NFR | NFR-50 | G-04 |
| NFR-59 | NFR-53 is extended: the 100-seed INV-1 run uses track `seed mod 7`, and adds 10 seeds with the file's fetch failing; places, crossing times, DNF lists and step hashes are identical in every run | NFR | BR-23; NFR-53 | G-03 |
| NFR-60 | The loading status shows ≤ 100 ms after the pick. Fetch-plus-decode time on the event laptop is reported at launch, not gated | NFR | FR-129 | G-04 |

### 11.3 Non-goals added

| ID | Not in this amendment | Why |
|---|---|---|
| NG-35 | Host uploads, or any file Virgo has not approved by name | R-023 amendment: approved files only |
| NG-36 | Streaming or starting playback before the whole file is decoded | Keeps one playback path (a decoded buffer, as for the tunes) |

### 11.4 Stories

**Story 8.3: Pick Virgo's own track.** As the host, I want to pick "North Pole GP" before Start, so that the room hears our own race music.

```gherkin
Feature: A music file as a track
  Scenario: Fetched only when picked
    Given a fresh page load with "Race beat" picked
    When the host runs a race to GO
    Then no request to music/ was made
    When the host picks "North Pole GP"
    Then "Loading music…" shows by the dropdown within 100 ms
    And one request to music/north-pole-gp.mp3 is made
    And the status clears once the file is decoded

  Scenario: It plays as the race music
    Given "North Pole GP" is picked and decoded and sound is on
    When GO shows
    Then the cue log shows C4 started with tune "north-pole-gp" within 100 ms of the GO frame
    And at the final stretch C4 stops and C5 starts

  Scenario: The download is slow
    Given "North Pole GP" is picked and its file is not yet decoded when the host starts the race
    Then C4 starts on time with tune "race-beat" and fallback_from "north-pole-gp"
    And it stays "Race beat" for that race even after the file finishes decoding

  Scenario: The download fails
    Given the request to music/north-pole-gp.mp3 fails
    Then "Couldn't load the music; Race beat will play. Pick it again to retry." shows by the dropdown
    When the host starts the race
    Then C4 starts on time with tune "race-beat" and fallback_from "north-pole-gp"
    And the race is identical to a run with "Race beat" picked
```

### 11.5 Assumptions

| ID | Assumption | Source | Status |
|---|---|---|---|
| A-450 | Virgo's words on rights are "I made or commissioned it", and the track may ship in a public web game. Whether a commissioned maker kept any right is Q-85 | his answer, relayed | accepted (Virgo, 2026-12-16) |
| A-451 | Measured on 2026-12-16 by decoding the copied file at 48 kHz with macOS `afconvert`: 128.0 s, stereo, 44.1 kHz source at 192 kbit/s; sample peak −1.2 dBFS; RMS −13.0 dBFS (mono sum), short-term 400 ms RMS between −15.0 and −11.3 dBFS; no edge below −60 dBFS at either end, so the sounding part is the whole file. A fixed gain of −8.0 dB gives −21 dBFS RMS with the peak at −9.2 dBFS. Decoded at 48 kHz as 32-bit float stereo it holds about 49 MB. The build re-measures it through the Web Audio API and stores the gain | `docs/delivery/WI-20261216-01/spike/north-pole-gp-premeasure.md` | accepted (Virgo, 2026-12-16) |
| A-452 | A fixed-length file loops whole (its sounding part) against any race clock, like a tune; A-403's 24 s cap is for tunes only. On a 30 s clock only the first ~17 s plays (RK-31) | FR-124 | accepted (Virgo, 2026-12-16) |
| A-453 | The path is relative to the app's base URL, so the subpath deploy (`e2e/app-subpath.spec.ts`) works | `vite.config.ts` base | accepted (Virgo, 2026-12-16) |
| A-454 | The decoded file's size (about 49 MB, A-451) is acceptable on the desktop event laptop when only one is held (FR-134) | A-451 | accepted (Virgo, 2026-12-16) |

### 11.6 Open questions for Virgo

| ID | Question | Recommended answer | Gate impact | Owner | Status |
|---|---|---|---|---|---|
| Q-80 | Is "Giải đua Bắc Cực" the right Vietnamese name, or should it keep the English "North Pole GP"? | **Keep "North Pole GP" in both languages** if it is the track's title; use "Giải đua Bắc Cực" only if you want it translated | strings | Virgo | answered: as recommended (Virgo, 2026-12-16) |
| Q-81 | A credit line for the track? | **No line on screen.** The README's Sound section credits it, in words you give. Say the wording if you want one on screen | README, strings | Virgo | answered: as recommended (Virgo, 2026-12-16) |
| Q-82 | Where in the list? | **Seventh, after the public-domain tunes.** Or second, right after "Race beat", if it is the one you want hosts to see first | FR-128 | Virgo | answered: as recommended (Virgo, 2026-12-16) |
| Q-83 | Should it become the default track? | **No: "Race beat" stays the default.** A default file would download at every page load, which "only when picked" rules out | FR-121 | Virgo | answered: as recommended (Virgo, 2026-12-16) |
| Q-84 | If the file has not finished loading at Start, or failed: wait, block Start, or fall back? | **Fall back to "Race beat" for that race**, with the status line telling the host. The race never waits for a download | FR-130, FR-131 | Virgo | answered: as recommended (Virgo, 2026-12-16) |
| Q-85 | If someone you commissioned made the track, do you hold the right to publish it in a public web game? | **Confirm yes**, or name who must agree | A-450 | Virgo | answered: as recommended (Virgo, 2026-12-16) |
| Q-86 | "Host-approved": does it mean you approve each file, with the in-app host only picking among approved files? | **Yes**: only files you approve enter `public/music/` and the track list (R-024) | R-024 | Virgo | answered: as recommended (Virgo, 2026-12-16) |

### 11.7 Risks added

| ID | Risk | Mitigation |
|---|---|---|
| RK-33 | The decoded file is large (A-451) | One decoded file at a time (FR-134); desktop host only while phones are parked |
| RK-34 | The venue's network is slow and the file has not loaded at Start | Fallback (FR-131); the status line tells the host before Start; rehearsal at the venue |
| RK-35 | The file is mastered loud (RMS −13.0 dBFS, 8 dB above the beds), so at unity it would drown the cues | Fixed gain from the build measurement (FR-133); NFR-58's render check |

### 11.8 Effect on rules

R-023 must be superseded to allow approved music files for the race-music picker: proposed R-024, `docs/steering/governance/R-023-amendment-proposal.md`. `src/app/seam.test.ts`'s request guard, which now allows `fetch(` only in `src/app/registry.ts`, gains one allowance for the audio module's fetch of `music/` files.

