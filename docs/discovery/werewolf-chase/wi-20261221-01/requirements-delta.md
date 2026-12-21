# Requirements version 10 delta for WI-20261221-01: the race plays only Virgo's mp3 music

2026-12-21 · Requirements delta, accepted by Virgo at P2 on 2026-12-21 ("Accept delta and R-024") · Stage reached: 5 · Addendum to the WI-20261220-01 delta (version 9), written against that item's code as reviewed (branch `feat/WI-20261220-01-int` at d06c358), which merges first.

## 1. Summary

**The ask.** Virgo, 2026-12-21, in his words: "remove the noise, audio only play the mp3 file". His answers the same day (`handoff.md`, last section): "Both: mp3 music only", so the picker lists only the `.mp3` files of `public/music/` and no code-made sound plays; the default track is "First in the list"; WI-20261220-01 merges first, then this item.

**What changes.**
- The "Race music" dropdown lists only the file tracks of `public/music/`. "Race beat" and the five synthesised tunes leave the game (FR-145).
- The first track in the dropdown is the default at every page load. With today's folder that is "North Pole GP" (FR-146, A-495).
- The picked file is the only sound in the game. It starts at GO, plays unchanged through the final stretch, and keeps playing through Verification, the podium and the results until a confirmed stop, Race again or New race (FR-147, Q-111).
- The 11 synthesised sounds go: countdown ticks, start horn, final-stretch music, crowd, finish chimes, time-up buzzer, skip whoosh, drum roll, fanfare, stop tone and closing chord, with the ducking that made room for them (FR-148).
- The default file now downloads at page load, since there is no synthesised track left to play while it loads (FR-149).
- A file that is not ready at GO joins the race when it is ready. A file that fails leaves the race silent with a message. "Race beat will play" is gone (FR-150, FR-151).
- The sound toggle, the first-tap unlock, the hidden-tab pause and the loading line stay as they are.

**Targets.**
- With today's folder, the dropdown shows "North Pole GP", "Werewolf Howl", "Werewolf Start", in that order, with "North Pole GP" selected (Story 8.5, browser test).
- From page load to the end of a race, the cue log holds only C4 (music) entries, and the audio source has 0 oscillators and 0 synthesised cue recipes (FR-148, NFR-67).
- Gzipped JavaScript is no larger than at WI-20261220-01's merge commit, with the same music files; that figure is recorded before the first code change and can be at most 475,554 B + 1,024 B with three files, WI-20261220-01's own bound (NFR-65).
- The race is identical with any track, with sound off, and with a file failing, over 100 seeds (NFR-63, unchanged).

**Cost.** Code deleted from `src/app/audio/` (`synth.ts`, the tunes and the synthesised cues of `cues.ts`, the crowd, shots and ducking of `mixer.ts`), smaller changes to `index.ts`, `harness.ts`, `tunes.ts`, `track-names.ts`, `options.ts`, `strings.ts` and `setup.ts`, and the tests that count synthesised cues and tracks. No engine change.

**Decisions for Virgo** (§7; each has a recommended answer):
- Q-111: should the music stop when the race ends, as today, or play on through the result screens? Virgo: keep playing on the podium.
- Q-112: if the picked file is still loading at GO, should it start when ready, or should that race stay silent? Recommended: start when ready.
- Q-113: if `public/music/` holds no `.mp3`, should the build stop? Recommended: stop.
- Q-114: do you approve the new wording of rule R-024 (§9)? Recommended: yes.

**Biggest risk.** Every page load now downloads the default file, about 3 MB for North Pole GP, on venue Wi-Fi (RK-47).

## 2. As-is (d06c358, WI-20261220-01 as reviewed)

Read from the repository at d06c358 on 2026-12-21.

| Fact | Where |
|---|---|
| The dropdown lists `TRACKS`: the six synthesised tracks, then the folder's files in the build plugin's order, North Pole GP first among them | `src/app/audio/tunes.ts` `SYNTH_TRACKS`, `TRACKS`; FR-139 |
| The default track is `race-beat` | `src/app/options.ts:16`; Q-60 |
| The audio module maps flow changes to 14 cue IDs (C1 to C7, C9 to C15), and `synth.ts` renders every one from code. Only C4 plays a file | `src/app/audio/cues.ts` `cueActions`; `synth.ts` `SOUNDING`, `synthVoice`, `fileVoice` |
| The mixer holds one music bed (C4, C5 or C11), the crowd bed (C6), up to 4 one-shots, and ducks the beds 6 dB under C3, C7, C9, C12 and C13 | `src/app/audio/mixer.ts`; FR-76 |
| The cue log (`window.__audioLog`) records every cue start, stop, cut and drop; C4 starts carry `tune` and, on a fallback, `fallback_from` | `src/app/audio/index.ts` `CueLogEntry`; FR-127 |
| A file track that is not decoded at GO, or that failed, plays `race-beat` for that race | `index.ts` `raceTrack`; FR-131 |
| Mute, the first-gesture unlock and the hidden-tab suspend and resume live in the audio module and the shell, apart from the cue recipes | `index.ts` `setMuted`, `attach`, `visibilitychange`; `src/app/shell.ts:269-313, 435`; `src/app/toggles.ts:53-62` |
| A file is fetched only when picked; `race-beat` is picked at load, so no request goes to `music/` before a pick | `index.ts` `setTune`, `fetchFile`; NFR-61 |
| The build plugin reserves the seven built-in IDs and labels, so a file may not take them | `src/build/music-files.ts` `RESERVED`; `track-names.ts`; FR-142 |
| `audio.html` renders every synthesised cue and every file track offline and reports levels | `src/app/audio/harness.ts`; NFR-26, NFR-50, NFR-64 |
| `public/music/` at d06c358 holds `north-pole-gp.mp3` (3,073,329 B), `werewolf-howl.mp3` (193,976 B) and `werewolf-start.mp3` (44,555 B). The working tree also holds an untracked `nastelbom-jingle-bells-647253.mp3` (2,427,507 B), which joins the list if it is committed | `git ls-tree d06c358 public/music/`; `ls -l public/music` |
| WI-20261220-01's JS bound is 1,024 B + 100 B per file over three, against e629d2a's recorded 475,554 B | `e2e/journey-budget.spec.ts`; NFR-62; `docs/delivery/WI-20261218-01/merge-base-js-e629d2a.json` |

## 3. Requirements register

| ID | Requirement | Type | Source | Goal |
|---|---|---|---|---|
| FR-145 | THE SYSTEM SHALL list in the "Race music" dropdown only the file tracks of FR-135, in this order (North Pole GP first when present, then the other files by label), and SHALL NOT list "Race beat" or any synthesised tune | FR | Virgo's answer "Both: mp3 music only" | G-04 |
| FR-146 | THE SYSTEM SHALL select the first track of the dropdown at every page load and SHALL keep the host's pick across Race again and New race, as FR-121 keeps it | FR | Virgo's answer "First in the list"; FR-121 | G-04 |
| FR-147 | WHERE sound is on and unlocked, WHEN GO shows, THE SYSTEM SHALL start the picked file track from its start and loop it as FR-132 states, keep it playing unchanged through Racing, FinalStretch, Finishing, Verification, Podium and Results, including after every runner has stopped, the clock has reached 0:00 or the host has skipped to results, and end it only at the events of the table below FR-153, with the log action that table names | FR | Virgo's request; Q-111 ("Keep playing on podium"); FR-71's cut points (C13, C15) | G-04 |
| FR-148 | THE SYSTEM SHALL play no sound other than FR-147's music: no countdown tick, start horn, final-stretch music, crowd, finish chime, time-up buzzer, skip whoosh, drum roll, fanfare, stop tone or closing chord, and no ducking. The cue log SHALL record only C4 entries, with the actions of the table below FR-153. The flow events that end the music are not cue IDs | FR | Virgo's answer "Both: mp3 music only" | G-04 |
| FR-149 | WHEN the audio module loads at page start, THE SYSTEM SHALL fetch the default track's file at once, whether sound is on or off, show FR-129's loading line by the dropdown while the download runs and clear it when the download ends, and decode it at the first-gesture unlock (FR-72). A later pick SHALL fetch as FR-129 and FR-134 state, and SHALL show the loading line until its file is decoded | FR | FR-146; FR-129; A-497 | G-01, G-04 |
| FR-150 | IF the picked file is not decoded when GO shows, THE SYSTEM SHALL start the race on time with no music and record a C4 `drop` entry: with reason `locked` when no first gesture has happened (FR-72), otherwise with reason `not-ready`; and WHEN the file is decoded after GO and before FR-147's end (any state from Racing to Results), start it from its start and record a C4 `start` entry with reason `late` (Q-112). `not-ready` and `late` join the cue log's reasons (`locked`, `hidden`, `catch-up`), and NFR-27's 100 ms start rule does not apply to a `late` start. A late start follows FR-153: under the mute when sound is off, and while the tab is hidden it waits for the tab's return | FR | Q-112; FR-131 withdrawn; NFR-27 | G-04 |
| FR-151 | IF the fetch or the decode fails, THE SYSTEM SHALL show "Không tải được nhạc, cuộc đua sẽ không có nhạc. Chọn bài khác hoặc tải lại trang để thử lại." / "Couldn't load the music; the race will have no music. Pick another track or reload the page to retry." by the dropdown, keep the pick, run every race with no music until a pick succeeds, and retry when the host picks the track again after picking another (FR-130) or reloads the page. WHERE the folder holds one file, THE SYSTEM SHALL still show the dropdown with that one track, and a reload is the retry | FR | FR-130 restated; Virgo's answer (no synthesised track left to fall back to) | G-04 |
| FR-152 | IF `public/music/` holds no file track when the app is built, THE SYSTEM SHALL stop the build with a message that names the folder and says it needs at least one `.mp3` (Q-113) | FR | Q-113; Q-109's choice for bad files | G-04 |
| FR-153 | THE SYSTEM SHALL keep the sound toggle (FR-74), the first-gesture unlock (FR-72) and the hidden-tab rule (FR-73) as WI-20261204-05 built them, applied to FR-147's music: the toggle ramps the music to silence and back, the music waits for the unlock, and a hidden tab suspends it and, on return, resumes it only while FR-147 says it plays | FR | FR-72 to FR-74; `toggles.ts` | G-04 |
| BR-25 | Race sound is only the race music: an `.mp3` from `public/music/` that Virgo approved under BR-24, played as FR-147 states. No sound is synthesised in code, and no sound plays as a sound effect. BR-20, BR-23 and BR-24 hold unchanged | BR | Virgo's request; R-024 as amended (§9) | G-03, G-04 |
| NFR-65 | The gzipped JavaScript of `dist/assets/*.js` is no larger than at WI-20261220-01's merge commit on `main`, both built with the same `public/music/` files. That figure is recorded in `docs/delivery/WI-20261221-01/` in the form of `merge-base-js-e629d2a.json` before the first code change, as Q-102 (b) provides; NFR-62's bound is replaced by this one. The audio payload checked by `e2e/audio-budget.spec.ts` is also no larger than at that commit | NFR | Q-102 (b); NFR-62; `merge-base-js-e629d2a.json` | G-01 |
| NFR-66 | From page load to GO, a Chrome run makes exactly 1 request to `music/`, for the default track's file, and 0 for any other file unless the host picks it. This replaces NFR-61's "0 requests with Race beat picked". FR-142's 4 MiB cap per file holds, and the default file counts toward NFR-11's 15 MB initial download | NFR | NFR-61; NFR-11; A-497 | G-01 |
| NFR-67 | A source check finds 0 occurrences of `createOscillator` and of the cue IDs C1 to C3 and C5 to C15 in `src/app/audio/`, outside tests. In the `audio.html` render, every file track at −8 dB has a master peak ≤ −1 dBFS on its own and a loop-seam step ≤ its largest inner step, and its bed RMS is reported. North Pole GP keeps NFR-50's RMS window of −24 to −18 dBFS. This replaces NFR-64 | NFR | NFR-50, NFR-58, NFR-64; FR-148 | G-04 |

How the music ends, for FR-147 and FR-148 (Q-111 answered "Keep playing on podium"):

| Flow event | Was cue | C4 log action | Music |
|---|---|---|---|
| Every runner has stopped | C4/C5 stop | none | plays on |
| The clock reaches 0:00 with a runner still running | C9 | none | plays on |
| Skip to results | C10 | none | plays on |
| Verification, Podium, Results shown | C11, C12, C14 | none | plays on |
| A confirmed stop | C13 | `cut` | to −60 dB within 200 ms |
| Race again or New race | C15 | `cut` | to −60 dB within 200 ms |
| The page is closed or reloaded | none | none (the log goes with the page) | ends with the page |

The music has no `stop` entry any more. Every other way out of the podium or the results leads to Race again or New race, so a cut is the one rule (A-506).

**Kept unchanged:** FR-72 to FR-75, FR-77, FR-122, FR-124, FR-126, FR-132 (without its "C5 takeover"), FR-133, FR-134 to FR-137, FR-140, FR-143, FR-144, BR-11, BR-20, BR-23, BR-24, NFR-27 (for C4's start and cut, mute and hide; a `late` start is exempt, FR-150), NFR-28, NFR-56, NFR-58, NFR-63 (N is now the number of file tracks: 3 with d06c358's folder).

### 3.1 Withdrawn or restated by this delta

| Origin | ID | What happens | Why |
|---|---|---|---|
| WI-20261204-05 | FR-71 | Restated: the cue map holds C4 only, started and cut as FR-147 states | FR-148 |
| WI-20261204-05 §2.1 | Cue map rows C1, C2, C3, C5, C6, C7, C9, C10, C11, C12, C14 | Withdrawn as sounds and as cue IDs. The events of C9 (time up) and C10 (Skip) no longer end the music (Q-111). C2 had only countdown ticks to cut, and the music starts at GO (A-498) | FR-148 |
| WI-20261204-05 §2.1 | Cue map rows C13, C15 | Withdrawn as cue IDs. Their events (a confirmed stop; Race again or New race) keep only a cut of the music within 200 ms, logged as C4 `cut`; C13's stop tone is withdrawn (A-499) | FR-147 |
| WI-20261204-05 | FR-76 | Withdrawn: one music bed, no crowd, no one-shots, no ducking | FR-148 |
| WI-20261204-05 | NFR-25 | Restated: audio code adds ≤ 30 KB gzipped to the initial download, and its "0 bytes of audio files" clause is replaced by NFR-66 (the default file at load) | FR-149 |
| WI-20261204-05 | NFR-26 | Withdrawn; the master-peak and level checks move to NFR-67 | FR-148 |
| WI-20261216-01 | FR-120 | Restated: the dropdown lists FR-145's tracks | FR-145 |
| WI-20261216-01 | FR-121 | Restated: the default is FR-146's first track. Q-60's answer ("Race beat" is the default) is superseded | FR-146 |
| WI-20261216-01 | FR-123 | Withdrawn: there is no synthesised track to render | FR-145 |
| WI-20261216-01 | FR-125 | Restated as FR-153; its "C5, C6, C11 and every one-shot" clause is withdrawn | FR-148 |
| WI-20261216-01 | FR-128 | Restated: North Pole GP is the first track, not the seventh | FR-145 |
| WI-20261216-01 | FR-127 | Restated: `tune` in a C4 entry is always the picked file track's ID; `race-beat` and `fallback_from` are gone | FR-150 |
| WI-20261216-01 | FR-129 | Restated: the default track's file is fetched at page load (FR-149); every other file is fetched only when picked, as before | FR-149 |
| WI-20261216-01 | NFR-60 | Restated: the loading line shows ≤ 100 ms after a pick, or after the audio module loads for the default track; fetch-plus-decode time is reported, not gated | FR-149 |
| WI-20261216-01 | FR-130 | Restated by FR-151 (message, silent race, retry by reload) | FR-151 |
| WI-20261216-01 | FR-131 | Withdrawn; replaced by FR-150 | FR-150 |
| WI-20261216-01 | §3.1 the five tunes; NFR-50 for the six synthesised tracks; NFR-52; NFR-54 | Withdrawn with the tunes (A-501). NFR-50 holds for North Pole GP through NFR-67 | FR-145 |
| WI-20261220-01 | FR-138 | Restated: North Pole GP is listed first, not seventh | FR-145 |
| WI-20261220-01 | FR-139 | Restated by FR-145's order, keeping FR-139's `vi` collation and tie-break; "Race beat stays the default" is withdrawn | FR-145, FR-146 |
| WI-20261220-01 | FR-141 | Its "fallback to Race beat" clause is replaced by FR-150 and FR-151 | FR-150, FR-151 |
| WI-20261220-01 | FR-142 | Restated: a file may not clash with North Pole GP or another file; the six synthesised IDs and labels are no longer reserved | FR-145 |
| WI-20261216-01 | NFR-57 | Replaced: its "0 bytes of music at load" by NFR-66; its size cap was already replaced by FR-142 (NFR-61) | FR-149 |
| WI-20261220-01 | NFR-61, NFR-62, NFR-64 | Replaced by NFR-66, NFR-65 and NFR-67 | FR-149, Q-102 (b), FR-148 |

Track order for FR-145, with d06c358's folder and with the untracked file of §2 committed:

| Folder | Dropdown, in order | Default |
|---|---|---|
| d06c358 | North Pole GP, Werewolf Howl, Werewolf Start | North Pole GP |
| plus `nastelbom-jingle-bells-647253.mp3` | North Pole GP, Nastelbom Jingle Bells 647253, Werewolf Howl, Werewolf Start | North Pole GP |
| without `north-pole-gp.mp3` | Werewolf Howl, Werewolf Start | Werewolf Howl |
| empty | build stops (FR-152) | none |

## 4. Non-goals

| ID | Not in this item | Why |
|---|---|---|
| NG-42 | Sound effects played from files (a horn or chime per race event) | Virgo asked for the mp3 music only; BR-25 |
| NG-43 | Separate music for the final stretch, Verification or the podium | One file per race (FR-147); Q-111 covers only whether the race music runs on |
| NG-44 | A volume slider, per-file levelling or crossfades between tracks | Q-107 fixed −8 dB for every file |
| NG-45 | Phaser's own audio | The arena stays `noAudio` (A-504) |

## 5. Stories (Epic-8)

Epic-8 "Race music picker" gains FR-145 to FR-153, BR-25 and NFR-65 to NFR-67.

**Story 8.5: Only my music.** As Virgo, I want the race to play only the `.mp3` I picked from my folder, so that the room hears my music and no code-made noise.

```gherkin
Feature: The race plays only the picked mp3

  Scenario: The picker lists only the folder's files
    Given public/music/ holds north-pole-gp.mp3, werewolf-howl.mp3 and werewolf-start.mp3
    When the app is built and the setup screen is opened
    Then the "Race music" dropdown lists "North Pole GP", "Werewolf Howl", "Werewolf Start" in that order
    And "North Pole GP" is selected
    And one request to music/north-pole-gp.mp3 is made before any pick

  Scenario: A whole race with sound on
    Given the host has tapped the page and "Werewolf Howl" is picked and decoded
    When the host starts a 60 s race and it runs to the results
    Then the cue log holds a C4 start with tune "werewolf-howl" within 100 ms of GO
    And no C4 stop or cut while Verification, Podium and Results show
    When the host presses Race again
    Then the cue log holds a C4 cut within 200 ms
    And no other cue ID appears in the cue log

  Scenario: The file is still loading at GO
    Given "North Pole GP" is picked and its download is held back
    When GO shows
    Then the race starts on time and the cue log holds a C4 drop with reason "not-ready"
    When the download completes during Racing
    Then the cue log holds a C4 start with reason "late" and tune "north-pole-gp"

  Scenario: The file cannot be loaded
    Given the request for music/werewolf-howl.mp3 fails
    When the host picks "Werewolf Howl" and starts the race
    Then "Couldn't load the music; the race will have no music. Pick another track or reload the page to retry." shows by the dropdown
    And the race runs with no C4 start in the cue log

  Scenario: An empty folder
    Given public/music/ holds no .mp3 file
    When the app is built
    Then the build stops with a message naming public/music/
```

**Task 8.c: Listening check.** Virgo runs one full 60 s race with the default track and one with the sound toggled off and on, and confirms that nothing but his music plays. It replaces Task 8.a's cue-level part; Task 8.a's check of the short "Werewolf Howl" and "Werewolf Start" loops (RK-43) stays.

## 6. Assumptions

| ID | Assumption | Source |
|---|---|---|
| A-494 | The music keeps the cue ID C4 in the cue log, so the cue-log tests and NFR-27's timing checks keep their shape | `index.ts` `CueLogEntry`; `e2e/audio-helpers.ts` |
| A-495 | North Pole GP keeps its pinned first place (FR-138), so it is the default while its file is present | FR-138, FR-139; Virgo's answer "First in the list" |
| A-496 | "Remove the noise" covers every synthesised sound, including the final-stretch music (C5) and the drum roll (C11), since both are code-made | Virgo's answer "Both: mp3 music only" |
| A-497 | The default file is fetched at page load because nothing else can play at GO. It is about 3.07 MB for North Pole GP, inside NFR-11's 15 MB, and its decoded copy (about 49 MB, A-454) is held from the unlock onward | FR-149; A-451, A-454 |
| A-498 | Restart countdown (C2) needs no replacement: the music starts at GO, so nothing plays during the countdown | FR-147 |
| A-499 | A confirmed stop and Race again or New race keep only the cut of the music; the stop tone goes with the other effects | FR-147, FR-148 |
| A-506 | The podium and the results are left only by Race again or New race (or by closing the page), and a confirmed stop is possible only during the race, so the three cuts end the music in every path | version 5 flow (D19); FR-23, FR-24, FR-40 |
| A-501 | The rights work for the five tunes (Q-63, the IMSLP note check) is no longer needed | WI-20261216-01 §3.1 |
| A-503 | ADR-006 (uncommitted, WI-20261204-05) and ADR-008 are not edited here; the Brief's ADR records that this item supersedes them | `handoff.md`, 2026-12-21 ("changes ADR-006, ADR-008, R-024") |
| A-504 | Phaser's own audio stays off (`audio: { noAudio: true }`) | `src/arena/arena.ts:218` |
| A-505 | Tests that check synthesised cues or tracks are deleted or rewritten: `synth.test.ts`, `tune.test.ts`, `cues.test.ts`, `mixer.test.ts`, `catchup-track.test.ts`, `tunes.test.ts`, `mute.test.ts`, `unlock.test.ts`, `visibility.test.ts`, `src/app/options.test.ts`, `file.test.ts`, `inv1.test.ts`, `src/app/seam.test.ts` (it expects `synth.ts`, `cues.ts`, `mixer.ts`), `src/build/music-files.test.ts` (reserved `race-beat`), the helper `e2e/audio-helpers.ts`, and the e2e specs `audio-flow`, `audio-unlock`, `audio-levels`, `audio-file`, `audio-budget`, `app-setup`, `music-qa`, `music-qa2`, `app-perf`, `toggles-race-only` | `git grep` at d06c358 for `race-beat`, `synth`, the cue IDs and the cue log |

## 7. Open questions for Virgo


| ID | Question | Recommended answer | Gate impact | Owner | Answer |
|---|---|---|---|---|---|
| Q-111 | When the race ends (every runner stopped, time up, Skip, or a stop), should the music stop as it does today, or play on through Verification, the podium and the results? | **Stop as today.** Verification and the podium then run in silence; playing on means a new stop point at Race again or New race | FR-147 | Virgo | answered: "Keep playing on podium", not as recommended (Virgo, 2026-12-21) |
| Q-112 | If the picked file is still downloading at GO, should the music start as soon as it is ready, or should that race stay silent? | **Start when ready.** On a slow venue network the room still hears the music for most of the race; the race itself never waits | FR-150 | Virgo | answered: as recommended (Virgo, 2026-12-21) |
| Q-113 | If `public/music/` holds no `.mp3` when the game is built, should the build stop, or ship a game with an empty picker and no sound? | **Stop the build**, as Q-109 chose for a bad file. An empty folder at deploy is a mistake to catch before the event | FR-152 | Virgo | answered: as recommended (Virgo, 2026-12-21) |
| Q-114 | Do you approve R-024's new wording (§9)? It drops "race sound is synthesised", makes the folder's mp3 files the only sound, and lets the default track's file be fetched at page load (clause 3) | **Yes.** It records your 2026-12-21 request; clause (2)'s approval of your files is unchanged | §9; BR-25 | Virgo | answered: yes, "Accept delta and R-024" (Virgo, 2026-12-21) |

## 8. Risks

| ID | Risk | Mitigation |
|---|---|---|
| RK-47 | Every page load downloads the default file (3.07 MB for North Pole GP), so a slow venue network delays the music | GO never waits (FR-150); the late start; the file is cached after the first load |
| RK-48 | The default file's decoded copy (about 49 MB, more for a long file, RK-46) is held from the unlock, on every load | FR-134 still holds one decoded file; desktop host only (A-454) |
| RK-49 | With no countdown ticks, start horn or finish chimes, the room gets no sound cue at GO or at the first crossing | FR-77 keeps every event visible; Task 8.c; NG-42 names effect files as a later item |
| RK-43 | Carried over from WI-20261220-01: the 1.8 s and 6.0 s files repeat many times in a long race | Task 8.a's loop check |
| RK-50 | A file removed from the folder can change the default to a short loop (Werewolf Howl is 6.0 s) | FR-144 prints the list at build; Virgo checks it before deploy |

## 9. Proposed R-024 amendment

Clause (1) of R-024 (`docs/steering/principles.md`, as WI-20261220-01 amends it) reads: "Race sound is synthesised with the Web Audio API in src/app/audio, with no audio dependency."

Proposed clause (1): "Race sound is only the race music: an `.mp3` file from public/music/, played with the Web Audio API in src/app/audio, with no audio dependency. No sound is synthesised in code."

Clause (2) loses its opening word "Exception:" and is otherwise unchanged.

Clause (3) reads today: "Such a file is fetched only after the host picks its track, and is decoded with the Web Audio API." Proposed clause (3): "The default track's file is fetched when the game loads; any other file is fetched only after the host picks its track. Each is decoded with the Web Audio API."

Clauses (4) and (5) are unchanged, with (5)'s "with any track" now meaning the file tracks. The amendment goes to the project governance owner for the register; this delta does not edit `docs/steering/`.

## 10. Effect on other work

- **Decisions superseded:** ADR-006 (synthesised sound) and ADR-008 (the tune as a C4 recipe parameter) are superseded in part by the Brief's ADR for this item (A-503). ADR-009 (the music folder listed by the build plugin) stands.
- **WI-20261204-05:** its uncommitted paperwork is not touched. Its cue map is cut to C4 here, and its launch checks lose the cue-by-cue items.
- **Code touched:** `src/app/audio/` (`synth.ts` reduced to the file voice and `prepareFile`; `cues.ts`, `mixer.ts`, `index.ts`, `harness.ts`, `tunes.ts`, `track-names.ts`), `src/app/options.ts`, `src/app/strings.ts`, `src/app/screens/setup.ts`, `src/app/shell.ts` (the default's fetch), `src/build/music-files.ts` (FR-142, FR-152), and the tests of A-505.

## 11. Traceability

| Goal | Impact | AG | UC | Context | Option | Epic/Story |
|---|---|---|---|---|---|---|
| G-04 (a lively race for the room) | only Virgo's music plays | host sets up and runs the race | set up a race; run a race | Race Spectacle | B | Epic-8 / Story 8.5: FR-145 to FR-153, NFR-67 |
| G-03 (fairness) | the race is identical with any file or none | host runs the race | run a race | Race Spectacle | B | Epic-8 / Story 8.5: BR-25, NFR-63 |
| G-01 (light download) | less JavaScript; one music file at load | host opens the game | set up a race | Race Spectacle | B | Epic-8 / Story 8.5: NFR-65, NFR-66 |

## 12. Discovery items in this delta

- D1: changed. The frame is §1; non-goals NG-42 to NG-45.
- D2, D4: not applicable. No new actor; the host picks a track and runs the race as before.
- D3: not applicable. Sources: Virgo's request and two answers of 2026-12-21, and the code at d06c358.
- D5: changed. "Race music" now means a file track only; "cue" now means C4 only.
- D6: changed. Section 3 and §3.1.
- D7: not applicable - Race Spectacle subdomain unchanged.
- D8: not applicable - impact map unchanged; G-04 is the goal served.
- D9: changed. The events C1 to C3, C5 to C7 and C9 to C14 no longer produce sound; their flow states stay.
- D10: not applicable - Option B stands; Virgo chose the scope himself.
- D11: not applicable - no new use case.
- D12: changed. The set-up use case's track pick lists only files; the run-a-race use case plays one file.
- D13: not applicable - the pick never crosses into the engine (BR-23).
- D14: not applicable - no context canvas changes.
- D15: not applicable - no stored data.
- D16: not applicable - one item; the open choices are Q-111 to Q-114.
- D17: PO recommendation. Delete every synthesised sound and track, make the first file the default and fetch it at load, start a late file when ready, and keep the toggle, unlock and hidden-tab rules. Main reason: it is exactly what Virgo asked for, and most of it is deletion. Cost: a 3 MB download on every load (RK-47) and a race with no sound cues at GO or the finish (RK-49).
- D18: backlog. Epic-8 gains Story 8.5 and Task 8.c.
- D19: not applicable - no new flow state or command.
- D20: not applicable - no decision table changes.
