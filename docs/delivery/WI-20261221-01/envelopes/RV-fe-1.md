## Stage return: WI-20261221-01/RV attempt 2

**Verdict:** PASS
**Brief:** SB-WI-20261221-01-v1 · **Skill:** nextjs-reviewer-agent · **Date:** 2026-12-21T07:46:14Z

Fix confirmation. Only the fix diff `955d6d8..580e4d8` was re-reviewed (`review/parts/fix1-955d6d8..580e4d8.diff`: 62558e0, 95140bb, 580e4d8; 11 files). RV-fe-1-02 was checked at the merged head `feat/WI-20261221-01` 8a334a2, which has no source change against 580e4d8 outside docs. Tier: trunk. Verdict: approve with nits.

All four attempt-1 findings are closed. The trunk edit to `shell.ts` in 95140bb (the countdown digit and its import dropped from the audio view) changes no behaviour: `cueActions` reads only the flow and the host command. Two new S4 nits are left over from 95140bb's narrowing. No S1 or S2 is open.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV-fe-1-01 | S3-medium | Part 4: `e2e/audio-helpers.ts` `musicReady` | 🟡 Closed in 580e4d8. `setup.ts:199` now writes `data-status` from `ctx.musicStatus`; `musicReady` waits for `data-status="ready"`; `app-setup.spec.ts` asserts `fetched` before the tap and `ready` after it | None | AC-FE-09 d, AC-FE-10 |
| RV-fe-1-02 | S3-medium | Parts 2 and 3, against `docs/steering/principles.md:36` (R-024) | 🟡 Closed at 8a334a2. Clause (1) now reads "Race sound is only the race music … No sound is synthesised in code", and clause (3) reads "The default track's file is fetched when the game loads; any other file is fetched only after the host picks its track". `constraints.md` was regenerated with the same text, and AC-DC-02's command exits 0 | None | AC-DC-02; R-024 |
| RV-fe-1-03 | S4-low | Parts 1 and 2: `file.test.ts`, `options.test.ts` | 🟢 Closed in 62558e0. AC-FE-06 (b) is now `it.skipIf(!TRACKS[1])`. `options.test.ts` refuses `NOT_LISTED` (it contains `/`, so it can never be a track) and drops folder names from the bad list | None | AC-FE-06 b, AC-FE-01 c |
| RV-fe-1-04 | S4-low | Part 2: `file.test.ts` | 🟢 Closed in 95140bb. `FakeNode`, `lastC4` and `nextRace` are gone, and the header and the `c4` comment are rewritten. The one comment it missed is filed as RV-fe-1-05 | None | - |
| RV-fe-1-05 | S4-low | Fix 95140bb: `src/app/audio/file.test.ts:36` | 🟢 Nit: the doc comment on `PAST_GO` still says "all eight runners crossing in Finishing". The views carry no counts since 95140bb, so the comment describes data that no longer exists | Change it to `/** The views from GO to Results. */` | - |
| RV-fe-1-06 | S4-low | Fix 95140bb: `e2e/audio-music.spec.ts:50` with `e2e/audio-helpers.ts:4` | 🟢 Nit: narrowing `CueLogEntry.action` to `'start' \| 'cut' \| 'drop'` turns `e.action === 'stop'` into a no-overlap comparison, which TS2367 flags in an editor. The build misses it only because `e2e/` is outside tsconfig's `include`. The runtime guard still works, since the log is page JSON, but the type now says the case cannot happen | Keep the runtime check and drop the type clash: `expect(log.filter((e) => e.cue !== 'C4')).toEqual([])`, as `expectLatency` already asserts `not.toBe('stop')` on every entry | AC-FE-10 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| 580e4d8 (fix head), 8a334a2 (`feat/WI-20261221-01` with the DC merge) | ref | Read in a scratch worktree, which has since been removed |
| docs/delivery/WI-20261221-01/review/parts/fix1-955d6d8..580e4d8.diff | input | The re-reviewed diff |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261221-01-20261221T0504/RV-fe-1.md | doc | This envelope, attempt 2 (for the OB lane, if the orchestrator runs it) |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| audit_project.py (re-run: FE code changed after the FE-1 envelope) | `python3 …/nextjs-reviewer-agent/scripts/audit_project.py <worktree at 8a334a2>` | 0 | No findings against the static rule set |
| Typecheck over src (no exit code was recorded for the fix round) | `pnpm exec tsc --noEmit` at 8a334a2 | 0 | Clean after the `CueView` and `CueLogEntry` narrowing |
| Changed unit tests | `pnpm exec vitest run src/app/audio/music.test.ts src/app/audio/file.test.ts src/app/options.test.ts src/app/seam.test.ts` at 8a334a2 | 0 | 4 files, 72 tests passed |
| AC-DC-02 (closes RV-fe-1-02) | AC-DC-02's command from the Brief, at 8a334a2 | 0 | The new R-024 wording is in `principles.md` and `constraints.md`; "Exception: a race-music" is gone; R-024 is in the governance changelog |
| break-it: fix 95140bb: the trimmed `CueView` loses a field that `cueActions` or the audio module still reads (digit, counts), so starts or cuts silently stop | Read `cues.ts` (`cueActions` reads only `prev.flow`, `next.flow` and `next.command`); `git grep -nE "\.(digit\|finishedCount\|remainingMs\|runners)\b" -- src/app/audio e2e/audio-*.ts`; tsc above | 0 | held: nothing reads the removed fields, and tsc and the AC-FE-07 cases pass |
| break-it: fix 95140bb: dropping `settle`'s `tune !== t` arm lets a track that is no longer picked be marked ready and played at GO | Read `index.ts:94, 119-141, 226-234`; `tunes.ts:8, 27-31`; `file.test.ts` Q-02 case | 0 | held: every `TRACKS` ID is a `FILES` key, so `setTune` either keeps `file` for the same track or replaces it, which makes `file !== me` the full guard. Play still requires `ready()` (`file.track === tune`) |
| break-it: fix 580e4d8: `musicReady` waits only on `data-status`, so it passes on a stale `ready` left by the previous pick, or never sees the value while the setup screen is hidden | Read `setup.ts:85-91, 196-199`, `shell.ts:275-278, 308` and `app-setup.spec.ts` (load cases under the Rules card) | 0 | held: every pick sets `loading` and renders before any module answer; only the picked track's status reaches `ctx.musicStatus`; `showMusic` re-renders setup while it is hidden. `ready` implies decoded, so the context is attached |
| break-it: fix 95140bb (trunk `shell.ts`): removing the countdown digit from the audio view drops a countdown sound or a timing the music depended on | Read `shell.ts:315-320` and `cues.ts:39-45`; `seam.test.ts` (the `audio?.update(cueView(` order check) | 0 | held: no countdown cue exists (FR-148); the countdown screen computes its own digit; the music starts on the Countdown → race flow change, which the view still carries |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | As in attempt 1; `options.test.ts` (c) now holds for any folder (RV-fe-1-03) |
| AC-FE-02 | met | As in attempt 1; `music-files.ts` is not touched by the fix |
| AC-FE-03 | met | As in attempt 1; `setup.ts` only gains the `data-status` attribute |
| AC-FE-04 | met | As in attempt 1, plus `app-setup.spec.ts` now asserts `fetched` before the tap and `ready` after it |
| AC-FE-05 | met | As in attempt 1; `file.test.ts` AC-FE-05 passes at 8a334a2 |
| AC-FE-06 | met | As in attempt 1; (b) is skipped only for a one-file folder, where FR-151's retry is a reload |
| AC-FE-07 | met | `music.test.ts` AC-FE-07 passes over the trimmed views; `cueActions` is unchanged |
| AC-FE-08 | met | As in attempt 1; `seam.test.ts` passes at 8a334a2 |
| AC-FE-09 | met | `music.test.ts` AC-FE-09 passes; (d)'s helper now waits for the decoded state (RV-fe-1-01 closed) |
| AC-FE-10 | n/a | QA lane: Chrome timing run |
| AC-FE-11 | n/a | QA lane: render measurement |
| AC-FE-12 | n/a | QA lane: byte measures; `inv1.test.ts` (c) uses the new `cueView(flow, command)` |
| AC-FE-13 | n/a | QA lane: whole suite on the fixed head |
| AC-DC-01 | n/a | DC lane: `doc_audit.py` not run here |
| AC-DC-02 | met | AC-DC-02's command exits 0 at 8a334a2 |

### Assumptions
- Attempt 1's assumptions still hold: this is not a Next.js app; CodeGraph was unavailable, so callers were checked with grep; severities map to S1–S4.
- I ran typecheck and the four changed unit files because the fix round came with no recorded exit codes. I did not run the whole suite or e2e; those belong to QA.
- 8a334a2 has no source change against 580e4d8 outside `docs/`, `README.md` and `CHANGELOG.md`, so the code checks at 8a334a2 cover the fix head.

### Open questions
- None

### Handoff notes for next lane
- Human reading list (trunk), unchanged from attempt 1, plus one item: `src/app/shell.ts:315-320`, where 95140bb removed the digit from the audio view.
- QA: run the whole suite on 8a334a2 (TC-09). The fix changed `musicReady` and the `CueView` shape, and audio-music, audio-unlock, toggles-race-only and audio-file all use them.
- FE (optional): RV-fe-1-05 and RV-fe-1-06 are one-line nits.
