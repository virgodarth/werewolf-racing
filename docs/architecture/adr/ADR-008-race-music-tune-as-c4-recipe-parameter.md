# ADR-008: The picked race tune is a parameter of the C4 recipe

**Status:** accepted (Virgo at G0 of WI-20261216-01, 2026-12-16)
**Date:** 2026-12-16
**Decision-makers:** Virgo (at G0 of WI-20261216-01) · **Consulted:** solution-strategist-agent · **Informed:** delivery-orchestrator, the WI-20261216-01 lanes
**Work item:** WI-20261216-01 · **Analysis record:** kept in this ADR, section "Evaluation" (as ADR-002 to ADR-007; no separate file) · **Readiness:** RR-WI-20261216-01-r1 (READY-WITH-ASSUMPTIONS)
**Amends:** ADR-006 (holds; this ADR adds tunes to its synthesis route)

> In the context of MA SÓI RACE's synthesised race sound (ADR-006), facing Virgo's request to pick the race music by name ("like merry christmas"), the rule that sound is synthesised with no files or audio dependency (R-023) and the fairness invariant INV-1, we decided to keep C4 as the race music cue and make the picked track a parameter of its recipe. A track is one of six dropdown entries: today's race beat or one of five tunes, each a traditional or public-domain melody (two wait on Virgo's Q-63) stored as a note table, with an accompaniment written new. We neglected a new cue per tune, note data in files and deferring the request. This achieves the request with an unchanged cue map and mixer, a race unchanged over 100 seeds and ≤ 8 KB of added code, accepting that tunes are as plain as the other synthesised cues.

## Context and problem statement

WI-05 shipped one race music bed, C4: a 4-second synthesised loop of kick, hats and bass (`src/app/audio/synth.ts`). Virgo asked to pick the race music by name on the setup screen, from code-played public-domain tunes, replacing C4 only (requirements v8 delta, FR-120 to FR-127). The question is where the tune choice enters the sound path, without touching the race (BR-20) or the cue map that WI-05's tests pin.

## Decision drivers

- DRV-01: INV-1. Over 100 seeded races the places and positions are identical with sound off and with any tune; the tune never reaches `src/engine` or `drawSeed` (NFR-53, BR-20)
- DRV-02: requirements delivered: FR-120 to FR-127, NFR-50, NFR-52, NFR-53 and NFR-56
- DRV-03: bytes: the five tunes add ≤ 8 KB gzipped and 0 audio files (NFR-54, R-023)
- DRV-04: rights: every melody with a print before 1931 is typed from it, the two without one (the carol and today's Jingle Bells chorus) wait on Virgo's Q-63, and no published arrangement is copied (delta §3.1)
- DRV-05: change radius: the fewest edits to WI-05's sound code (`cues.ts`, `mixer.ts`, `audio/index.ts`, `shell.ts`) and the session options (`options.ts`), merged on 2026-12-16 and not launched
- DRV-06: testable on this Mac: levels in the offline render, levels and seams in the offline render, notes in Node

## Considered options

- OPT-0 Defer: keep the single race beat
- OPT-1 Tune as a parameter of the C4 recipe: `synth.ts` renders C4 from the picked tune's note table; `index.ts` passes the picked tune into the voice factory; the cue map and the mixer are unchanged
- OPT-2 A cue per tune: five new cues join the cue map, and the mixer's music set and the hidden-tab reconcile learn each one
- OPT-3 Note data in files: MIDI or a sequencer library (for example a MIDI parser plus Tone.js) loads tunes as assets

## Decision outcome

Chosen option: "OPT-1 Tune as a parameter of the C4 recipe". It meets every driver, with DRV-04 resting on Q-63 for two melodies as it would under any option, and leaves `cues.ts` and `mixer.ts` untouched. It scores 4.70, against 4.15 for OPT-2, 3.60 for OPT-0 and 2.85 for OPT-3; see Evaluation.

How it works:

1. A new `src/app/audio/tunes.ts` holds the six track IDs of the delta §3.1 and, for the five tunes, a tempo and a note table (pitch and length of each note; the encoding is the lane's choice). It holds no display names; those live in `strings.ts`.
2. `synth.ts` keys its cache by `cue:note:rate:tune`. For `race-beat`, C4 renders WI-05's recipe unchanged. For any other tune it renders the melody over a kick and bass in the C4 style, levelled to the same −21 dBFS RMS, as one buffer that loops at a bar line.
3. `index.ts` keeps the current track ID, set by `Audio.setTune` and starting at `race-beat`; `createAudio` keeps its signature. The voice factory it gives the mixer reads that ID when C4 starts, and the cue log records it on C4 starts.
4. `options.ts` gains `tune`, beside `clockSeconds`. The setup screen's dropdown sets it, and `startApp` passes it to the audio module before each `update`. Nothing passes it to the engine.

### Consequences

- Good, because the cue map, the mixer and WI-05's cue tests stay as they are, and C5's takeover, ducking and the hidden-tab reconcile work for every tune with no new rule.
- Good, because the tunes are code and data only, within an 8 KB gzipped budget for all five (A-405, unmeasured until the build), with no file or licence to manage.
- Bad, because a synthesised carol may sound plain (requirements RK-30), and each new tune is a code change.
- Bad, because the voice factory now reads state that the cue action does not carry, so `index.ts` must keep the tune fixed for the whole race. The options lock (FR-122) and a test guarantee that.

### Confirmation

- `src/app/audio/tunes.test.ts` compares each note table that has a print with a reference typed from it (NFR-52).
- `e2e/audio-levels.spec.ts` renders each track's bed, its loop seam and the busiest mix with each track (NFR-50).
- `src/app/audio/inv1.test.ts` and `src/app/seam.test.ts` prove NFR-53.
- `git diff --exit-code main -- src/app/audio/cues.ts src/app/audio/mixer.ts package.json pnpm-lock.yaml` exits 0.
- `e2e/audio-budget.spec.ts` keeps the audio payload ≤ 11,837 B gzipped (Brief AC-FE-08); `e2e/app-setup.spec.ts` checks the dropdown (Brief AC-FE-05).

## Pros and cons of the options

### OPT-0 Defer

- Good, because nothing changes before WI-05's launch.
- Bad, because Virgo's request is not met.

### OPT-1 Tune as a parameter of the C4 recipe

- Good, because the change is contained to the recipe, the options and one dropdown.
- Bad, see Consequences (module state).

### OPT-2 A cue per tune

- Good, because the cue action carries the tune, so the voice factory stays stateless.
- Bad, because it edits the cue map, the mixer's music set, the C5 takeover rule and the reconcile in `index.ts`, all WI-05 trunk code. The cue map gains five cues that mean the same moment.

### OPT-3 Note data in files

- Good, because tunes could be added without a code change.
- Bad, because R-023 forbids audio files and audio dependencies, a parser or sequencer adds a dependency, and a MIDI file found online is often someone's arrangement.

## Evaluation

This section is the analysis record for WI-20261216-01 (AR-WI-20261216-01).

**Context scan (2026-12-16, local `main` at 267ef30).**
- WI-05 is merged at 3222146 and not launched.
- `cues.ts` maps flow changes to C1 to C15; `mixer.ts` plays one music bed (C4, C5 or C11).
- `synth.ts` caches recipes by `cue:note:rate`.
- `options.ts` holds `clockSeconds` and `showRules` in memory, with a lock.
- The setup screen has no dropdown; its clock is a radiogroup.
- There is no flag client, nothing is persisted, and Playwright runs the installed Chrome.

**Frame.**
- Problem: the race music cannot be chosen.
- In scope: Epic-8, Stories 8.1 and 8.2.
- Out of scope: NG-30 to NG-34 (random tune, preview, other cues, files, remembering after reload).
- Constraints: R-001 to R-004, R-016, R-019, R-023.

**Drivers as six-part scenarios:**

| ID | Source | Stimulus | Artifact | Environment | Response | Measure |
|---|---|---|---|---|---|---|
| DRV-01 | BR-20, NFR-53 | 100 seeded 200-runner races, sound off and tune `seed mod 6` | engine with the audio module attached | Node, fake sink | identical races | 0 differences; 0 tune references in `src/engine` and `drawSeed` |
| DRV-02 | FR-120 to FR-127 | pick a tune, run a race | setup screen, audio module | Chrome | the tune plays as C4 | Story 8.1 and 8.2 scenarios pass |
| DRV-03 | NFR-54, R-023 | `pnpm build` | `dist/` | this Mac | code only | 0 audio files; tunes ≤ 8 KB gzipped |
| DRV-04 | delta §3.1 | a release | every tune | review | provenance known | every melody with a print before 1931 typed from it; the carol and today's Jingle Bells chorus rest on Q-63; 0 arrangements copied |
| DRV-05 | WI-05 trunk paths | the diff | `cues.ts`, `mixer.ts`, `index.ts`, `shell.ts` | review | small edits | `cues.ts` and `mixer.ts` unchanged |
| DRV-06 | NFR-50, NFR-52 | render and parse | tracks | Chrome, Node | within bounds | NFR-50 levels and seams; 0 note differences |

**Security lens (OWASP Top 10:2025).** No access control, authentication, cryptography or network change. A03 Software Supply Chain Failures: OPT-3 adds a package, OPT-1 adds none. The pick is an enumerated ID: `options.set` refuses any value not in the tune list, so the dropdown cannot inject a value. Nothing is stored (R-016).

**Matrix.**

| Criterion | Weight | OPT-0 | OPT-1 | OPT-2 | OPT-3 |
|---|---|---|---|---|---|
| DRV-01 INV-1 provable | 0.25 | 5 | 5 | 5 | 4: a library's own code sits outside the source guard |
| DRV-02 requirements delivered | 0.25 | 1 | 5 | 5 | 4: tune data must be sourced first |
| DRV-03 bytes | 0.10 | 5 | 5 | 5 | 2: a parser or sequencer package |
| DRV-04 rights | 0.15 | 5 | 4: melodies only, from cited prints; two melodies rest on Q-63 | 4: same | 1: MIDI files are usually arrangements |
| DRV-05 change radius | 0.15 | 5 | 4: `index.ts`, `shell.ts` and `options.ts` gain a few lines | 1: cue map, mixer and reconcile change | 2: plus a loader |
| DRV-06 testable | 0.10 | 1: nothing new to render or test, so NFR-50 and NFR-52 stay unmet | 5 | 4: five more cues to pin in WI-05's tests | 2: depends on the files |
| **Weighted total** | **1.00** | **3.60** | **4.70** | **4.15** | **2.85** |

**Sensitivity:** OPT-1 leads OPT-2 by 0.55, of which 0.45 is DRV-05 (change radius) and 0.10 is DRV-06. With DRV-05 dropped and the other weights rescaled to 1.00, OPT-1 scores 4.82 and OPT-2 4.71, so OPT-1 still leads, narrowly. OPT-0 trails OPT-1 by 1.10: it gains 0.30 on rights and change radius and loses 1.00 on the request itself (DRV-02) and 0.40 on testability (DRV-06).

**Recommendation:** OPT-1. We accept a voice factory that reads the module's current tune, because it keeps the cue map and mixer that WI-05 just merged unchanged.

**Routing:** none. No new technology, no database, no process engine, no mobile app.

## More information

- Revisit when a second piece of music becomes selectable (C5 or C11), when Virgo asks for tunes added without a code change, or after the listening check (Task 8.a) finds the tunes too plain.
- Related: ADR-006 (holds, amended by this ADR; the shell owns commands and the audio calls), ADR-004 (holds).
- Requirements: `docs/discovery/werewolf-chase/wi-20261216-01/requirements-delta.md` (defines the FR, NFR, BR, NG, RK, A and Q IDs used here).
- Brief: `docs/delivery/WI-20261216-01/solution-brief.md`; readiness: `readiness-review-r1.md` in the same folder.

## Amendment 1 (proposed, 2026-12-16): a file track

**Status:** accepted (Virgo, 2026-12-16, with Brief v2 and rule R-024).

Virgo asked to "use this audio as one option audio when racing", for his own file `North-Pole-GP.mp3`. He chose "Allow your own tracks" for R-023 and "Only when picked" for loading. The decision stands: the picked track is still a parameter of the C4 recipe, and `cues.ts` and `mixer.ts` stay unchanged. What changes:

- **A track may be a file.** `tunes.ts` lists `north-pole-gp` with its path under `public/music/`, a fixed gain and loop points measured at build, and Virgo's approval. The voice factory plays its decoded buffer exactly as it plays a rendered tune.
- **Fetched only when picked.** The audio module fetches and decodes the file after the pick. A file not ready when C4 starts falls back to `race-beat` for that race, and the race never waits.
- **DRV-03 changes.** It was "0 audio files". It is now "0 music bytes before a pick, one approved file of at most 4 MB, audio code ≤ 12,861 B gzipped".
- **OPT-3's rejection is re-read.** OPT-3 rested on two reasons: R-023's ban on audio files, and a parser or sequencer dependency. R-024 replaces the file ban for approved race-music files. OPT-3 stays rejected: note data in files still needs a parser or sequencer dependency, and MIDI files found online are usually someone's arrangement. The file track avoids both: the browser's `decodeAudioData` decodes it, and it is a finished recording Virgo owns.
- **R-023 is superseded by R-024** once Virgo approves it (`docs/steering/governance/R-023-amendment-proposal.md`).

Options considered for playing the file:

| Option | For | Against | Verdict |
|---|---|---|---|
| A. Decode to a buffer (`decodeAudioData`) and play it through the existing voice factory | Same path as the tunes. Mixer, ducking, mute, hidden tab and loop work unchanged. Gain and loop points apply exactly | about 49 MB decoded (A-454); decode time after the fetch | chosen |
| B. Stream through an `<audio>` element and `MediaElementSource` | Plays before the download ends; little memory | a second playback path the mixer and the hidden-tab reconcile don't know; loop and seek behaviour vary by browser; NG-36 | rejected |
| C. Defer: keep the six synthesised tracks | Nothing changes | Virgo's request is not met | rejected |

Consequences:
- Good: the cue map, the mixer and their tests stay unchanged, and the file track reuses every WI-05 behaviour.
- Bad: one decoded file holds about 49 MB, so FR-134 releases it on another pick. A download can miss Start, so the race falls back to "Race beat" (Q-84). A binary enters git history and the public site (Brief v2 §10).
- DRV-03 is re-scored for v2: OPT-1 keeps its 5. The music bytes load only after a pick, and the code budget is 12,861 B; the matrix totals stand.

Superseded by this amendment where Brief v2 differs: "six dropdown entries" (now seven), DRV-01's `seed mod 6` (now `seed mod 7` plus failing-fetch seeds), and Confirmation's 11,837 B (now 12,861 B of code, music excluded). Loop points and gain are measured in T-FE-09 (not by `pnpm build`). Confirmation adds Brief v2's AC-FE-10 to AC-FE-12 and the amended AC-FE-08 and AC-FE-09.
