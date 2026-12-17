## Stage return: WI-20261216-01/FE attempt 2

**Verdict:** PASS
**Brief:** SB-WI-20261216-01-v2 · **Skill:** nextjs-principal-agent · **Date:** 2026-12-17T02:30:00Z

Branch `feat/WI-20261216-01-fe` (worktree `.claude/worktrees/agent-aef7b90d09a305e88`), head **5ae2259**, clean tree. It was 7af3bcf before this attempt.

Attempt 2 fixes the G3 attempt-1 review findings: RV-fe-1-01 to RV-fe-1-07 and RV-fe-2-01 to RV-fe-2-04. RV-fe-2-05 is left alone as ruled; it predates this change and goes to the report as a follow-up. `public/music/north-pole-gp.mp3` is still uncommitted, and is listed in the shared `.git/info/exclude`.

**Commits:**

| Commit | Fixes |
|---|---|
| 92a7a2e | RV-fe-2-01; also RV-fe-2-04's seam pin |
| 90a8041 | RV-fe-2-02 |
| 11a1cea | RV-fe-2-03, RV-fe-2-04, RV-fe-1-02 |
| ac206e1 | RV-fe-1-01, RV-fe-1-04 |
| 5ae2259 | RV-fe-1-03, RV-fe-1-06, RV-fe-1-07 |

### Findings
None

## Accepted without fix
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| FE-1-01 | S2-high | `src/app/audio/tunes.test.ts` REFERENCES, `tunes.ts` (`deck-the-halls`, `william-tell`, `mountain-king`) | Accepted without fix by Virgo, 2026-12-17. The three references were typed from the commonly published melody, not from the cited prints, so the test proves the encoding only. William Tell bars 4, 7 and 8 are the least certain | None: accepted without fix by Virgo, 2026-12-17 ('Accept, skip scans'; run-ledger.md Ruling row) | AC-FE-01 c |

### Review findings fixed in this attempt
| ID | Severity | What changed | Proof |
|---|---|---|---|
| RV-fe-2-01 | S2-high | `shell.ts` (inside `startApp`): every hand-over of the track goes through one `tellAudio()`. With no audio context, a file track is not handed over: the status stays "failed" and nothing downloads. That covers the import's hand-over, `playCues` and `pickMusic`. The seam guard pins `audio?.setTune(` to that one site. I added two regression e2e cases, one per load order the finding names: the chunk loaded before the pick, then Deal; and the pick before the chunk loads | `app-setup.spec.ts -g "RV-fe-2-01"`: exit 1 against 7af3bcf's `shell.ts` (status read "Đang tải nhạc…" in both cases), then exit 0 with the fix. 0 `music/` requests |
| RV-fe-2-02 | S3-medium | `app.css`: removed `.music-status:empty { display: none }`. The `role="status"` node now stays in the accessibility tree while empty, like `windowText` and `count` | `app-setup.spec.ts -g music` 12 passed (clip and overlap cases included) |
| RV-fe-2-03 | S4-low | `index.ts` `fetchFile`: after the download, and after the context is ready, a track that is no longer picked is dropped before `decodeAudioData` | `file.test.ts` (e): `decoded` is 0 for a fetch picked away |
| RV-fe-2-04 | S4-low | `loader.ts`: the unused `signal` is gone, so the call is `fetch(FILES[track].file)`; the seam guard pins that | `seam.test.ts` |
| RV-fe-1-01 | S3-medium | New `catchup-track.test.ts`. WI-05's catch-up cases run with `jingle-bells` and with the decoded `north-pole-gp`: visibility (b, c), a catch-up in Racing that restarts C4 with the race track, RV-B-01 through `createShell` (seed 4602), RV-B-04 repro A, and the background-tab load. Each also asserts the C4 log `tune` | 10 cases, exit 0. No red: they cover behaviour that was already there |
| RV-fe-1-02 | S4-low | `synth.ts` exports `dropTunes()`. `setTune` of a file track calls it, so no synthesised tune's samples sit beside the decoded file (Q-09) | `file.test.ts` "Q-09 (RV-fe-1-02)" |
| RV-fe-1-03 | S4-low | `tunes.test.ts` asserts the file's loop points are 0/0, the whole buffer. The comment says that `prepareFile`'s fades and the harness seam both assume this, and must move before real loop points are set | `tunes.test.ts` (a) |
| RV-fe-1-04 | S4-low | `tune.test.ts` (d) now asserts that no voice started, that the buffer is still Deck the Halls, and that the bed is C4. The case at :88 is retitled to what it proves, "a race that ended while hidden resumes no bed"; the fresh-C4 case is the next test | `tune.test.ts` |
| RV-fe-1-05 | S4-low | Render times are reported below under Q-09 | - |
| RV-fe-1-06 | S4-low | The `tunes.test.ts` comment now says the print check (A-411) was waived by Virgo on 2026-12-17 ('Accept, skip scans') | - |
| RV-fe-1-07 | S4-low | `fake-audio.ts`: `resume()` indent | - |

**Q-09, tune render times** (`renderTrack`, 48 kHz, Node on this Mac, `synth.test.ts`; measured while the e2e suite ran beside it):

| Tune | Time | Samples |
|---|---|---|
| merry-christmas | 55 ms | 480,000 |
| jingle-bells | 143 ms | 1,152,000 |
| deck-the-halls | 138 ms | 1,152,000 |
| william-tell | 58 ms | 384,000 |
| mountain-king | 44 ms | 384,000 |

The reviewer measured 41 to 131 ms. A render runs synchronously on the pick (a Setup interaction), never on the GO frame. Q-09 does not gate it.

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| src/app/shell.ts | code (trunk) | `tellAudio()` inside `startApp`; BOOT untouched |
| src/app/audio/index.ts | code (trunk) | no decode after a pick-away; `dropTunes()` on a file pick |
| src/app/audio/loader.ts, synth.ts | code | the `signal` removed; `dropTunes` |
| src/app/audio/catchup-track.test.ts, tune.test.ts, file.test.ts, tunes.test.ts, test-support/fake-audio.ts | code | the review's test fixes |
| src/app/seam.test.ts | code (trunk) | the one `setTune` site; the loader pin |
| e2e/app-setup.spec.ts | code | two RV-fe-2-01 regression cases |
| src/styles/app.css | code | the status line stays rendered |
| evidence/fe/setup-music-*.png, audio-*.png | screenshot | re-taken by this attempt's runs |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| RV-fe-2-01 test (red) | pnpm exec playwright test e2e/app-setup.spec.ts -g "RV-fe-2-01" (7af3bcf's shell.ts) | 1 | 2 failed: "Đang tải nhạc…" replaced the failure text |
| RV-fe-2-01 | pnpm exec playwright test e2e/app-setup.spec.ts -g music | 0 | 12 passed, 92a7a2e |
| unit | pnpm exec vitest run src/app/audio src/app/seam.test.ts | 0 | 122 passed |
| typecheck, unit | pnpm typecheck && pnpm test | 0 | 528 passed, at 5ae2259 before commit |
| T-FE-01 | pnpm exec vitest run src/app/audio/tunes.test.ts | 0 | 5ae2259: covered by the T-FE-08 run at 5ae2259 (unit 528 passed, e2e 144 passed), which ran every file this command runs; own command last run at 510a0f5 |
| T-FE-02 | pnpm exec vitest run src/app/audio && pnpm exec playwright test e2e/audio-levels.spec.ts | 0 | 5ae2259: covered by the T-FE-08 run at 5ae2259 (unit 528 passed, e2e 144 passed), which ran every file this command runs; own command last run at b1e6a02; the audio unit suite was re-run for this attempt (122 passed) |
| T-FE-03 | pnpm exec vitest run src/app/audio | 0 | 5ae2259: covered by the T-FE-08 run at 5ae2259 (unit 528 passed, e2e 144 passed), which ran every file this command runs; own command re-run for this attempt before commit: 122 passed with seam.test.ts |
| T-FE-04 | pnpm exec vitest run src/app/options.test.ts src/app/seam.test.ts | 0 | 5ae2259: covered by the T-FE-08 run at 5ae2259 (unit 528 passed, e2e 144 passed), which ran every file this command runs; own command last run at 42d01b5 |
| T-FE-05 | pnpm exec playwright test e2e/app-setup.spec.ts -g music | 0 | 5ae2259: covered by the T-FE-08 run at 5ae2259 (unit 528 passed, e2e 144 passed), which ran every file this command runs; own command re-run for this attempt: 12 passed at 92a7a2e's code |
| T-FE-06 | pnpm exec vitest run src/app/audio/inv1.test.ts src/app/seam.test.ts | 0 | 5ae2259: covered by the T-FE-08 run at 5ae2259 (unit 528 passed, e2e 144 passed), which ran every file this command runs; own command last run at ba156e8 (INV-1 510 races, 60.2 s) |
| T-FE-07 | pnpm build && pnpm exec playwright test e2e/audio-flow.spec.ts -g music && pnpm exec playwright test e2e/audio-budget.spec.ts | 0 | 5ae2259: covered by the T-FE-08 run at 5ae2259 (unit 528 passed, e2e 144 passed), which ran every file this command runs; own command last run at 7af3bcf |
| T-FE-09 | pnpm exec vitest run src/app/audio/tunes.test.ts && pnpm exec playwright test e2e/audio-levels.spec.ts | 0 | 5ae2259: covered by the T-FE-08 run at 5ae2259 (unit 528 passed, e2e 144 passed), which ran every file this command runs; own command last run at 510a0f5 |
| T-FE-10 | pnpm exec vitest run src/app/audio | 0 | 5ae2259: covered by the T-FE-08 run at 5ae2259 (unit 528 passed, e2e 144 passed), which ran every file this command runs; own command re-run for this attempt: 122 passed with seam.test.ts |
| T-FE-11 | pnpm exec vitest run src/app && pnpm exec playwright test e2e/app-setup.spec.ts -g music | 0 | 5ae2259: covered by the T-FE-08 run at 5ae2259 (unit 528 passed, e2e 144 passed), which ran every file this command runs; own e2e half re-run for this attempt: 12 passed |
| T-FE-12 | pnpm exec playwright test e2e/audio-file.spec.ts && pnpm exec vitest run src/app/audio/inv1.test.ts | 0 | 5ae2259: covered by the T-FE-08 run at 5ae2259 (unit 528 passed, e2e 144 passed), which ran every file this command runs; own command last run at ba156e8 |
| T-FE-08 | git diff --exit-code main -- package.json pnpm-lock.yaml src/app/audio/cues.ts src/app/audio/mixer.ts && pnpm install --frozen-lockfile && pnpm typecheck && pnpm test && pnpm build && pnpm e2e | 0 | 5ae2259; unit 528 passed; e2e 144 passed, 1 skipped (TC-17, `PERF=1` only), 59.9 min. Another lane held 4173/4174, so `pnpm e2e` ran as `playwright test` on the temporary 4373/4374 config copy (same specs and settings) |
| audit | python3 …/nextjs-principal-agent/scripts/audit_project.py /Users/devvirgo/Workspace/primetech/werewolf-racing/.claude/worktrees/agent-aef7b90d09a305e88 | 0 | 5ae2259, clean tree: 0 blocking, 0 should-fix, 0 nits, 0 notes. The script notes floors.json is 36 days old; static scan only |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | (a), (b) and (d) pass in `tunes.test.ts`. (c) is met by Virgo's ruling of 2026-12-17, 'Accept, skip scans' (run-ledger.md, Ruling row): the three melodies are the commonly published ones and were not checked against the prints |
| AC-FE-02 | met | `synth.test.ts`, `audio-levels.spec.ts`; T-FE-08 |
| AC-FE-03 | met | `tune.test.ts`, `catchup-track.test.ts` (the catch-up with a tune, RV-fe-1-01), and the unchanged `mute.test.ts` and `visibility.test.ts`; T-FE-08 |
| AC-FE-04 | met | `options.test.ts`, `seam.test.ts`; T-FE-08 |
| AC-FE-05 | met | `app-setup.spec.ts -g music`; T-FE-08 |
| AC-FE-06 | met | `inv1.test.ts` (510 races, ≤ 90 s), track seam guards; T-FE-08 |
| AC-FE-07 | met | `audio-flow.spec.ts -g music`; T-FE-08 |
| AC-FE-08 | met | `audio-budget.spec.ts`; T-FE-08 |
| AC-FE-09 | met | T-FE-08 |
| AC-FE-10 | met | `file.test.ts`, `catchup-track.test.ts` (file track); T-FE-08 |
| AC-FE-11 | met | `audio-levels.spec.ts` `music file`; T-FE-08 |
| AC-FE-12 | met | `audio-file.spec.ts`; `app-setup.spec.ts` "music status", including the RV-fe-2-01 regressions (b: failure text with no audio context, whatever the load order); T-FE-08 |

### Assumptions
- **RV-fe-2-01:** with no audio context, the audio module keeps its previous track rather than receiving the file track. Nothing plays without a context anyway, and the race is unchanged (INV-1).
- **Picks in tests are gestures.** A real pick is a gesture, so the context exists before the decode. Playwright's `selectOption` fires no pointer event, so the specs rely on the earlier Continue click to unlock, as WI-05's specs do.
- **Port fallback.** When another lane held ports 4173 and 4174, the runs used a temporary untracked copy of `playwright.config.ts` on 4373 and 4374 (same specs and settings), deleted after each run.

### Open questions
- None.

### Handoff notes for next lane
- Trunk lines to read: `src/app/shell.ts` `tellAudio` and its three call sites; `src/app/audio/index.ts` `fetchFile` (the pick-away check) and `setTune` (`dropTunes`).
- RV-fe-2-05 is not addressed: it predates this change and goes to the report as a follow-up, as ruled.
- The mp3 must be present for `audio-budget.spec.ts` and `audio-file.spec.ts`.
