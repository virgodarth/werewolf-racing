# SB-WI-20261216-01-v1: Solution brief

## 1. Header

**In one line:** the host picks the race music by name from a dropdown on the setup screen. The picked track plays in place of today's race beat (cue C4) from GO until the final stretch, synthesised in code like every other cue. Nothing else about sound or the race changes (ADR-008).

**The six tracks** (delta §3.1; Virgo named "Merry Christmas" and "Jingle Bells"; the BA added Deck the Halls and the two classical themes, Q-61):

| ID | English | Vietnamese (proposed, Q-62) | Basis |
|---|---|---|---|
| `race-beat` | Race beat | Nhịp đua | today's C4, original to this project; the default (Q-60) |
| `merry-christmas` | We Wish You a Merry Christmas | Chúc mừng Giáng sinh | traditional carol; no print before Warrell 1935 (Q-63) |
| `jingle-bells` | Jingle Bells | Chuông ngân vang | Pierpont, Boston, 1857; today's chorus in use by 1898, no print found (Q-63) |
| `deck-the-halls` | Deck the Halls | Trang hoàng nhà cửa | Welsh "Nos Galan", printed 1784 or 1794; BA's addition |
| `william-tell` | William Tell Overture (finale) | Khúc dạo đầu William Tell (phần cuối) | Rossini, 1829; BA's addition |
| `mountain-king` | In the Hall of the Mountain King | Trong cung điện vua núi | Grieg, 1875; BA's addition |

**Decisions for Virgo before G0** (§12):

- Blocking: **1** accept the requirements delta at P2; **2** accept this Brief at G0.
- Non-blocking for the P2 check, each with a recommended answer. Q-60, Q-61 and Q-63 shape the ACs: the Brief can be marked accepted as written only if they are answered as recommended; any other answer means a v2 first. **3** Q-60, the default; **4** Q-61, the list; **5** Q-62, the Vietnamese names; **6** Q-63, keep the two melodies with no print before 1931 (the carol, and today's Jingle Bells chorus), melody line only; **7** Q-64, no design step; **8** RK-31: on the 30 s clock the tune plays only 8 to 11 bars; **9** the 13 assumptions listed in §12.

**Risk tier:** trunk (it edits the audio module every cue passes through (`src/app/audio/index.ts`), the app shell (`src/app/shell.ts`) and the session options every screen reads (`src/app/options.ts`); undone by a revert; three trunk paths in §10)
**Why no flag:** the repository has no flag client. The default track is today's race beat, so until a host picks a tune the app sounds exactly as WI-05 shipped it.
**Scope:** Epic-8, Stories 8.1 and 8.2 of the requirements v8 delta. Not C5, C11 or any other cue (NG-32), not a preview (NG-31), not phone layouts (parked with WI-05's phone half).
**Targets:** the race is unchanged by the pick over 100 seeds (0 differences); C4 starts ≤ 100 ms after GO with any track; the audio payload stays ≤ 11,837 B gzipped; 0 note differences against the cited prints. Drivers in §4.
**Brief:** SB-WI-20261216-01-v1
**Work item:** WI-20261216-01
**Type:** feature
**Version:** 1
**Status:** accepted
**Accepted:** v1 by Virgo on 2026-12-16, "Accept as recommended" (relayed word for word by the parent session after he was shown the nine decisions with their recommendations; confirmed by him in this session, "Allow and retry"); decisions 1 to 9 as recommended
**Readiness:** RR-WI-20261216-01-r1 (READY-WITH-ASSUMPTIONS)
**ADR:** ADR-008 (proposed: OPT-1, the track as a parameter of the C4 recipe; amends ADR-006)
**Analysis record:** AR-WI-20261216-01, kept in ADR-008 section "Evaluation" (no separate file, as ADR-006 and ADR-007)
**Date:** 2026-12-16
**Source:** `docs/discovery/werewolf-chase/wi-20261216-01/requirements-delta.md` (v8 delta, proposed), backlog items Epic-8, Story 8.1, Story 8.2

## 2. Goal

The host can pick the race music by name before Start, and the room hears that track as the race music, with the race itself unchanged. **Done when:** AC-FE-01 to AC-FE-09 and AC-DC-01 are met on the merged head and Virgo approves G4. Task 8.a, the listening check, is a launch row (§10), not part of done.

## 3. Chosen approach

**Figure: the pick travels from the dropdown to the C4 recipe and never into the engine**

```mermaid
flowchart LR
    S["Setup screen: select 'Nhạc cuộc đua'"] -->|"options.set({ tune })"| O["Session options (memory)"]
    O -->|"startApp: setTune before each update"| A["audio/index.ts: current track"]
    A -->|"read when C4 starts"| Y["synth.ts: C4 recipe for the track"]
    T["tunes.ts (new): note tables"] --> Y
    Y --> M["mixer.ts (unchanged)"]
    O -.->|"never"| E["src/engine, drawSeed"]
```

`race-beat` renders WI-05's C4 recipe unchanged. A tune renders its melody over a kick and bass in the C4 style (A-408), levelled to −21 dBFS RMS, as one buffer of whole bars that the mixer loops. The synth cache key gains the track, and the cue log records the track ID on C4 starts (FR-127). `createAudio` keeps its signature: the module starts at `race-beat`, and `startApp` calls `setTune(options.get().tune)` before every `update`, so a pick made before the audio chunk loads still reaches it.

## 4. Drivers

As ADR-008.

| ID | Scenario | Measure |
|---|---|---|
| DRV-01 | INV-1 over 100 seeded 200-runner races, sound off and track `seed mod 6` with sound on (NFR-53, BR-20) | 0 differences; 0 track references in the engine or `drawSeed` |
| DRV-02 | Pick a track, run a race (FR-120 to FR-127) | Stories 8.1 and 8.2 pass |
| DRV-03 | `pnpm build` (NFR-54, R-023) | audio payload ≤ 11,837 B gzipped (3,645 B at ac1c465 plus 8 KB); 0 audio files |
| DRV-04 | Rights (delta §3.1) | every melody with a print before 1931 typed from it; the carol and today's Jingle Bells chorus rest on Q-63; 0 arrangements copied |
| DRV-05 | Change radius | `cues.ts` and `mixer.ts` unchanged |
| DRV-06 | Testable on this Mac (NFR-50, NFR-52, WI-05 NFR-27) | levels and seams in the offline render; 0 note differences; C4 ≤ 100 ms after GO |

## 5. Lane split

| Lane | Skill | Scope in this WI | Acceptance criteria | Depends on | Artifacts expected |
|---|---|---|---|---|---|
| DB | dba-agent | not applicable: no database; the pick lives in memory only (R-016) | - | - | - |
| WF | camunda-senior-agent | not applicable: no process engine | - | - | - |
| BE | backend-principal-agent | not applicable: no server; a static site | - | - | - |
| FE | nextjs-principal-agent, the TypeScript lane as in WI-01 to WI-05 (A-46) | new `src/app/audio/tunes.ts` and `tunes.test.ts`; `src/app/audio/synth.ts`, `index.ts`, `harness.ts` and their tests; `src/app/options.ts` and its test; `src/app/screens/setup.ts`; `src/app/strings.ts`; `src/styles/app.css`; `src/app/shell.ts`; `src/app/audio/inv1.test.ts`; `src/app/seam.test.ts`; `e2e/app-setup.spec.ts`, `e2e/audio-flow.spec.ts`, `e2e/audio-levels.spec.ts`, `e2e/audio-budget.spec.ts` | AC-FE-01 to AC-FE-09 | G0 | code, tests, audit report |
| MO | mobile-principal-agent | not applicable: no native app; phone layouts are parked with WI-05's phone half | - | - | - |
| RV | nextjs-reviewer-agent (RV-fe) + engineering:code-review (RV-cr) | the diff with break-it passes (trunk): the track reaching the engine or `drawSeed`; a track change mid-race; a pick before the audio chunk or the unlock; a value not in the track list; C5, C11 or a one-shot sounding different with a tune picked; a click at the loop seam; a display name in the cue log. RV-fe also checks the first 8 bars of each cited melody against its print (A-411) | each reviewer PASS; no open S1 or S2; at least three `break-it:` rows per code reviewer | FE | one review envelope per reviewer |
| QA | qa-manual-agent (case design), then playwright-qa-agent (execution) | in Chrome on the production build served by `vite preview` on this Mac, at 1280×720 and 1920×1080: TC-02, TC-05, TC-07, TC-08. As unit runs (`pnpm exec vitest run …`) on the same head: TC-01, TC-03, TC-04, TC-06. TC-09 is the whole suite | all TC pass | G3 | test cases, run report, JUnit, traces |
| DC | technical-writer-agent | `README.md` section "Sound": the race music dropdown, the six tracks with their public-domain basis, that the pick lasts for the session only, and that on the 30 s clock the race music plays 8 to 11 bars before the final stretch | AC-DC-01 | G3 | doc diff, doc_audit report |

**Acceptance criteria:**

| AC | Statement | Check |
|---|---|---|
| AC-FE-01 | Tracks and notes (delta §3.1, NFR-52, A-403, A-404, A-411): (a) `TRACKS` lists the six IDs of §1 in that order; (b) each of the five tunes has a tempo from 110 to 160 bpm and a note table of a whole number of bars, at least 8 and at most 24 s long; (c) for `deck-the-halls`, `william-tell`, `mountain-king`, and `jingle-bells` if Q-63 picks the 1857 chorus, the test holds a reference as note names and lengths, typed from the print the delta §3.1 names and cited in a comment beside it, parses it and finds 0 differences from the table; (d) `merry-christmas`, and `jingle-bells` if Q-63 picks today's chorus, carry the comment "melody line as sung; no print before 1931; Q-63", and neither uses any arrangement's harmony | `pnpm exec vitest run src/app/audio/tunes.test.ts` |
| AC-FE-02 | Recipes, levels and looping (FR-123, FR-124, NFR-50, A-402): (a) C4 with `race-beat` renders sample for sample what WI-05's C4 recipe renders at 267ef30; (b) each tune renders one buffer of whole bars; (c) the C4 voice is started with `loop = true` for every track; (d) `audio.html` renders each of the six tracks for 2.5 times its buffer length: the second pass equals the first sample for sample, so it repeats from the first bar at the same tempo; (e) per track, bed RMS is −24 to −18 dBFS, master peak ≤ −1 dBFS with the track, the crowd and 4 one-shots at once (NFR-50), and the duck is 6 ± 1 dB within 50 ms; (f) per track, the absolute step from the buffer's last sample to its first is no larger than the largest step between neighbouring samples inside it | `pnpm exec vitest run src/app/audio && pnpm exec playwright test e2e/audio-levels.spec.ts` |
| AC-FE-03 | Audio module (FR-123, FR-125, FR-127, A-412, A-413): (a) `Audio.setTune(track)` does nothing when the ID is unchanged; a new ID renders that track once a context exists; `attach` renders the current track; the module starts at `race-beat`; (b) a C4 started after `setTune('jingle-bells')` plays the Jingle Bells buffer; (c) a C4 `start` entry in the cue log carries `tune` with the track ID, and no other entry carries it; (d) `setTune` while C4 plays does not change the playing buffer; (e) with a tune picked, WI-05's `mute.test.ts` and `visibility.test.ts` cases pass unchanged, so mute, the hidden tab and the catch-up act on the track as on C4 | `pnpm exec vitest run src/app/audio` |
| AC-FE-04 | Session options (FR-121, FR-122): (a) `createOptions().get().tune` is `race-beat`; (b) `set({ tune })` accepts only an ID in `TRACKS` and ignores any other value; (c) while locked it ignores a track, as it ignores a clock; (d) the existing `seam.test.ts` guard still finds no `localStorage`, `sessionStorage`, address or request write under `src/app` | `pnpm exec vitest run src/app/options.test.ts src/app/seam.test.ts` |
| AC-FE-05 | Dropdown (FR-120, FR-126, NFR-56, A-407, A-414): (a) one native `select` with `id="setup-music"`, a `label` "Nhạc cuộc đua" / "Race music" tied by `for`, the six names of §1 in order, after the clock presets and before the names field in tab order; (b) at the end of the clock row if it fits in both languages, otherwise on its own line under the presets; (c) Tab reaches it with a visible focus ring, and ArrowDown and ArrowUp change the pick; (d) changing the language changes the label and names and keeps the pick; (e) the pick survives Race again and New race, and a reload shows "Race beat"; (f) text contrast ≥ 4.5:1; 0 clipped strings in both languages at 1280×720 and 1920×1080, measured on the label and on the `select` sized to its longest option (`scrollWidth ≤ clientWidth` on the closed `select`, plus a screenshot of the open list in each language attached to the run report); (g) styled with the existing tokens only: Be Vietnam Pro, field border and radius tokens, the yellow accent `#FFD23F` only on focus (R-019) | `pnpm exec playwright test e2e/app-setup.spec.ts -g music` |
| AC-FE-06 | INV-1 (BR-20, NFR-53, A-410): (a) over 100 seeds, a 200-runner race at the 30 s preset driven through `createShell`, run with sound off and with track `seed mod 6` and sound on, gives identical places, crossing times, DNF lists and step-position hashes; (b) `seam.test.ts` finds 0 occurrences of the identifiers `TRACKS`, `TrackId`, `setTune` or `.tune` in non-test `.ts` files under `src/engine/` and in `src/app/seed.ts`; (c) `createGame` and `drawSeed` call sites take no argument derived from the options' `tune`; (d) WI-05's audio guard (no `Math.random`, `crypto`, `Date.now` or engine command in `src/app/audio/**`) still passes, `tunes.ts` included | `pnpm exec vitest run src/app/audio/inv1.test.ts src/app/seam.test.ts` |
| AC-FE-07 | Race music in the app (FR-123, FR-125, FR-127, Story 8.2): over the 8-runner race with seed 4602 at the 30 s preset in Chrome, the race WI-05's TC-01 in `e2e/audio-flow.spec.ts` already uses because its final stretch starts before the first crossing, with the same test timeout as that file, and with "We Wish You a Merry Christmas" picked: (a) C4 is logged with `tune: "merry-christmas"` and `start_at − event_at` ≤ 100 ms at GO; (b) at the final stretch C4 stops and C5 starts; (c) the cue IDs and actions logged for C1, C3, C5, C6, C7, C11 and C12 match a run of the same seed with "Race beat" | `pnpm exec playwright test e2e/audio-flow.spec.ts -g music` |
| AC-FE-08 | Budget (NFR-54, R-023): the audio payload, measured as WI-05's AC-FE-06 c measures it, is ≤ 11,837 B gzipped, and `dist/` holds no audio file. The lane records the payload at 267ef30 before its first change, in the envelope | `pnpm build && pnpm exec playwright test e2e/audio-budget.spec.ts` |
| AC-FE-09 | Build and seams (R-015, R-016): (a) `package.json` and `pnpm-lock.yaml` unchanged; (b) `src/app/audio/cues.ts` and `src/app/audio/mixer.ts` unchanged; (c) the whole suite passes | `git diff --exit-code main -- package.json pnpm-lock.yaml src/app/audio/cues.ts src/app/audio/mixer.ts && pnpm install --frozen-lockfile && pnpm typecheck && pnpm test && pnpm build && pnpm e2e` |
| AC-DC-01 | `README.md` section "Sound" gains the race music paragraph the DC row describes; it calls no tune, arrangement or role official, and names no performer or recording | `python3 <technical-writer-agent>/scripts/doc_audit.py README.md && grep -q 'Race music' README.md && test "$(grep -ci official README.md)" = "$(grep -ci unofficial README.md)"` |

**Tasks:**

Build order. Each task commits on its own with its ID on the lane branch (R-021). T-DC-01 runs after G3. New tests are named with a `music` prefix, so they never collide with WI-05's TC names in the same files.

| Task | Lane | AC | Files or area | Proving command |
|---|---|---|---|---|
| T-FE-01 | FE | AC-FE-01 | `src/app/audio/tunes.ts` (track IDs, tempos, note tables), `src/app/audio/tunes.test.ts` (references typed from the cited prints, a note-name parser) | `pnpm exec vitest run src/app/audio/tunes.test.ts` |
| T-FE-02 | FE | AC-FE-02 | `src/app/audio/synth.ts` (C4 by track, cache key with the track, provenance note extended to the tunes), `src/app/audio/harness.ts` (six track beds, the 2.5× repeat render, the seam step), `e2e/audio-levels.spec.ts` | `pnpm exec vitest run src/app/audio && pnpm exec playwright test e2e/audio-levels.spec.ts` |
| T-FE-03 | FE | AC-FE-03 | `src/app/audio/index.ts` (`setTune`, the voice factory closure, `tune` on C4 log entries), new unit cases beside `mute.test.ts` and `visibility.test.ts`; `inv1.test.ts`'s log-field check (line 110) allows `tune` on C4 starts | `pnpm exec vitest run src/app/audio` |
| T-FE-04 | FE | AC-FE-04 | `src/app/options.ts` (`tune` field, validation, lock), `src/app/options.test.ts` | `pnpm exec vitest run src/app/options.test.ts src/app/seam.test.ts` |
| T-FE-05 | FE | AC-FE-05 | `src/app/screens/setup.ts` (the `select`, its label, show and language refresh), `src/app/strings.ts` (`music_label` and six track names in both languages), `src/styles/app.css`, `e2e/app-setup.spec.ts` (`music` cases) | `pnpm exec playwright test e2e/app-setup.spec.ts -g music` |
| T-FE-06 | FE | AC-FE-06 | `src/app/shell.ts` (`setTune(options.get().tune)` before each `update`), `src/app/audio/inv1.test.ts` (the `seed mod 6` run), `src/app/seam.test.ts` (track guard) | `pnpm exec vitest run src/app/audio/inv1.test.ts src/app/seam.test.ts` |
| T-FE-07 | FE | AC-FE-07, AC-FE-08 | `e2e/audio-flow.spec.ts` (`music` cases), `e2e/audio-budget.spec.ts` (the 11,837 B bound) | `pnpm build && pnpm exec playwright test e2e/audio-flow.spec.ts -g music && pnpm exec playwright test e2e/audio-budget.spec.ts` |
| T-FE-08 | FE | AC-FE-09 | the whole suite | `git diff --exit-code main -- package.json pnpm-lock.yaml src/app/audio/cues.ts src/app/audio/mixer.ts && pnpm install --frozen-lockfile && pnpm typecheck && pnpm test && pnpm build && pnpm e2e` |
| T-DC-01 | DC | AC-DC-01 | `README.md` section "Sound" | `python3 <technical-writer-agent>/scripts/doc_audit.py README.md && grep -q 'Race music' README.md` |

## 6. Data delta

**Migration intent:** not applicable: nothing is persisted. The session options gain one in-memory field, and the cue log gains one optional field.

```dbml
// In memory only (R-016); no table is stored.
Table RuleOptions {
  clockSeconds int [note: 'existing; one of PRESETS']
  showRules bool [note: 'existing']
  tune varchar [note: 'new; a track ID, one of TRACKS; default race-beat']
}

Table CueLogEntry {
  seq int
  cue varchar
  tune varchar [null, note: 'new; track ID on C4 start entries only']
}
```

### Process delta

not applicable

## 7. API sketch

Module interfaces inside the app; no HTTP API. The code name `tune` holds a track ID, `race-beat` included.

| Method | Path | Request | Response | Errors |
|---|---|---|---|---|
| `TRACKS` | `src/app/audio/tunes.ts` | - | `readonly TrackId[]`, in §1's order | - |
| `Audio.setTune` | `src/app/audio/index.ts` | `(tune: TrackId)` | `void`; idempotent | logged, never thrown into the shell (A-315) |
| `options.set` | `src/app/options.ts` | `{ tune?: TrackId }` with the existing fields | `void` | a value not in `TRACKS`, or any change while locked, is ignored |

`createAudio` keeps its WI-05 signature.

## 8. UI states

| Screen or component | Loading | Empty | Error | Success |
|---|---|---|---|---|
| Setup: "Nhạc cuộc đua" / "Race music" dropdown | shown with the session pick while the roster loads, like the clock presets | not applicable: the list is fixed at six tracks | not applicable: a value outside the list cannot be set | the pick shows; it plays as C4 at the next GO |

## 9. Test cases

Figures are those of the AC each case covers.

TC-01 covers: AC-FE-01

```gherkin
Scenario: Note tables match their public-domain prints
  Given the reference for each cited melody typed as note names from its print
  When the test parses each reference and reads the tune's note table
  Then there are 0 differences
```

TC-02 covers: AC-FE-02

```gherkin
Scenario: Each track loops cleanly and meets the bed levels
  Given audio.html rendering each of the six tracks for 2.5 buffer lengths
  Then the second pass equals the first
  And levels, duck and seam meet AC-FE-02
```

TC-03 covers: AC-FE-03

```gherkin
Scenario: The picked track plays as C4 and is fixed once playing
  Given an audio module on a fake sink with "jingle-bells" set
  When C4 starts
  Then the Jingle Bells buffer plays and the log entry carries tune "jingle-bells"
  When setTune("deck-the-halls") is called while C4 plays
  Then the playing buffer does not change
```

TC-04 covers: AC-FE-04

```gherkin
Scenario: The pick lives in the session options only
  Given fresh options
  Then tune is "race-beat"
  When set is called with tune "not-a-track"
  Then tune is still "race-beat"
  When the options are locked and set is called with tune "jingle-bells"
  Then tune is still "race-beat"
```

TC-05 covers: AC-FE-05

```gherkin
Scenario: The dropdown on the setup screen
  Given the setup screen in English at 1280x720
  Then "Race music" lists the six tracks in order with "Race beat" selected
  When the host tabs to it and presses ArrowDown
  Then "We Wish You a Merry Christmas" is picked and the focus ring shows
  When the host picks "Jingle Bells" and switches to Vietnamese
  Then the label reads "Nhạc cuộc đua" and the pick reads "Chuông ngân vang"
  And nothing is clipped at 1280x720 or 1920x1080 in either language
  When the host runs a race, presses Race again, then New race
  Then "Chuông ngân vang" is still picked
  When the page reloads
  Then "Nhịp đua" is picked
```

TC-06 covers: AC-FE-06

```gherkin
Scenario: The pick never changes the race
  Given 100 seeds
  When each seed runs with sound off and with track seed mod 6 and sound on
  Then the races are identical
  And no engine file or seed.ts names the track
```

TC-07 covers: AC-FE-07

```gherkin
Scenario: The picked tune replaces the race beat only
  Given the 8-runner race with seed 4602 at the 30 s preset (AC-FE-07)
  And "We Wish You a Merry Christmas" is picked and sound is on
  When GO shows
  Then C4 is logged with tune "merry-christmas" within 100 ms of the GO frame
  And at the final stretch C4 stops and C5 starts
  And every other cue is logged as with "Race beat"
```

TC-08 covers: AC-FE-08

```gherkin
Scenario: The tunes stay inside the byte budget
  Given a production build
  Then the audio payload is at most 11,837 bytes gzipped
  And dist/ holds no audio file
```

TC-09 covers: AC-FE-09, AC-DC-01

```gherkin
Scenario: Nothing else moved
  Then package.json, pnpm-lock.yaml, cues.ts and mixer.ts are unchanged
  And typecheck, unit tests, build and e2e pass
  And the README's Sound section describes the race music and calls nothing official
```

## 10. Risks and irreversible steps

| Risk | Likelihood | Impact | Mitigation | Owner |
|---|---|---|---|---|
| On the 30 s clock the race music plays about 17 s, 8 to 11 bars, so a loop longer than 17 s does not finish once (RK-31) | certain at 30 s | the room barely hears the pick | accepted by Virgo's answer 2 (C5 stays) if he confirms decision 8; the README says so; the tune always starts at its first bar, so its opening is heard | Virgo |
| The five tunes exceed the 8 KB budget, which is unmeasured until the build (A-405) | low | AC-FE-08 fails | the lane records the payload after T-FE-02; if over, shorten the looped sections to 8 bars before dropping a tune; a NEEDS-DECISION if still over | FE lane |
| A synthesised carol sounds cheap or off-key in the room (RK-30) | medium | the room hears a toy tune | AC-FE-01 checks the notes; Task 8.a at launch | Virgo at launch |
| A note table is typed from a modern arrangement (RK-32) | low | someone else's arrangement ships | each reference names a print before 1931; RV-fe compares 8 bars per tune with it; Q-63 covers the one tune without one | FE lane, RV-fe |
| The track changes while C4 plays, so the music jumps | low | an audible jump | the options lock (FR-122) and AC-FE-03 d | FE lane, RV |
| After a hidden spell `reconcile` starts C4 afresh and reads a track other than the race's | low | the wrong tune after a hidden tab | the track is read only when C4 starts and is fixed by the lock for the race; AC-FE-03 e | FE lane, RV |

**Irreversible steps needing human approval:** none in the build: nothing is downloaded, installed or migrated. G0 and G4 are Virgo's, and every commit beyond the lane branch, and every push, waits for his word (R-006, R-021).

**Trunk paths:** `src/app/audio/index.ts`, `src/app/shell.ts`, `src/app/options.ts`

### Rollout

**Flag:** none: the repository has no flag client. The default track is "Race beat", so the app sounds as WI-05 shipped it until a host picks a tune
**Kill switch:** at an event, pick "Race beat" in the dropdown (it takes effect at the next GO) or mute; otherwise revert the merge commit, `pnpm build` and push to `gh-pages` by the README's rollback step, a few minutes
**Exposure steps:** production build on this Mac (`vite preview`) → Chrome at 1280×720 and 1920×1080 → deploy → one rehearsal race per tune on the event laptop through the room's speakers (Task 8.a) → the first event
**Launch checks:**
- Task 8.a: Virgo hears each of the five tunes at room volume and keeps, drops or renames each (RK-30). A drop or rename is a one-line change to `tunes.ts` and `strings.ts`, shipped as a small follow-up work item with its own Brief, never edited in place on the deployed site
- WI-05's rehearsal race repeated with a tune picked: no clipping heard, C5 takes over at the final stretch
- the DRV-03 byte budget on the deployed build
**Flag cleanup:** n/a

## 11. Traceability

| Source (BA / DRV) | AC | TC |
|---|---|---|
| delta §3.1, NFR-52, DRV-04 | AC-FE-01 | TC-01 |
| FR-123, FR-124, NFR-50, DRV-06 | AC-FE-02 | TC-02 |
| FR-123, FR-125, FR-127 | AC-FE-03 | TC-03 |
| FR-121, FR-122 | AC-FE-04 | TC-04 |
| FR-120, FR-126, NFR-56, DRV-02 | AC-FE-05 | TC-05 |
| BR-20, NFR-53, DRV-01 | AC-FE-06 | TC-06 |
| FR-123, FR-125, FR-127, DRV-06 | AC-FE-07 | TC-07 |
| NFR-54, DRV-03 | AC-FE-08 | TC-08 |
| R-015, R-016, DRV-05 | AC-FE-09 | TC-09 |
| Stories 8.1, 8.2 (README) | AC-DC-01 | TC-09 |

## 12. Open questions and assumptions

**Terms.** Track: one entry of the dropdown. Tune: one of the five public-domain melodies (every track but "Race beat"); in code the field `tune` holds any track ID. C4: WI-05's race music cue, from GO to the final stretch. C5: the final-stretch music. INV-1: the race is identical whatever the sound does.

1. Accept the requirements v8 delta at P2 (blocking, answered: yes, Virgo 2026-12-16).
2. Accept this Brief at G0 (blocking, answered: yes, Virgo 2026-12-16).
3. Q-60, the default track (non-blocking). Recommended: "Race beat", today's music. Pick "We Wish You a Merry Christmas" instead if December events should sound festive without anyone touching the dropdown. **Answered: as recommended** (Virgo 2026-12-16).
4. Q-61, the six tracks of §1 (non-blocking). Recommended: yes. You named "Merry Christmas" and "Jingle Bells"; the BA added Deck the Halls, and William Tell and the Mountain King as race themes for the rest of the year. Drop any you don't want. **Answered: as recommended** (Virgo 2026-12-16).
5. Q-62, the Vietnamese names in §1 (non-blocking). Recommended: use them and correct any that read wrong. Only "Chuông ngân vang" is a common title; the rest are translations. **Answered: as recommended** (Virgo 2026-12-16).
6. Q-63, keep two melodies that have no print before 1931, melody line only (non-blocking). The first is "We Wish You a Merry Christmas": its first known print is Warrell's 1935 arrangement, which may still be protected in the US, and a 2017 University of Bristol search found it in no earlier collection. The second is today's Jingle Bells chorus, in use by 1898 but found in no print. Recommended: keep both, without any arrangement's harmony. This is not legal advice. **Answered: as recommended** (Virgo 2026-12-16).
7. Q-64, no design step for one dropdown in the existing style (non-blocking). Recommended: yes; AC-FE-05 checks fit, focus, contrast and tokens. **Answered: as recommended** (Virgo 2026-12-16).
8. RK-31 (non-blocking): on the 30 s clock the race music plays 8 to 11 bars before C5. Recommended: accept, since your answer 2 keeps C5. **Answered: as recommended** (Virgo 2026-12-16).
9. Accept these assumptions (non-blocking). Answered: accepted as recommended (Virgo 2026-12-16).

| ID | Assumption |
|---|---|
| A-401 | "Persists between races" means within one page load; a reload starts at the default (R-016) |
| A-402 | The track plays for as long as C4 would, looping, never cut to fit or sped up |
| A-403 | Each tune loops one section of whole bars, at least 8 and at most 24 s, at a fixed 110 to 160 bpm; Jingle Bells loops its chorus; the Mountain King without its accelerando |
| A-404 | Jingle Bells loops today's chorus if Q-63 is accepted, otherwise the 1857 chorus typed from the print |
| A-405 | 8 KB gzipped holds the five tunes; unmeasured until the build |
| A-407 | The dropdown is one native `select` in the existing tokens |
| A-408 | A tune is the melody over a kick and bass in the C4 style, not a solo carol |
| A-409 | The Vietnamese names are the BA's (Q-62) |
| A-410 | INV-1 runs each seed with sound off and with track `seed mod 6` |
| A-411 | Note references are typed as note names from the print; RV-fe spot-checks 8 bars per tune |
| A-412 | The cue log gains an optional `tune` ID on C4 starts only |
| A-413 | `Audio.setTune`, idempotent, called by `startApp` before each `update`; `createAudio` unchanged |
| A-414 | The dropdown sits at the end of the clock row if it fits in both languages, otherwise on its own line under the presets |

### Implementation FAQ

| Q | Question | Answer | Status |
|---|---|---|---|
| Q-01 | What happens to dependants when a track is deleted? | Nothing is stored, so only the list changes. If a later version removes a track, `options.set` ignores the old ID and the session keeps its pick or the default | answered |
| Q-02 | What if the host picks a track before the audio chunk has loaded or before the first gesture? | The module starts at `race-beat`; `startApp` calls `setTune(options.get().tune)` before every `update`, so the pick reaches the module at the first sync after it loads, and `attach` renders the current track at unlock (A-413) | answered |
| Q-03 | Who may change it outside the main role? | Only the host, on the setup screen; there is one role and no server | answered |
| Q-04 | The host unmutes mid-race: does the tune start over? | No. WI-05 keeps the beds running under a muted master, so unmuting brings the tune back where it is, as with C4 today | answered |
| Q-05 | The tab was hidden mid-race: what plays on return? | What WI-05's `reconcile` plays for C4 today: a C4 that was playing resumes where it paused; C4 is started afresh only in Racing before the final stretch when no music bed is playing; C5 plays in FinalStretch and Finishing. A fresh start reads the race's track, fixed by the lock | answered |
| Q-06 | Where does a tune's loop start and end? | On bar lines of the section A-403 names; the buffer is a whole number of bars, and its first and last notes are shaped so the seam meets AC-FE-02 f | answered |
| Q-07 | Is a track's display name ever in the cue log, `window.__audioState` or the DOM outside the dropdown? | Only the ID is in the log (A-412); `__audioState` is unchanged; names appear only as the select's option text, set by `textContent` (R-016) | answered |
| Q-08 | Does "Race again" let the host change the track? | No: Race again goes to the start line (`shell.ts` `raceAgain`, `atStartLine`), not to setup. New race returns to setup, where the dropdown is unlocked | answered |
| Q-09 | When is a tune rendered, and how much memory does it hold? | In the first `update` after `setTune` sees a new ID, which is a setup-screen sync, never the GO frame; at unlock for a pick made earlier. The cache keeps `race-beat` and the current track only, and drops the previous track's buffer. A 24 s loop at 48 kHz mono is about 4.6 MB of samples. The lane reports the render time in its envelope; it is not gated | answered |
| Q-10 | What does the lane type `merry-christmas` and the modern Jingle Bells chorus from? | From the melody as commonly sung, the melody line only. It never opens Warrell's score or any arrangement, and it says so in the comment of AC-FE-01 d. Task 8.a checks the result by ear | answered |
