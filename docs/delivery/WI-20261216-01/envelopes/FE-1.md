## Stage return: WI-20261216-01/FE attempt 1

**Verdict:** PASS
**Brief:** SB-WI-20261216-01-v2 · **Skill:** nextjs-principal-agent · **Date:** 2026-12-16T18:06:00Z

Branch `feat/WI-20261216-01-fe` (worktree `.claude/worktrees/agent-aef7b90d09a305e88`), head **7af3bcf**, clean tree.

No S1 or S2 is open. FE-1-01 (S2, AC-FE-01 c, the three note references) was accepted without fix by Virgo on 2026-12-17 (run-ledger.md, Ruling row). The build is complete: T-FE-01 to T-FE-12 and T-FE-07/08 are done, and the whole suite passes at head (`pnpm test` 517, `pnpm e2e` 142 passed with 1 pre-existing PERF-only skip).

**Commits:**

| Task | Commit |
|---|---|
| v1 tasks | T-FE-01 e4eaac9, T-FE-02 b1e6a02, T-FE-03 cea819e, T-FE-04 42d01b5, T-FE-05 166e2c2, T-FE-06 c432461 and e7775e1 |
| v1 T-FE-07 | 785112b, then reverted in f24ce16 under the pause ruling |
| T-FE-09 | 510a0f5 |
| T-FE-10 | f7a6197 |
| T-FE-11 | 943149e |
| T-FE-12 | ba156e8 |
| T-FE-07 | e8fc688 (cherry-pick of 785112b), then 7af3bcf (v2 budget) |

**The music file:**
- `public/music/north-pole-gp.mp3` is in the worktree, byte-identical to Virgo's copy (`cmp`). It was never staged or committed.
- I added its path to `info/exclude`. In a worktree that file is the repository's shared `.git/info/exclude`, so the main checkout now ignores the file too. Virgo's commit of it needs `git add -f`, or the line removed first.

**Code payload:** 3,645 B gzipped at 267ef30, before the first change. 5,509 B at head (bound 12,861 B).

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| FE-1-02 | S3-medium | INV-1 duration | Resolved by the 90 s ruling. 510 races took 60.2 s, and the test now asserts ≤ 90 s | Resolved: none needed | AC-FE-06 a |
| FE-1-03 | S4-low | tunes chunk | Resolved by v2 AC-FE-08 a. The budget spec counts the `_tunes-*` chunk (664 B) even though the app reaches it statically | Resolved: counted in 7af3bcf | AC-FE-08 a |
| FE-1-04 | S4-low | `dist/music/north-pole-gp.mp3` | The copied file keeps Virgo's mode, `-rw-------` (600). `vite preview` serves it because it runs as the same user, and the spec's R_OK check passes. A deploy from git gets 644 (Q-17). A deploy straight from this `dist/` would carry 600 | Commit the file through git, as Q-17 says | AC-FE-08 b |

## Accepted without fix
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| FE-1-01 | S2-high | `src/app/audio/tunes.test.ts` REFERENCES, `tunes.ts` (`deck-the-halls`, `william-tell`, `mountain-king`) | Accepted without fix by Virgo, 2026-12-17. I typed the three references from the commonly published melody, not from the cited prints, so the test proves the encoding only. William Tell bars 4, 7 and 8 are the least certain | None: accepted without fix by Virgo, 2026-12-17 ('Accept, skip scans'; run-ledger.md Ruling row). A later correction is a line in the reference and the table | AC-FE-01 c |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| src/app/audio/tunes.ts | code | `TRACKS` is the one list. `FILES` holds `north-pole-gp`: path `music/north-pole-gp.mp3`, `gainDb` −8.0, `loopStart`/`loopEnd` 0/0 (whole file), approval "approved by Virgo, 2026-12-16". Also `isFileTrack`, `SYNTH_TRACKS` |
| src/app/audio/loader.ts | code | the audio module's one `fetch(`: `fetch(FILES[track].file, { signal })`, re-exported by `index.ts`. The harness imports it directly, so `audio.html` does not pull in the app entry |
| src/app/audio/index.ts | code (trunk) | `setTune` (file → `fetchFile`), `trackStatus`, `onTrackStatus`, the race's track fixed at its first C4 (reset at C3), `fallback_from`, release on pick-away, decode after `attach`, `AudioEnv.load` for tests |
| src/app/audio/synth.ts | code | `fileVoice` (plays the decoded buffer itself, no copy, with loop points), `prepareFile` (gain plus 10 ms end fades, once after decode), `renderTrack` limited to synthesised tracks |
| src/app/audio/file.test.ts, test-support/fake-audio.ts | code | TC-10, 12 cases on the fake sink with an injected loader; the fake gains `decodeAudioData`, `loopStart` and `loopEnd` |
| src/app/audio/harness.ts, e2e/audio-levels.spec.ts | code | the file bed measured through the loader, plus a `music file AC-FE-11` case |
| docs/delivery/WI-20261216-01/spike/north-pole-gp.md | doc | T-FE-09's measurement and the stored gain. Committed in 510a0f5: the main checkout's untracked copy of that folder has no file of this name, so the merge does not collide |
| src/app/context.ts, src/app/screens/setup.ts, src/app/strings.ts, src/styles/app.css | code | `musicStatus`, `act.pickMusic`, the status line `#setup-music-status` (`role="status"`), the seventh name and the two status strings |
| src/app/shell.ts | code (trunk) | Inside `startApp` only; BOOT untouched. `picked()` reads the track in one place; `noAudio` covers a failed import or no context; `onTrackStatus` refreshes Setup; `pickMusic` |
| src/app/seam.test.ts | code (trunk) | The existing request-guard line now allows `audio/loader.ts`. Appended blocks: the loader's exact call, the `public/music` approval guard, and the `picked()` guard |
| src/app/audio/inv1.test.ts | code | `seed mod 7` (the file seeds really decode and play as C4) plus 10 failing-file seeds; 90 s bound; log keys allow `fallback_from` |
| e2e/audio-file.spec.ts | code | TC-12: one plain GET, the file as C4, and fallback with the same podium |
| e2e/audio-budget.spec.ts, e2e/audio-flow.spec.ts | code | v2 budget checks and the merry-christmas music case |
| evidence/fe/setup-music-file-loading-vi.png, setup-music-file-loading-en.png | screenshot | file track loading (status line) |
| evidence/fe/setup-music-file-error-vi.png, setup-music-file-error-en.png | screenshot | file track failed (aborted request) |
| evidence/fe/setup-music-file-success-en.png | screenshot | file ready: status cleared |
| evidence/fe/setup-music-loading-vi.png, setup-music-success-vi.png, setup-music-success-en.png, setup-music-focus-vi.png, setup-music-open-vi.png, setup-music-open-en.png | screenshot | the dropdown (v1 states, re-taken with seven tracks in the T-FE-09 and T-FE-08 runs) |
| evidence/fe/audio-music-file-podium.png, audio-music-results.png, audio-levels-success.png | screenshot | race with the file, the merry-christmas race, and the levels render |
| audit_project.py /Users/devvirgo/Workspace/primetech/werewolf-racing | audit report | exit 0, 0 findings |

Evidence paths are under `/var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261216-01-20261216T1122/`. Empty is not applicable to the dropdown (§8).

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| T-FE-01 | pnpm exec vitest run src/app/audio/tunes.test.ts | 0 | e4eaac9 (red 1 first). Re-run green for v2 at 510a0f5 (12 passed) |
| T-FE-02 | pnpm exec vitest run src/app/audio && pnpm exec playwright test e2e/audio-levels.spec.ts | 0 | b1e6a02 (red 1 first) |
| T-FE-03 | pnpm exec vitest run src/app/audio | 0 | cea819e (red 1 first) |
| T-FE-04 | pnpm exec vitest run src/app/options.test.ts src/app/seam.test.ts | 0 | 42d01b5 (red 1 first) |
| T-FE-05 | pnpm exec playwright test e2e/app-setup.spec.ts -g music | 0 | 166e2c2 (red 1 first) |
| T-FE-06 | pnpm exec vitest run src/app/audio/inv1.test.ts src/app/seam.test.ts | 0 | c432461, e7775e1 (red 1 first) |
| T-FE-09 | pnpm exec vitest run src/app/audio/tunes.test.ts && pnpm exec playwright test e2e/audio-levels.spec.ts | 0 | 510a0f5; vitest 12 passed, e2e 3 passed; full unit suite 0 (505). No red run: I wrote the test alongside the entry |
| T-FE-10 test (red) | pnpm exec vitest run src/app/audio | 1 | 12 failed (file.test.ts before index.ts changes) |
| T-FE-10 | pnpm exec vitest run src/app/audio | 0 | f7a6197; 94 passed; full suite 0 (517) |
| T-FE-11 test (red) | pnpm exec playwright test e2e/app-setup.spec.ts -g "music status" | 1 | 3 failed |
| T-FE-11 | pnpm exec vitest run src/app && pnpm exec playwright test e2e/app-setup.spec.ts -g music | 0 | 943149e; 213 unit, then 10 e2e passed; status shown 14 ms after the pick; full suite 0 (517) |
| T-FE-12 | pnpm exec playwright test e2e/audio-file.spec.ts && pnpm exec vitest run src/app/audio/inv1.test.ts | 0 | ba156e8; 3 e2e passed (2.1 min); INV-1 510 races in 60.2 s. No red: the spec tests behaviour built in T-FE-10 and T-FE-11 |
| T-FE-07 | pnpm build && pnpm exec playwright test e2e/audio-flow.spec.ts -g music && pnpm exec playwright test e2e/audio-budget.spec.ts | 0 | e8fc688, 7af3bcf; flow 1 passed, budget 3 passed; code 5,509 B; one file, 3,073,329 B |
| T-FE-08 | git diff --exit-code main -- package.json pnpm-lock.yaml src/app/audio/cues.ts src/app/audio/mixer.ts && pnpm install --frozen-lockfile && pnpm typecheck && pnpm test && pnpm build && pnpm e2e | 0 | 7af3bcf; unit 517 passed; e2e 142 passed, 1 skipped (TC-17, `PERF=1` only), 59.5 min |
| audit | python3 …/nextjs-principal-agent/scripts/audit_project.py /Users/devvirgo/Workspace/primetech/werewolf-racing | 0 | clean |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | (a), (b) and (d) pass in `tunes.test.ts` at head, including the file entry. (c) is met by Virgo's ruling of 2026-12-17, 'Accept, skip scans' (run-ledger.md, Ruling row): the three melodies are the commonly published ones and were not checked against the prints (FE-1-01) |
| AC-FE-02 | met | `synth.test.ts` (race-beat hash `fe0b5255` = WI-05 at 267ef30); `audio-levels.spec.ts` for the six synthesised tracks; both inside T-FE-08's run at head |
| AC-FE-03 | met | `tune.test.ts`; unchanged `mute.test.ts` and `visibility.test.ts`; T-FE-08 |
| AC-FE-04 | met | `options.test.ts` iterates the seven `TRACKS`; `seam.test.ts`; T-FE-08 |
| AC-FE-05 | met | `app-setup.spec.ts -g music` with seven names; open-list screenshots at `size = 7`; T-FE-08 |
| AC-FE-06 | met | `inv1.test.ts`: 100 seeds × (on, off, toggled, throwing, `seed mod 7`) plus 10 failing-file seeds; every track, the file included, played as C4; 60.2 s ≤ 90 s. Track seam guards pass |
| AC-FE-07 | met | `audio-flow.spec.ts -g music`, exit 0 |
| AC-FE-08 | met | `audio-budget.spec.ts`, exit 0: code 5,509 B ≤ 12,861 B, tunes chunk counted, no `.mp3` counted; exactly `music/north-pole-gp.mp3`, 3,073,329 B ≤ 4 MB, readable; 0 `music/` requests from load to GO with race-beat. The 267ef30 payload, 3,645 B, is recorded above |
| AC-FE-09 | met | T-FE-08, exit 0. (c): the loader's exact `fetch(FILES[track].file, { signal })` guard and the `public/music` approval guard. The approval guard tolerates a missing folder, because the mp3 is not committed |
| AC-FE-10 | met | `file.test.ts`, 12 cases (a to f), exit 0 |
| AC-FE-11 | met | `audio-levels.spec.ts` `music file`: RMS −21.00 dBFS, master peak −2.65 dBFS, duck −6.00 dB, seam step 0 ≤ 0.314; the spike note is written |
| AC-FE-12 | met | `audio-file.spec.ts` (a, b, d, e, and c with the same podium as Race beat); `app-setup.spec.ts` "music status" (b and c; failure text on a failed import; unclipped in both languages) |

### Assumptions
- **Rulings applied:**
  - The INV-1 bound is 90 s.
  - The log fields are `tune` (what played) and `fallback_from`.
  - The race's track is fixed at its first C4 and cleared at C3 (GO).
  - The 10 ms fades go at both ends of the decoded buffer, never the file.
  - Option values are the track IDs.
- **Measured gain.** The stored −8.0 dB is the harness's −7.997 dB, rounded. Loop points 0/0 mean the whole decoded buffer (A-452), so the loop does not depend on the decode sample rate.
- **A fetch for a track no longer picked is discarded, not aborted** (AC-FE-10 e allows either). That lets a re-pick reuse it. `trackStatus` of a file track that is not held reports `failed`, meaning "not ready".
- **Retry needs another pick in between.** A native `select` fires no change event for the same option, so "pick it again to retry" means picking another track and then North Pole GP. That matches AC-FE-10 d.
- **The setup screen calls `ctx.act.pickMusic()` on the pick.** The shell does not sync on Setup by itself, so without it the fetch and the status would wait for an unrelated sync. `pickMusic` is a new `act` entry in `context.ts`, inside the lane's files.
- **The status line uses the plain help style**, not the error style, because it is a polite notice. It is hidden when empty.
- **Existing guard edited.** The request-guard line in `seam.test.ts` now allows `audio/loader.ts` (AC-FE-09 c asks for this). It was moved into T-FE-09's commit, which is where the `fetch(` lands. All other new guards are appended blocks.
- **Ports.** The v2 runs used ports 4173 and 4174, which were free. The v1 T-FE-02 and T-FE-05 runs used a temporary untracked copy of the config on 4373 and 4374, since deleted.
- **No Next.js surface.** No Server Actions or Route Handlers exist. The trust boundaries are the select value, checked by `isTrack`, and the one fixed-path GET.

### Open questions
- None. FE-1-01 (AC-FE-01 c) was accepted without fix by Virgo on 2026-12-17.

### Handoff notes for next lane
- Trunk lines to read: `src/app/audio/index.ts` (`raceTrack`, `fetchFile`, `voice`, `setTune`), `src/app/shell.ts` (the `startApp` block from `picked` through the import, and `pickMusic`), `src/app/options.ts` (one validation line), and the `seam.test.ts` request-guard line.
- AC-FE-08 b and the file-track e2e cases need `public/music/north-pole-gp.mp3` present. Without it the budget spec fails "exactly one audio file", and `audio-file.spec.ts` fails.
- QA: `#setup-music` with track-ID values; `#setup-music-status` with `role="status"`; C4 start entries carry `tune`, plus `fallback_from` when the file was not ready at the race's first C4.
