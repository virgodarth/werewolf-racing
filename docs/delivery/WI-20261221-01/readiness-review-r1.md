# RR-WI-20261221-01-r1: Readiness review, round 1

**Readiness review:** RR-WI-20261221-01-r1
**Work item:** WI-20261221-01
**Type:** feature
**Round:** 1
**Date:** 2026-12-21
**Documents reviewed:**
- `docs/discovery/werewolf-chase/wi-20261221-01/requirements-delta.md` (requirements version 10 delta, accepted by Virgo at P2 on 2026-12-21: Q-111 "Keep playing on podium", Q-112 start when ready, Q-113 stop the build, Q-114 R-024 wording) and the last section of `handoff.md`.
- `docs/delivery/WI-20261220-01/solution-brief.md` v2 and ADR-009 (the item this one builds on); ADR-006 (proposed, WI-20261204-05) and ADR-008 (accepted), which this item supersedes.
- Code at `d06c358` (branch `feat/WI-20261220-01-int`, WI-20261220-01 as reviewed): `src/app/audio/index.ts`, `cues.ts`, `mixer.ts`, `synth.ts`, `tunes.ts`, `loader.ts`, `harness.ts`, `track-names.ts`; `src/app/shell.ts`, `options.ts`, `strings.ts`, `screens/setup.ts`; `src/build/music-files.ts`; `vite.config.ts`; the unit tests under `src/app/audio/` and `src/app/seam.test.ts`; `e2e/journey-budget.spec.ts`, `audio-budget.spec.ts`, `audio-flow.spec.ts`, `audio-file.spec.ts`, `app-setup.spec.ts`, `music-qa*.spec.ts`, `audio-helpers.ts`; `docs/steering/principles.md` R-024; `README.md` "Sound".
- A production build of `d06c358` in a clean worktree on 2026-12-21 (Node v26.14.0): 475,708 B of gzipped JavaScript and 5,615 B of audio payload, with the three music files the build plugin listed.

**Run mode:** a shape-only subagent run with nobody to ask. Each challenge that needs Virgo is closed by an `A-nn` assumption awaiting him at G0 (A-507 onward); the others are answered in the Brief.

## 1. Verdict

**Readiness verdict:** READY-WITH-ASSUMPTIONS

Nine challenges, none blocking. Seven are carried by assumptions awaiting Virgo at G0 (CH-01 to CH-03, CH-06 to CH-09); CH-04 and CH-05 are answered in the Brief. Four change a bound or a behaviour the delta states, and Virgo should read them first:

- NFR-65 binds to a merge commit that does not exist yet, so its figure is recorded at `d06c358` instead; and a folder with more than three files needs a per-file tolerance NFR-65 does not give (CH-01, A-507).
- FR-149 clears the loading line when the download ends, but the file cannot be decoded until the first tap, so the module gains a status `fetched` (CH-02, A-508).
- The code today logs a `stop` for the music when a hidden tab returns, which FR-147 rules out; on return the module will only ever start the music (CH-03, A-509).
- `synth.ts` is deleted and its file code moves to a new file, where the delta said "reduced" (CH-08, A-513).

The other three keep the delta's behaviour: CH-06 (browser tests wait for the decode), CH-07 (one failure message) and CH-09 (the README is rewritten).

## 2. Challenge log

| ID | Target | Lens | Counter-argument | Evidence | Proposed resolution | Asked of | Status | Blocking |
|---|---|---|---|---|---|---|---|---|
| CH-01 | NFR-65 ("no larger than at WI-20261220-01's merge commit on `main` … recorded before the first code change") | feasibility | The merge commit is not on `main` yet, and its "same `public/music/` files" condition holds only while the folder is today's three files | `git log main` (no WI-20261220-01 merge); `e2e/journey-budget.spec.ts:24-27` | Record the figure at `d06c358` now (475,708 B JS, 5,615 B audio payload, three files) in `docs/delivery/WI-20261221-01/merge-base-js-d06c358.json`. T-FE-01 checks that the merge-base's build inputs equal `d06c358`'s and re-measures if they differ. With three files the bound is exactly NFR-65. For a larger folder, propose WI-20261220-01's 100 B per file over three as a new tolerance, which Virgo confirms or refuses | A-507 (awaiting Virgo) | accepted-risk | no |
| CH-02 | FR-149 ("clear it when the download ends, and decode it at the first-gesture unlock") | completeness | `TrackStatus` has `loading`, `ready` and `failed`. A downloaded but undecoded file is `loading` until the first tap, so the line would stay up, against FR-149 | `src/app/audio/index.ts` `TrackStatus`, `fetchFile` | Add a status `fetched`: the bytes are in hand and decoding waits for the unlock. The setup screen shows no line for it | A-508 | accepted-risk | no |
| CH-03 | FR-147 ("The music has no `stop` entry any more"), FR-153 | consistency | After a hidden spell, `reconcile` stops a bed that the flow no longer owes and logs `stop`. While hidden, a cut is logged as a `drop` and never run | `index.ts` `reconcile`, `update` (hidden branch; today's code drops a cut while hidden) | No cut can arrive while hidden: every cut follows a host press (A-506), and a hidden tab receives no clicks or key presses (A-509). On return, reconcile only ever starts the music (when FR-147 says it plays and it is not playing) and never stops it, so no `stop` entry is written | A-509 | accepted-risk | no |
| CH-04 | NFR-67 ("0 occurrences … of the cue IDs C1 to C3 and C5 to C15 in `src/app/audio/`, outside tests") | nfr | A plain text search also hits comments ("C13's cut points") and `test-support/fake-audio.ts`. The check has no defined command, so two people would count differently | `src/app/audio/*.ts` comments; `test-support/` | One command in `seam.test.ts`: whole-word `C([1-35-9]\|1[0-5])` and `createOscillator` over `src/app/audio/**/*.ts`, excluding `*.test.ts` and `test-support/`, expecting 0 matches. Comments are rewritten, not exempted | lane | answered | no |
| CH-05 | NFR-65 (audio payload) with NFR-25 restated (≤ 30 KB) | consistency | NFR-25's 30 KB, NFR-65's "no larger than at that commit" and the 12,861 B constant in `audio-budget.spec.ts` all bound the same measure, the gzipped audio payload as that spec counts it | `e2e/audio-budget.spec.ts:49` | The tightest binds: the recorded 5,615 B. The spec reads it from the same JSON file | lane | answered | no |
| CH-06 | FR-149, FR-150, the browser specs of A-505 | edge-case | Every spec that expects a C4 `start` at GO now depends on a 3 MB file being decoded before GO. On a busy machine it decodes late, the start is logged `late`, and the spec fails at random | `e2e/audio-flow.spec.ts` (C4 within 100 ms of GO); A-497 | Specs that need music at GO wait for the decoded state before pressing Start; only the late-start case holds the download back on purpose | A-511 | accepted-risk | no |
| CH-07 | FR-151 | edge-case | When the browser has no usable `AudioContext`, the shell marks the track failed today. The new text says "pick another track or reload", which cannot help there | `src/app/shell.ts:274-282` `audioGone` | Keep one message: the race runs silent in both cases, which the text states correctly; the retry advice is harmless. No new string | A-510 | accepted-risk | no |
| CH-08 | Delta §10 ("`synth.ts` reduced to the file voice and `prepareFile`"); review size | simpler-alternative | Trimming `synth.ts` in place leaves a file named for synthesis that holds none, and under the Brief's review count (whole deleted files listed, not counted) it puts about 196 deleted recipe lines into the counted diff | `synth.ts` (241 lines, about 45 kept) | Delete `synth.ts` (listed, 241 lines) and move `prepareFile`, `fileVoice` and the buffer-source helper unchanged into `src/app/audio/file-voice.ts` (about 45 counted lines). Same code, a name that says what it holds | A-513 | accepted-risk | no |
| CH-09 | Delta §10 (documents touched) | completeness | `README.md` "Sound" describes every synthesised cue and "Race beat" as the default. The delta names R-024 but not the README, so the shipped docs would contradict the game | `README.md:124-192` | The DC lane rewrites "Sound" (technical-writer-agent) beside R-024 (project-governance-agent) | A-516 | accepted-risk | no |

## 3. Lens scorecard

| Requirement | clarity | completeness | consistency | conflict | feasibility | value | simpler-alternative | edge-case | nfr | security-compliance |
|---|---|---|---|---|---|---|---|---|---|---|
| FR-145, FR-146 | clean | clean | clean | clean (Q-60 superseded by Virgo's answer) | clean | clean | clean | clean (folder without North Pole GP: first by label, delta §3 table) | clean | clean |
| FR-147 | clean (end-of-music table) | clean | CH-03 | clean (Q-111) | clean | clean | clean | CH-03 | clean | clean |
| FR-148 | clean | clean | clean | clean (ADR-006, ADR-008 superseded by ADR-010) | clean | clean | CH-08 | clean | CH-04 | clean |
| FR-149 | clean | CH-02 | clean | clean (R-024 clause (3) reworded, Q-114) | clean | clean | clean | CH-06 | clean | clean |
| FR-150 | clean | clean | clean | clean | clean | clean | clean | CH-06 | clean (NFR-27 exemption stated) | clean |
| FR-151 | clean | clean | clean | clean | clean | clean | clean | CH-07 | clean | clean |
| FR-152 | clean | clean | clean | clean | clean | clean | clean | clean | clean | clean |
| FR-153 | clean | clean | CH-03 | clean | clean | clean | clean | CH-03 | clean | clean |
| BR-25 | clean | CH-09 | clean | clean | clean | clean | clean | clean | clean | clean (only committed files play, BR-24; ADR-009's injection guard holds) |
| NFR-65 | clean | clean | CH-05 | clean | CH-01 | clean | clean | clean | CH-01 | clean |
| NFR-66 | clean | clean | clean | clean | clean | clean | clean | clean | clean | clean |
| NFR-67 | clean | clean | clean | clean | clean | clean | clean | clean | CH-04 | clean |

## 4. Definition of Ready scorecard

| # | Criterion | Status | Note |
|---|---|---|---|
| DoR-01 | INCOSE C1–C15 pass | met | one testable statement per FR; the end-of-music table removes the stop/cut ambiguity |
| DoR-02 | Testable behaviour (EARS / Gherkin) | met | EARS FR-145 to FR-153; Story 8.5 has five scenarios |
| DoR-03 | Measurable NFRs | met | NFR-65 to NFR-67 carry numbers; CH-01 and CH-04 fix how they are measured |
| DoR-04 | Glossary, one meaning per term | met | "race music" is a file track; "cue" is C4 only (delta D5) |
| DoR-05 | No conflict with ADRs or invariants | met | ADR-006 and ADR-008 superseded by ADR-010; R-024 reworded with Virgo's approval (Q-114); INV-1 kept (NFR-63) |
| DoR-06 | Data known at field level | met | nothing stored; the in-memory cue-log entry, track status and session default are listed in the Brief §6 |
| DoR-07 | Dependencies and owners named | met | WI-20261220-01 merges first (Virgo, 2026-12-21); R-024 owner is project governance |
| DoR-08 | At least three non-goals | met | NG-42 to NG-45 |
| DoR-09 | Blocking challenges closed | met | none blocking; CH-01 to CH-03 and CH-06 to CH-09 carried by A-507 to A-516 |

## 5. Assumptions raised in this round

| ID | Assumption | Challenge |
|---|---|---|
| A-507 | The NFR-65 base is `d06c358`'s build: 475,708 B gzipped JS and 5,615 B audio payload with the three files. If the merge-base's build inputs differ from `d06c358`'s, T-FE-01 re-measures there and that figure replaces it. For a folder of more than three files, the JS bound adds 100 B per file over three, a tolerance NFR-65 does not give and Virgo is asked to confirm | CH-01 |
| A-508 | `TrackStatus` gains `fetched`: bytes downloaded, decode waiting for the unlock; no line shows for it | CH-02 |
| A-509 | No cut arrives while hidden; on return the module only starts the music when FR-147 says it plays; no C4 `stop` entry is ever written | CH-03 |
| A-510 | FR-151's message also shows when the browser has no usable `AudioContext` | CH-07 |
| A-511 | Browser specs that need music at GO wait until the track is decoded before pressing Start | CH-06 |
| A-513 | `synth.ts` is deleted; its file-playing code moves unchanged into `src/app/audio/file-voice.ts` | CH-08 |
| A-516 | The DC lane rewrites `README.md` "Sound" for the mp3-only game | CH-09 |

A-512, A-514, A-515 and A-517 come from designing the Brief, not from this review, and are listed in its §12.
