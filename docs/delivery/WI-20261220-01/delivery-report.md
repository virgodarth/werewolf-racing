# Delivery report: WI-20261220-01

**Run:** RUN-WI-20261220-01-20261220T1505
**Work item:** WI-20261220-01
**State:** merge approved, not launched (1 of 7 launch checks closed; open: L1, L3, L4, L5, L6, L7)
**Risk tier:** trunk · **Flag:** none
**Generated:** 2026-12-21T05:05Z
**Not applicable lanes:** DB, WF, BE, MO

**Verdict:** merged into `main` as 086ce88 (a merge of `feat/WI-20261220-01-int` at d06c358, the tested head), approved by Virgo on 2026-12-21 ("Merge, I read them"). **Not launched.** Nothing is pushed.

**What Virgo still does:** deploy and close launch rows L1 and L3 to L7 (§9): listen to both Werewolf tracks over a 60 s race (L5), check the live site (L6), and triage the follow-ups (L7, §7).

## 1. Gate outcomes

| Gate | Result | Detail |
|---|---|---|
| G1 | PASS | all lanes not applicable |
| G2 | PASS | FE: PASS (attempt 1) |
| G3 | PASS | RV[nextjs-reviewer-agent]: PASS (attempt 2); RV[engineering:code-review]: PASS (attempt 1) |
| G4 | PASS | QA: PASS (attempt 1); DC: PASS (attempt 1) |
| G5 | PENDING | 1 of 7 launch checks closed; open: L1, L3, L4, L5, L6, L7 |

**Attempts per lane:** DC=1, FE=1, OB=1, QA=1, RV[engineering:code-review]=1, RV[nextjs-reviewer-agent]=2

### Lane timing

Lane times and token counts are not reported: several envelopes were recorded with 0 tokens and 0 ms after a format re-send, so the script's totals are wrong. The run ledger has each lane's start and record times.

| Lane | Attempt | Model | Effort | Started | Returned | Minutes | Tokens |
|---|---|---|---|---|---|---|---|
| FE | 1 | opus | medium | 15:05Z | 17:02Z | 0 | 0 |
| RV-cr | 1 | sonnet | low | 01:00Z | 01:02Z | 0 | 0 |
| DC | 1 | haiku | low | 01:00Z | 01:04Z | 0 | 0 |
| RV-fe | 1 | opus | xhigh | 01:00Z | 01:46Z | 0 | 0 |
| QA | 1 | opus | low | 15:05Z | 04:06Z | 142 | 156962 |

## 2. Acceptance criteria

Each AC appears once per lane that reported it. A `met` from a reviewer can rest on reading the diff (for example AC-FE-08, read, not run); the run evidence for every FE AC is in the FE and QA rows on d06c358 or, where marked, on 53eb8e0 with the head covered by the QA and RV-fe re-runs.


| AC | Lane | Status | Evidence |
|---|---|---|---|
| AC-FE-01 | FE | met | `music-files.test.ts -t AC-FE-01`, in the T-FE-01 run, exit 0 |
| AC-FE-02 | FE | met | AC-FE-02 command exit 0 on 53eb8e0: one `musicFiles(` call; three `music:` lines; a 5,000,000 B `long-mix.mp3` stops the build with "music: long-mix.mp3 is 5000000 B, over the 4 MiB limit (4194304 B)"; the file was removed afterwards. (d) AC-FE-07 b; (e) AC-FE-14 a |
| AC-FE-03 | FE | met | T-FE-03 command exit 0 (both `cmp`, typecheck, `tunes.test.ts` incl. `AC-FE-03 c ship name`, `options.test.ts`); `strings.ts` spreads `TRACK_NAMES` |
| AC-FE-04 | FE | met | `app-setup.spec.ts -g music` exit 0 (T-FE-04 and the full e2e run). The expected file tracks come from `listMusic` over `public/music/` |
| AC-FE-05 | FE | met | `audio-file.spec.ts` exit 0: Werewolf Howl (a), (b), (c), (c2), plus the North Pole GP cases unchanged |
| AC-FE-06 | FE | met | T-FE-06 exit 0: +149 B (the full run measured +154 B on 53eb8e0) against 475,554 B, bound 1,024 B with 3 files; the three ship names are ASCII and ≤ 4 MiB; 0 `music/` requests before GO; payload 5,613 B ≤ 12,861 B |
| AC-FE-07 | FE | met | `inv1.test.ts` (seed mod TRACKS.length, 10 failing-fetch seeds) and `seam.test.ts` passed in the T-FE-03 run and on 53eb8e0 |
| AC-FE-08 | FE | met | `audio-levels.spec.ts` exit 0; `test-results/music-files.measure.json` written (copy in evidence) |
| AC-FE-09 | FE | met | AC-FE-09 command exit 0: protected files unchanged against `main`, frozen install, typecheck, 626 unit tests, build, e2e 242 passed and 1 skipped |
| AC-FE-10 | FE | met | `-t AC-FE-10` cases: the worked table, the 39 + "…" cut, NFC ID, ship-name fold for NFC and NFD spellings, ASCII name kept |
| AC-FE-11 | FE | met | `-t AC-FE-11` cases: North Pole GP first, absent, alone; vi collation with numeric order; code-point tie-break |
| AC-FE-12 | FE | met | `-t AC-FE-12`: each rule break gives exactly one error naming the file or files and the rule; 4,194,304 B passes; NFD is not an error; `日本.mp3` gives an error |
| AC-FE-13 | FE | met | `-t AC-FE-13`: `export default ` plus JSON that parses back to the name as data |
| AC-FE-14 | FE | met | AC-FE-14 command exit 0 on 93d36b2 and again on 53eb8e0; the build printed `music: Sói Chạy Đêm · soi-chay-dem.mp3 · 3073329 B`; test file and `dist/` removed |
| AC-FE-01 | RV[engineering:code-review] | met | listMusic keeps .mp3 in any case, skips other files, subfolders and dot names; music-files.test.ts passes, dev and build list the fixtures |
| AC-FE-03 | RV[engineering:code-review] | met | TRACKS is the six synthesised IDs then the plugin list; FILES at -8 dB, loops 0/0; isTrack exact; tunes.test.ts passes (one contrived __proto__ fixture trips RV-cr-1-04) |
| AC-FE-07 | RV[engineering:code-review] | met | seam.test.ts guards rewritten not removed: loader one-request guard kept, every .mp3 is a track; inv1 uses TRACKS.length; passes |
| AC-FE-08 | RV[engineering:code-review] | met | harness.ts measures every file track at its stored gain through the real loader and mixer; read in diff, not run |
| AC-FE-10 | RV[engineering:code-review] | met | labels, ship names, NFC/NFD and 40-code-point cut tested; build wrote soi-chay-dem.mp3 and removed the accented copy; dev-only gap for # names in RV-cr-1-02 |
| AC-FE-11 | RV[engineering:code-review] | met | North Pole GP first with its reserved ID and label, others by vi collation with code-point ties; tests pass |
| AC-FE-12 | RV[engineering:code-review] | met | 4 MiB limit (4,194,305 B fails, 4,194,304 B passes), duplicate ID, label, ship name and reserved-name errors tested; this.error stops the build |
| AC-FE-13 | RV[engineering:code-review] | met | moduleText is JSON.stringify only; test parses a hostile name back as data |
| AC-DC-02 | RV[engineering:code-review] | n/a | DC lane; RV-cr-1-01 tracks it |
| AC-FE-01 | RV[nextjs-reviewer-agent] | met | `music-files.test.ts` exit 0 on 2c41e9c |
| AC-FE-02 | RV[nextjs-reviewer-agent] | met | One `musicFiles(`; three `music:` lines; the 5,000,000 B file stops the build with its name, size and 4 MiB. (d) is AC-FE-07 b; (e) is AC-FE-14 a |
| AC-FE-03 | RV[nextjs-reviewer-agent] | met | Both `cmp` exit 0; typecheck; `tunes.test.ts` and `options.test.ts` exit 0 |
| AC-FE-04 | RV[nextjs-reviewer-agent] | n/a | not in fe.diff; QA lane |
| AC-FE-05 | RV[nextjs-reviewer-agent] | n/a | not in fe.diff; QA lane |
| AC-FE-06 | RV[nextjs-reviewer-agent] | n/a | not in fe.diff; QA lane |
| AC-FE-07 | RV[nextjs-reviewer-agent] | met | `inv1.test.ts` and `seam.test.ts` exit 0 on 2c41e9c |
| AC-FE-08 | RV[nextjs-reviewer-agent] | n/a | not in fe.diff; QA lane |
| AC-FE-09 | RV[nextjs-reviewer-agent] | n/a | not in fe.diff; QA lane |
| AC-FE-10 | RV[nextjs-reviewer-agent] | met | `music-files.test.ts` AC-FE-10 cases exit 0 |
| AC-FE-11 | RV[nextjs-reviewer-agent] | met | `music-files.test.ts` AC-FE-11 cases exit 0 |
| AC-FE-12 | RV[nextjs-reviewer-agent] | met | Clash fix holds: the cut-label fixture gives one "same label" error naming both files; every other AC-FE-12 case passes |
| AC-FE-13 | RV[nextjs-reviewer-agent] | met | `music-files.test.ts` AC-FE-13 exit 0 |
| AC-FE-14 | RV[nextjs-reviewer-agent] | met | The Brief's AC-FE-14 command run by this reviewer on 2c41e9c, exit 0 |
| AC-DC-01 | DC | met | T-DC-01 command exit 0 on commit 437a55a. README.md contains "public/music" and the "Adding race music" steps, label rule, 4 MiB cap, build-stop rules, rebuild and deploy, and −8 dB. No track is called official and no performer or recording is named (R-002). rtm_gen does not trace the ID (DC-F1) |
| AC-DC-02 | DC | met | AC-DC-02 command exit 0 on commit f733b48. principles.md R-024 clause (2) carries the delta §9 wording; clauses (1), (3), (4), (5) unchanged (only the one row changed); constraints.md regenerated, same sentence present; governance/CHANGELOG.md has R-024 rows dated 2026-12-20; governance.py check ok |

## 3. Test cases

| TC | Lane | Result | Evidence |
|---|---|---|---|
| TC-01 | QA | met | music-files.test.ts, exit 0 |
| TC-02 | QA | met | AC-FE-02 and AC-FE-14 commands, exit 0 |
| TC-03 | QA | met | qa-music-folder TC-03 (9 options, Race beat selected); app-setup music tests incl. clipping; AC-FE-03 command, exit 0 |
| TC-04 | QA | met | qa-music-folder TC-04: one plain GET of music/werewolf-howl.mp3; C4 tune werewolf-howl within 100 ms of GO |
| TC-05 | QA | met | qa-music-folder TC-05 and TC-Q02; audio-file.spec.ts |
| TC-06 | QA | met | +154 B gzipped JS (bound 1,024 B); audio payload 5,615 B; werewolf-howl master peak −2.65 dBFS; budget and levels specs pass |
| TC-07 | QA | met | inv1 and seam tests, exit 0 |
| TC-08 | QA | met | typecheck, unit tests, build, doc checks exit 0; e2e: 250/250 pass across the two runs above on d06c358 |
| TC-Q01 | QA | met | status shows 'Đang tải nhạc…' while the file is held, then clears |
| TC-Q02 | QA | met | a 200 with non-audio bytes falls back like the aborted request |
| TC-Q03 | QA | met | after the language switch the value stays werewolf-start, text 'Werewolf Start' |
| TC-Q04 | QA | n/a | manual, not run: needs a build without the two files; the AC-FE-11 unit test covers it |
| TC-Q05 | QA | n/a | manual, not run: same reason, AC-FE-11 |
| TC-Q06 | QA | met | qa-Q06a/b logs |
| TC-Q07 | QA | met | qa-Q07 log |
| TC-Q08 | QA | met | qa-Q08 log |
| TC-Q09 | QA | met | 0 music/ requests across picks of code-made tracks |
| TC-Q10 | QA | met | options.test.ts, exit 0 |

## 4. Findings still open in the latest envelopes

| ID | Severity | Lane | Finding | Resolution |
|---|---|---|---|---|
| F-01 | S3-medium | FE | The steering register still has R-024 clause (2) as it was: "listed ... in src/app/audio/tunes.ts with an approval note naming Virgo and the date". This lane removed the approval note because the Brief says so (AC-FE-03 c, Q-108 approved). Until governance writes the approved wording into the register, the merged code breaks the Must rule as it is written there | fixed before merge: T-DC-02 (f733b48) wrote the Q-108 wording; DC re-run on d06c358 exit 0 |
| F-02 | S4-low | FE | Fixed in fix round 1 (RV-fe-1-04, 5a163e2). Every build printed a Vite 8 warning: `configLoader: 'native'` does not support imports without an extension | fixed before merge: 5a163e2 (RV-fe-1-04) |
| RV-cr-1-01 | S3-medium | RV[engineering:code-review] | The active rule text still requires "an approval note naming Virgo and the date" in tunes.ts. The diff deletes that note (FILES has no `approval`; seam.test asserts none). Until the Q-108 amended wording is in principles.md and the digest is regenerated, the code breaks a Must rule as written (R-024, R-007). | fixed before merge: same as F-01 |
| RV-cr-1-02 | S3-medium | RV[engineering:code-review] | Dev only: an all-ASCII file name containing `#` ships unchanged, and `vite dev` does not serve it. Reproduced: `public/music/c#d.mp3` and `My Song #1 (50%).MP3` fetched as `music/c%23d.mp3` return 200 text/html (the SPA fallback); `a b.mp3`, `LOUD.MP3`, `e(50%).mp3` return audio/mpeg. The picker lists the track, the pick fails with "music failed" and Race beat plays. The built `dist/` copy is fine on a static host. The test at music-files.test.ts (`My Song #1 (50%)?.MP3` ships unchanged) pins the shape, so a host sees the break only in dev. | fixed before merge: f199e5f (ruling); not re-reviewed by RV-cr, checked for new problems by RV-fe attempt 2 |
| RV-cr-1-03 | S3-medium | RV[engineering:code-review] | `TrackId` is now `string` and `isFileTrack` returns `boolean`, not a type predicate. The compiler no longer separates file from synthesised tracks, so callers cast (`r.tune as SynthTrackId` in index.ts x3) and `FILES[id]!` is asserted at 5 sites. A wrong cast passes `pnpm typecheck` and reaches `synthVoice` with a file ID at run time. | open, follow-up (ruling: no reachable failure; WI-20261221-01 deletes most casts) |
| RV-cr-1-04 | S4-low | RV[engineering:code-review] | The test says "isTrack accepts exactly the IDs in TRACKS" and lists `constructor` and `__proto__` as non-tracks, but a folder file named `__proto__.mp3` (or `constructor.mp3`) makes that ID a track. Reproduced with `public/music/__proto__.mp3`: this one test fails, the build and the app work. A-482 says adding a file needs no test edit. | fixed before merge: 2c41e9c (ruling); test change only |
| RV-cr-1-05 | S4-low | RV[engineering:code-review] | A symlink to an mp3 is skipped silently (`Dirent.isFile()` is false for a link), so a file the host believes shipped is absent from the list and the ship print. The print is the check the host relies on. | open, follow-up (ruling) |
| RV-cr-1-06 | S4-low | RV[engineering:code-review] | `config.publicDir` is the resolved absolute path; with `publicDir: false` the plugin lists nothing and `virtual:music-files` is `[]`, silently (North Pole GP then vanishes). Not reachable with this repo's config. | open, follow-up (ruling: not reachable with this config) |
| QA-F1 | S4-low | QA | The first full e2e run on d06c358 stopped at 182/250 with ENOSPC (data volume 100%, about 3.5 GiB free). The 18 failures in it are environment, not product: each failed file passed in the re-run | accepted by orchestrator ruling: environment, re-run passed; free disk before the next full run |
| QA-F2 | S4-low | QA | Test defect, fixed: the draft clicked EN on Setup, but VI/EN sits on the race screen only (A-382). It now uses langFromStartLine | fixed in the QA spec |
| DC-F1 | S3-medium | DC | rtm_gen lists AC-DC-01 and AC-DC-02 (and BR-24) as UNTRACED. The README "Adding race music" section carries no AC IDs, and rtm_gen does not match the ID on the changelog row | open, follow-up: add AC IDs to the RTM or teach rtm_gen the changelog row |
| DC-F2 | S4-low | DC | Pre-existing DANGLING IDs FR-38, NFR-01, NFR-02 in rtm_gen output. Not introduced by this lane | open, pre-existing; not from this item |

## 5. Approvals

| Gate | Approved by |
|---|---|
| P2 | Virgo, 2026-12-20 ("Accept the delta") |
| G0 v1 | Virgo, 2026-12-20 ("Accept, NFC rule on") |
| G0 v2 | Virgo, 2026-12-20 ("Accept v2") |
| Diff split | Virgo, 2026-12-21 ("Review as one") |
| G4 merge | Virgo, 2026-12-21 ("Merge, I read them"), trunk files read by Virgo |

## 6. Rulings and assumptions

**Rulings** (decided by the orchestrator during the build):

- QA gap 1: AC-FE-02 c accepts the file size as a byte count or in MiB / why: the AC names the size, not its unit / cost if wrong: a later wording change only
- QA gap 2: TC-Q01 checks the existing Vietnamese loading text 'Đang tải nhạc…' (strings.ts music_loading) / why: the string already ships from WI-20261216-01 / cost if wrong: none; it is existing text
- QA gaps 3-5: AC-FE-04 c reuses the existing clipping test; the case-only clash is unit-tested only; the dev-only original URL (A-492) gets no case / why: macOS volumes are case-insensitive; the game never requests the original URL / cost if wrong: a case clash on a case-sensitive deploy host is caught only by the unit test
- QA gap 6: launch checks L3 and L4 stay launch rows, not QA cases / why: they need Virgo's ears and the live site / cost if wrong: none before G5
- Diff of 513 lines on trunk reviewed as one, not split / why: Virgo chose 'Review as one' in this session, 2026-12-21 / cost if wrong: a shallower review; both reviewers read the whole fe and qa diffs
- RV-cr (engineering:code-review) reviews fe.diff and qa.diff, since cr.diff has 0 changed lines; no separate playwright-qa-agent reviewer / why: the Brief names two code reviewers for the whole diff; the e2e specs are tests, and QA execution runs them / cost if wrong: e2e spec quality gets a code reviewer, not a Playwright specialist
- Fix before merge (FE lane, one round): RV-fe-1-01 label clash after the 40-char cut, RV-fe-1-03 tests pinning folder contents, RV-fe-1-04 .ts import extensions, RV-cr-1-02 '#' in a dev file name, RV-cr-1-04 __proto__ test / why: RV-fe-1-01 breaks Virgo's Q-109 rule; the rest are small and inside the Brief / cost if wrong: one FE round and a QA re-run of affected cases
- Left as follow-ups: RV-cr-1-03 (string TrackId casts), RV-cr-1-05 (symlinks skipped silently), RV-cr-1-06 (publicDir false) / why: S3/S4 with no reachable failure in this repo / cost if wrong: a wrong cast is caught only by tests
- QA's spec commit aff1698 is not cherry-picked onto the merge head; the spec stays under docs/delivery/WI-20261220-01/qa/ / why: keeps the merge head equal to the tested head d06c358; the cases it runs are covered by the merged e2e specs / cost if wrong: qa-music-folder.spec.ts is not in the regular e2e suite; a follow-up can add it

**Assumptions the lanes made:**

- DC-1: Worktree: /private/tmp/claude-502/s/052117256537/scratchpad/wt-dc on branch feat/WI-20261220-01-dc from 53eb8e0. Nothing pushed; main checkout untouched.
- DC-1: The governance tool has no amend command. I edited the R-024 row by hand, then ran digest and check, and added two changelog rows by hand (R-024 proposed amendment by governance agent; approval by Virgo, Q-108). Approval relies on Q-108 as recorded in the coordinator's context.
- DC-1: The Brief v2 ASCII ship-name rule (A-490) needs no change to the R-024 wording, because the wording names no file and only public/music/. No amendment was needed.
- DC-1: Two stale sentences in the README Sound section were corrected because this change makes them false: "It has seven tracks" and "The build holds one audio file". Both are minimal edits.
- DC-1: No HTTP API exists, so no API reference or OpenAPI update. The runbook content for deploy is unchanged; the build behaviour is documented in "Adding race music", so no separate ops doc was written.
- DC-1: No ADR status change: ADR-009 is already accepted (2026-12-20). The Brief names no arc42 section to update.
- DC-1: Root CHANGELOG.md did not exist; it was created with Keep a Changelog 1.1.0 and SemVer 2.0.0. No breaking change, so no **Breaking:** marker.
- DC-1: The release note lives under docs/delivery/WI-20261220-01/, which is untracked in the main checkout. A merge may need that folder reconciled.
- DC-1: References read: release-docs.md (release-notes scaffold). api-lifecycle-docs.md and ops-docs.md were not opened because no endpoints or ops steps changed.
- FE-1: The skill is Next.js-centred, but this repository is Vite + TypeScript + Phaser, with no Server Actions or Route Handlers. The authenticate/authorize/Zod items do not apply. The trust boundary here is file names becoming code, URLs and DOM text. That boundary is covered by `JSON.stringify`, `encodeURIComponent` and `textContent` (AC-FE-13, CH-05). No reference files were opened beyond the skill body; the Brief's §3, §6 and delta §3 were read for the worked label table and the FR texts.
- FE-1: `TrackId` and `FileTrackId` are `string` (Q-09). `isFileTrack` now returns a plain `boolean`, not a type guard: a guard to `string` would narrow its false branch to `never`. Three `as SynthTrackId` casts and three `FILES[...]!` in `index.ts` and `harness.ts` are type-only. `loader.ts` gained one guard line, `if (!FILES[track]) throw …`, so TS 5.5+ narrows `FILES[track]` and the fetch line stays exactly `fetch(FILES[track].file)`.
- FE-1: In `listMusic`, a pair of files reports only its first broken rule, checked in this order: ID, then label, then ship name. A reserved clash checks the ID before the label. This gives one error per case.
- FE-1: The setup screen binds `track_<id>` only for the six synthesised tracks and `north-pole-gp`. Every other file track gets `FILES[id].label`. A file such as `mountain_king.mp3` would otherwise pick up a reserved string.
- FE-1: `generateBundle` emits non-ASCII files and `writeBundle` removes Vite's copy, as the Brief plans (A-491). Vite 8's `vite:prepare-out-dir` copies `public/` at `renderStart` (pre), which confirms the order; AC-FE-14 b proves it.
- FE-1: e2e log files written into `test-results/` are deleted when Playwright cleans that folder at the start of a run, so the logs went to the session scratchpad.
- FE-1: Fix round 1: RV-fe-1-04 required one line in `tsconfig.json`, which is outside the lane row's file list: `allowImportingTsExtensions: true`. TypeScript refuses a `.ts` import path without it (TS5097), and `noEmit` is already on. RV-cr-1-04 changed the test only; `listMusic` gained no rule, and a file named `__proto__.mp3` or `constructor.mp3` works as a track (both checked with the files present). RV-fe-1-01: the clash checks compare labels after the 40-character cut, both between files and against reserved names; the sort still uses the full label (FR-139).
- QA-1: The run is split, not one fresh pass: part 1 ran tests 1-181 and part 2 ran every file that failed or did not run. Both ran on d06c358 with no code change between them; together they cover all 250 tests.
- QA-1: The orchestrator's rulings on my gaps applied: the size may be bytes or MiB; TC-Q01 checks 'Đang tải nhạc…'.
- QA-1: CodeGraph is not available, so the affected specs were mapped by file name.
- QA-1: I stopped my own superseded run on 53eb8e0 to switch to d06c358. Before it stopped, app-cycles TC-13 and TC-20 had failed there; both pass on d06c358.
- QA-1: I stopped orphaned vite preview servers left by my own earlier runs (in wt-qa only).
- RV-cr-1: Lane envelope FE-1.md was not present under docs/delivery/WI-20261220-01/envelopes/; I took no audit exit codes from it and ran the checks above myself.
- RV-cr-1: Dev-only break RV-cr-1-02 is S3, not S2, because the built `dist/` serves the file correctly.
- RV-fe-1: Severities map as the skill's: Blocking (security) → S1, Blocking (correctness) → S2, Should-fix → S3, Nit → S4.
- RV-fe-1: RV-fe-1-02 is closed on the premise that the merge to main is made from feat/WI-20261220-01-int (d06c358 or later), not from the fe branch alone.
- RV-fe-1: Attempt 1's held break-it rows covered code the fix diff does not touch. The one exception is the dev middleware, which was checked again above.
- RV-fe-1: The two RV-cr fixes (f199e5f, 2c41e9c) were reviewed only for new problems. Whether they close their own findings is RV-cr's call.


## 7. Follow-ups

- RV-cr-1-03: type predicates for file vs synthesised tracks (mostly removed by WI-20261221-01).
- RV-cr-1-05: print a line for a skipped symlinked mp3.
- RV-cr-1-06: stop the build when `publicDir` is false.
- DC-F1: RTM tracing for AC-DC-01, AC-DC-02, BR-24.
- QA spec `qa-music-folder.spec.ts` (aff1698) is kept under `qa/specs`, not in `e2e/` (ruling); add it to the suite if wanted.
- The two empty-folder cases TC-Q04 and TC-Q05 were not run (manual).
- Some FE evidence rows were taken on 53eb8e0; the head d06c358 is covered by RV-fe attempt 2, QA and DC re-runs.

## 8. Read by a person before the merge

- `src/app/audio/tunes.ts` (+23 −20)
- `src/app/seam.test.ts` (+14 −10)
- `src/build/music-files.ts` (+149 −0)
- `vite.config.ts` (+2 −0)

**Recorded at G4:** Virgo

## 9. Launch

| ID | Check | Status | Evidence | By |
|---|---|---|---|---|
| L1 | The merged commit runs in the target environment and the main test case passes there | open |  |  |
| L2 | A person has read the trunk files (vite.config.ts, src/build/music-files.ts, src/app/audio/tunes.ts, src/app/seam.test.ts) and owns the change | done | recorded at the G4 approval | Virgo |
| L3 | L1: the release build prints three `music:` lines, one per file, with the sizes of the delta §2 (DRV-03, FR-144) | open |  |  |
| L4 | L2: the added gzipped JS over 475,554 B as `journey-budget.spec.ts` logs it, ≤ 1,024 B (DRV-02) | open |  |  |
| L5 | L3: Task 8.a: Virgo hears "Werewolf Howl" and "Werewolf Start" over a full 60 s race and keeps or deletes each (RK-42, RK-43) | open |  |  |
| L6 | L4: on the live Pages site, picking "Werewolf Howl" gets a 200 for `music/werewolf-howl.mp3` and C4 logs `tune: "werewolf-howl"` (FR-141 through the real deploy) | open |  |  |
| L7 | Open S3/S4 findings and the report's follow-ups are in the backlog or dropped with a reason | open |  |  |
