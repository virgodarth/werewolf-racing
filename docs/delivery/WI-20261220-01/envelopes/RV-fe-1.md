## Stage return: WI-20261220-01/RV attempt 2

**Verdict:** PASS
**Brief:** SB-WI-20261220-01-v2 · **Skill:** nextjs-reviewer-agent · **Date:** 2026-12-21T02:00:30Z

Fix confirmation of the fix diff 53eb8e0..2c41e9c on feat/WI-20261220-01-fe: 5a163e2, 88f5250, 7f2afa5, f199e5f and 2c41e9c, 9 files, +73/−30. Tier: trunk. Verdict: Approve. All four attempt-1 findings are closed, and the fix diff adds no new finding. RV-fe-1-02 is closed on feat/WI-20261220-01-int at d06c358. That branch holds 2c41e9c plus the DC lane's register change and has no code difference from 2c41e9c. Merging the fe branch without the int branch would reopen RV-fe-1-02.

### Findings
None

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261220-01-20261220T1505/RV-fe-1.md | doc | This envelope, attempt 2. It replaces attempt 1 |
| /private/tmp/claude-502/s/052117256537/scratchpad/rv2/ | test output | Logs: tc.log, build.log, native.log, cap.log, t-all.log, t-nohowl.log, t-nonpg.log, inv1.log, audit.log |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| audit (re-run: FE code changed after FE-1) | python3 -I …/nextjs-reviewer-agent/scripts/audit_project.py on a detached worktree at 2c41e9c | 0 | 0 blocking, 0 should-fix, 0 nits, 0 notes |
| RV-fe-1-01 closed | read `music-files.ts:76-102`; ./node_modules/.bin/vitest run src/build/music-files.test.ts (in the 5-file run below) | 0 | The label is now `cut(full)`, set once at `:79`. The file-pair and reserved checks compare it, and the sort still uses `full`. The new fixture (`Werewolf Night Chase Extended Remix Part 1/2.mp3`) expects exactly one "same label" error naming both files. Attempt 1's repro of the old code returned `errors: []`, so the test fails without the fix |
| RV-fe-1-02 closed (on the int branch) | git merge-base --is-ancestor 2c41e9c d06c358; git diff 2c41e9c d06c358 --stat -- src vite.config.ts tsconfig.json public; grep -F 'Every such file is a track, listed when the app is built.' in d06c358's principles.md and constraints.md | 0 | 2c41e9c is an ancestor of d06c358, with no code difference. R-024 (2) holds the Q-108 wording in both files, and governance/CHANGELOG records Virgo's 2026-12-20 approval |
| RV-fe-1-03 closed | read the fix diff of `tunes.test.ts`, `seam.test.ts`, `inv1.test.ts`, `file.test.ts`, `catchup-track.test.ts` | 0 | Every pin over the real folder holds only while its file is present. `seam.test.ts:122` now checks that the file-track count equals the `.mp3` count, which still fails on an empty glob while files are listed |
| RV-fe-1-04 closed | pnpm typecheck; pnpm build; ./node_modules/.bin/vite build --configLoader native | 0 | `tsc --noEmit` is clean with `allowImportingTsExtensions` (`noEmit` is already true). The build prints three `music:` lines and no config-loader warning. The build with the future native loader also exits 0 with three lines |
| break-it: Virgo drops Werewolf Howl by the §10 kill switch, then North Pole GP as well, and `pnpm test` goes red | ./node_modules/.bin/vitest run music-files, tunes, seam, file, catchup-track tests with 3 files, then without `werewolf-howl.mp3`, then without it and `north-pole-gp.mp3` (restored after with git checkout) | 0 | held: 71/71 passed in all three folder states. The `music:` lines printed only the files present |
| break-it: `allowImportingTsExtensions` and the `.ts` imports break typecheck, the bundled config load, or the future native config loader | pnpm typecheck; pnpm build; vite build --configLoader native | 0 | held: all three exit 0. The native load works because the import chain `vite.config.ts` → `music-files.ts` → `track-names.ts` now carries extensions, and `vite` is imported as a type only |
| break-it: the cut-label check misses a reserved clash it used to catch, or reports two names the dropdown can tell apart | read `music-files.ts:82-97`; music-files.test.ts AC-FE-12 cases | 0 | held: reserved labels are at most 37 code points, so for any label that could match one, the full and cut forms are equal. Equal full labels always give equal cut labels. The reserved, same-ID and ship-name cases still pass |
| break-it: the dev middleware, which now catches every listed file, serves a path outside `public/music`, or misses a name with `#`, `%` or Vietnamese | read `music-files.ts:142-150`; AC-FE-14's command (below); music-files.test.ts "the dev server" | 0 | held: `req.url`, query cut off, is compared only with the plugin's own `/${file}` list built by `encodeURIComponent`. Nothing escaped by `encodeURIComponent` is left unescaped by a browser's fetch path. The file read is `${dir}/${source}`, from readdir. An unlisted URL goes to `next()` (asserted). In dev, `/music/soi-chay-dem.mp3` returned the source bytes |
| AC-FE-02 build checks | grep -c 'musicFiles(' vite.config.ts = 1; pnpm build (3 `music:` lines); a 5,000,000 B `public/music/long-mix.mp3` then pnpm build, file removed | 0 | One registration and three lines. The capped build exited 1 with "music: long-mix.mp3 is 5000000 B, over the 4 MiB limit (4194304 B)" |
| AC-FE-14 | the Brief's AC-FE-14 command, verbatim, in the review worktree | 0 | Build line, `dist/music/soi-chay-dem.mp3` byte-equal, no non-ASCII name in `dist/music`, dev `GET` 200 with the same bytes. The test file, `dist/` and the download were removed |
| AC-FE-03 | cmp of both Werewolf files against the main checkout's root copies; pnpm typecheck; vitest run tunes.test.ts, options.test.ts | 0 | Byte-identical. 5/5 in options.test.ts, and tunes.test.ts passed in the 5-file run |
| AC-FE-07 | ./node_modules/.bin/vitest run src/app/audio/inv1.test.ts src/app/seam.test.ts | 0 | 22/22 passed in 69 s |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | `music-files.test.ts` exit 0 on 2c41e9c |
| AC-FE-02 | met | One `musicFiles(`; three `music:` lines; the 5,000,000 B file stops the build with its name, size and 4 MiB. (d) is AC-FE-07 b; (e) is AC-FE-14 a |
| AC-FE-03 | met | Both `cmp` exit 0; typecheck; `tunes.test.ts` and `options.test.ts` exit 0 |
| AC-FE-04 | n/a | not in fe.diff; QA lane |
| AC-FE-05 | n/a | not in fe.diff; QA lane |
| AC-FE-06 | n/a | not in fe.diff; QA lane |
| AC-FE-07 | met | `inv1.test.ts` and `seam.test.ts` exit 0 on 2c41e9c |
| AC-FE-08 | n/a | not in fe.diff; QA lane |
| AC-FE-09 | n/a | not in fe.diff; QA lane |
| AC-FE-10 | met | `music-files.test.ts` AC-FE-10 cases exit 0 |
| AC-FE-11 | met | `music-files.test.ts` AC-FE-11 cases exit 0 |
| AC-FE-12 | met | Clash fix holds: the cut-label fixture gives one "same label" error naming both files; every other AC-FE-12 case passes |
| AC-FE-13 | met | `music-files.test.ts` AC-FE-13 exit 0 |
| AC-FE-14 | met | The Brief's AC-FE-14 command run by this reviewer on 2c41e9c, exit 0 |

### Assumptions
- Severities map as the skill's: Blocking (security) → S1, Blocking (correctness) → S2, Should-fix → S3, Nit → S4.
- RV-fe-1-02 is closed on the premise that the merge to main is made from feat/WI-20261220-01-int (d06c358 or later), not from the fe branch alone.
- Attempt 1's held break-it rows covered code the fix diff does not touch. The one exception is the dev middleware, which was checked again above.
- The two RV-cr fixes (f199e5f, 2c41e9c) were reviewed only for new problems. Whether they close their own findings is RV-cr's call.

### Open questions
- None

### Handoff notes for next lane
- Merge from feat/WI-20261220-01-int, which carries the R-024 wording. The fe branch alone still has the old clause (2).
- If Virgo drops Werewolf Howl after L3, the unit suite stays green (checked). The AC-FE-05 cases in `e2e/audio-file.spec.ts` name that file by Brief design and must change in the same commit.
- Read these yourself: `src/build/music-files.ts`, for the clash rules at `:82-97` and the dev middleware, which now serves every listed file, at `:142-150`; `vite.config.ts` and `tsconfig.json`, for the `.ts` import and `allowImportingTsExtensions`; `src/app/audio/tunes.ts`, where `TrackId` is a plain `string`; `src/app/seam.test.ts`, for the request guard.
