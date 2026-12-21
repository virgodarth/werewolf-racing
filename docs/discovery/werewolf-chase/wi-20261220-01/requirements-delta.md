# Requirements version 9 delta for WI-20261220-01: Virgo's music files in the race-music picker

2026-12-20 · Requirements delta, accepted by Virgo at P2 on 2026-12-20 · Stage reached: 5 · Addendum to the WI-20261216-01 delta (version 8, race-music picker, with its amendment 1).

## 1. Summary

**The ask.** Virgo, in his words: "I will provide the .mp3 in assets, I want to select the audio to listen when racing." His answers of 2026-12-20 (`handoff.md`, section WI-20261220-01): the folder is `public/music/`; a new file appears in the "Race music" dropdown on its own, labelled from its file name; `werewolf-howl.mp3` and `werewolf-start.mp3` are race music; "Yes, I approve all I add".

**What changes.**
- Every `.mp3` file in `public/music/` becomes a track of the "Race music" dropdown, with no code entry. Its label comes from the file name: hyphens and underscores become spaces and each word starts with a capital, so `wolf-run.mp3` shows as "Wolf Run" in English and in Vietnamese (FR-136).
- The list is fixed when the app is built. **A file you add shows in the game only after the next build and deploy.**
- The two files now in the repository root move into `public/music/` (Task 8.b). The dropdown then holds today's seven tracks plus "Werewolf Howl" and "Werewolf Start": nine.
- "Race beat" stays the default. "North Pole GP" keeps its place, its label and its measured gain of −8 dB.
- A file is still downloaded only when the host picks it, and a file that fails to load still falls back to "Race beat" for that race, as today.

**Targets.**
- A file put in `public/music/` is listed after a rebuild and plays as the race music when picked (Story 8.4, checked in the browser).
- From page load to GO with "Race beat" picked, the browser makes 0 requests to `music/`, whatever the folder holds (NFR-61, browser test).
- The race is identical with any track picked, over 100 seeds (NFR-63, the fairness test).
- The change adds at most 1,024 bytes of gzipped JavaScript over the size base Virgo set at the Phaser 4.3 merge (NFR-62, build measurement).

**Cost.** Changes in `src/app/audio/tunes.ts` (the track list), `loader.ts` (the file path), `src/app/screens/setup.ts` and `src/app/strings.ts` (labels), plus the build step that lists the folder. The tests that count seven tracks change. No engine change.

**Decisions for Virgo** (§7; each has a recommended answer):
- Q-107: should new files play at one fixed gain of −8 dB, the gain measured for North Pole GP? Recommended: yes, though "Werewolf Howl" then plays 2.1 dB under the level window.
- Q-108: do you approve rule R-024's new wording (§9), under which your answer of 2026-12-20 covers every `.mp3` you put in `public/music/`? Recommended: yes.
- Q-109: if a file breaks a build rule (over 4 MiB, or an ID or label that clashes with another track's), should the build stop or skip that file? Recommended: stop.

**Biggest risk.** Files are mixed at different loudness, so a new file can play noticeably louder or quieter than the other tracks (RK-42).

## 2. As-is (local `main` at 3ba45ba, plus the two untracked files)

Read from the repository at 3ba45ba on 2026-12-20.

| Fact | Where |
|---|---|
| The dropdown lists the `TRACKS` tuple in order: `race-beat`, five synthesised tunes, `north-pole-gp` | `src/app/audio/tunes.ts`; `src/app/screens/setup.ts:78` |
| A file track is one hand-written `FILES` entry: path, gain (−8 dB for North Pole GP), loop points and an approval note naming Virgo and the date | `src/app/audio/tunes.ts`; rule R-024 (2) |
| Each label is a string per language, keyed `track_<id>` | `src/app/strings.ts:17-23, 102-108` |
| The loader fetches the entry's fixed path relative to the app's base URL, only after a pick | `src/app/audio/loader.ts`; FR-129 |
| Vite copies `public/` into `dist/` unchanged; `base` is `./` | `vite.config.ts` |
| The journey size test still allows 64,213 B of gzipped JavaScript over 8c2f911 and has no headroom left. Virgo's answer Q-102 (b) of 2026-12-18 set a new base of 475,554 B at e629d2a, against which later Briefs set their own bound | `e2e/journey-budget.spec.ts:2,28` at 3ba45ba; `docs/delivery/WI-20261218-01/merge-base-js-e629d2a.json`; SB-WI-20261218-01 §Q-102; commit 3ba45ba |

The three music files, measured on 2026-12-20 with the A-451 method (macOS `afinfo`, then `afconvert` to 48 kHz and RMS of the mono sum):

| File | Size | Length | Channels | Peak | RMS | RMS at −8 dB | Against the bed window of NFR-50 (−24 to −18 dBFS) |
|---|---|---|---|---|---|---|---|
| `public/music/north-pole-gp.mp3` | 3,073,329 B | 128.0 s | 2 | −1.2 dBFS | −13.0 dBFS | −21.0 dBFS | inside (channels, peak and RMS from A-451, `docs/delivery/WI-20261216-01/spike/north-pole-gp-premeasure.md`) |
| `werewolf-howl.mp3` (repo root) | 193,976 B | 6.0 s | 2 | −2.3 dBFS | −18.1 dBFS | −26.1 dBFS | 2.1 dB below: quieter than the other tracks |
| `werewolf-start.mp3` (repo root) | 44,555 B | 1.8 s | 1 | −2.9 dBFS | −9.9 dBFS | −17.9 dBFS | 0.1 dB above: at the top of the window |

## 3. Requirements register

| ID | Requirement | Type | Source | Goal |
|---|---|---|---|---|
| FR-135 | WHEN the app is built (production build or dev-server start), THE SYSTEM SHALL list as a file track every file directly in `public/music/` whose name ends in `.mp3` in any letter case, and SHALL ignore every other file, every subfolder and every name starting with `.`. An ignored file SHALL not be listed or fetched by the game; it is still copied into `dist/` as Vite copies all of `public/` (A-477) | FR | Virgo's answers 1 and 2 | G-04 |
| FR-136 | THE SYSTEM SHALL label a file track, other than North Pole GP (FR-138), by its file name: drop the `.mp3` ending, turn each `-` and `_` into a space, collapse runs of spaces, trim, normalise to Unicode NFC, and capitalise the first letter of each word, leaving the other letters as typed. The label SHALL be the same in English and Vietnamese, and a label over 40 characters SHALL show its first 39 followed by "…" | FR | Virgo's answer 2; Q-80 of the WI-20261216-01 delta (one name in both languages); A-469, A-476 | G-04 |
| FR-137 | THE SYSTEM SHALL use the file name without `.mp3`, normalised to NFC, as the track's ID in the session options and in the C4 cue-log entry `tune` (FR-127) | FR | FR-127 | G-04 |
| FR-138 | WHERE `public/music/north-pole-gp.mp3` is present, THE SYSTEM SHALL list it as today: ID `north-pole-gp`, label "North Pole GP", gain −8 dB, seventh in the list. WHERE it is absent, THE SYSTEM SHALL not list it | FR | FR-128; A-451; Q-82 | G-04 |
| FR-139 | THE SYSTEM SHALL order the dropdown as "Race beat", the five tunes, "North Pole GP", then every other file track by its full label, compared with a fixed `vi` collation at base strength with numbers compared by value ("Track 2" before "Track 10") and ties broken by file name in code-point order, the same at every build. "Race beat" SHALL stay the default (Q-60). WHEN the folder holds no other `.mp3`, THE SYSTEM SHALL list exactly today's tracks | FR | Q-60, Q-82; A-473 | G-04 |
| FR-140 | THE SYSTEM SHALL play every file track other than North Pole GP at one fixed gain of −8 dB (Q-107) | FR | NFR-50; A-471 | G-04 |
| FR-141 | WHEN the host picks a file track, THE SYSTEM SHALL fetch `music/` followed by the file name exactly as copied into `dist/` (byte for byte, not NFC-normalised), percent-encoded, relative to the app's base URL. FR-129 to FR-134 SHALL apply to every file track as they apply to North Pole GP: fetched only when picked, the loading and failure lines, the fallback to "Race beat", the loop of the sounding part, one decoded file held at a time | FR | FR-129 to FR-134; A-453 | G-01, G-04 |
| FR-142 | IF a listed file is larger than 4 MiB (4,194,304 B), or its ID equals another track's ID, or its full label (before FR-136's 40-character cut) equals another track's ignoring case, THE SYSTEM SHALL stop the build with a message naming the file or files and the rule broken (Q-109) | FR | NFR-57; A-472 | G-01 |
| FR-143 | THE SYSTEM SHALL fix the track list at build time and SHALL NOT list or request the folder's contents at run time; a file added to or removed from the folder SHALL change the dropdown only after the next build and deploy | FR | Virgo's answer 2 | G-04 |
| FR-144 | WHEN the app is built, THE SYSTEM SHALL print one line per file track with its label, file name and size in bytes, so Virgo can see what will ship before he deploys | FR | BR-24; RK-44 | G-04 |
| BR-24 | Virgo's chat answer of 2026-12-20, "Yes, I approve all I add", approves shipping in the public web game every `.mp3` in `public/music/`; the file's presence there identifies what the approval covers, and R-007 still holds because the approval is his message, not the file. No other route adds a file track: there is no upload, and no file outside that folder plays. BR-23 applies to every file track | BR | Virgo's answer 4; R-007; R-024 as amended (§9) | G-03 |
| NFR-61 | From page load to GO with "Race beat" picked, a Chrome run makes 0 requests to `music/`, whatever the folder holds. NFR-57's 4 MB limit for the one file is replaced by FR-142's 4 MiB (4,194,304 B) per file, a change to an accepted number that Virgo accepts with this delta; the folder's total is not capped (A-472) | NFR | NFR-57 | G-01 |
| NFR-62 | The change adds at most 1,024 B of gzipped JavaScript against e629d2a's recorded 475,554 B, with the three files of §2 in the folder; each further file adds at most 100 B. The journey test's 8c2f911 limit is replaced by this bound, as Q-102 (b) provides | NFR | Q-102 (b); `merge-base-js-e629d2a.json`; A-478 | G-01 |
| NFR-63 | NFR-59 is extended: the 100-seed INV-1 run uses track `seed mod N`, where N is the number of tracks in the build (9 with §2's files), and keeps its 10 seeds with a file fetch failing; places, crossing times, DNF lists and step hashes are identical in every run | NFR | BR-23; NFR-59 | G-03 |
| NFR-64 | NFR-50 holds for North Pole GP as today. For every other file track, the levels render (`audio.html`) reports bed RMS at −8 dB and gates only the master peak at ≤ −1 dBFS with the crowd and 4 one-shots at once; the 10 ms loop-end fade of NFR-58 applies to every file | NFR | NFR-50, NFR-58; RK-42 | G-04 |

Worked label examples for FR-136:

| File name | Label | ID |
|---|---|---|
| `wolf-run.mp3` | Wolf Run | `wolf-run` |
| `werewolf_howl.MP3` | Werewolf Howl | `werewolf_howl` |
| `DJ-mix-2.mp3` | DJ Mix 2 | `DJ-mix-2` |
| `đêm trăng--máu.mp3` | Đêm Trăng Máu | `đêm trăng--máu` |
| `notes.txt`, `.DS_Store`, `old/x.mp3` | not listed | — |

## 4. Non-goals

| ID | Not in this item | Why |
|---|---|---|
| NG-37 | Uploading or choosing a file in the browser | BR-24: only files Virgo adds ship |
| NG-38 | Listing the folder while the game runs, so a file shows without a rebuild | FR-143; a static site cannot list a folder |
| NG-39 | A name, gain or order set per file, in code or on screen | Virgo's answer 2: no per-file entry |
| NG-40 | Playing a folder file as a sound effect or as the final-stretch music | The pick plays as C4 only, as in WI-20261216-01 |
| NG-41 | Formats other than `.mp3` | Virgo named `.mp3`; FR-135 ignores the rest |

## 5. Stories (Epic-8)

Epic-8 "Race music picker" gains FR-135 to FR-144, BR-24 and NFR-61 to NFR-64.

**Story 8.4: My files in the picker.** As Virgo, I want every `.mp3` I put in `public/music/` to show in the race-music dropdown, so that I can add race music without a code change.

```gherkin
Feature: Music files found at build time
  Scenario: A new file is listed and plays
    Given "wolf-run.mp3" of 2 MB is added to public/music/
    When the app is built and the setup screen is opened
    Then the "Race music" dropdown lists "Wolf Run" after "North Pole GP", in English and in Vietnamese
    And "Race beat" is selected
    When the host picks "Wolf Run" and starts a race with sound on
    Then one request to music/wolf-run.mp3 is made
    And the cue log shows C4 started with tune "wolf-run"

  Scenario: No extra files
    Given public/music/ holds only north-pole-gp.mp3 and a notes.txt
    When the app is built
    Then the dropdown lists the seven tracks of today, in today's order

  Scenario: A file that cannot be decoded
    Given "broken.mp3" in public/music/ is not audio
    When the host picks "Broken" and starts the race
    Then "Couldn't load the music; Race beat will play. Pick it again to retry." shows by the dropdown
    And C4 starts on time with tune "race-beat" and fallback_from "broken"

  Scenario: A file over the cap
    Given "long-mix.mp3" of 5,000,000 B is in public/music/
    When the app is built
    Then the build stops with a message naming long-mix.mp3, its size and the 4 MiB limit
```

**Task 8.b: Move the two files.** Move `werewolf-howl.mp3` and `werewolf-start.mp3` from the repository root into `public/music/`, names unchanged.

**Task 8.a (extended): Listening check.** Virgo hears "Werewolf Howl" and "Werewolf Start" over a full 60 s race before launch, for level against the cues (RK-42) and for the short loop (RK-43).

## 6. Assumptions

| ID | Assumption | Source |
|---|---|---|
| A-468 | "Found at build time" covers the dev server too: a file added while it runs shows after a restart | Virgo's answer 2 |
| A-469 | The label rule is the common one for turning a file name into a title. Letters after the first stay as typed, so `DJ` stays "DJ" | BA proposal for Virgo's answer 2 ("file name as label") |
| A-470 | macOS stores file names in decomposed Unicode; labels and IDs use NFC so Vietnamese names show and compare correctly, while the fetch uses the name as copied into `dist/` | FR-136, FR-141 |
| A-471 | −8 dB is chosen as the one gain already measured in the game. §2 shows where it puts the two new files | A-451; §2 measurement |
| A-472 | The cap is by bytes, since the build can read a size without decoding. 4 MiB holds North Pole GP (3.07 MB) and about 175 s at 192 kbit/s or 262 s at 128 kbit/s. Decoded at 48 kHz stereo float, 262 s is about 100 MB, twice A-454's accepted 49 MB; FR-134 keeps one decoded file at a time (RK-46). Only the picked file downloads, so the folder's total is not capped | NFR-57; A-454; FR-134 |
| A-473 | Sorting by label with a fixed collation, not by file date or the machine's locale, gives the same order at every build | FR-139 |
| A-474 | The build does not test-decode files; a bad file is listed and falls back when picked (FR-130, FR-131) | FR-130 |
| A-475 | A file removed from the folder leaves the dropdown at the next deploy; a page still open from the old deploy gets a failed fetch and falls back | FR-130 |
| A-476 | 40 characters fit the dropdown's width on the fixed 1280×720 stage in both languages; the setup screen's layout check confirms it | BA proposal; `src/app/dom.ts` `fitStage` |
| A-477 | Non-`.mp3` files in the folder ship in `dist/` but are never requested; Virgo keeps only music there | Vite's `public/` copy |
| A-478 | 1,024 B holds the label rule and a nine-entry list; 100 B holds one more entry (ID, label, path, size). Unmeasured until the build | BA estimate against NFR-62 |

## 7. Open questions for Virgo

None blocks P2 if the recommended answers are taken.

| ID | Question | Recommended answer | Gate impact | Owner | Answer |
|---|---|---|---|---|---|
| Q-107 | Should every new file play at one fixed gain of −8 dB, or should the game level each file when it loads? | **Fixed −8 dB.** At −8 dB "Werewolf Start" plays at −17.9 dBFS, 0.1 dB above NFR-50's window, and "Werewolf Howl" at −26.1 dBFS, 2.1 dB below it, so Howl fails the window and sounds quieter than the other tracks (§2). Levelling at load is a later item if a file sounds wrong at the listening check | FR-140, NFR-64 | Virgo answered: as recommended (Virgo, 2026-12-20) |
| Q-108 | Do you approve R-024's new wording (§9)? R-024 is the project rule that sound is generated in code, with music files in `public/music/` as the one exception. Rule R-007 says only your own message counts as approval, so the new wording names your message of 2026-12-20 as the approval and the folder as its scope | **Yes.** It records your answer 4 in the rule without loosening R-007 | §9; BR-24; rule register | Virgo answered: as recommended (Virgo, 2026-12-20) |
| Q-109 | If a file breaks a build rule (over 4 MiB, or an ID or label that clashes with another track's), should the build stop or skip that file with a warning? | **Stop.** A stopped build names the file at once; a skipped file would only be noticed when the track is missing at an event | FR-142 | Virgo answered: as recommended (Virgo, 2026-12-20) |

## 8. Risks

| ID | Risk | Mitigation |
|---|---|---|
| RK-42 | Files are not measured, so a hot or quiet master plays louder or quieter than the other tracks. A file 6 dB louder than "Werewolf Start" would sit 6.1 dB over the window and crowd the cues; a quiet one sinks under the crowd | Fixed −8 dB (FR-140); master peak still gated (NFR-64); Task 8.a; Q-107's alternative |
| RK-43 | "Werewolf Start" is 1.8 s and "Werewolf Howl" 6.0 s, so in the longest bed (260 s) they repeat about 140 and 43 times and may sound like a stuck effect | Task 8.a; Virgo drops a file by deleting it and redeploying |
| RK-44 | Approval by the act of adding means a file put in the folder by mistake ships at the next deploy | FR-144 prints the list at build; the repository commit shows every added file |
| RK-45 | Any added JavaScript fails the journey size test as it stands | NFR-62 replaces its limit under Q-102 (b) |
| RK-46 | A file near the 4 MiB cap at a low bitrate decodes to about 100 MB or more, twice the size accepted for North Pole GP | FR-134 holds one decoded file; desktop host only; Q-109 can lower the cap |

## 9. Proposed R-024 amendment

Clause (2) of R-024 (`docs/steering/principles.md`) reads today: "Exception: a race-music track may play an audio file from public/music/ if the file is listed in the track list in src/app/audio/tunes.ts with an approval note naming Virgo and the date."

Proposed clause (2): "Exception: a race-music track may play an `.mp3` file placed directly in public/music/. Every such file is a track, listed when the app is built. Virgo's message of 2026-12-20 ("Yes, I approve all I add") approves shipping in the public game every `.mp3` that Virgo adds, or asks to be added, to that folder. The build prints the list of files that will ship (FR-144) for him to check before each deploy."

Clauses (1), (3), (4) and (5) are unchanged. The amendment goes to the project governance owner for the register; this delta does not edit `docs/steering/`.

## 10. Effect on other work

- **Requirements amended:** NFR-57's 4 MB becomes 4 MiB per file (NFR-61, FR-142); FR-120 and FR-128 ("seven tracks") read "the tracks of FR-139"; NFR-54's "no audio file other than §11's approved music file" reads "no audio file outside `music/`"; NFR-57 as NFR-61 says; NFR-59 as NFR-63 says.
- **Tests that change:** `src/app/audio/tunes.test.ts`, `inv1.test.ts` (seed mod 7), `file.test.ts`, `src/app/seam.test.ts` (the one fetch allowance stays one). Read from the repository at 3ba45ba, `e2e/app-setup.spec.ts`, `e2e/audio-budget.spec.ts`, `e2e/audio-file.spec.ts`, `e2e/audio-levels.spec.ts`, `e2e/music-qa2.spec.ts`, `e2e/journey-budget.spec.ts` (NFR-62).
- **WI-20261204-05 (sound):** its uncommitted paperwork is not touched. Its launch checks should include one new file track if this item merges first.

## 11. Traceability

| Goal | Impact | AG | UC | Context | Option | Epic/Story |
|---|---|---|---|---|---|---|
| G-04 (a lively race for the room) | Virgo adds race music without code | host sets up the race | set up a race (track pick) | Race Spectacle | B | Epic-8 / Story 8.4: FR-135 to FR-144, NFR-64 |
| G-03 (fairness) | the race is identical with any file | host sets up the race | set up a race | Race Spectacle | B | Epic-8 / Story 8.4: BR-24, NFR-63 |
| G-01 (light download) | no music at page load | host sets up the race | set up a race | Race Spectacle | B | Epic-8 / Story 8.4, Task 8.b: NFR-61, NFR-62 |

## 12. Discovery items in this delta

- D1: changed. The frame is §1; non-goals NG-37 to NG-41.
- D2, D4: not applicable. Virgo adds files; the host picks among them; no new actor.
- D3: not applicable. Sources: Virgo's request and four answers of 2026-12-20, and the code at 3ba45ba.
- D5: changed. One term: a **file track** is a track played from a file in `public/music/`.
- D6: changed. Section 3.
- D7: not applicable - Race Spectacle subdomain unchanged.
- D8: not applicable - impact map unchanged; G-04 is the goal served.
- D9: not applicable - no new event; C4's start and stop are reused.
- D10: not applicable - Option B stands; build-time listing was Virgo's own choice.
- D11: not applicable - no new use case; set-up keeps its track pick.
- D12: changed. The set-up use case's track pick lists the folder's files.
- D13: not applicable - the pick never crosses into the engine (BR-23).
- D14: not applicable - no context canvas changes.
- D15: not applicable - no stored data; the track list is built into the app.
- D16: not applicable - one small item; the open choices are Q-107 to Q-109.
- D17: PO recommendation. List the folder at build time, label from the file name, play new files at −8 dB, stop the build on a file over 4 MiB or a clash. Main reason: it is what Virgo asked for (no per-file entry) with the fewest moving parts. Cost: about 1 KB of JavaScript, a rebuild for every new file, and levels that are not matched per file (RK-42).
- D18: backlog. Epic-8 gains Story 8.4 and Task 8.b; Task 8.a is extended.
- D19: not applicable - no new flow state or command.
- D20: not applicable - no decision table changes.
