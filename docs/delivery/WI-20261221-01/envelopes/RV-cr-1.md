## Stage return: WI-20261221-01/RV attempt 1

**Verdict:** PASS
**Brief:** SB-WI-20261221-01-v1 · **Skill:** engineering:code-review · **Date:** 2026-12-21T09:00:00Z

Reviewed at 955d6d8 (base 086ce88) by reading the final source of the six trunk files plus `tunes.ts`, `track-names.ts`, `file-voice.ts`, `harness.ts`, the shell wiring, and the new or rewritten tests (`music.test.ts`, `file.test.ts`, `tunes.test.ts`, `options.test.ts`, `seam.test.ts`, the budget specs). The impact file named in the prompt (`review/cr.impact.md`) does not exist; I took callers from `git grep` and from `shell.ts`. Deleted files (`synth.ts`, `cues/mixer/visibility/tune/synth/catchup-track` tests, `audio-flow`, `music-qa`, `music-qa2`): `git grep` at 955d6d8 finds no import of `synth`, `SYNTH_TRACKS`, `TUNES` or `race-beat` in `src` or `e2e` except in tests that assert their absence; README still describes Race beat (T-DC-01, after G3). Four parts, one verdict each: part 1 (T-FE-02) PASS, part 2 (T-FE-03-04) PASS, part 3 (T-FE-05 src and tests) PASS, part 4 (T-FE-06-07) PASS. No S1 or S2.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV-cr-1-01 | S3-medium | part 1, `src/app/options.test.ts:47` (and the `synth` filter at :44) | The "whole patch is refused" case calls `o.set({ tune: 'race-beat' as never, clockSeconds: 90 })` without the `!TRACKS.includes` filter the line above uses. AC-FE-02 (b) makes `race-beat.mp3` a legal folder file. Once Virgo drops a `race-beat.mp3` in `public/music/`, `isTrack('race-beat')` is true, the patch is accepted, clockSeconds becomes 90 and `expect(...).toBe(60)` fails, so a valid file turns the unit suite red (the Brief's "a new file needs no test edit", A-482). | Use an ID no file name can be, such as `'a/b'` (a name directly in the folder has no slash), in place of `'race-beat'` on that line. Reproduce: `touch public/music/race-beat.mp3` (valid mp3 bytes), `pnpm exec vitest run src/app/options.test.ts`. | AC-FE-01 (c) |
| RV-cr-1-02 | S3-medium | part 2, `src/app/audio/file.test.ts` AC-FE-06 (b), `OTHER = TRACKS[1]!` (line 13) | The Brief supports a one-file folder (§8 "one file shows a one-entry dropdown"; break-it list names it). With one file `OTHER` is `undefined`: `setTune(undefined)` fetches nothing and the case expects `[NPG, OTHER, NPG]` in `load.mock.calls`, so it fails (actual `[NPG, NPG]`). The `describe.skipIf(!TRACKS[1])` guard covers the older block only, not the new AC-FE-04 to 06 blocks. | Guard the case with `it.skipIf(!TRACKS[1])`, or build the "other" track from a second injected ID the fake loader accepts. Reproduce: leave one `.mp3` in `public/music/` and run `vitest run src/app/audio/file.test.ts`. | AC-FE-06 (b) |
| RV-cr-1-03 | S4-low | part 2, `src/app/audio/index.ts` `settle` (`if (tune !== t || ...) return void (file = null)`) | The `tune !== t` arm is unreachable: `setTune` sets `tune = track` and replaces `file` in the same call, so a result for a track no longer picked already returns at `file !== me`. Dead branch with a misleading comment ("not picked any more: dropped"). | Reduce to `if (!buffer && e === undefined) return void (file = null)`, or delete the line if the second arm is also unreachable (the pipeline returns `null` only after the `file !== me || tune !== t` check). | - |
| RV-cr-1-04 | S4-low | part 3, `src/app/audio/cues.ts` `CueView`, `cueView`, `src/app/shell.ts` `playCues` | After the rewrite `cueActions` reads only `flow` and `command`; `digit`, `finishedCount`, `remainingMs`, `runners` are built every sync (the shell still calls `countdownDigit` for the audio call only) and read by nothing but `music.test.ts`. `CueLogEntry.action` also still lists `'stop'`, which can no longer occur (the log type and `expectLatency` keep it). The Brief says CueView and Hint are kept, so this is not a defect; it is leftover surface. | Next item: shrink `CueView` to `{ flow, command }`, drop `'stop'` from the action union, remove `digit` computation in `playCues`. | - |
| RV-cr-1-05 | S4-low | pre-existing, `src/build/music-files.ts` `configureServer` | The dev middleware compares `req.url` to `/${x.file}` and ignores Vite's `base`; with a non-root `base` Vite strips it first, so this is fine today, but it is not tested with a base. Not introduced here. | None for this item. | - |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261221-01-20261221T0504/RV-cr-1.md | report | This envelope |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| break-it: music never cut by a mid-flow Restart countdown (one start per race) | read `shell.ts` `restartCountdown` and `arena.ts` `restart.hidden = s.state !== 'START_COUNTDOWN'`, `cues.ts`, `music.test.ts` AC-FE-07 (d) | 0 | held: the control exists only in START_COUNTDOWN, before GO, so `wants` is false and nothing plays; the next GO starts once and the case asserts `[['start', null]]` |
| break-it: Race again, New race and stop reach the cut (hint lost, or flow not in the BEFORE set) | read `flow.ts` `flowFor`, `shell.ts` `raceAgain`, `newRace`, `stop`, `cueActions`, `music.test.ts` cut cases | 0 | held: Race again lands in Ready, New race in Rules or Assembly, a stop in Cancelled; the hint is set inside the command and consumed in the same sync; Podium, Results and Cancelled sources are all covered, and a stop with no bed only clears `wants` |
| break-it: a late decode after a cut, after a re-pick during the default's download, or while hidden starts music | read `index.ts` `fetchFile`, `settle`, `startAfterGo`, `run`; `file.test.ts` AC-FE-05 (b) to (d), AC-FE-06 (b) | 0 | held: `wants` is cleared by every cut, a re-pick replaces `file` so the old `settle` returns at `file !== me`, `hidden` blocks the start and the return handler starts it with `late` or `catch-up`; mixer `play` replaces rather than stacks |
| break-it: no AudioContext at all, or its constructor throws, with the default fetched at load | read `shell.ts` `tellAudio`, `audioGone`, unlock factory | 0 | held: `typeof AudioContext === 'undefined'` and a throwing constructor both set `noAudio`; a file track then shows `failed` and is not handed to the module; races stay silent |
| break-it: folder edge cases: empty folder, no `north-pole-gp.mp3`, name equal to a reserved or Object-property ID | read `music-files.ts` `listMusic`, `tunes.ts` `FILES`/`isFileTrack`, `tunes.test.ts` | 0 | held: empty folder (or missing dir) returns the FR-152 error and `this.error` stops the build; first track is then the first in order; `Object.hasOwn` and `fromEntries` keep `constructor`, `__proto__` from being tracks; but see RV-cr-1-01 and -02 for tests that assume a folder shape |
| break-it: a track picked via `options.set({ tune: 'race-beat' })` or any non-file ID reaches the audio module or engine | read `options.ts` `set`, `isTrack`, `shell.ts` `picked()`, `audio` imports in `seam.test.ts` | 0 | held: `isTrack` is `TRACKS.includes`, the patch is refused whole, the tune goes only to `audio.setTune`, and the seam test keeps the audio module free of engine runtime imports |

### Acceptance criteria status
| AC | Status | Note |
|---|---|---|
| AC-FE-01 | met | `TRACKS` from the plugin, default `TRACKS[0]`, synthesised IDs refused, `SYNTH_TRACKS`/`TUNES` gone (see RV-cr-1-01 for a test fragility) |
| AC-FE-02 | met | `listMusic` empty-folder error and plain `race-beat.mp3`; the build-stop command is QA lane |
| AC-FE-03 | n/a | QA lane |
| AC-FE-04 | met | unit cases for loading, fetched, ready and one loader call; Chrome part is QA lane |
| AC-FE-05 | met | not-ready drop and late start cases read |
| AC-FE-06 | met | failure and no-fallback cases read (see RV-cr-1-02 for the one-file edge) |
| AC-FE-07 | met | `music.test.ts` covers start at GO, no cut on any ending, cuts at stop, Race again, New race |
| AC-FE-08 | met | seam test, `synth.ts` gone, mixer has one bed |
| AC-FE-09 | met | mute, locked, hidden and catch-up cases read; Chrome specs are QA lane |
| AC-FE-10 | n/a | QA lane |
| AC-FE-11 | n/a | QA lane |
| AC-FE-12 | n/a | QA lane |
| AC-FE-13 | n/a | QA lane |
| AC-DC-01 | n/a | QA lane (documentation, after G3) |
| AC-DC-02 | n/a | QA lane (documentation, after G3) |

### Assumptions
- Branch `feat/WI-20261221-01` was not resolvable by name in the main checkout; I read commit 955d6d8 with `git show`, as the notes allow.
- I did not re-run the suite; the lane's recorded exit codes are taken as given.

### Open questions
- None

### Handoff notes for next lane
- Human reader: the files to read are `src/app/audio/index.ts` (the `run`, `startAfterGo` and `fetchFile` paths), `cues.ts` and `mixer.ts`; they are short and the break-it rows above trace them.
- RV-cr-1-01 and -02 are test-only and fail only when the folder changes (a `race-beat.mp3` added, or one file left); fix before Virgo adds files, or accept and note.
