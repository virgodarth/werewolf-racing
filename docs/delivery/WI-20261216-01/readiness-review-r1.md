# RR-WI-20261216-01-r1: Readiness review, round 1

**Readiness review:** RR-WI-20261216-01-r1
**Work item:** WI-20261216-01
**Round:** 1
**Date:** 2026-12-16
**Documents reviewed:**
- `docs/discovery/werewolf-chase/wi-20261216-01/requirements-delta.md` (version 8 delta, proposed, as revised after observer round 1) and its observer reports.
- The WI-20261204-05 delta (FR-71 to FR-83, NFR-25 to NFR-28) and its Brief v3 (accepted, merged at 3222146, not launched); ADR-006.
- `docs/steering/constraints.md` (R-001 to R-023).
- Code on local `main` at 267ef30: `src/app/audio/{index,cues,mixer,synth,harness}.ts`, `src/app/options.ts`, `src/app/screens/setup.ts`, `src/app/shell.ts`, `src/app/flow.ts`, `src/app/strings.ts`.

**Run mode:** inline, with Virgo reachable only through the parent session. Each challenge is closed by an assumption Virgo confirms at G0. CodeGraph was not used; the code was read with grep.

## 1. Verdict

**Readiness verdict:** READY-WITH-ASSUMPTIONS

The delta is well formed: every FR is EARS, every NFR has a number, and there are five non-goals. Five gaps would leave an AC unprovable or let two builders build different things. Each is closed below by an assumption (A-410 to A-414). P2 itself is not accepted yet; that is the Brief's blocking decision 1.

## 2. Challenge log

| ID | Target | Lens | Counter-argument | Evidence | Proposed resolution | Asked of | Status | Blocking |
|---|---|---|---|---|---|---|---|---|
| CH-01 | NFR-53 | feasibility | "100 seeds for each of the six tunes and sound off" is 700 races of 200 runners. WI-05's INV-1 test already runs 300 and is the slowest unit test. The tune never reaches the engine, so six full sweeps add time and no evidence | `src/app/audio/inv1.test.ts`; BR-20 | Each of the 100 seeds runs twice: with sound off, and with tune number `seed mod 6` picked and sound on. Every tune is covered at least 16 times, and the source guard proves the tune never reaches `src/engine` or `drawSeed` | A-410 (awaiting Virgo) | accepted-risk | yes |
| CH-02 | NFR-52 | clarity | A test that compares the note table with a copy of itself proves nothing | NFR-52 text | The test holds the reference as note names and lengths (for example `D4/4 G4/4 G4/8 A4/8`), typed from the cited public-domain edition, with the edition named in a comment. `tunes.ts` stores MIDI numbers and beats, and the test parses the names and compares them. RV-fe checks the first 8 bars of each tune against the cited scan | A-411 (awaiting Virgo) | accepted-risk | yes |
| CH-03 | Story 8.2 "the cue log shows C4 with tune" | consistency | WI-05's cue log has a fixed set of fields (Brief v3 AC-FE-07 d; `CueLogEntry` in `src/app/audio/index.ts`). A tune field changes that contract | `index.ts` `CueLogEntry` | `CueLogEntry` gains an optional `tune` field. It is set only on C4 `start` entries, holds the tune ID (never a display name or a participant name), and AC-FE-07 d's guard is extended to allow it | A-412 (awaiting Virgo) | accepted-risk | yes |
| CH-04 | FR-121; NFR-27 for C4 (delta §3.2 note) | edge-case | The audio module loads by dynamic `import()` and gets its context at the first gesture. A host can pick a tune before either happens. Nothing says which tune the module plays then, or when the buffer is rendered | `shell.ts:270-275`; `index.ts` `attach`, `prewarm` | `createAudio` keeps its signature and starts at `race-beat`. `Audio.setTune(id)` does nothing if the ID is unchanged; otherwise it records the ID and renders that track's buffer when a context exists. `attach` renders the current track with the other recipes. `startApp` calls `setTune(options.get().tune)` before each `update`, so the module always holds the session's pick | A-413 (awaiting Virgo) | accepted-risk | yes |
| CH-05 | FR-120, NFR-56 | feasibility | "Next to the race clock" on the fixed 1280×720 stage: the clock row holds six presets and the window text. The longest Vietnamese name, "Khúc dạo đầu William Tell (phần cuối)", may not fit beside them | `setup.ts:66-67` `clock-row`; `dom.ts` fixed stage | The dropdown sits at the end of the clock row when it fits in both languages. Otherwise it goes on its own line directly under the presets, with its label, still before the names field. The e2e fit check measures 0 clipped strings in both languages at 1280×720 and 1920×1080 | A-414 (awaiting Virgo) | accepted-risk | no |

Lenses applied and found clean:
- **security-compliance:** the pick is an enumerated ID in memory; no storage, request or new name sink (R-016).
- **conflict:** BR-20 and R-023 hold, and C4 stays the cue, so `cues.ts` and the mixer are unchanged.
- **value:** Virgo asked for it in his own words.
- **simpler-alternative:** ADR-008 compares four options, including OPT-0.

## 3. Lens scorecard

| Requirement | clarity | completeness | consistency | conflict | feasibility | value | simpler-alternative | edge-case | nfr | security-compliance |
|---|---|---|---|---|---|---|---|---|---|---|
| FR-120 dropdown | clean | clean | clean | clean | CH-05 | clean | ADR-008 | clean | clean | clean |
| FR-121, FR-122 pick kept, locked | clean | clean | clean | clean | clean | clean | clean | CH-04 | clean | clean |
| FR-123 to FR-125 track as C4 | clean | clean | CH-03 | clean | clean | clean | ADR-008 | clean | clean | clean |
| FR-126 language | clean | clean | clean | clean | clean | clean | clean | clean | clean | clean |
| FR-127 track ID in the cue log | clean | clean | CH-03 | clean | clean | clean | clean | clean | clean | clean |
| BR-20 | clean | clean | clean | clean | clean | clean | clean | clean | clean | clean |
| NFR-50, NFR-54 | clean | clean | clean | clean | clean | clean | clean | clean | clean | clean |
| NFR-52 | CH-02 | clean | clean | clean | clean | clean | clean | clean | clean | clean |
| NFR-53 | clean | clean | clean | clean | CH-01 | clean | clean | clean | clean | clean |
| NFR-56 | clean | clean | clean | clean | CH-05 | clean | clean | clean | clean | clean |

## 4. Definition of Ready scorecard

| # | Criterion | Status | Note |
|---|---|---|---|
| DoR-01 | INCOSE C1–C15 pass | met | after CH-02's rewrite of NFR-52's check |
| DoR-02 | Testable behaviour (EARS / Gherkin) | met | Stories 8.1 and 8.2 |
| DoR-03 | Measurable NFRs | met | NFR-50, NFR-52 to NFR-54, NFR-56 |
| DoR-04 | Glossary, one meaning per term | met | "track" and "tune" (delta §3.1, D5) |
| DoR-05 | No conflict with ADRs or invariants | met | ADR-006 extended by ADR-008; INV-1 kept |
| DoR-06 | Data known at field level | met | `RuleOptions.tune`, `CueLogEntry.tune` (A-412) |
| DoR-07 | Dependencies and owners named | met | WI-05 merged; no overlap with WI-20261211-01 |
| DoR-08 | Out of scope listed | met | NG-30 to NG-34 |
| DoR-09 | Blocking challenges closed | met | by A-410 to A-413, awaiting Virgo at G0 |

## 5. Requirement rewrites

Both rewrites below are already folded into the delta's revised NFR-52 and NFR-53.

**NFR-53 (CH-01).**
- Current: "for each of the six tunes and for sound off".
- Proposed: "over 100 seeded 200-runner races, each run with sound off and with the tune `seed mod 6` picked and sound on, places, crossing times, DNF lists and a hash of every step's snapshot positions are identical".

**NFR-52 (CH-02).**
- Current: "equals a reference transcription in its test".
- Proposed: "equals a reference written in the test as note names and lengths from the cited edition, parsed independently of the table's encoding, with 0 differences".

```gherkin
Scenario: Note table matches the public-domain source
  Given the reference for "jingle-bells" typed as note names from the cited pre-1931 edition
  When the test parses it and reads the tune's MIDI note table
  Then every pitch and every length match, with 0 differences
```

## 6. Assumptions

| ID | Assumption | Accepted by |
|---|---|---|
| A-410 | NFR-53 runs each seed with sound off and with tune `seed mod 6` (CH-01) | Virgo, 2026-12-16 |
| A-411 | NFR-52's reference is note names typed from the cited edition, parsed independently; RV-fe spot-checks 8 bars per tune against the scan (CH-02) | Virgo, 2026-12-16 |
| A-412 | `CueLogEntry` gains an optional `tune` ID on C4 starts only (CH-03) | Virgo, 2026-12-16 |
| A-413 | An idempotent `Audio.setTune`, called by `startApp` before each `update`; `createAudio` unchanged (CH-04) | Virgo, 2026-12-16 |
| A-414 | The dropdown sits at the end of the clock row if it fits in both languages, else on its own line under the presets (CH-05) | Virgo, 2026-12-16 |

## 7. Next step

Hand off to the Brief SB-WI-20261216-01-v1 and ADR-008. The options are evaluated in ADR-008's "Evaluation" section, with no separate analysis record, as in ADR-006 and ADR-007.
