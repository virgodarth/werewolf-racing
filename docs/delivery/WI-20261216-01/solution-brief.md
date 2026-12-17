# SB-WI-20261216-01-v2: Solution brief

## 1. Header

**Changes in version 2** (v1 was accepted by Virgo on 2026-12-16 and is kept as `solution-brief.v1.md`): Virgo asked to "use this audio as one option audio when racing". A seventh track, "North Pole GP", plays his own music file `public/music/north-pole-gp.mp3`, fetched only when picked (requirements §11, FR-128 to FR-134, NFR-57 to NFR-60, BR-23). This needs R-023 superseded by the proposed R-024. New: AC-FE-10 to AC-FE-12, T-FE-09 to T-FE-12. Changed: §1 one line and Targets, §2 Goal, DRV-01 to DRV-03, AC-FE-01 a, AC-FE-04 b, AC-FE-05 a, AC-FE-06 a, AC-FE-08, AC-FE-09, AC-DC-01, T-FE-06 to T-FE-08, TC-02, TC-05, TC-06, TC-08, the QA row, §8, §10, §11, §12. T-FE-01 to T-FE-06 stand as in v1, except that T-FE-12 extends T-FE-06's INV-1 run to `seed mod 7` and the failing-fetch seeds, and T-FE-11 adds the seventh name to T-FE-05's strings; T-FE-07 and T-FE-08 are paused until v2 is accepted.

**In one line:** the host picks the race music by name from a dropdown on the setup screen. The picked track plays in place of today's race beat (cue C4) from GO until the final stretch. Six tracks are synthesised in code like every other cue; the seventh, Virgo's "North Pole GP", is his own music file, fetched only when picked. Nothing else about sound or the race changes (ADR-008).

**The seven tracks** (delta §3.1 and §11; Virgo named "Merry Christmas" and "Jingle Bells"; the BA added Deck the Halls and the two classical themes, Q-61):

| ID | English | Vietnamese (proposed, Q-62) | Basis |
|---|---|---|---|
| `race-beat` | Race beat | Nhịp đua | today's C4, original to this project; the default (Q-60) |
| `merry-christmas` | We Wish You a Merry Christmas | Chúc mừng Giáng sinh | traditional carol; no print before Warrell 1935 (Q-63) |
| `jingle-bells` | Jingle Bells | Chuông ngân vang | Pierpont, Boston, 1857; today's chorus in use by 1898, no print found (Q-63) |
| `deck-the-halls` | Deck the Halls | Trang hoàng nhà cửa | Welsh "Nos Galan", printed 1784 or 1794; BA's addition |
| `william-tell` | William Tell Overture (finale) | Khúc dạo đầu William Tell (phần cuối) | Rossini, 1829; BA's addition |
| `mountain-king` | In the Hall of the Mountain King | Trong cung điện vua núi | Grieg, 1875; BA's addition |
| `north-pole-gp` | North Pole GP | North Pole GP (recommended, Q-80; "Giải đua Bắc Cực" if translated) | Virgo's own track, made or commissioned by him; a music file fetched only when picked (v2) |

**Decisions for Virgo before G0 of v2** (§12):

- Blocking: **1** accept requirements amendment 1 (delta §11) at P2; **2** approve rule R-024, which supersedes R-023 (`docs/steering/governance/R-023-amendment-proposal.md`); **3** accept this Brief v2 at G0.
- Non-blocking, each with a recommended answer: **4** Q-80, the Vietnamese name; **5** Q-81, a credit line; **6** Q-82, its place in the list; **7** Q-83, the default stays "Race beat"; **8** Q-84, fall back to "Race beat" if the file isn't loaded at Start; **9** A-450 to A-454; **10** how the three unchecked note references get checked (needed before G4, not G0); **11** the 90 s bound for the INV-1 suite.

**Risk tier:** trunk (it edits the audio module every cue passes through (`src/app/audio/index.ts`), the app shell (`src/app/shell.ts`), the session options every screen reads (`src/app/options.ts`) and the project's request guard (`src/app/seam.test.ts`); undone by a revert; four trunk paths in §10)
**Why no flag:** the repository has no flag client. The default track is today's race beat, so until a host picks a tune the app sounds exactly as WI-05 shipped it.
**Scope:** Epic-8, Stories 8.1, 8.2 and 8.3 of the requirements v8 delta and its amendment 1. Not C5, C11 or any other cue (NG-32), not a preview (NG-31), not phone layouts (parked with WI-05's phone half).
**Targets:** the race is unchanged by the pick over 100 seeds (0 differences); C4 starts ≤ 100 ms after GO with any track; the audio code stays ≤ 12,861 B gzipped and no music byte loads before a pick; 0 note differences against the cited prints. Drivers in §4.
**Brief:** SB-WI-20261216-01-v2
**Work item:** WI-20261216-01
**Type:** feature
**Version:** 2
**Status:** accepted
**Accepted:** v2 by Virgo on 2026-12-16, "Accept as recommended", typed in the WI-20261216-01 session; decisions 1 to 11 as recommended
**History:** v1 accepted by Virgo on 2026-12-16 ("Accept as recommended"; `solution-brief.v1.md`)
**Readiness:** RR-WI-20261216-01-r1 (READY-WITH-ASSUMPTIONS); RR-r1 predates the file track; the v2 items are carried by A-450 to A-454 (§12 table) and FAQ Q-11 to Q-17
**ADR:** ADR-008 (proposed: OPT-1, the track as a parameter of the C4 recipe; amends ADR-006)
**Analysis record:** AR-WI-20261216-01, kept in ADR-008 section "Evaluation" (no separate file, as ADR-006 and ADR-007)
**Date:** 2026-12-16
**Source:** `docs/discovery/werewolf-chase/wi-20261216-01/requirements-delta.md` (v8 delta: version 1 accepted, amendment 1 proposed), backlog items Epic-8, Story 8.1, Story 8.2, Story 8.3 (amendment 1, proposed)

## 2. Goal

The host can pick the race music by name before Start, and the room hears that track as the race music, with the race itself unchanged. **Done when:** AC-FE-01 to AC-FE-12 and AC-DC-01 are met on the merged head and Virgo approves G4. Task 8.a, the listening check, is a launch row (§10), not part of done.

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

`race-beat` renders WI-05's C4 recipe unchanged. A tune renders its melody over a kick and bass in the C4 style (A-408), levelled to −21 dBFS RMS, as one buffer of whole bars that the mixer loops. The synth cache key gains the track, and the cue log records the track ID on C4 starts (FR-127). "North Pole GP" is a file track: `tunes.ts` lists its path, its fixed gain and loop points (measured at build, T-FE-09), and Virgo's approval. Picking it makes the audio module fetch the file once and decode it with the context's `decodeAudioData`. C4 then plays the decoded buffer through the same voice factory, looped, and a not-yet-decoded or failed file falls back to `race-beat` for that race (Q-84). `createAudio` keeps its signature: the module starts at `race-beat`, and `startApp` calls `setTune(options.get().tune)` before every `update`, so a pick made before the audio chunk loads still reaches it.

## 4. Drivers

As ADR-008.

| ID | Scenario | Measure |
|---|---|---|
| DRV-01 | INV-1 over 100 seeded 200-runner races, sound off and track `seed mod 7` with sound on (NFR-53, BR-20) | 0 differences; 0 track references in the engine or `drawSeed` |
| DRV-02 | Pick a track, run a race (FR-120 to FR-127) | Stories 8.1, 8.2 and 8.3 pass |
| DRV-03 | `pnpm build` and a page load (NFR-54, NFR-57, R-024) | audio code ≤ 12,861 B gzipped (3,645 B at ac1c465, plus 8 KB for the tunes and an estimated 1 KB for the loader; the tunes chunk that `options.ts` now loads with the app counts); `dist/` holds exactly one audio file, `music/north-pole-gp.mp3`, ≤ 4 MB; 0 requests to `music/` before a pick |
| DRV-04 | Rights (delta §3.1) | every melody with a print before 1931 typed from it; the carol and today's Jingle Bells chorus rest on Q-63; 0 arrangements copied |
| DRV-05 | Change radius | `cues.ts` and `mixer.ts` unchanged |
| DRV-06 | Testable on this Mac (NFR-50, NFR-52, WI-05 NFR-27) | levels and seams in the offline render; 0 note differences; C4 ≤ 100 ms after GO |

## 5. Lane split

| Lane | Skill | Scope in this WI | Acceptance criteria | Depends on | Artifacts expected |
|---|---|---|---|---|---|
| DB | dba-agent | not applicable: no database; the pick lives in memory only (R-016) | - | - | - |
| WF | camunda-senior-agent | not applicable: no process engine | - | - | - |
| BE | backend-principal-agent | not applicable: no server; a static site | - | - | - |
| FE | nextjs-principal-agent, the TypeScript lane as in WI-01 to WI-05 (A-46) | new `src/app/audio/tunes.ts` and `tunes.test.ts`; `src/app/audio/synth.ts`, `index.ts`, `harness.ts` and their tests; `src/app/options.ts` and its test; `src/app/screens/setup.ts`; `src/app/strings.ts`; `src/styles/app.css`; `src/app/shell.ts`; `src/app/audio/inv1.test.ts`; `src/app/seam.test.ts`; `e2e/app-setup.spec.ts`, `e2e/audio-flow.spec.ts`, `e2e/audio-levels.spec.ts`, `e2e/audio-budget.spec.ts`; v2: new `e2e/audio-file.spec.ts`, `src/app/context.ts`; `public/music/north-pole-gp.mp3` is copied in by Virgo and never edited by the lane | AC-FE-01 to AC-FE-12 | G0 | code, tests, audit report |
| MO | mobile-principal-agent | not applicable: no native app; phone layouts are parked with WI-05's phone half | - | - | - |
| RV | nextjs-reviewer-agent (RV-fe) + engineering:code-review (RV-cr) | the diff with break-it passes (trunk): the track reaching the engine or `drawSeed`; a track change mid-race; a pick before the audio chunk or the unlock; a value not in the track list; C5, C11 or a one-shot sounding different with a tune picked; a click at the loop seam; a display name in the cue log; v2: a music request at page load or for another track, a request carrying any name, a download that delays GO, two decoded files held at once, a file not listed with Virgo's approval. RV-fe also checks the first 8 bars of each cited melody against its print (A-411) | each reviewer PASS; no open S1 or S2; at least three `break-it:` rows per code reviewer | FE | one review envelope per reviewer |
| QA | qa-manual-agent (case design), then playwright-qa-agent (execution) | in Chrome on the production build served by `vite preview` on this Mac, at 1280×720 and 1920×1080: TC-02, TC-05, TC-07, TC-08. As unit runs (`pnpm exec vitest run …`) on the same head: TC-01, TC-03, TC-04, TC-06. TC-09 is the whole suite. v2: TC-12 in Chrome as above; TC-11 on `audio.html` in Chrome; TC-10 as a unit run | all TC pass | G3 | test cases, run report, JUnit, traces |
| DC | technical-writer-agent | `README.md` section "Sound": the race music dropdown, the seven tracks with their basis (the six synthesised ones and Virgo's own "North Pole GP", with the credit he chooses, Q-81), that the file loads only when picked and falls back to "Race beat" if not loaded, that the pick lasts for the session only, and that on the 30 s clock the race music plays 8 to 11 bars before the final stretch | AC-DC-01 | G3 | doc diff, doc_audit report |

**Acceptance criteria:**

| AC | Statement | Check |
|---|---|---|
| AC-FE-01 | Tracks and notes (delta §3.1, NFR-52, A-403, A-404, A-411): (a) `TRACKS` lists the seven IDs of §1 in that order; `north-pole-gp` is a file track with its path, fixed gain, loop points and an approval note naming Virgo and the date; (b) each of the five tunes has a tempo from 110 to 160 bpm and a note table of a whole number of bars, at least 8 and at most 24 s long; (c) for `deck-the-halls`, `william-tell`, `mountain-king`, and `jingle-bells` if Q-63 picks the 1857 chorus, the test holds a reference as note names and lengths, typed from the print the delta §3.1 names and cited in a comment beside it, parses it and finds 0 differences from the table; (d) `merry-christmas`, and `jingle-bells` if Q-63 picks today's chorus, carry the comment "melody line as sung; no print before 1931; Q-63", and neither uses any arrangement's harmony | `pnpm exec vitest run src/app/audio/tunes.test.ts` |
| AC-FE-02 | Recipes, levels and looping (FR-123, FR-124, NFR-50, A-402): (a) C4 with `race-beat` renders sample for sample what WI-05's C4 recipe renders at 267ef30; (b) each tune renders one buffer of whole bars; (c) the C4 voice is started with `loop = true` for every track; (d) `audio.html` renders each of the six tracks for 2.5 times its buffer length: the second pass equals the first sample for sample, so it repeats from the first bar at the same tempo; (e) per track, bed RMS is −24 to −18 dBFS, master peak ≤ −1 dBFS with the track, the crowd and 4 one-shots at once (NFR-50), and the duck is 6 ± 1 dB within 50 ms; (f) per track, the absolute step from the buffer's last sample to its first is no larger than the largest step between neighbouring samples inside it | `pnpm exec vitest run src/app/audio && pnpm exec playwright test e2e/audio-levels.spec.ts` |
| AC-FE-03 | Audio module (FR-123, FR-125, FR-127, A-412, A-413): (a) `Audio.setTune(track)` does nothing when the ID is unchanged; a new ID renders that track once a context exists; `attach` renders the current track; the module starts at `race-beat`; (b) a C4 started after `setTune('jingle-bells')` plays the Jingle Bells buffer; (c) a C4 `start` entry in the cue log carries `tune` with the track ID, and no other entry carries it; (d) `setTune` while C4 plays does not change the playing buffer; (e) with a tune picked, WI-05's `mute.test.ts` and `visibility.test.ts` cases pass unchanged, so mute, the hidden tab and the catch-up act on the track as on C4 | `pnpm exec vitest run src/app/audio` |
| AC-FE-04 | Session options (FR-121, FR-122): (a) `createOptions().get().tune` is `race-beat`; (b) `set({ tune })` accepts only an ID in `TRACKS` (seven in v2) and ignores any other value; (c) while locked it ignores a track, as it ignores a clock; (d) the existing `seam.test.ts` guard still finds no `localStorage`, `sessionStorage`, address or request write under `src/app` | `pnpm exec vitest run src/app/options.test.ts src/app/seam.test.ts` |
| AC-FE-05 | Dropdown (FR-120, FR-126, NFR-56, A-407, A-414): (a) one native `select` with `id="setup-music"`, a `label` "Nhạc cuộc đua" / "Race music" tied by `for`, the names of §1 in order (seven in v2), after the clock presets and before the names field in tab order; (b) at the end of the clock row if it fits in both languages, otherwise on its own line under the presets; (c) Tab reaches it with a visible focus ring, and ArrowDown and ArrowUp change the pick; (d) changing the language changes the label and names and keeps the pick; (e) the pick survives Race again and New race, and a reload shows "Race beat"; (f) text contrast ≥ 4.5:1; 0 clipped strings in both languages at 1280×720 and 1920×1080, measured on the label and on the `select` sized to its longest option (`scrollWidth ≤ clientWidth` on the closed `select`, plus a screenshot of the open list in each language attached to the run report); (g) styled with the existing tokens only: Be Vietnam Pro, field border and radius tokens, the yellow accent `#FFD23F` only on focus (R-019) | `pnpm exec playwright test e2e/app-setup.spec.ts -g music` |
| AC-FE-06 | INV-1 (BR-20, NFR-53, A-410): (a) over 100 seeds, a 200-runner race at the 30 s preset driven through `createShell`, run with sound off and with track `seed mod 7` and sound on (v2), plus 10 seeds with `north-pole-gp` picked and its fetch failing, the suite finishing in ≤ 90 s on the reference Mac (ruling on A-312's 60 s line; FE-1 measured 62.0 s for v1's 500 races), gives identical places, crossing times, DNF lists and step-position hashes; (b) `seam.test.ts` finds 0 occurrences of the identifiers `TRACKS`, `TrackId`, `setTune` or `.tune` in non-test `.ts` files under `src/engine/` and in `src/app/seed.ts`; (c) `createGame` and `drawSeed` call sites take no argument derived from the options' `tune`; (d) WI-05's audio guard (no `Math.random`, `crypto`, `Date.now` or engine command in `src/app/audio/**`) still passes, `tunes.ts` included | `pnpm exec vitest run src/app/audio/inv1.test.ts src/app/seam.test.ts` |
| AC-FE-07 | Race music in the app (FR-123, FR-125, FR-127, Story 8.2): over the 8-runner race with seed 4602 at the 30 s preset in Chrome, the race WI-05's TC-01 in `e2e/audio-flow.spec.ts` already uses because its final stretch starts before the first crossing, with the same test timeout as that file, and with "We Wish You a Merry Christmas" picked: (a) C4 is logged with `tune: "merry-christmas"` and `start_at − event_at` ≤ 100 ms at GO; (b) at the final stretch C4 stops and C5 starts; (c) the cue IDs and actions logged for C1, C3, C5, C6, C7, C11 and C12 match a run of the same seed with "Race beat" | `pnpm exec playwright test e2e/audio-flow.spec.ts -g music` |
| AC-FE-08 | Budget (NFR-54, NFR-57, R-024; v2): (a) the audio code, measured as WI-05's AC-FE-06 c measures it but excluding `.mp3` files, is ≤ 12,861 B gzipped, counting the dynamic audio entry, its chunks and the tunes chunk that `options.ts` loads with the app (FE-1 measured 4,700 B for v1); (b) `dist/` holds exactly one audio file, `music/north-pole-gp.mp3`, ≤ 4 MB; (c) in Chrome, from page load to GO with `race-beat` picked, no request to `music/` is made. The lane records the code payload at 267ef30 before its first change | `pnpm build && pnpm exec playwright test e2e/audio-budget.spec.ts` |
| AC-FE-09 | Build and seams (R-015, R-016, R-024; v2): (a) `package.json` and `pnpm-lock.yaml` unchanged; (b) `src/app/audio/cues.ts` and `src/app/audio/mixer.ts` unchanged; (c) `seam.test.ts`'s request guard allows `fetch(` in `src/app/registry.ts` and in one audio-module file only, and that call's URL is built from the track's fixed path under `music/` with no other input; a guard test fails if a file under `public/music/` is not listed in `TRACKS` with an approval note; (d) the whole suite passes | `git diff --exit-code main -- package.json pnpm-lock.yaml src/app/audio/cues.ts src/app/audio/mixer.ts && pnpm install --frozen-lockfile && pnpm typecheck && pnpm test && pnpm build && pnpm e2e` |
| AC-FE-10 | File track in the audio module (FR-129 to FR-134, BR-23, Q-84): (a) `setTune('north-pole-gp')` fetches the file once per pick and decodes it; no other track fetches anything; (b) `trackStatus` reports `loading`, then `ready` or `failed`, and calls `onTrackStatus` on each change; the setup screen does not wait for it (AC-FE-12 b); (c) the track C4 plays is fixed when the race's first C4 starts: if the file is `ready` then, the race plays the decoded file at its fixed gain, looped between its loop points, including every restart after a hidden tab; if not, the race plays `race-beat` throughout, even if the file becomes `ready` mid-race, and that C4 entry carries `tune: "race-beat"` and `fallback_from: "north-pole-gp"`; (d) `setTune` stays idempotent: after a failed fetch or decode, a `setTune` of another track followed by `setTune('north-pole-gp')` fetches again; (e) picking another track releases the decoded file; a fetch or decode still running for a track that is no longer picked is aborted or its result discarded, so a decoded file is held only while its track is picked; picking the file track again while its fetch is still running reuses that fetch, never a second one; (f) mute, the hidden tab and C5 act on it as on C4 (AC-FE-03 e cases with the file track on a fake sink) | `pnpm exec vitest run src/app/audio` |
| AC-FE-11 | File levels and loop (NFR-58, FR-132, FR-133, A-451): T-FE-09's measurement of the copied file (length, channels, sample rate, RMS, peak, the first and last samples above −60 dBFS) is written to `spike/north-pole-gp.md`; with the stored gain, `audio.html` renders the file bed: RMS −24 to −18 dBFS, master peak ≤ −1 dBFS in the busiest permitted mix, duck 6 ± 1 dB within 50 ms, and the step across the loop seam no larger than the largest step inside the loop; the lane may apply a 10 ms fade at both loop ends of the decoded buffer (never to the file) to meet it, and records it in the spike note | `pnpm exec playwright test e2e/audio-levels.spec.ts` |
| AC-FE-12 | File track in the app (FR-128 to FR-131, NFR-57, NFR-60, Story 8.3): (a) the dropdown lists "North Pole GP" seventh; (b) picking it shows "Đang tải nhạc…" / "Loading music…" within 100 ms, set by the setup screen itself on the pick, whether or not the audio module has loaded; one request to `music/north-pole-gp.mp3` is made once the module is loaded; the status clears when `onTrackStatus` reports `ready`, turns to the failure text on `failed`, and turns to the failure text too if the audio module failed to import or no audio context could be made (`startApp` sets `musicStatus` to `failed` then); picking a synthesised track clears it; the status line is a polite live region (`role="status"`); (c) with that request aborted (`page.route`), the status reads "Không tải được nhạc, sẽ phát Nhịp đua. Chọn lại để thử lại." / "Couldn't load the music; Race beat will play. Pick it again to retry.", and the seed 4602 race at 30 s logs C4 on time with `tune: "race-beat"`, `fallback_from: "north-pole-gp"` and the same places as with "Race beat"; (d) with the file decoded, C4 is logged with `tune: "north-pole-gp"` ≤ 100 ms after GO and C5 replaces it at the final stretch; (e) the request carries no query string and no body | `pnpm exec playwright test e2e/audio-file.spec.ts` |
| AC-DC-01 | `README.md` section "Sound" gains the race music paragraph the DC row describes; it calls no tune, arrangement or role official, and names no performer or recording, except the credit Virgo gives for his own track (Q-81) | `python3 <technical-writer-agent>/scripts/doc_audit.py README.md && grep -q 'Race music' README.md && test "$(grep -ci official README.md)" = "$(grep -ci unofficial README.md)"` |

**Tasks:**

Build order: T-FE-01 to T-FE-06 (v1, unchanged), then T-FE-09 to T-FE-12, then T-FE-07 and T-FE-08. Each task commits on its own with its ID on the lane branch (R-021). T-DC-01 runs after G3. New tests are named with a `music` prefix, so they never collide with WI-05's TC names in the same files.

| Task | Lane | AC | Files or area | Proving command |
|---|---|---|---|---|
| T-FE-01 | FE | AC-FE-01 | `src/app/audio/tunes.ts` (track IDs, tempos, note tables), `src/app/audio/tunes.test.ts` (references typed from the cited prints, a note-name parser) | `pnpm exec vitest run src/app/audio/tunes.test.ts` |
| T-FE-02 | FE | AC-FE-02 | `src/app/audio/synth.ts` (C4 by track, cache key with the track, provenance note extended to the tunes), `src/app/audio/harness.ts` (six track beds, the 2.5× repeat render, the seam step), `e2e/audio-levels.spec.ts` | `pnpm exec vitest run src/app/audio && pnpm exec playwright test e2e/audio-levels.spec.ts` |
| T-FE-03 | FE | AC-FE-03 | `src/app/audio/index.ts` (`setTune`, the voice factory closure, `tune` on C4 log entries), new unit cases beside `mute.test.ts` and `visibility.test.ts`; `inv1.test.ts`'s log-field check (line 110) allows `tune` on C4 starts | `pnpm exec vitest run src/app/audio` |
| T-FE-04 | FE | AC-FE-04 | `src/app/options.ts` (`tune` field, validation, lock), `src/app/options.test.ts` | `pnpm exec vitest run src/app/options.test.ts src/app/seam.test.ts` |
| T-FE-05 | FE | AC-FE-05 | `src/app/screens/setup.ts` (the `select`, its label, show and language refresh), `src/app/strings.ts` (`music_label` and the track names in both languages; the seventh comes with T-FE-11), `src/styles/app.css`, `e2e/app-setup.spec.ts` (`music` cases) | `pnpm exec playwright test e2e/app-setup.spec.ts -g music` |
| T-FE-06 | FE | AC-FE-06 (v1 part; T-FE-12 adds `seed mod 7` and the failing-fetch seeds) | `src/app/shell.ts` (`setTune(options.get().tune)` before each `update`), `src/app/audio/inv1.test.ts` (the `seed mod 6` run of v1; T-FE-12 makes it `seed mod 7`), `src/app/seam.test.ts` (track guard) | `pnpm exec vitest run src/app/audio/inv1.test.ts src/app/seam.test.ts` |
| T-FE-07 | FE | AC-FE-07, AC-FE-08 | `e2e/audio-flow.spec.ts` (`music` cases), `e2e/audio-budget.spec.ts` (v2: code bound 12,861 B excluding `.mp3`; exactly one audio file; no `music/` request before a pick). **Paused until v2 is accepted** | `pnpm build && pnpm exec playwright test e2e/audio-flow.spec.ts -g music && pnpm exec playwright test e2e/audio-budget.spec.ts` |
| T-FE-09 | FE | AC-FE-01, AC-FE-11 | precondition: Virgo has copied the file to `public/music/north-pole-gp.mp3`. `tunes.ts` (the file track entry: path, approval note); `harness.ts` measures the file, reading it through the same loader `index.ts` exports (no second `fetch(`), and writes `docs/delivery/WI-20261216-01/spike/north-pole-gp.md`; the gain and loop points go into the entry | `pnpm exec vitest run src/app/audio/tunes.test.ts && pnpm exec playwright test e2e/audio-levels.spec.ts` |
| T-FE-10 | FE | AC-FE-10 | `src/app/audio/inv1.test.ts` (log keys allow `fallback_from` on C4 starts), `src/app/audio/index.ts` (fetch, decode, `trackStatus`, `onTrackStatus`, fallback, release), `src/app/audio/synth.ts` (file voice through the same factory), unit tests on the fake sink | `pnpm exec vitest run src/app/audio` |
| T-FE-11 | FE | AC-FE-12 a, b, c | `src/app/context.ts` (`musicStatus`), `src/app/screens/setup.ts` (the status line by the dropdown, set on the pick), `src/app/strings.ts` (seventh name, two status strings), `src/app/shell.ts` (`onTrackStatus` refreshes the setup screen), `src/app/seam.test.ts` (scoped fetch allowance, approval guard) | `pnpm exec vitest run src/app && pnpm exec playwright test e2e/app-setup.spec.ts -g music` |
| T-FE-12 | FE | AC-FE-12, AC-FE-06 | new `e2e/audio-file.spec.ts`; `src/app/audio/inv1.test.ts` (`seed mod 7`, the 10 failing-fetch seeds) | `pnpm exec playwright test e2e/audio-file.spec.ts && pnpm exec vitest run src/app/audio/inv1.test.ts` |
| T-FE-08 | FE | AC-FE-09 | the whole suite, last. **Paused until v2 is accepted** | `git diff --exit-code main -- package.json pnpm-lock.yaml src/app/audio/cues.ts src/app/audio/mixer.ts && pnpm install --frozen-lockfile && pnpm typecheck && pnpm test && pnpm build && pnpm e2e` |
| T-DC-01 | DC | AC-DC-01 | `README.md` section "Sound" | `python3 <technical-writer-agent>/scripts/doc_audit.py README.md && grep -q 'Race music' README.md` |

## 6. Data delta

**Migration intent:** not applicable: nothing is persisted. v2 adds one static asset, `public/music/north-pole-gp.mp3`, copied in by Virgo. The session options gain one in-memory field, and the cue log gains one optional field.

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
  fallback_from varchar [null, note: 'v2; the picked file track that was not ready at the race start; tune then holds race-beat']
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
| `Audio.trackStatus` | `src/app/audio/index.ts` | `(tune: TrackId)` | `'ready' \| 'loading' \| 'failed'`; synthesised tracks are always `ready` | - |
| `Audio.onTrackStatus` | `src/app/audio/index.ts` | set by `startApp` to `(tune, status) => void` | called on each status change of a file track | errors logged |
| `AppContext.musicStatus` | `src/app/context.ts` | - | `'idle' \| 'loading' \| 'ready' \| 'failed'`; set to `loading` by the setup screen on a file-track pick, then by `onTrackStatus` | - |

`createAudio` keeps its WI-05 signature.

## 8. UI states

| Screen or component | Loading | Empty | Error | Success |
|---|---|---|---|---|
| Setup: "Nhạc cuộc đua" / "Race music" dropdown | the pick shows while the roster loads, like the clock presets; v2: a file track shows "Đang tải nhạc…" / "Loading music…" by the dropdown until decoded | not applicable: the list is fixed at seven tracks | v2: "Không tải được nhạc, sẽ phát Nhịp đua. Chọn lại để thử lại." / "Couldn't load the music; Race beat will play. Pick it again to retry." when the file fails; Start stays enabled | the pick shows; it plays as C4 at the next GO |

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
  Given audio.html rendering each synthesised track for 2.5 buffer lengths (the file track is TC-11)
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
  Then "Race music" lists the seven tracks in order with "Race beat" selected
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
  When each seed runs with sound off and with track seed mod 7 and sound on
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
Scenario: The code stays inside the budget and no music loads before a pick
  Given a production build
  Then the audio code, the tunes chunk included and .mp3 files excluded, is at most 12,861 bytes gzipped
  And dist/ holds exactly one audio file, music/north-pole-gp.mp3, of at most 4 MB, readable after the build
  And from page load to GO with "Race beat" picked no request to music/ is made
```

TC-10 covers: AC-FE-10

```gherkin
Scenario: The file track loads, plays, falls back and releases
  Given an audio module on a fake sink
  When setTune("north-pole-gp") is called and C4 starts before the decode ends
  Then race-beat plays and the log entry carries fallback_from "north-pole-gp"
  When the decode ends and the tab is hidden and shown in the same race
  Then race-beat still plays
  When C4 starts in a new race
  Then the file plays at its fixed gain, looped
  When setTune("race-beat") is called
  Then the decoded file is released
```

TC-11 covers: AC-FE-11

```gherkin
Scenario: The file meets the bed levels at its stored gain
  Given the measurement in spike/north-pole-gp.md and the gain stored in tunes.ts
  Then audio.html renders the file bed within AC-FE-11's levels and seam rule
```

TC-12 covers: AC-FE-12

```gherkin
Scenario: Fetched only when picked, and never delays GO
  Given a fresh page load with "Race beat" picked
  When the host runs a race to GO
  Then no request to music/ was made
  When the host picks "North Pole GP"
  Then "Loading music…" shows and one request to music/north-pole-gp.mp3 is made
  Given that request is aborted
  Then "Couldn't load the music, Race beat will play" shows
  And the seed 4602 race at 30 s logs C4 on time with tune "race-beat" and fallback_from "north-pole-gp"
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
| On the 30 s clock the race music plays about 17 s, 8 to 11 bars, so a loop longer than 17 s does not finish once (RK-31) | certain at 30 s | the room barely hears the pick | accepted by Virgo with RK-31 (C5 stays); the README says so; the tune always starts at its first bar, so its opening is heard | Virgo |
| The five tunes exceed the 8 KB budget, which is unmeasured until the build (A-405) | low | AC-FE-08 fails | the lane records the payload after T-FE-02; if over, shorten the looped sections to 8 bars before dropping a tune; a NEEDS-DECISION if still over | FE lane |
| A synthesised carol sounds cheap or off-key in the room (RK-30) | medium | the room hears a toy tune | AC-FE-01 checks the notes; Task 8.a at launch | Virgo at launch |
| A note table is typed from a modern arrangement (RK-32) | low | someone else's arrangement ships | each reference names a print before 1931; RV-fe compares 8 bars per tune with it; Q-63 covers the one tune without one | FE lane, RV-fe |
| The track changes while C4 plays, so the music jumps | low | an audible jump | the options lock (FR-122) and AC-FE-03 d | FE lane, RV |
| After a hidden spell `reconcile` starts C4 afresh and reads a track other than the race's | low | the wrong tune after a hidden tab | the track is read only when C4 starts and is fixed by the lock for the race; AC-FE-03 e and AC-FE-10 c (the file's readiness is fixed at the race's first C4) | FE lane, RV |
| The decoded file holds about 49 MB (128 s stereo, RK-33, A-454) | low | memory on a small laptop | one decoded file at a time (FR-134) | FE lane |
| The venue network is slow and the file isn't loaded at Start (RK-34) | medium | the race plays "Race beat" instead | fallback (Q-84) and the status line before Start; a rehearsal at the venue | Virgo at launch |
| The file is mastered loud: RMS −13.0 dBFS, peak −1.2 dBFS (RK-35) | certain | at unity it drowns the cues | a fixed −8.0 dB gain (re-measured in T-FE-09); AC-FE-11 | FE lane |

**Irreversible steps needing human approval (v2):** committing `public/music/north-pole-gp.mp3` and deploying it to the public `gh-pages` site. A later revert removes it from the build but not from git history or caches, so it needs Virgo's go at the commit (with Q-85 answered), separately from G4.

**Irreversible steps needing human approval (v1):** none in the build: nothing is downloaded, installed or migrated. G0 and G4 are Virgo's, and every commit beyond the lane branch, and every push, waits for his word (R-006, R-021).

**Trunk paths:** `src/app/audio/index.ts`, `src/app/shell.ts`, `src/app/options.ts`, `src/app/seam.test.ts`

### Rollout

**Flag:** none: the repository has no flag client. The default track is "Race beat", so the app sounds as WI-05 shipped it until a host picks a tune
**Kill switch:** at an event, pick "Race beat" in the dropdown (it takes effect at the next GO) or mute; otherwise revert the merge commit, `pnpm build` and push to `gh-pages` by the README's rollback step, a few minutes
**Exposure steps:** production build on this Mac (`vite preview`) → Chrome at 1280×720 and 1920×1080 → deploy → one rehearsal race per tune on the event laptop through the room's speakers (Task 8.a) → the first event
**Launch checks:**
- v2: at the venue, pick "North Pole GP" on the event laptop and note the fetch-plus-decode time and whether the status cleared before Start (NFR-60, RK-34); one race with it through the room's speakers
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
| BR-20, BR-23, NFR-53, NFR-59, DRV-01 | AC-FE-06 | TC-06 |
| FR-123, FR-125, FR-127, DRV-06 | AC-FE-07 | TC-07 |
| NFR-54, NFR-57, DRV-03 | AC-FE-08 | TC-08 |
| R-015, R-016, R-024, DRV-05 | AC-FE-09 | TC-09 |
| FR-129 to FR-134, BR-23 | AC-FE-10 | TC-10 |
| FR-132, FR-133, NFR-58 | AC-FE-11 | TC-11 |
| FR-128 to FR-131, NFR-60, Story 8.3 | AC-FE-12 | TC-12 |
| Stories 8.1, 8.2, 8.3 (README) | AC-DC-01 | TC-09 |

## 12. Open questions and assumptions

### Decisions for v2 (answered by Virgo on 2026-12-16, "Accept as recommended")

1. Accept requirements amendment 1, delta §11, at P2 (blocking, answered: yes, Virgo on 2026-12-16, "Accept as recommended", typed in the WI-20261216-01 session).
2. Approve rule R-024, which supersedes R-023: synthesised sound stays the default for every cue; one exception is a music file under `public/music/` that Virgo approved by name with its rights stated, used only as a race-music track, fetched only after the host picks it, and decoded by the browser (blocking, answered: yes, same message; R-024 active, R-023 deprecated). Text: `docs/steering/governance/R-023-amendment-proposal.md`.
3. Accept this Brief v2 at G0 (blocking, answered: yes, same message).
4. Q-80, the Vietnamese name (non-blocking). Recommended: keep "North Pole GP" in both languages if it is the track's title; "Giải đua Bắc Cực" only if you want it translated. **Answered: as recommended.**
5. Q-81, a credit line (non-blocking). Recommended: none on screen; the README credits it in words you give. **Answered: as recommended.**
6. Q-82, its place (non-blocking). Recommended: seventh, after the tunes. **Answered: as recommended.**
7. Q-83, the default (non-blocking). Recommended: "Race beat" stays; a default file would download at every page load. **Answered: as recommended.**
8. Q-84, a file not loaded at Start (non-blocking). Recommended: fall back to "Race beat" for that race; the race never waits. **Answered: as recommended.**
9. A-450 to A-454 (non-blocking). Recommended: accept. A-450: your rights and public-web permission are on record from your answer. A-451: measured 2026-12-16: 128.0 s stereo, RMS −13.0 dBFS, peak −1.2 dBFS, no silent edges, so a −8.0 dB gain and the whole file loops; the build re-measures it. A-452: the file loops whole against any clock. A-453: the path follows the app's base URL. A-454: the decoded file holds about 49 MB, one at a time. **Answered: as recommended.**
10. AC-FE-01 c, three note references (non-blocking for G0; must be settled before G4). The FE lane typed Deck the Halls, William Tell and the Mountain King from the commonly published melody: it had no permission to download the IMSLP scans, so the check proves only the encoding (open S2). Recommended: allow the orchestrator to download the three public-domain scans from imslp.org into the session's scratch folder (file names and sizes are stated when asked), so RV-fe can check 8 bars of each. Alternative: accept the listening check (Task 8.a) for them, as for the carol. **Answered: as recommended.**
11. Ruling to confirm: the INV-1 suite may take up to 90 s, not WI-05's 60 s (A-312); FE-1 measured 62.0 s for v1. Recommended: accept. **Answered: as recommended.**

Q-80, Q-82 and Q-84 shape AC-FE-01 a, AC-FE-12 a to c and the strings: the Brief can be accepted as written only with their recommended answers; any other answer needs a v3 first.

### Decisions for v1 (answered by Virgo on 2026-12-16)

**Terms.** Track: one entry of the dropdown. Tune: one of the five public-domain melodies. File track: "North Pole GP", played from a file (v2); in code the field `tune` holds any track ID. C4: WI-05's race music cue, from GO to the final stretch. C5: the final-stretch music. INV-1: the race is identical whatever the sound does.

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
| A-410 | INV-1 runs each seed with sound off and with track `seed mod 7`, plus 10 seeds with the file's fetch failing (v2) |
| A-411 | Note references are typed as note names from the print; RV-fe spot-checks 8 bars per tune |
| A-412 | The cue log gains an optional `tune` ID on C4 starts only |
| A-413 | `Audio.setTune`, idempotent, called by `startApp` before each `update`; `createAudio` unchanged |
| A-414 | The dropdown sits at the end of the clock row if it fits in both languages, otherwise on its own line under the presets |
| A-450 | Rights: Virgo's words "I made or commissioned it"; it may ship in a public web game (Q-85 asks about a commissioned maker) |
| A-451 | Measured 2026-12-16: 128.0 s, stereo, 44.1 kHz, 192 kbit/s; RMS −13.0 dBFS, peak −1.2 dBFS; no silent edges; a −8.0 dB gain gives −21 dBFS RMS. T-FE-09 re-measures it |
| A-452 | The file loops whole against any clock; A-403's 24 s cap is for tunes only |
| A-453 | The path follows the app's base URL, so the subpath deploy works |
| A-454 | The decoded file holds about 49 MB; one decoded file at a time |

### Implementation FAQ

| Q | Question | Answer | Status |
|---|---|---|---|
| Q-01 | What happens to dependants when a track is deleted? | Nothing is stored, so only the list changes. If a later version removes a track, `options.set` ignores the old ID and the session keeps its pick or the default | answered |
| Q-02 | What if the host picks a track before the audio chunk has loaded or before the first gesture? | The module starts at `race-beat`; `startApp` calls `setTune(options.get().tune)` before every `update`, so the pick reaches the module at the first sync after it loads, and `attach` renders the current track at unlock (A-413) | answered |
| Q-03 | Who may change it outside the main role? | Only the host, on the setup screen; there is one role and no server | answered |
| Q-04 | The host unmutes mid-race: does the tune start over? | No. WI-05 keeps the beds running under a muted master, so unmuting brings the tune back where it is, as with C4 today | answered |
| Q-05 | The tab was hidden mid-race: what plays on return? | What WI-05's `reconcile` plays for C4 today: a C4 that was playing resumes where it paused; C4 is started afresh only in Racing before the final stretch when no music bed is playing; C5 plays in FinalStretch and Finishing. A fresh start reads the race's track, fixed by the lock, and for the file track the readiness fixed at the race's first C4 (AC-FE-10 c) | answered |
| Q-06 | Where does a tune's loop start and end? | On bar lines of the section A-403 names; the buffer is a whole number of bars, and its first and last notes are shaped so the seam meets AC-FE-02 f | answered |
| Q-07 | Is a track's display name ever in the cue log, `window.__audioState` or the DOM outside the dropdown? | Only the ID is in the log (A-412); `__audioState` is unchanged; names appear only as the select's option text, set by `textContent` (R-016) | answered |
| Q-08 | Does "Race again" let the host change the track? | No: Race again goes to the start line (`shell.ts` `raceAgain`, `atStartLine`), not to setup. New race returns to setup, where the dropdown is unlocked | answered |
| Q-09 | When is a tune rendered, and how much memory does it hold? | In the first `update` after `setTune` sees a new ID, which is a setup-screen sync, never the GO frame; at unlock for a pick made earlier. The cache keeps `race-beat` and the current track only, and drops the previous track's buffer. A 24 s loop at 48 kHz mono is about 4.6 MB of samples. The lane reports the render time in its envelope; it is not gated | answered |
| Q-11 | When is the file fetched and decoded, given decoding needs an audio context? | On the pick. Choosing in the dropdown is a pointer or key gesture, so the unlock listener has already created the context; if the audio chunk is still loading, the fetch starts when `setTune` first reaches the module, and the decode waits for `attach` | answered |
| Q-12 | What does the host see while it loads, and can they Start? | The setup screen sets "Loading music…" itself on the pick, without waiting for the audio module, and clears it on `onTrackStatus` `ready` or replaces it on `failed`. Start stays enabled; a race whose first C4 finds the file not ready plays "Race beat" throughout (Q-84) | answered |
| Q-13 | What if the file is longer than the race music plays? | The file is 128 s. The race music plays from its first second each race: on a 30 s clock about 17 s is heard (RK-31), and from the 180 s clock up (152 s of race music) it loops | answered |
| Q-16 | The file has no silence at either end: does the loop click? | Its first and last samples are −0.019 and −0.028 (mono sum at 48 kHz; `spike/north-pole-gp-premeasure.md`). AC-FE-11 lets the lane fade 10 ms at both loop ends of the decoded buffer; Task 8.a's listening check judges the musical join | answered |
| Q-17 | The file's mode is owner-only (`-rw-------`). Does it deploy readable? | Git stores it as 644, so the gh-pages deploy serves it, and `vite preview` runs as the same user. The lane checks that `dist/music/north-pole-gp.mp3` is readable after `pnpm build` (AC-FE-08 b) | answered |
| Q-14 | Does R-016 allow the fetch? | R-016 forbids writing participant data to a request. The fetch is a GET of a fixed path with no query and no body (AC-FE-12 e), so it writes nothing; Virgo's R-024 approval confirms this reading | answered |
| Q-15 | Who puts the file in the repository? | Virgo copies it himself (the sandbox blocks reading Downloads); the lane never edits it | answered |
| Q-10 | What does the lane type `merry-christmas` and the modern Jingle Bells chorus from? | From the melody as commonly sung, the melody line only. It never opens Warrell's score or any arrangement, and it says so in the comment of AC-FE-01 d. Task 8.a checks the result by ear | answered |

## 13. As built

Written by `run_ledger.py report` for RUN-WI-20261216-01-20261216T1122; don't edit by hand.

**Rulings** (decided by the orchestrator during the build):

- FE-1 builds T-FE-01 to T-FE-04 only; T-FE-05 to T-FE-08 held / why: WI-20261211-01's build is changing src/app/shell.ts and seam.test.ts and its Brief covers src/styles/**; one owner per file per stage / cost if wrong: a second FE resume and a later merge of main into the lane before T-FE-06
- Hold on T-FE-05 to T-FE-08 lifted; FE-1 builds all eight tasks / why: Journey session confirmed: no app.css, setup.ts or strings.ts edits; its shell.ts change is one line in BOOT (line 252), mine is in startApp; seam.test.ts: both append separate test blocks / cost if wrong: a trivial rebase of seam.test.ts or shell.ts for whichever of the two merges second
- QA G2: AC-FE-05 b passes with either placement (end of clock row, or own line under the presets) when there is no overlap and no clipped string in both languages; the test records which placement occurred / why: A-414 allows both; the AC's goal is fit / cost if wrong: none beyond a layout Virgo might prefer differently, visible in the run report
- QA G3: while the roster loads or fails, the dropdown behaves as the clock presets do on the same screen (same disabled or enabled state); no new error state / why: Brief §8 says the list cannot error; the setup screen's own roster states stay as WI-03 built them / cost if wrong: a later tweak if Virgo wants the picker usable while the roster fails
- QA G8: the dropdown's focus ring meets WCAG 2.2 SC 1.4.11, at least 3:1 against the adjacent colours; QA measures it in Part 2 as part of AC-FE-05 c / why: NFR-56 targets WCAG 2.2 AA, which includes 1.4.11; the existing focus style is reused / cost if wrong: one CSS tweak if the measure fails
- QA G9: the open-list screenshot of AC-FE-05 f is a manual case: QA captures it once per language in headed Chrome; the automated clip check stays on the closed select and label / why: headless screenshots do not draw the native popup / cost if wrong: a manual step in Part 2
- QA G11: option values are the track IDs (race-beat, merry-christmas, ...); the select keeps id=setup-music and needs no data-testid; labels come from strings.ts music_label / why: stable selectors without adding test-only attributes / cost if wrong: selector edits if FE named them otherwise
- QA G1, G4, G5, G6, G10 settled by the Brief: two melodies rest on Q-63 and Task 8.a (answered by Virgo); the lock is tested through options.set (AC-FE-04 c); render time is reported, not gated (FAQ Q-09); the hidden-spell rule is WI-05's tests under AC-FE-03 e; phones are parked / why: no AC change needed / cost if wrong: none
- Run continues on SB-WI-20261216-01-v2 (accepted by Virgo 2026-12-16, G0 PASS); no re-init. FE-1 resumes with T-FE-09 to T-FE-12, then T-FE-07 (785112b plus the v2 bound), then T-FE-08 / why: v2 adds tasks and changes AC-FE-01 a, AC-FE-04 b, AC-FE-05 a, AC-FE-06 a, AC-FE-08, AC-FE-09; T-FE-01 to T-FE-06 stand / cost if wrong: none: the ledger keeps v1's rows as history
- The lane copies public/music/north-pole-gp.mp3 from the main checkout into its worktree for tests and never stages or commits it / why: Brief v2 §10: committing the mp3 is an irreversible step that needs Virgo's go at commit time, apart from G4 / cost if wrong: the integration merge must bring the file in from the main checkout again
- AC-FE-01 c accepted without fix by Virgo: Deck the Halls, William Tell and the Mountain King stay as typed from the commonly published melody; no check against the 1784/1830/1888 prints / why: Virgo, typed in the WI-20261216-01 session on 2026-12-17: 'Accept, skip scans' (after relaying 'skip the scans, use the common melodies') / cost if wrong: a wrong note in a tune stays audible until corrected; William Tell bars 4, 7, 8 least certain
- QA-1 NEEDS-DECISION not escalated: AC-DC-01 is checked on the G4 head after the DC branch merges; QA re-runs at that head with TC-09, TC-Q34 and the five unrun cases (Q23, Q28, Q29, Q36 automated; Q20 open-list screenshot stays the manual case ruled earlier, done in headed Chrome or reported as manual) / why: the head moves anyway (G3 fix round and DC merge); QA found no product defect; the unrun cases are inside the reviewed test-case set / cost if wrong: one longer QA re-run at G4
- G4 head is 32d5f90 (QA's run-2 commit on top of c4dd0ec, adding only e2e/music-qa2.spec.ts and run-2 evidence); TC-Q20 (open-list screenshot, native popup) is n/a for G4 and moves to a launch row: someone with screen access captures it once per language / why: QA ran its suite on a tree identical to 32d5f90; this session has no screen-capture access, and Q20 was already ruled a manual case / cost if wrong: the native popup's look is unverified until the launch row is closed

**Assumptions the lanes made:**

- DC-1: Q-81 was answered "as recommended": the README credits the file in words Virgo gives. He gave none in the Brief, so I used his A-450 wording ("made or commissioned"). Q-85 (commissioned maker) is open; if he names a maker, one table cell changes.
- DC-1: CHANGELOG.md does not exist in the repo and the DC lane row names only the README, so I created none (no new document outside the lane row). The prompt's default scope mentions one.
- DC-1: No API, config, job or process changed (module interfaces only), so no API reference or runbook edit. Reference used: release-docs.md scope only; no further reference opened.
- DC-1: The 5.5 KB figure is FE-1's 5,509 B gzipped code at head. 8 to 11 bars on 30 s is RK-31.
- DC-1: Gate 1 and Gate 2 observers run as one self-review pass (note-sized change).
- DC-2: As DC-1: Q-81 credit uses A-450 wording; no CHANGELOG.md created (not in the DC lane row).
- FE-1: **Rulings applied:**
- FE-1: The INV-1 bound is 90 s.
- FE-1: The log fields are `tune` (what played) and `fallback_from`.
- FE-1: The race's track is fixed at its first C4 and cleared at C3 (GO).
- FE-1: The 10 ms fades go at both ends of the decoded buffer, never the file.
- FE-1: Option values are the track IDs.
- FE-1: **Measured gain.** The stored −8.0 dB is the harness's −7.997 dB, rounded. Loop points 0/0 mean the whole decoded buffer (A-452), so the loop does not depend on the decode sample rate.
- FE-1: **A fetch for a track no longer picked is discarded, not aborted** (AC-FE-10 e allows either). That lets a re-pick reuse it. `trackStatus` of a file track that is not held reports `failed`, meaning "not ready".
- FE-1: **Retry needs another pick in between.** A native `select` fires no change event for the same option, so "pick it again to retry" means picking another track and then North Pole GP. That matches AC-FE-10 d.
- FE-1: **The setup screen calls `ctx.act.pickMusic()` on the pick.** The shell does not sync on Setup by itself, so without it the fetch and the status would wait for an unrelated sync. `pickMusic` is a new `act` entry in `context.ts`, inside the lane's files.
- FE-1: **The status line uses the plain help style**, not the error style, because it is a polite notice. It is hidden when empty.
- FE-1: **Existing guard edited.** The request-guard line in `seam.test.ts` now allows `audio/loader.ts` (AC-FE-09 c asks for this). It was moved into T-FE-09's commit, which is where the `fetch(` lands. All other new guards are appended blocks.
- FE-1: **Ports.** The v2 runs used ports 4173 and 4174, which were free. The v1 T-FE-02 and T-FE-05 runs used a temporary untracked copy of the config on 4373 and 4374, since deleted.
- FE-1: **No Next.js surface.** No Server Actions or Route Handlers exist. The trust boundaries are the select value, checked by `isTrack`, and the one fixed-path GET.
- FE-2: **RV-fe-2-01:** with no audio context, the audio module keeps its previous track rather than receiving the file track. Nothing plays without a context anyway, and the race is unchanged (INV-1).
- FE-2: **Picks in tests are gestures.** A real pick is a gesture, so the context exists before the decode. Playwright's `selectOption` fires no pointer event, so the specs rely on the earlier Continue click to unlock, as WI-05's specs do.
- FE-2: **Port fallback.** When another lane held ports 4173 and 4174, the runs used a temporary untracked copy of `playwright.config.ts` on 4373 and 4374 (same specs and settings), deleted after each run.
- QA-1: v2 Brief governs: bound 12,861 B, seven tracks, TC-10 to TC-12 added; Part 1 cases for 6 tracks were extended in results.json, not in test-cases.md.
- QA-1: FE's own `music` specs count as the automated cases for TC-05, 07, 08 where my Part 1 drafts duplicated them; my drafts moved only where they added checks (music-qa.spec.ts). The Part 1 drafts music-setup, music-flow, music-budget, music-levels were not moved.
- QA-1: Rulings G1 to G11 and the 2026-12-17 AC-FE-01 c ruling applied. G8 (focus ring >= 3:1) relied on FE's app-setup (c) test, not re-measured.
- QA-1: Used the Playwright webServer (pnpm build then vite preview on 127.0.0.1:4173), so run_suite.py ran with --skip-preflight. CodeGraph not available, so no affected-first run; the full suite ran once.
- QA-1: The skipped TC-17 (200-runner fps with sound) is pre-existing and not part of this work item's ACs.
- QA-2: The changed paths (shell.ts tellAudio, setup status line, loader, cache, catch-up) are covered by the full suite and unit run on c4dd0ec, plus Q29 and Q27 for the file track; QA did not re-read the diff for logic beyond choosing cases.
- QA-2: Q28 was run on real time (300 s preset, seed 4602, 8 runners); loop equality itself rests on TC-02 d.
- QA-2: Skipped TC-17 is unchanged and outside this work item.
- RV-fe-1: The Brief line keeps the prompt template's ID (v1). The ACs checked are those of `solution-brief.md` v2, which Virgo accepted on 2026-12-16; the ledger runs on v2 (Ruling 2026-12-16T16:34Z).
- RV-fe-1: Severity mapping is the skill's: 🔴 security is S1, 🔴 correctness S2, 🟡 S3, 🟢 S4. `solution-brief-contract.md` was not read, because it is outside the prompt's list of references.
- RV-fe-1: A-411's 8-bar check against the prints was not done. Virgo waived it ('Accept, skip scans', 2026-12-17), and this review had no scans and no web lookups. FE-1-01 stays accepted without fix and is not reopened.
- RV-fe-1: Security pass: part A has no Next.js surface: no Server Action, Route Handler, secret or HTML sink. The one request is in `loader.ts` (part B). The harness reuses that loader and adds no `fetch(`.
- RV-fe-1: CodeGraph was unavailable; I used grep and `fe.impact.md`.
- RV-fe-1: The scratch checks ran copies of head's files outside Vitest; the review worktree was not touched. The file was decoded with macOS `afconvert`, not Chrome's decoder, so levels may differ by a fraction of a dB.
- RV-fe-1: The verdict is FAIL at the orchestrator's request: the ledger (CR-022) accepts a PASS only when every AC is met or n/a, and AC-FE-03 (e) is unproven. RV-fe-1-01 keeps its S3 severity, so the open S1/S2 count is 0.
- RV-fe-2: The template header says `-v1`, but the accepted Brief and FE-1 are version 2, so the header carries `SB-WI-20261216-01-v2`.
- RV-fe-2: I read the tests first and found none that asserts nothing. `file.test.ts` (a), (d) and (e) partly assert call counts on the injected loader. I accept that: the loader is the fetch seam AC-FE-10 names, and (a) and (e) also assert `trackStatus` and the decode count.
- RV-fe-2: RV-fe-2-01 is rated S2 for the AC it breaks, not for how often it happens. A browser where `new AudioContext()` throws is rare, but AC-FE-12 b names that case, and no test covers it. In that browser the room hears no sound at all; the defect is the misleading status line and the wasted 3 MB request.
- RV-fe-2: `ctx.act.pickMusic` (`context.ts`) is not in Brief §7. I don't count it as Extra: without it, the fetch would wait for the next sync (Deal), against Q-11 and AC-FE-12 b ("once the module is loaded").
- RV-fe-2: `index.ts:9` re-exports `loadFile`, and `harness.ts:6` imports `loader.ts` directly. T-FE-09 asks for "the same loader index.ts exports", which both satisfy, so this is not a finding.
- RV-fe-2: The coordinator relayed part A's two checks: the render timing is a break-it row, and the WI-05 question is RV-fe-2-05. Part A's AC-FE-03 e gap is not repeated here.
- RV-fe-2: Severity map from the skill: 🔴 correctness = S2-high, 🟡 = S3-medium, 🟢 = S4-low.
- RV-fe-2: CodeGraph unavailable: I used grep and the impact file.
- RV-fe-3: The Brief line keeps the prompt template's ID (v1), as in attempt 1. The ACs checked are those of `solution-brief.md` v2, accepted by Virgo on 2026-12-16.
- RV-fe-3: Scope: part A's files, plus `index.ts:291-300` and `shell.ts:287-319, 367`, where part A's `dropTunes()` is called and where the lock that keeps it safe sits. RV-fe-2-01 to RV-fe-2-04 (shell, setup, loader, app.css, and the `fetchFile` decode skip) are the part B reviewer's.
- RV-fe-3: No suite re-run. Exit codes come from the FE-2 envelope. My scratch checks ran copies of 5ae2259's `synth.ts` and `tunes.ts` under Node 26, outside Vitest. The worktree was not touched.
- RV-fe-4: I did not re-run the two regression e2e cases or the suite. Reading settles them, and FE-2 records them red on the old `shell.ts`, then green, plus the full T-FE-08 run at 5ae2259 (528 unit tests; 144 e2e passed, 1 skipped).
- RV-fe-4: Part A's fixes (RV-fe-1-01 to RV-fe-1-07) belong to the other reviewer. I read `dropTunes` only because `index.ts` now calls it.
- RV-fe-4: With no audio context, the module keeps its previous track (FE-2's assumption). That is harmless: nothing plays without a context, and the race is unchanged.
- RV-fe-4: Severity map from the skill: 🟢 = S4-low. CodeGraph unavailable: I used grep.
