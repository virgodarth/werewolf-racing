## Stage return: WI-20261216-01/RV attempt 2

**Verdict:** PASS
**Brief:** SB-WI-20261216-01-v1 · **Skill:** nextjs-reviewer-agent · **Date:** 2026-12-17T03:01:00Z

This re-review covers part A at head **5ae2259** (it was 7af3bcf). It reads the fix delta `review/round1-delta.diff`, limited to the part A files and to where they reach into `index.ts`. **Tier: trunk.**

**Review outcome: approve.** All seven attempt-1 findings, RV-fe-1-01 to RV-fe-1-07, are closed. The fixes broke nothing in part A:
- the default race beat (C4) still renders exactly as at 267ef30;
- race-beat's samples survive the new `dropTunes()`;
- levels and seams are unchanged, because `tunes.ts` and the tune recipe were not touched.

No new finding.

**Part 1, spec compliance:** nothing Missing, Extra or Misunderstood remains in part A. `dropTunes()` is one export with two callers, and Q-09 asks for that behaviour.

### Findings
None

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| /private/tmp/claude-502/s/803458362929/scratchpad/rvfe1/run.ts, peak.ts | script (throwaway) | from attempt 1, re-run against 5ae2259's `synth.ts` and `tunes.ts` copied into the scratchpad |
| /private/tmp/claude-502/s/803458362929/scratchpad/rvfe1/drop.ts | script (throwaway) | new: checks that `dropTunes()` keeps race-beat's samples and drops a tune's |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| audit (copied from the FE-1 envelope; FE-2 records no re-run) | `python3 …/nextjs-principal-agent/scripts/audit_project.py /Users/devvirgo/Workspace/primetech/werewolf-racing` | 0 | clean, 0 findings. The delta changes no `package.json`, lockfile or Next.js surface |
| lane suite (copied from the FE-2 envelope) | T-FE-08 at 5ae2259: `pnpm typecheck && pnpm test && pnpm build && pnpm e2e` | 0 | unit 528 passed; e2e 144 passed, 1 skipped (TC-17, `PERF=1` only) |
| fix: RV-fe-1-01 | read `src/app/audio/catchup-track.test.ts` | 0 | closed: 5 cases × (`jingle-bells`, decoded `north-pole-gp`) = 10. They cover visibility (b, c), a catch-up in Racing that restarts C4, RV-B-01 through `createShell` (seed 4602), RV-B-04 repro A, and the background-tab load. Each asserts the C4 log `tune` with no `fallback_from` |
| fix: RV-fe-1-02 | read `synth.ts:173,185`, `index.ts:295`, `file.test.ts:148` | 0 | closed: `dropTunes()` runs when a file track is picked, and the test checks that Jingle Bells is rendered afresh afterwards |
| fix: RV-fe-1-03 | read `tunes.test.ts:72-74` | 0 | closed: the test asserts loop points `[0, 0]` and says why: the fades and the seam measure both assume the whole file loops |
| fix: RV-fe-1-04 | read `tune.test.ts:59-75` and `:91` | 0 | closed: (d) now asserts no new source, Deck the Halls still in the playing buffer, `stoppedAt` null and bed C4. The ended-race case is retitled to what it proves |
| fix: RV-fe-1-05 | read the FE-2 envelope's Q-09 table | 0 | closed: 44 to 143 ms per tune at 48 kHz, in line with my 41 to 131 ms given that the e2e suite was running beside it |
| fix: RV-fe-1-06, RV-fe-1-07 | read `tunes.test.ts:34-35`, `test-support/fake-audio.ts:141` | 0 | closed: the comment records Virgo's waiver of A-411; `resume()` is indented 2 spaces |
| break-it: the `dropTunes()` refactor evicts race-beat or changes the default C4 for a host who never picks | `node scratchpad/rvfe1/run.ts` and `node scratchpad/rvfe1/drop.ts` against 5ae2259's `synth.ts` | 0 | held: the hashes match 267ef30 (9b0ea5f5 at 44.1 kHz, fe0b5255 at 48 kHz). After `dropTunes()`, race-beat returns the same cached array while jingle-bells is rendered anew. Race-beat's key `C4:0:<rate>` falls outside `/^C4:[a-z]/` |
| break-it: a file-track pick calls `dropTunes()` mid-race, so a hidden-tab restart of a synthesised tune pays a 40 to 143 ms render on a race frame | read `index.ts:291-300` (`setTune` runs `dropTunes()` only when the track changes to a file track) and `shell.ts:287-289, 319, 367` (`tellAudio` passes `picked()`; options lock from Start the race until the result) | 0 | held: the picked track cannot change between GO and the result, so a tune played in a race is never dropped during it. With no audio context, `tellAudio` does not hand over a file track at all |
| break-it: the new catch-up cases pass without exercising the track, for example the file case silently falling back to race-beat | read `catchup-track.test.ts`: `picked()` asserts `trackStatus(track) === 'ready'` before the race; `isFile` reads the looped buffer's channel count (2 for the decoded file, 1 for a synth C4); `c4Tunes` expects `[[track, undefined]]` | 0 | held: a fallback would log `tune: 'race-beat'` with a `fallback_from` and play a mono buffer. Both are asserted against |
| break-it: levels or seams moved with the fix | `node scratchpad/rvfe1/peak.ts` (synthesised part) against 5ae2259 | 0 | held: the numbers match attempt 1. The worst busiest-mix peak is −2.52 dBFS and every seam at 44.1 kHz is below the largest step inside its loop. `tunes.ts` and `tuneRecipe` are unchanged in the delta |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | (a), (b) and (d) in `tunes.test.ts`, which now also pins the loop points. (c): accepted without fix by Virgo on 2026-12-17 (FE-1-01) and not checked against the prints |
| AC-FE-02 | met | (a) re-confirmed against 267ef30 at 44.1 and 48 kHz on 5ae2259. (b), (c) and (f) in `synth.test.ts`. (d) and (e) via the harness and `audio-levels.spec.ts` in FE-2's T-FE-08 run. Levels and seams re-checked (Checks run) |
| AC-FE-03 | met | (a) to (d) in `tune.test.ts`. (e): mute and the hidden tab in `tune.test.ts`; the catch-up with a picked tune in `catchup-track.test.ts` (RV-fe-1-01 closed) |
| AC-FE-10 | n/a | Part B reviewer's; the synth.ts share was checked here: `fileVoice` sets `loop = true` and the loop points without copying; `prepareFile` applies the gain once per decode; `dropTunes()` runs on a file-track pick |
| AC-FE-11 | met | `harness.ts` `fileTrack` and `spike/north-pole-gp.md`; per-channel levels checked in attempt 1. `prepareFile` and the harness are unchanged in the delta |

### Assumptions
- The Brief line keeps the prompt template's ID (v1), as in attempt 1. The ACs checked are those of `solution-brief.md` v2, accepted by Virgo on 2026-12-16.
- Scope: part A's files, plus `index.ts:291-300` and `shell.ts:287-319, 367`, where part A's `dropTunes()` is called and where the lock that keeps it safe sits. RV-fe-2-01 to RV-fe-2-04 (shell, setup, loader, app.css, and the `fetchFile` decode skip) are the part B reviewer's.
- No suite re-run. Exit codes come from the FE-2 envelope. My scratch checks ran copies of 5ae2259's `synth.ts` and `tunes.ts` under Node 26, outside Vitest. The worktree was not touched.

### Open questions
- None

### Handoff notes for next lane
- **For the part B reviewer:** in `index.ts:141`, `settle` treats `!buffer && e === undefined` as "picked away" and drops the file without calling `onTrackStatus`. A loader or decode that rejected with `undefined` would therefore leave "Loading music…" showing. Real `fetch` and `decodeAudioData` reject with an Error or DOMException, so I record it only as a note.
- **For the person reading the trunk files:** in part A, read `synth.ts` `samples()` and `dropTunes()` (168-188).
