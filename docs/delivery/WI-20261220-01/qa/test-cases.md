# WI-20261220-01 test cases (QA Part 1, Brief SB-WI-20261220-01-v2)

Sources: Brief v2 §9 TC-01 to TC-08 and the AC table; requirements delta Story 8.4, Task 8.b (FR-141, FR-142, A-470 as amended by Brief v2); UI states §8; API sketch §7.
Environment for browser cases: production build served by `vite preview` at `http://127.0.0.1:4174/werewolf-racing/`, Chrome, 1280×720. Selectors: `#setup-music`, `#setup-music-status` (the only test IDs §8 and today's specs use).

| TC | Proves | Story | Kind | Automated by |
|---|---|---|---|---|
| TC-01 | AC-FE-01, 10, 11, 12, 13 | 8.4 | unit | `src/build/music-files.test.ts` (FE lane), run by QA |
| TC-02 | AC-FE-02, 14 | 8.4, Task 8.b | shell | AC-FE-02 and AC-FE-14 commands, run by QA |
| TC-03 | AC-FE-03, 04 | 8.4 sc. 1, 2; Task 8.b | e2e + unit | `specs/music-folder.spec.ts` TC-03; AC-FE-03 command |
| TC-04 | AC-FE-05 a, b | 8.4 sc. 1 | e2e | `specs/music-folder.spec.ts` TC-04 |
| TC-05 | AC-FE-05 c, c2 | 8.4 sc. 3 | e2e | `specs/music-folder.spec.ts` TC-05 |
| TC-06 | AC-FE-06, 08 | 8.4 | e2e | lane specs `journey-budget`, `audio-budget`, `audio-levels` |
| TC-07 | AC-FE-07 | 8.4 | unit | `inv1.test.ts`, `seam.test.ts` |
| TC-08 | AC-FE-09, AC-DC-01, AC-DC-02 | all | shell | AC-FE-09, AC-DC-01, AC-DC-02 commands |
| TC-Q01 | AC-FE-04 (UI state Loading) | 8.4 sc. 1 | e2e | `specs/music-folder.spec.ts` TC-Q01 |
| TC-Q02 | AC-FE-05 c2 (200 non-audio) | 8.4 sc. 3 | e2e | `specs/music-folder.spec.ts` TC-Q02 |
| TC-Q03 | AC-FE-04 a (language switch keeps a file pick) | 8.4 sc. 1 | e2e | `specs/music-folder.spec.ts` TC-Q03 |
| TC-Q04 | AC-FE-04, FR-139 (UI state Empty: no extra file) | 8.4 sc. 2 | manual | needs a build with the two files removed; covered by AC-FE-11 unit |
| TC-Q05 | UI state Empty: North Pole GP absent, six tracks | 8.4 sc. 2 | manual | needs a rebuild without `north-pole-gp.mp3`; AC-FE-11 unit |
| TC-Q06 | AC-FE-12 boundary at the build (4,194,304 B passes) | 8.4 | shell | below |
| TC-Q07 | AC-FE-12 A-493 at the build (`日本.mp3` stops it) | 8.4 | shell | below |
| TC-Q08 | AC-FE-12 ship-name clash at the build | 8.4 | shell | below |
| TC-Q09 | AC-FE-05, Q-01: no request to `music/` until a file track is picked | 8.4 | e2e | `specs/music-folder.spec.ts` TC-Q09 |
| TC-Q10 | AC-FE-03 d: `options.set({ tune })` refuses an unknown ID | 8.4 | unit | `src/app/options.test.ts` (FE lane) |

## TC-01 Folder rules on fixture entries (Brief)
Pre: FE unit file exists. Steps: `pnpm exec vitest run src/build/music-files.test.ts`. Expected: the Brief's two scenarios: "Wolf Run", "Werewolf Howl", "DJ Mix 2" with IDs `wolf-run`, `werewolf_howl`, `DJ-mix-2`, sorted by label; `notes.txt`, `.DS_Store`, folder `old` ignored; 4,194,305 B, `race-beat.mp3`, `jingle bells.mp3` each one error naming file and rule; `Sói Chạy Đêm.mp3` (NFC and NFD) → label "Sói Chạy Đêm", file `music/soi-chay-dem.mp3`; with `soi-chay-dem.mp3` also present → one error naming both. Each `-t AC-FE-01/10/11/12/13` filter matches at least one test (a 0-test filter is `not met`). Exit 0.

## TC-02 Build ship list and oversize stop (Brief)
Pre: lane worktree, three files in `public/music/`. Steps: run the AC-FE-02 command, then the AC-FE-14 command verbatim. Expected: both exit 0; `test-results/build.log` has exactly three `^music: ` lines, each `music: <label> · <file> · <bytes> B`; `cap.log` names `long-mix.mp3`, 5000000 and 4 MiB (QA also greps the size and the limit, which the AC command does not); `git status public/music` clean afterwards.

## TC-03 Nine tracks in the dropdown (Brief)
Pre: production build with three files, fresh load, `vi`. Steps: open setup; read `#setup-music` options; switch to English; read again; check value; check clipping at 1280×720 and 1920×1080. Expected: vi = today's seven vi names, then the labels `listMusic` gives for the non-NPGP files ("Werewolf Howl", "Werewolf Start"), same in en; values end `…, north-pole-gp, werewolf-howl, werewolf-start` (9); value `race-beat`; 0 clipped options. Also run the AC-FE-03 command (exit 0).

## TC-04 A folder file plays (Brief)
Pre: autoplay launch, `?seed=4602`. Steps: pick `werewolf-howl`; wait for `#setup-music-status` empty; 8 names, 30 s, start; run to Podium. Expected: exactly one request whose path ends `/music/werewolf-howl.mp3`, method GET, no query, no body; one C4 `start` with `tune: "werewolf-howl"`, `start_at − event_at ≤ 100` ms.

## TC-05 A failing folder file falls back (Brief)
Pre: route `**/music/werewolf-howl.mp3` aborted. Steps: pick "Werewolf Howl"; observe status; start the seed 4602 race. Expected: status text "Không tải được nhạc, sẽ phát Nhịp đua. Chọn lại để thử lại."; C4 = one `start` with `tune: "race-beat"`, `fallback_from: "werewolf-howl"`, ≤ 100 ms after GO; podium equals the Race beat run.

## TC-06 Budget and levels (Brief)
Steps: `pnpm build && pnpm exec playwright test e2e/journey-budget.spec.ts e2e/audio-budget.spec.ts e2e/audio-levels.spec.ts`. Expected: exit 0; logged added gzipped JS ≤ 1,024 B (N = 3); `dist/music/*.mp3` = the three ship names, ASCII, each ≤ 4,194,304 B; 0 `music/` requests to GO with Race beat; audio payload ≤ 12,861 B; `test-results/music-files.measure.json` has a row per non-NPGP file with master peak ≤ −1 dBFS.

## TC-07 Race identical with any track (Brief)
Steps: AC-FE-07 command plus `grep -rnE 'TRACKS|TrackId|setTune|\.tune' src/engine src/app/seed.ts`. Expected: vitest exit 0; grep finds nothing (exit 1).

## TC-08 Whole suite and documents (Brief)
Steps: AC-FE-09, AC-DC-01, AC-DC-02 commands. Expected: each exit 0.

## TC-Q01 Loading state for a folder file
Pre: route to `werewolf-howl.mp3` held until released. Steps: pick it. Expected: status "Loading music…" text in the current language (vi string taken from `strings.ts`) while held; empty after release.

## TC-Q02 200 with bytes that are not audio
Pre: route fulfils 200, `audio/mpeg`, body `not audio`. Steps: as TC-05. Expected: same failure line and same C4 fallback as TC-05.

## TC-Q03 Language switch keeps a file pick
Steps: pick `werewolf-start`; switch language. Expected: value stays `werewolf-start`; its option text "Werewolf Start" in both languages.

## TC-Q04 / TC-Q05 Empty states (manual)
Steps: in a scratch worktree remove the two files (Q04) or also `north-pole-gp.mp3` (Q05), `pnpm build`, preview. Expected: 7 options (Q04), 6 options and one `music:` line fewer (Q05: zero lines). Manual: needs a rebuild with a different folder; the unit AC-FE-11 covers the logic.

## TC-Q06 Size boundary at the build
Steps: write `public/music/edge.mp3` of 4,194,304 B; `pnpm build`; remove the file. Expected: exit 0, a `music: Edge · edge.mp3 · 4194304 B` line. Same with 4,194,305 B: non-zero, names `edge.mp3`.

## TC-Q07 Name with no Latin letter
Steps: copy `north-pole-gp.mp3` to `public/music/日本.mp3`; `pnpm build`; remove. Expected: non-zero exit, output names `日本.mp3`.

## TC-Q08 Ship-name clash at the build
Steps: copy NPGP to `Sói.mp3` and `soi.mp3`; `pnpm build`; remove both. Expected: non-zero, output names both files. Note: on macOS APFS (case-insensitive by default) `Sói.mp3`/`Sôi.mp3` coexist but `Soi.mp3`/`soi.mp3` cannot; the case variant is covered by the unit test only.

## TC-Q09 No music request before a file pick
Steps: fresh load, change picks among synthesised tracks only. Expected: 0 requests to `/music/`.

## TC-Q10 Unknown tune refused
Steps: `pnpm exec vitest run src/app/options.test.ts`. Expected: a case sets `tune: 'nope'` and the stored tune is unchanged; exit 0.

## Gaps
1. AC-FE-02 c's command checks only that `cap.log` names `long-mix.mp3`; the AC also requires the size and "4 MiB". TC-02 adds those greps; the exact wording of the size (`5000000 B` vs `4.77 MiB`) is not specified, so QA accepts either the byte count or a MiB figure.
2. "Loading music…" (UI state Loading): only the English string is given; the Vietnamese text is taken from `strings.ts`, not from a requirement.
3. AC-FE-04 c says "0 clipped strings" by the WI-20261216-01 method; the existing `app-setup.spec.ts` music test is reused, no new expected value.
4. Ship-name case clash (`Sói.mp3`/`soi.mp3`) cannot be reproduced at the build on a case-insensitive APFS volume; unit-only.
5. A-492: the dev server still serves the non-ASCII URL; no requirement says whether that should 404, so no case.
6. L3 (Virgo listens) and L4 (live Pages site) are launch checks outside QA's lane; no case.
