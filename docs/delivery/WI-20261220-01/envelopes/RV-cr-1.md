## Stage return: WI-20261220-01/RV attempt 1

**Verdict:** PASS
**Brief:** SB-WI-20261220-01-v2 · **Skill:** engineering:code-review · **Date:** 2026-12-21T00:00:00Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV-cr-1-01 | S3-medium | docs/steering/constraints.md R-024 (2); docs/steering/principles.md:36 | The active rule text still requires "an approval note naming Virgo and the date" in tunes.ts. The diff deletes that note (FILES has no `approval`; seam.test asserts none). Until the Q-108 amended wording is in principles.md and the digest is regenerated, the code breaks a Must rule as written (R-024, R-007). | Before merge, write the amended R-024 (2) into principles.md with Virgo's 2026-12-20 approval and re-run `governance.py digest`. Not a code change. | AC-FE-07 b |
| RV-cr-1-02 | S3-medium | src/build/music-files.ts:121-128 (configureServer) and :60-63 (shipName) | Dev only: an all-ASCII file name containing `#` ships unchanged, and `vite dev` does not serve it. Reproduced: `public/music/c#d.mp3` and `My Song #1 (50%).MP3` fetched as `music/c%23d.mp3` return 200 text/html (the SPA fallback); `a b.mp3`, `LOUD.MP3`, `e(50%).mp3` return audio/mpeg. The picker lists the track, the pick fails with "music failed" and Race beat plays. The built `dist/` copy is fine on a static host. The test at music-files.test.ts (`My Song #1 (50%)?.MP3` ships unchanged) pins the shape, so a host sees the break only in dev. | Make the dev middleware serve every listed track (not only `renamed()`), or fold names containing `#` or `?` like non-ASCII names. Add a dev-serve test for a `#` name. | AC-FE-10 |
| RV-cr-1-03 | S3-medium | src/app/audio/tunes.ts:13-25 | `TrackId` is now `string` and `isFileTrack` returns `boolean`, not a type predicate. The compiler no longer separates file from synthesised tracks, so callers cast (`r.tune as SynthTrackId` in index.ts x3) and `FILES[id]!` is asserted at 5 sites. A wrong cast passes `pnpm typecheck` and reaches `synthVoice` with a file ID at run time. | Restore the predicate: `isFileTrack = (x: string): x is FileTrackId` and `isSynth = (x: string): x is SynthTrackId`; drop the casts. | AC-FE-03 |
| RV-cr-1-04 | S4-low | src/app/audio/tunes.test.ts:88-91 | The test says "isTrack accepts exactly the IDs in TRACKS" and lists `constructor` and `__proto__` as non-tracks, but a folder file named `__proto__.mp3` (or `constructor.mp3`) makes that ID a track. Reproduced with `public/music/__proto__.mp3`: this one test fails, the build and the app work. A-482 says adding a file needs no test edit. | Drop those two strings from the bad list, or filter them out when TRACKS contains them. | AC-FE-03 d |
| RV-cr-1-05 | S4-low | src/build/music-files.ts:81-83 | A symlink to an mp3 is skipped silently (`Dirent.isFile()` is false for a link), so a file the host believes shipped is absent from the list and the ship print. The print is the check the host relies on. | Print a `music: skipped <name>` line for each ignored non-dot entry, or use statSync to resolve links. | FR-144 |
| RV-cr-1-06 | S4-low | src/build/music-files.ts:120 (pre-existing style, new here) | `config.publicDir` is the resolved absolute path; with `publicDir: false` the plugin lists nothing and `virtual:music-files` is `[]`, silently (North Pole GP then vanishes). Not reachable with this repo's config. | None needed now; note for a later config change. | FR-143 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| docs/delivery/WI-20261220-01/review/fe.diff, qa.diff | diff | read in full; cr.diff holds only the two mp3 adds (44,555 B and 193,976 B, under 4 MiB) |
| 53eb8e0 (throwaway worktree, removed) | scratch | build and dev runs with extra fixture files; nothing committed |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| break-it: a non-ASCII file name builds to its ASCII ship name and the original copy is removed | added `Sói Chạy Đêm.mp3` to the worktree's public/music, `pnpm build`, `ls dist/music` | 0 | held: dist/music has `soi-chay-dem.mp3` and no `Sói Chạy Đêm.mp3`; the build printed `music: Sói Chạy Đêm · soi-chay-dem.mp3 · 44555 B` |
| break-it: a name that is a JS object key (`__proto__.mp3`) corrupts FILES or the list | added `__proto__.mp3`, `pnpm build`, read tunes.ts (`Object.fromEntries`, `Object.hasOwn`) | 0 | held: build passes, the file ships, `isFileTrack` uses own-property checks; only the unit test in RV-cr-1-04 trips |
| break-it: a name that differs from a reserved track only by case or extension case (`Race-Beat.mp3`, `North-Pole-GP.mp3`, `LOUD.MP3`) slips past the reserved check | read listMusic (reserved id, then lower-cased label compare) and its tests; ran `vitest run src/build` | 0 | held: both reserved cases yield one error, `.MP3` lists and serves (200 audio/mpeg in dev) |
| break-it: a missing, empty or oversize folder stops dev start and every vitest run | read buildStart (`existsSync`, then `listMusic`, then `this.error` only on rule breaks); unit tests for 4,194,305 B and 4,194,304 B | 0 | held: a missing or empty folder gives `[]` with no error; only a real rule break stops the build, as Q-109 asks |
| break-it: a track ID kept across a rebuild (a removed file) survives into a race | read options.ts:24 (`isTrack` refuses unknown tunes) and R-016 (nothing persisted) | 0 | held: the setup list is rebuilt from TRACKS each load, so a stale ID cannot be set |
| break-it: a `#` or `%` in a file name is served in dev | `vite --port 5199`, `curl` each encoded URL | 1 | broke for `#` in dev only: finding RV-cr-1-02 |
| Focused tests with extra fixtures | `npx vitest run src/app/audio/tunes.test.ts src/app/seam.test.ts src/build` | 1 | 45 pass, 1 fails: RV-cr-1-04 (contrived `__proto__` name) |
| Build with 3 extra fixtures | `pnpm build` (tsc and vite) | 0 | built; typecheck clean |

### Acceptance criteria status
| AC | State | Note |
|---|---|---|
| AC-FE-01 | met | listMusic keeps .mp3 in any case, skips other files, subfolders and dot names; music-files.test.ts passes, dev and build list the fixtures |
| AC-FE-03 | met | TRACKS is the six synthesised IDs then the plugin list; FILES at -8 dB, loops 0/0; isTrack exact; tunes.test.ts passes (one contrived __proto__ fixture trips RV-cr-1-04) |
| AC-FE-07 | met | seam.test.ts guards rewritten not removed: loader one-request guard kept, every .mp3 is a track; inv1 uses TRACKS.length; passes |
| AC-FE-08 | met | harness.ts measures every file track at its stored gain through the real loader and mixer; read in diff, not run |
| AC-FE-10 | met | labels, ship names, NFC/NFD and 40-code-point cut tested; build wrote soi-chay-dem.mp3 and removed the accented copy; dev-only gap for # names in RV-cr-1-02 |
| AC-FE-11 | met | North Pole GP first with its reserved ID and label, others by vi collation with code-point ties; tests pass |
| AC-FE-12 | met | 4 MiB limit (4,194,305 B fails, 4,194,304 B passes), duplicate ID, label, ship name and reserved-name errors tested; this.error stops the build |
| AC-FE-13 | met | moduleText is JSON.stringify only; test parses a hostile name back as data |
| AC-DC-02 | n/a | DC lane; RV-cr-1-01 tracks it |

### Assumptions
- Lane envelope FE-1.md was not present under docs/delivery/WI-20261220-01/envelopes/; I took no audit exit codes from it and ran the checks above myself.
- Dev-only break RV-cr-1-02 is S3, not S2, because the built `dist/` serves the file correctly.

### Open questions
- None

### Handoff notes for next lane
- The human reading list files hold up: vite.config.ts is one added plugin line; music-files.ts is pure listing plus Node fs calls; tunes.ts reads the virtual module; seam.test.ts guards were rewritten, not removed (loader one-request guard kept).
- Confirm R-024 (2) amended text is in principles.md before G3 (RV-cr-1-01).
