## Stage return: WI-20261220-01/FE attempt 1

**Verdict:** PASS
**Brief:** SB-WI-20261220-01-v2 · **Skill:** nextjs-principal-agent · **Date:** 2026-12-20T17:01:44Z

Branch `feat/WI-20261220-01-fe` (from `feat/WI-20261220-01` at 3ba45ba), head **2c41e9c** after fix round 1, twelve commits, not pushed. Risk tier: trunk. Read these yourself: `vite.config.ts`, `src/build/music-files.ts`, `src/app/audio/tunes.ts`, `src/app/seam.test.ts`.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| F-01 | S3-medium | `docs/steering/principles.md` R-024, `docs/steering/constraints.md` | The steering register still has R-024 clause (2) as it was: "listed ... in src/app/audio/tunes.ts with an approval note naming Virgo and the date". This lane removed the approval note because the Brief says so (AC-FE-03 c, Q-108 approved). Until governance writes the approved wording into the register, the merged code breaks the Must rule as it is written there | The governance owner writes the approved clause (2) of delta §9 into the register and regenerates `constraints.md` before the merge. The register is outside this lane's scope | AC-FE-03 c, AC-FE-07 b |
| F-02 | S4-low | `vite.config.ts:2`, `src/build/music-files.ts:6` | Fixed in fix round 1 (RV-fe-1-04, 5a163e2). Every build printed a Vite 8 warning: `configLoader: 'native'` does not support imports without an extension | Both imports now end in `.ts`, and `tsconfig.json` sets `allowImportingTsExtensions` (TS5097 requires it). The build log on 2c41e9c has 0 warning lines | none |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| `feat/WI-20261220-01-fe` @ 2c41e9c | code | Commits d01e5fb (T-FE-01), 93d36b2 (T-FE-02), ec54f9d (T-FE-03), 4e739bd (T-FE-04), 765a463 (T-FE-05), 95aa48d (T-FE-06), 53eb8e0 (T-FE-07). Fix round 1: 5a163e2 (RV-fe-1-04), 88f5250 (RV-fe-1-01), 7f2afa5 (RV-fe-1-03), f199e5f (RV-cr-1-02), 2c41e9c (RV-cr-1-04) |
| `src/build/music-files.ts`, `src/build/music-files.test.ts`, `src/build/node-fs.d.ts`, `src/app/audio/track-names.ts`, `src/app/audio/music-files.d.ts` | code | New files |
| `public/music/werewolf-howl.mp3`, `public/music/werewolf-start.mp3` | code | Task 8.b: copied from the main checkout byte for byte (`cmp` exit 0). The root copies are still in place |
| evidence/fe/setup-music-empty-vi.png, setup-music-empty-en.png | screenshot | Empty: no extra `.mp3` (the two Werewolf files moved out for this one run, then put back and checked with `cmp`). Shows today's seven tracks |
| evidence/fe/setup-music-success-folder-vi.png, setup-music-success-folder-en.png | screenshot | Success: nine tracks, "Werewolf Howl" and "Werewolf Start" after North Pole GP, the same in both languages, "Race beat" selected |
| evidence/fe/setup-music-howl-loading.png | screenshot | Loading: "Đang tải nhạc…" after picking Werewolf Howl |
| evidence/fe/setup-music-howl-success.png | screenshot | Success: Werewolf Howl decoded, status cleared |
| evidence/fe/setup-music-howl-error.png | screenshot | Error: request aborted, failure line shown, "Race beat" plays |
| evidence/fe/music-files.measure.json | test output | AC-FE-08 per-file levels. Werewolf Howl bed −26.1 dBFS RMS, Werewolf Start −17.8 dBFS RMS; master peak −2.6 and −3.1 dBFS; render time 1,446 ms (A-486) |
| evidence/fe/setup-music-open-*.png, setup-music-file-*-vi.png, setup-music-*-vi/en.png, audio-music-file-podium.png | screenshot | Written by the existing North Pole GP cases on this branch. Same states as before this WI |

Evidence folder: `/var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261220-01-20261220T1505/evidence/fe`

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| T-FE-01 test (red) | pnpm exec vitest run src/build/music-files.test.ts (before the module existed) | 1 | red as expected |
| T-FE-01 | pnpm typecheck && pnpm exec vitest run src/build/music-files.test.ts | 0 | 14/14 passed; full `pnpm test` 624 passed; d01e5fb |
| T-FE-02 build check | mkdir -p test-results && pnpm typecheck && pnpm exec vitest run src/app && pnpm build > test-results/t2.log 2>&1 && test "$(grep -c '^music: ' test-results/t2.log)" = 1 | 0 | 93d36b2. Q-12: `music:` prints once per build, once per dev start and once per vitest run |
| T-FE-02 AC-FE-14 | AC-FE-14's command (it needs only `north-pole-gp.mp3`) | 0 | 93d36b2 |
| T-FE-03 | MAIN=$(git worktree list \| head -1 \| cut -d' ' -f1) && cmp public/music/werewolf-howl.mp3 "$MAIN/werewolf-howl.mp3" && cmp public/music/werewolf-start.mp3 "$MAIN/werewolf-start.mp3" && pnpm typecheck && pnpm exec vitest run src/app | 0 | 227 passed; full `pnpm test` 626 passed; ec54f9d |
| T-FE-04 | pnpm build && pnpm exec playwright test e2e/app-setup.spec.ts -g music && pnpm exec playwright test e2e/audio-file.spec.ts | 0 | 4e739bd |
| T-FE-05 | pnpm build && pnpm exec playwright test e2e/audio-levels.spec.ts | 0 | 4 passed; 765a463 |
| T-FE-06 | pnpm build && pnpm exec playwright test e2e/journey-budget.spec.ts e2e/audio-budget.spec.ts | 0 | 4 passed; +149 B of gzipped JS; audio payload 5,613 B; 95aa48d |
| T-FE-07 AC-FE-02 | AC-FE-02's command | 0 | 53eb8e0; run again on 53eb8e0 after the last edit, exit 0 |
| T-FE-07 AC-FE-14 | AC-FE-14's command (it removes `dist/`) | 0 | 53eb8e0; run again on 53eb8e0 after the last edit, exit 0 |
| T-FE-07 AC-FE-09 | AC-FE-09's command, which rebuilds before the e2e budget checks | 0 | 626 unit tests; e2e 242 passed and 1 skipped (TC-17 app-perf, already skipped before this WI) in 1.5 h; `pnpm typecheck && pnpm test` on 53eb8e0 exit 0 (626 passed) |
| audit | python3 …/nextjs-principal-agent/scripts/audit_project.py /Users/devvirgo/Workspace/primetech/werewolf-racing | 0 | 0 blocking, 0 should-fix (static rules; the project is Vite, not Next). A second run on this worktree also exited 0 |
| typecheck / build | pnpm typecheck; pnpm build (inside AC-FE-02 and AC-FE-09) | 0 | `tsc --noEmit` clean; the build prints three `music:` lines |
| RV-fe-1-04 test (red) | test "$(grep -c 'without a file extension' ac09.log)" = 0, on the e2e build log of 53eb8e0 | 1 | 10 warning lines, before the fix |
| RV-fe-1-04 | pnpm typecheck && pnpm exec vite build > r3.log 2>&1 && test "$(grep -c 'without a file extension' r3.log)" = 0 | 0 | 0 warning lines; 5a163e2. `tsconfig.json` gained `allowImportingTsExtensions` |
| RV-fe-1-01 test (red) | pnpm exec vitest run src/build/music-files.test.ts -t RV-fe-1-01 | 1 | red before the fix |
| RV-fe-1-01 | pnpm typecheck && pnpm exec vitest run src/build/music-files.test.ts | 0 | 15 passed; 88f5250 |
| RV-fe-1-03 test (red) | north-pole-gp.mp3 moved out, then pnpm exec vitest run src/app/audio/tunes.test.ts src/app/seam.test.ts src/app/audio/inv1.test.ts | 1 | 4 failed; the file was put back |
| RV-fe-1-03 npg removed | north-pole-gp.mp3 moved out, then pnpm test | 0 | 627 passed; the file was put back |
| RV-fe-1-03 howl removed | werewolf-howl.mp3 moved out, then pnpm test | 0 | 627 passed; the file was put back |
| RV-fe-1-03 start removed | werewolf-start.mp3 moved out, then pnpm test | 0 | 627 passed; the file was put back; `cmp` against the main checkout exit 0; 7f2afa5 |
| RV-cr-1-02 test (red) | pnpm exec vitest run src/build/music-files.test.ts -t RV-cr-1-02 (old middleware) | 1 | red before the fix; a dev-server copy of `c#d.mp3` fetched as `music/c%23d.mp3` also got different bytes (`cmp` exit 1) |
| RV-cr-1-02 | pnpm exec vitest run src/build/music-files.test.ts -t RV-cr-1-02 | 0 | f199e5f |
| RV-cr-1-02 dev '#' | copy to public/music/c#d.mp3, vite dev on 5198, curl music/c%23d.mp3, cmp, remove (scratchpad hash-dev.sh) | 0 | same bytes served; run again on 2c41e9c, exit 0 |
| RV-cr-1-04 test (red) | constructor.mp3 and __proto__.mp3 added, then pnpm exec vitest run src/app/audio/tunes.test.ts src/app/options.test.ts | 1 | isTrack test failed |
| RV-cr-1-04 | the same two files present, then pnpm exec vitest run src/app/audio/tunes.test.ts src/app/options.test.ts src/app/seam.test.ts | 0 | 37 passed; files removed; 2c41e9c. Test change chosen: smaller than a new build rule |
| Fix round 1 typecheck | pnpm typecheck on 2c41e9c | 0 | clean |
| Fix round 1 unit | pnpm test on 2c41e9c | 0 | 628 passed |
| Fix round 1 AC-FE-02 | AC-FE-02's command on 2c41e9c | 0 | three `music:` lines; the 5,000,000 B file stops the build |
| Fix round 1 AC-FE-12 | pnpm exec vitest run src/build/music-files.test.ts -t AC-FE-12 on 2c41e9c | 0 | 7 passed |
| Fix round 1 AC-FE-14 | AC-FE-14's command on 2c41e9c | 0 | `dist/` removed afterwards |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | `music-files.test.ts -t AC-FE-01`, in the T-FE-01 run, exit 0 |
| AC-FE-02 | met | AC-FE-02 command exit 0 on 53eb8e0: one `musicFiles(` call; three `music:` lines; a 5,000,000 B `long-mix.mp3` stops the build with "music: long-mix.mp3 is 5000000 B, over the 4 MiB limit (4194304 B)"; the file was removed afterwards. (d) AC-FE-07 b; (e) AC-FE-14 a |
| AC-FE-03 | met | T-FE-03 command exit 0 (both `cmp`, typecheck, `tunes.test.ts` incl. `AC-FE-03 c ship name`, `options.test.ts`); `strings.ts` spreads `TRACK_NAMES` |
| AC-FE-04 | met | `app-setup.spec.ts -g music` exit 0 (T-FE-04 and the full e2e run). The expected file tracks come from `listMusic` over `public/music/` |
| AC-FE-05 | met | `audio-file.spec.ts` exit 0: Werewolf Howl (a), (b), (c), (c2), plus the North Pole GP cases unchanged |
| AC-FE-06 | met | T-FE-06 exit 0: +149 B (the full run measured +154 B on 53eb8e0) against 475,554 B, bound 1,024 B with 3 files; the three ship names are ASCII and ≤ 4 MiB; 0 `music/` requests before GO; payload 5,613 B ≤ 12,861 B |
| AC-FE-07 | met | `inv1.test.ts` (seed mod TRACKS.length, 10 failing-fetch seeds) and `seam.test.ts` passed in the T-FE-03 run and on 53eb8e0 |
| AC-FE-08 | met | `audio-levels.spec.ts` exit 0; `test-results/music-files.measure.json` written (copy in evidence) |
| AC-FE-09 | met | AC-FE-09 command exit 0: protected files unchanged against `main`, frozen install, typecheck, 626 unit tests, build, e2e 242 passed and 1 skipped |
| AC-FE-10 | met | `-t AC-FE-10` cases: the worked table, the 39 + "…" cut, NFC ID, ship-name fold for NFC and NFD spellings, ASCII name kept |
| AC-FE-11 | met | `-t AC-FE-11` cases: North Pole GP first, absent, alone; vi collation with numeric order; code-point tie-break |
| AC-FE-12 | met | `-t AC-FE-12`: each rule break gives exactly one error naming the file or files and the rule; 4,194,304 B passes; NFD is not an error; `日本.mp3` gives an error |
| AC-FE-13 | met | `-t AC-FE-13`: `export default ` plus JSON that parses back to the name as data |
| AC-FE-14 | met | AC-FE-14 command exit 0 on 93d36b2 and again on 53eb8e0; the build printed `music: Sói Chạy Đêm · soi-chay-dem.mp3 · 3073329 B`; test file and `dist/` removed |

### Assumptions
- The skill is Next.js-centred, but this repository is Vite + TypeScript + Phaser, with no Server Actions or Route Handlers. The authenticate/authorize/Zod items do not apply. The trust boundary here is file names becoming code, URLs and DOM text. That boundary is covered by `JSON.stringify`, `encodeURIComponent` and `textContent` (AC-FE-13, CH-05). No reference files were opened beyond the skill body; the Brief's §3, §6 and delta §3 were read for the worked label table and the FR texts.
- `TrackId` and `FileTrackId` are `string` (Q-09). `isFileTrack` now returns a plain `boolean`, not a type guard: a guard to `string` would narrow its false branch to `never`. Three `as SynthTrackId` casts and three `FILES[...]!` in `index.ts` and `harness.ts` are type-only. `loader.ts` gained one guard line, `if (!FILES[track]) throw …`, so TS 5.5+ narrows `FILES[track]` and the fetch line stays exactly `fetch(FILES[track].file)`.
- In `listMusic`, a pair of files reports only its first broken rule, checked in this order: ID, then label, then ship name. A reserved clash checks the ID before the label. This gives one error per case.
- The setup screen binds `track_<id>` only for the six synthesised tracks and `north-pole-gp`. Every other file track gets `FILES[id].label`. A file such as `mountain_king.mp3` would otherwise pick up a reserved string.
- `generateBundle` emits non-ASCII files and `writeBundle` removes Vite's copy, as the Brief plans (A-491). Vite 8's `vite:prepare-out-dir` copies `public/` at `renderStart` (pre), which confirms the order; AC-FE-14 b proves it.
- e2e log files written into `test-results/` are deleted when Playwright cleans that folder at the start of a run, so the logs went to the session scratchpad.
- Fix round 1: RV-fe-1-04 required one line in `tsconfig.json`, which is outside the lane row's file list: `allowImportingTsExtensions: true`. TypeScript refuses a `.ts` import path without it (TS5097), and `noEmit` is already on. RV-cr-1-04 changed the test only; `listMusic` gained no rule, and a file named `__proto__.mp3` or `constructor.mp3` works as a track (both checked with the files present). RV-fe-1-01: the clash checks compare labels after the 40-character cut, both between files and against reserved names; the sort still uses the full label (FR-139).

### Open questions
- F-01: does the register update for R-024 (Q-108 wording) happen before this lane's merge? This is not a decision for Virgo, since he approved the wording. It is a governance step this lane cannot take.

### Handoff notes for next lane
- QA: the e2e suite takes about 1.5 h with one worker (app-cycles alone takes 15 min). For a focused run: `e2e/app-setup.spec.ts -g music`, `audio-file`, `audio-levels`, `audio-budget`, `journey-budget`.
- The root copies `werewolf-howl.mp3` and `werewolf-start.mp3` in the main checkout were not touched. They may be deleted only with Virgo's yes, after the merge (A-487).
- Launch check L3 (Task 8.a): Werewolf Howl's bed measures −26.1 dBFS RMS at −8 dB, below the −24 to −18 window, as the delta predicted (RK-42). Werewolf Start measures −17.8 dBFS RMS.
