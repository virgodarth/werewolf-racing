# SB-WI-20261220-01-v2: Solution brief

## 1. Header

**Brief:** SB-WI-20261220-01-v2
**Work item:** WI-20261220-01
**Type:** feature
**Version:** 2 (v1, accepted by Virgo on 2026-12-20 with "Accept, NFC rule on", is kept as `solution-brief.v1.md`)
**Track:** full (not eligible for the fast track: the item is `trunk`, see Risk tier)
**Status:** accepted

Accepted by Virgo on 2026-12-20 in his own words: "Accept v2".
**Changes in version 2:** after accepting v1, Virgo replaced A-479 on 2026-12-20: "auto convert to ascii", then "Label keeps accents". A non-ASCII file name no longer stops the build. The file ships under its **ship name**, the ASCII name the game fetches it by (A-490 to A-493); the label keeps the accents. This amends FR-141, which said the fetch uses the name as copied into `dist/`. Changed: §1, §3 figure, DRV-03, RV row, AC-FE-02, AC-FE-03 c, AC-FE-06 b, AC-FE-07 b, AC-FE-10, AC-FE-12, new AC-FE-14, T-FE-01, T-FE-02, T-FE-07, TC-01, TC-02, §6, §7, §10, §11, §12 (A-479 superseded, A-490 to A-493, FAQ Q-10, Q-13, Q-14). Everything else stands as accepted in v1.
**Risk tier:** trunk (a build plugin in `vite.config.ts` that can stop every build, dev start and unit run; the shared track list becomes build data; the request guard `seam.test.ts` changes; undone by a revert; trunk paths in §10)
**Readiness:** RR-WI-20261220-01-r1 (READY-WITH-ASSUMPTIONS; challenges CH-01 to CH-06)
**ADR:** ADR-009 (`docs/architecture/adr/ADR-009-music-folder-listed-by-build-plugin.md`), extending ADR-008
**Analysis record:** AR-WI-20261220-01 (§3 of this Brief, as WI-20261218-01 did)
**Date:** 2026-12-20
**Source:** `docs/discovery/werewolf-chase/wi-20261220-01/requirements-delta.md` (requirements version 9 delta, accepted by Virgo at P2 on 2026-12-20; Q-107 fixed −8 dB, Q-108 R-024 wording, Q-109 stop the build), Epic-8 Story 8.4, Task 8.b, Task 8.a extended

**In one line:** every `.mp3` Virgo puts in `public/music/` becomes a track of the "Race music" dropdown at the next build, labelled from its file name and played at −8 dB. A small Vite plugin lists the folder when the app is built, stops the build on a file that breaks a rule, ships a non-ASCII file name under an ASCII one (v2), and prints what will ship.

**Decision and accepted cost:** OPT-2, a Vite plugin serving the virtual module `virtual:music-files` (ADR-009). We accept a build step that every build, dev start and test run depends on, because it is the only option that both stops `vite build` on a bad file and keeps the browser's share to a list of `{ id, label, file }`.

**Decisions for Virgo at G0 of v2** (§12): **1** accept v2; **2** confirm A-490 to A-493, the ASCII ship-name rule. A-480 to A-489 stand as accepted with v1.

## 2. Goal

Virgo adds race music by copying an `.mp3` into `public/music/` and rebuilding, with no code change. **Done when:** with `werewolf-howl.mp3` and `werewolf-start.mp3` copied into `public/music/` and committed (Task 8.b; the root copies are removed after the merge, A-487), the production build prints three `music:` lines, the dropdown lists nine tracks with "Race beat" selected, a picked file plays as C4 at −8 dB, a 5,000,000 B file stops the build, rule R-024 carries the wording Virgo approved (Q-108), and the whole suite passes.

## 3. Chosen approach

**Analysis record AR-WI-20261220-01.** Problem: a static site cannot list a folder at run time (NG-38), so the track list must be made when the app is built, and the build must refuse a bad file (Q-109). Mode: feature, inside the Race Spectacle context; no engine change (BR-23).

| Option | Approach | Main cost |
|---|---|---|
| OPT-0 | Defer: keep one hand-written `FILES` entry and two strings per file | contradicts Virgo's answer 2; every file needs an agent |
| OPT-1 | `import.meta.glob('/public/music/*.mp3')` in `tunes.ts`; labels and order made in the browser; FR-142 checked by a unit test | the build never stops or prints (tests are not part of `pnpm build`); label and collation code ships; globbing `public/` from shipped code risks hashed copies instead of `music/` paths (A-485) |
| OPT-2 | A Vite plugin lists the folder, applies FR-136 to FR-142 in a pure function, prints the list and serves `virtual:music-files` as JSON | a build step on every build, dev start and unit run (trunk) |
| OPT-3 | A Node `prebuild` script writes `music-files.gen.ts` | `vite` and `vitest` don't run `prebuild`, so the file goes stale; changes `package.json` |

| Criterion | Weight | OPT-0 | OPT-1 | OPT-2 | OPT-3 |
|---|---|---|---|---|---|
| Meets Virgo's answers: no per-file entry, the build stops and prints (DRV-01, DRV-03) | 0.35 | 1: every file is a code change | 2: automatic, but the build never stops or prints | 5: all of FR-135 to FR-144 at build | 5: stops and prints in `pnpm build` |
| Browser bytes (DRV-02) | 0.15 | 5: no change | 3: label rule and collation ship | 5: data only | 5: data only |
| Same list in build, dev and unit runs (DRV-04) | 0.20 | 5: one hand-kept list | 4: glob runs everywhere | 5: the plugin runs in all three through one config | 2: only `pnpm build` regenerates |
| Simplicity, no new dependency or script | 0.15 | 5: nothing new | 4: no plugin | 3: a plugin file and a typed folder read | 3: a script plus a generated file |
| Reversibility | 0.15 | 5: nothing to undo | 5: one file | 4: revert the plugin and its config line | 4: revert the script and `package.json` |
| **Weighted total** | **1.00** | **3.60** | **3.30** | **4.55** | **3.95** |

Security lens: file names become generated code, a URL and DOM text. The generated module is `JSON.stringify` output only, the URL uses `encodeURIComponent`, and labels go in through `textContent` (CH-05). There is still no upload and no run-time listing (BR-24).

> In the context of Virgo dropping `.mp3` files into `public/music/`, facing a track list that must be fixed at build, must stop the build on a bad file and must print what ships, we decided for OPT-2, a Vite plugin serving `virtual:music-files`, and neglected OPT-0, OPT-1 and OPT-3, to achieve no code per file and no listing work in the browser, accepting a build step every build, dev start and test run depends on.

We accept a build plugin on every path because it is the only option that stops `vite build` itself and ships only data. **Revisit when:** the game must list files without a rebuild, or Vite's plugin API breaks in a major release.

**Figure: The folder becomes dropdown entries only through the build plugin; the browser never lists it**

```mermaid
flowchart LR
    F["public/music/*.mp3 (Virgo)"] -->|"list names and sizes at build"| P["musicFiles plugin (vite.config.ts)"]
    N["track-names.ts (reserved IDs and labels)"] --> P
    P -->|"rule broken: stop with the file named"| X["build fails"]
    P -->|"prints one music: line per file"| L["build log"]
    P -->|"non-ASCII name: copy as music/ascii-name.mp3 in dist and in dev"| D["dist/music and dev server"]
    P -->|"virtual:music-files, JSON id, label, file"| T["tunes.ts TRACKS and FILES"]
    T --> S["setup.ts dropdown"]
    T --> O["options.ts isTrack"]
    T --> A["audio index.ts and loader.ts: fetch music/name on pick"]
```

## 4. Drivers

| ID | Scenario | Measure |
|---|---|---|
| DRV-01 | Virgo copies a new `.mp3` into `public/music/` and rebuilds | the dropdown lists it with its FR-136 label; 0 lines of code or tests changed |
| DRV-02 | A host loads the game and starts a race with "Race beat" (NFR-61, NFR-62) | 0 requests to `music/` before GO; added gzipped JS ≤ 1,024 B over e629d2a's 475,554 B with the three files, + 100 B per further file |
| DRV-03 | A file over 4 MiB, or with a clashing ID, label or ship name, is in the folder (FR-142, Q-109, A-490) | `pnpm build` exits non-zero and the message names the file and the rule, in 100 % of fixture cases |
| DRV-04 | The build, the dev server and `vitest` start | each sees the same track list, from the same plugin |
| DRV-05 | Any track is picked (NFR-63) | places, crossing times, DNF lists and step hashes identical over 100 seeds with track `seed mod N` and 10 failing-fetch seeds |

## 5. Lane split

| Lane | Skill | Scope in this WI | Acceptance criteria | Depends on | Artifacts expected |
|---|---|---|---|---|---|
| DB | dba-agent | not applicable: no database; the list is built into the app and the pick stays in memory (R-016) | - | - | - |
| WF | camunda-senior-agent | not applicable: no process engine | - | - | - |
| BE | backend-principal-agent | not applicable: no server; a static site | - | - | - |
| FE | nextjs-principal-agent, the TypeScript lane as in WI-01 to WI-05 (A-46) | new `src/build/music-files.ts`, `src/build/music-files.test.ts`, `src/build/node-fs.d.ts`, `src/app/audio/track-names.ts`, `src/app/audio/music-files.d.ts`; `vite.config.ts`; `src/app/strings.ts`; `src/app/audio/tunes.ts`, `index.ts`, `harness.ts`, `loader.ts` (types only, the fetch line unchanged); `src/app/screens/setup.ts`; tests `src/app/audio/tunes.test.ts`, `inv1.test.ts`, `file.test.ts`, `src/app/options.test.ts`, `src/app/seam.test.ts`; `e2e/app-setup.spec.ts`, `e2e/audio-file.spec.ts`, `e2e/audio-levels.spec.ts`, `e2e/audio-budget.spec.ts`, `e2e/journey-budget.spec.ts`; Task 8.b (T-FE-03): `public/music/werewolf-howl.mp3` and `werewolf-start.mp3`, copied in byte for byte and never edited | AC-FE-01 to AC-FE-14 | G0 | code, tests, audit report |
| MO | mobile-principal-agent | not applicable: no native app | - | - | - |
| RV | nextjs-reviewer-agent (RV-fe) + engineering:code-review (RV-cr) | the diff, with break-it passes (trunk): a file name that injects code into the virtual module; a name with `#`, `?`, `%`, spaces or Vietnamese reaching the fetch; a file that clashes with a synthesised track's ID or Vietnamese label; a non-ASCII name (NFC or NFD) fetched under its ASCII ship name in the build and in dev; two names that fold to one ship name; the non-ASCII original left in `dist/music/`; the source file renamed or changed; a 4,194,305 B file; the plugin missing from `vitest`; a request to `music/` before a pick; the track reaching the engine or `drawSeed`; a test that pins the folder's count | each reviewer PASS; no open S1 or S2; at least three `break-it:` rows per code reviewer | FE | one review envelope per reviewer |
| QA | qa-manual-agent (case design), then playwright-qa-agent (execution) | in Chrome on the production build served by `vite preview` on this Mac at 1280×720: TC-03, TC-04, TC-05, TC-06; as unit runs on the same head: TC-01, TC-02 (with a shell step), TC-07; TC-08 is the whole suite | all TC pass | G3 | test cases, run report, JUnit, traces |
| DC | technical-writer-agent (README); project-governance-agent (rule register) | `README.md` section "Sound": how to add race music (copy an `.mp3` into `public/music/`, rebuild, read the `music:` lines, deploy), the label rule, the 4 MiB cap, what stops the build, that a new file needs a rebuild and deploy, and that every file plays at −8 dB. Rule R-024 clause (2) replaced by the wording Virgo approved as Q-108 (delta §9) in `docs/steering/principles.md`, with the digest `docs/steering/constraints.md` regenerated and a `docs/steering/governance/CHANGELOG.md` entry | AC-DC-01, AC-DC-02 | G3 | doc diffs, doc_audit report, governance changelog entry |

**Acceptance criteria:**

| AC | Statement | Check |
|---|---|---|
| AC-FE-01 | Listing (FR-135): over `{ name, bytes, isFile }` fixture entries, `listMusic(entries, reserved)` lists names ending `.mp3` in any case and ignores other files, subfolders and names starting with `.` | `pnpm exec vitest run src/build/music-files.test.ts -t AC-FE-01` |
| AC-FE-10 | Labels and IDs (FR-136, FR-137): every label and ID of the delta's worked table; the 40-character cut is 39 code points plus "…" (A-484); the ID is the NFC name without the ending. Ship name (v2, A-490): an all-ASCII name ships unchanged. Any other name, NFC or NFD, ships as its fold: 1 decompose (NFD); 2 drop combining marks; 3 `đ`/`Đ` → `d`; 4 lowercase; 5 every character outside `a-z0-9` → `-`; 6 collapse runs of `-` and trim them; 7 add `.mp3` (`Sói Chạy Đêm.mp3` → `soi-chay-dem.mp3`, `đêm trăng--máu.mp3` → `dem-trang-mau.mp3`, `ĐÊM_Mưa.MP3` → `dem-mua.mp3`, the NFD spelling of each → the same); the label keeps the accents ("Sói Chạy Đêm") | `pnpm exec vitest run src/build/music-files.test.ts -t AC-FE-10` |
| AC-FE-11 | Order and North Pole GP (FR-138, FR-139, Story 8.4 scenario 2): North Pole GP comes first among files when present and takes its reserved ID and label without a clash; it is not listed when absent; with no other `.mp3` the list is that one file, so the dropdown is today's seven; other files follow by full label with `Intl.Collator('vi', { sensitivity: 'base', numeric: true })` ("Track 2" before "Track 10"), ties by file name in code-point order (A-489) | `pnpm exec vitest run src/build/music-files.test.ts -t AC-FE-11` |
| AC-FE-12 | Rule breaks (FR-142, Q-109): one error naming the file or files and the rule for each of: a file of 4,194,305 B (4,194,304 B passes); two names with the same NFC ID; a label equal, ignoring case, to another file's or to a reserved name; an ID equal to a reserved ID (`race-beat.mp3`). Reserved names are the IDs and English and Vietnamese labels of the six synthesised tracks and North Pole GP, read from `track-names.ts` (`jingle bells.mp3`, `nhịp đua.mp3` clash). v2: two files whose ship names are equal ignoring case are an error naming both (`Sói.mp3` and `soi.mp3`; `Sói.mp3` and `Sôi.mp3`; an ASCII name is compared as it ships, so `soi chay dem.mp3` does not clash with `Sói Chạy Đêm.mp3`); a non-ASCII name whose fold is empty (`日本.mp3`) is an error (A-493). A name that is not NFC is not an error (A-479 superseded) | `pnpm exec vitest run src/build/music-files.test.ts -t AC-FE-12` |
| AC-FE-13 | Injection (CH-05): the module text emitted for `a'};alert(1);//.mp3` is `export default ` plus one JSON array that parses with the name as data | `pnpm exec vitest run src/build/music-files.test.ts -t AC-FE-13` |
| AC-FE-14 | ASCII ship names in the build and in dev (v2, A-490 to A-492, FR-141 as amended): with `public/music/Sói Chạy Đêm.mp3` added as a copy of `north-pole-gp.mp3`, (a) `pnpm build` prints a line starting `music: Sói Chạy Đêm · soi-chay-dem.mp3 · `; (b) `dist/music/soi-chay-dem.mp3` equals the source byte for byte and `dist/music/` holds no non-ASCII name; (c) the dev server answers `GET /music/soi-chay-dem.mp3` with 200 and the same bytes; (d) the source file is unchanged. The test file, `dist/` and the downloaded copy are removed afterwards, pass or fail | `mkdir -p test-results && cp public/music/north-pole-gp.mp3 'public/music/Sói Chạy Đêm.mp3' && (pnpm build > test-results/ascii.log 2>&1 && grep -q '^music: Sói Chạy Đêm · soi-chay-dem.mp3 · ' test-results/ascii.log && cmp dist/music/soi-chay-dem.mp3 public/music/north-pole-gp.mp3 && test -z "$(ls dist/music \| LC_ALL=C grep '[^ -~]')" && (./node_modules/.bin/vite --port 5199 --strictPort > test-results/dev.log 2>&1 & pid=$!; curl -sf --retry 20 --retry-connrefused --retry-delay 1 http://localhost:5199/music/soi-chay-dem.mp3 -o test-results/dev.mp3; r=$?; kill $pid; wait $pid 2>/dev/null; test $r -eq 0) && cmp test-results/dev.mp3 'public/music/Sói Chạy Đêm.mp3'); rc=$?; rm -rf 'public/music/Sói Chạy Đêm.mp3' dist test-results/dev.mp3; test $rc -eq 0` |
| AC-FE-02 | Build wiring (FR-142, FR-143, FR-144): (a) `vite.config.ts` registers `musicFiles()` once, for build, dev and `vitest`; the plugin resolves `music/` under Vite's resolved `publicDir`, never the process cwd; (b) with the three files, `pnpm build` prints exactly three lines `music: <label> · <file> · <bytes> B`; (c) with a 5,000,000 B `long-mix.mp3` added, `pnpm build` exits non-zero and its output names `long-mix.mp3`, its size and 4 MiB; the file is removed afterwards; (d) no shipped code lists `music/` at run time: checked by AC-FE-07 b (one fetch, of the picked file); (e) the printed line names the ship name, `music: <label> · <ship name> · <bytes> B`: proved by AC-FE-14 a | `test "$(grep -c 'musicFiles(' vite.config.ts)" = 1 && mkdir -p test-results && pnpm build > test-results/build.log 2>&1 && test "$(grep -c '^music: ' test-results/build.log)" = 3 && node -e "require('fs').writeFileSync('public/music/long-mix.mp3', Buffer.alloc(5e6))" && (pnpm build > test-results/cap.log 2>&1; rc=$?; rm public/music/long-mix.mp3; test $rc -ne 0) && grep -q 'long-mix.mp3' test-results/cap.log` |
| AC-FE-03 | Track list (FR-138 to FR-141, Task 8.b): (a) `public/music/` holds `north-pole-gp.mp3`, `werewolf-howl.mp3` and `werewolf-start.mp3`, the two new ones byte-identical to Virgo's root copies; (b) `TRACKS` is the six synthesised IDs, `north-pole-gp`, then the plugin's other files in its order: with the three files, `werewolf-howl` then `werewolf-start`, nine in all; (c) every file track's `FILES` entry has `gainDb: -8`, `loopStart: 0`, `loopEnd: 0` (North Pole GP's values today, `tunes.ts` at 3ba45ba, so its playback is unchanged) and `file` = `music/` + `encodeURIComponent(ship name)` (FR-141 as amended in v2; a `tunes.test.ts` case named `AC-FE-03 c ship name` checks it); the approval note goes, as R-024's approved clause (2) no longer asks for one (Q-108); (d) `isTrack` accepts exactly the IDs in `TRACKS`, and `options.set({ tune })` refuses any other value; (e) `strings.ts` keeps every `track_*` key and value, spread from `track-names.ts` | `MAIN=$(git worktree list \| head -1 \| cut -d' ' -f1) && cmp public/music/werewolf-howl.mp3 "$MAIN/werewolf-howl.mp3" && cmp public/music/werewolf-start.mp3 "$MAIN/werewolf-start.mp3" && pnpm typecheck && pnpm exec vitest run src/app/audio/tunes.test.ts src/app/options.test.ts` (`MAIN=$(git worktree list \| head -1 \| cut -d' ' -f1)`, the main checkout, A-487) |
| AC-FE-04 | Dropdown (FR-136, FR-139, Story 8.4 scenarios 1 and 2): (a) `#setup-music` lists the seven names of today in both languages, then each file track's label, the same in both languages; "Race beat" is selected on a fresh load; (b) the expected file tracks come from `listMusic` over the real folder, so adding a file needs no test edit (A-482); (c) 0 clipped strings in both languages at 1280×720 and 1920×1080 on the `select` sized to its longest option: the sizes and method WI-20261216-01 set for the dropdown, which this spec already runs | `pnpm exec playwright test e2e/app-setup.spec.ts -g music` |
| AC-FE-05 | Playing a folder file (FR-140, FR-141, FR-129 to FR-134, Story 8.4 scenarios 1 and 3): (a) picking "Werewolf Howl" makes one GET to `music/werewolf-howl.mp3` with no query and no body; (b) the seed 4602 race at 30 s logs C4 `start` with `tune: "werewolf-howl"` ≤ 100 ms after GO (the seed and bound WI-20261216-01 set for its file-track case, used by `audio-file.spec.ts` today); (c) with that request aborted, the failure line shows and C4 starts on time with `tune: "race-beat"` and `fallback_from: "werewolf-howl"`; (c2) with that request answered 200 with bytes that are not audio (`page.route` fulfil), the same failure line and fallback follow (Story 8.4 scenario 3); (d) the North Pole GP cases of `audio-file.spec.ts` pass unchanged | `pnpm exec playwright test e2e/audio-file.spec.ts` |
| AC-FE-06 | Budget (NFR-61, NFR-62, FR-142 size): (a) `journey-budget.spec.ts` reads `docs/delivery/WI-20261218-01/merge-base-js-e629d2a.json` and passes only if the gzipped JS of `dist/assets/*.js` minus 475,554 B is ≤ 1,024 + 100 × max(0, N − 3), N being the count of `.mp3` files in `dist/music/`, and logs the figure; (b) `audio-budget.spec.ts`: the `.mp3` files directly in `dist/music/` are exactly the listed tracks' ship names, all ASCII, each ≤ 4,194,304 B (files in subfolders or of other types are copied by Vite but not checked, A-477); (c) from page load to GO with "Race beat", 0 requests to `music/`; (d) the audio payload stays ≤ 12,861 B, the bound already in `audio-budget.spec.ts` (set by WI-20261216-01; about 5.5 KB measured there) | `pnpm build && pnpm exec playwright test e2e/journey-budget.spec.ts e2e/audio-budget.spec.ts` |
| AC-FE-07 | Fairness and seams (NFR-63, BR-23, R-024 as amended): (a) the INV-1 run uses track `seed mod TRACKS.length` and keeps its 10 failing-fetch seeds, with identical places, crossing times, DNF lists and step hashes; (b) `seam.test.ts`: the loader still has exactly one `fetch(FILES[track].file)`; every `.mp3` in `public/music/` is a track (matched by ID, since a non-ASCII file ships under its ASCII name); every `FILES.file` matches `^music/[^/?#]+$` and decodes to a name ending `.mp3` in any case; the approval-note check is removed; (c) no `TRACKS`, `TrackId`, `setTune` or `.tune` in `src/engine/` or `src/app/seed.ts` | `pnpm exec vitest run src/app/audio/inv1.test.ts src/app/seam.test.ts` |
| AC-FE-08 | Levels (NFR-64, NFR-50, NFR-58, FR-140): `audio.html` renders every file track at its stored gain with the 10 ms end fades of `prepareFile`; North Pole GP keeps its full NFR-50 gate; every other file track reports its bed RMS and passes master peak ≤ −1 dBFS with the crowd and 4 one-shots, and seam step ≤ its largest inner step; the per-file figures go to `test-results/music-files.measure.json` | `pnpm exec playwright test e2e/audio-levels.spec.ts` |
| AC-FE-09 | Build and whole suite (R-015, R-024): `package.json`, `pnpm-lock.yaml`, `src/app/audio/cues.ts`, `src/app/audio/mixer.ts` and `src/engine/` unchanged; typecheck, unit tests, build and e2e pass | `git diff --exit-code main -- package.json pnpm-lock.yaml src/app/audio/cues.ts src/app/audio/mixer.ts src/engine && pnpm install --frozen-lockfile && pnpm typecheck && pnpm test && pnpm build && pnpm e2e` |
| AC-DC-01 | `README.md` section "Sound" gains the "Adding race music" steps of the DC row; it calls no track official and names no performer or recording | `python3 <technical-writer-agent>/scripts/doc_audit.py README.md && grep -q 'public/music' README.md` |
| AC-DC-02 | R-024 clause (2) in `docs/steering/principles.md` reads the delta §9 wording word for word; clauses (1), (3), (4), (5) unchanged; `constraints.md` regenerated with the same text; `governance/CHANGELOG.md` records the change with Virgo's approval of 2026-12-20 (Q-108) | `grep -F 'Every such file is a track, listed when the app is built.' docs/steering/principles.md docs/steering/constraints.md && grep -q 'R-024' docs/steering/governance/CHANGELOG.md` |

**Tasks:**

Build order T-FE-01 to T-FE-07. Each proving command passes on its own commit: T-FE-02 runs with North Pole GP alone in the folder and keeps the `approval` field (optional, set on North Pole GP), so today's `seam.test.ts` and `inv1.test.ts` stay green; T-FE-03 removes the field together with the tests that read it, and copies the two new files in. Each task commits on its own with its ID on the lane branch (R-021). T-DC-01 and T-DC-02 run after G3 and before the merge, so R-024's new clause (2) lands with the code that drops the approval-note check (AC-FE-07 b); until then the lane branch is ahead of the register, which the RV row accepts for this item.

| Task | Lane | AC | Files or area | Proving command |
|---|---|---|---|---|
| T-FE-01 | FE | AC-FE-01, AC-FE-10, AC-FE-11, AC-FE-12, AC-FE-13 | new `src/build/music-files.ts` (`listMusic` with the ship-name fold, the emitted module text, the `music:` line format; the plugin shell comes in T-FE-02), new `src/build/music-files.test.ts` (test names prefixed with their AC ID), new `src/app/audio/track-names.ts`, `src/app/strings.ts` (spread it) | `pnpm typecheck && pnpm exec vitest run src/build/music-files.test.ts` |
| T-FE-02 | FE | AC-FE-02, AC-FE-03, AC-FE-14 | `src/build/music-files.ts` (the `musicFiles()` plugin: `configResolved` for `publicDir`, `resolveId` and `load` for `virtual:music-files`, the folder read in `buildStart`, `this.error` on a rule break, the `console.log` print; v2: `generateBundle` emits each non-ASCII file as `music/<ship name>` and `writeBundle` removes the non-ASCII copy Vite placed in `<outDir>/music/`; `configureServer` serves `/music/<ship name>` from the source file in dev), new `src/build/node-fs.d.ts`, new `src/app/audio/music-files.d.ts`, `vite.config.ts`, `src/app/audio/tunes.ts` (`approval` kept, optional), type follow-ups in `index.ts`, `harness.ts`, `loader.ts`, `src/app/screens/setup.ts` (a file track's option text is its label, set by `textContent`), `tunes.test.ts`, `options.test.ts`, `file.test.ts`. The folder still holds only `north-pole-gp.mp3`; the lane confirms the print runs once per start (Q-12) | `mkdir -p test-results && pnpm typecheck && pnpm exec vitest run src/app && pnpm build > test-results/t2.log 2>&1 && test "$(grep -c '^music: ' test-results/t2.log)" = 1`, then AC-FE-14's command (it needs only `north-pole-gp.mp3`) |
| T-FE-03 | FE | AC-FE-03, AC-FE-07 | Task 8.b: copy the two root files into `public/music/` (A-487); `src/app/audio/tunes.ts` (drop `approval`), `src/app/seam.test.ts` (the music-file guards of AC-FE-07 b, the approval check removed), `src/app/audio/inv1.test.ts` (`seed mod TRACKS.length`), `tunes.test.ts` (nine with the three files) | `MAIN=$(git worktree list \| head -1 \| cut -d' ' -f1) && cmp public/music/werewolf-howl.mp3 "$MAIN/werewolf-howl.mp3" && cmp public/music/werewolf-start.mp3 "$MAIN/werewolf-start.mp3" && pnpm typecheck && pnpm exec vitest run src/app` |
| T-FE-04 | FE | AC-FE-04, AC-FE-05 | `e2e/app-setup.spec.ts` (`music` cases), `e2e/audio-file.spec.ts` (Werewolf Howl cases) | `pnpm build && pnpm exec playwright test e2e/app-setup.spec.ts -g music && pnpm exec playwright test e2e/audio-file.spec.ts` |
| T-FE-05 | FE | AC-FE-08 | `src/app/audio/harness.ts` (every file track), `e2e/audio-levels.spec.ts` | `pnpm build && pnpm exec playwright test e2e/audio-levels.spec.ts` |
| T-FE-06 | FE | AC-FE-06 | `e2e/journey-budget.spec.ts`, `e2e/audio-budget.spec.ts` | `pnpm build && pnpm exec playwright test e2e/journey-budget.spec.ts e2e/audio-budget.spec.ts` |
| T-FE-07 | FE | AC-FE-02, AC-FE-09, AC-FE-14 | the whole suite, AC-FE-02's build checks and AC-FE-14's ASCII checks, last | AC-FE-02's command, then AC-FE-14's (it removes `dist/`), then AC-FE-09's, which rebuilds before the e2e budget checks |
| T-DC-01 | DC | AC-DC-01 | `README.md` section "Sound" | `python3 <technical-writer-agent>/scripts/doc_audit.py README.md && grep -q 'public/music' README.md` |
| T-DC-02 | DC | AC-DC-02 | `docs/steering/principles.md`, `docs/steering/constraints.md`, `docs/steering/governance/CHANGELOG.md`, through project-governance-agent | AC-DC-02's command |

## 6. Data delta

**Migration intent:** additive. Nothing is persisted. Two static files join `public/music/` (Task 8.b). The track list becomes build data from `virtual:music-files`; the session options and the cue log keep their fields, now holding any listed ID.

```dbml
// Build data only (R-016); no table is stored.
Table MusicFile {
  id varchar [pk, note: 'NFC file name without .mp3 (FR-137)']
  label varchar [note: 'FR-136, cut to 40 characters; "North Pole GP" from track-names.ts for north-pole-gp']
  file varchar [note: 'music/ + encodeURIComponent(ship name), relative to the base URL (FR-141 as amended, A-490)']
}

Table FileTrack {
  id varchar [pk, ref: - MusicFile.id]
  gainDb int [note: '-8 for every file (FR-140, Q-107)']
  loopStart int [note: '0']
  loopEnd int [note: '0: the whole decoded buffer loops']
}

Table RuleOptions {
  tune varchar [note: 'existing; any ID in TRACKS; default race-beat']
}
```

### Process delta

not applicable

## 7. API sketch

Module interfaces; no HTTP API. The game's only request is still the loader's fetch of the picked file.

| Method | Path | Request | Response | Errors |
|---|---|---|---|---|
| `listMusic` | `src/build/music-files.ts` | `(entries: { name; bytes; isFile }[], reserved: { ids; labels })` | `{ tracks: (MusicFile & { source: string; bytes: number })[]; errors: string[] }`; `source` is the name on disk, `file` uses the ship name, tracks in FR-139 order | none thrown; one error string per broken rule, naming the file and the rule |
| `musicFiles` | `src/build/music-files.ts` | `()`; reads `<publicDir>/music` | a Vite plugin serving `virtual:music-files`, printing one `music:` line per track with `console.log`, emitting non-ASCII files under their ship names and serving those names in dev | any error from `listMusic` fails the build through `this.error` |
| `virtual:music-files` | `src/app/audio/music-files.d.ts` | - | `default: readonly { id: string; label: string; file: string }[]` | - |
| `TRACKS`, `FILES`, `isTrack`, `isFileTrack` | `src/app/audio/tunes.ts` | - | `TRACKS: readonly string[]`; `FILES: Readonly<Record<string, FileTrack & { label: string }>>` | - |
| `TRACK_NAMES` | `src/app/audio/track-names.ts` | - | `{ vi, en }`, each `track_<id>` → name, for the six synthesised tracks and North Pole GP | - |

## 8. UI states

| Screen or component | Loading | Empty | Error | Success |
|---|---|---|---|---|
| Setup: "Race music" dropdown | as WI-20261216-01: a picked file shows "Loading music…" until decoded | no extra `.mp3`: today's seven tracks; North Pole GP's file absent: six | a file that fails to load or decode: today's failure line, then "Race beat" plays (FR-130) | the folder's tracks after North Pole GP, each with its file-name label in both languages |

## 9. Test cases

TC-01 covers: AC-FE-01, AC-FE-10, AC-FE-11, AC-FE-12, AC-FE-13

```gherkin
Scenario: The folder rules on fixture entries
  Given entries "wolf-run.mp3", "werewolf_howl.MP3", "DJ-mix-2.mp3", "notes.txt", ".DS_Store" and a folder "old"
  When listMusic runs with the reserved IDs and labels
  Then it lists "Wolf Run", "Werewolf Howl" and "DJ Mix 2" with IDs "wolf-run", "werewolf_howl" and "DJ-mix-2", sorted by label
  And it ignores "notes.txt", ".DS_Store" and "old"
  When an entry of 4,194,305 B, "race-beat.mp3" or "jingle bells.mp3" is added
  Then it returns an error naming that file and the rule
```

```gherkin
Scenario: A Vietnamese file name ships under an ASCII name (v2)
  Given an entry "Sói Chạy Đêm.mp3", in NFC or in NFD
  When listMusic runs
  Then its label is "Sói Chạy Đêm" and its file is "music/soi-chay-dem.mp3"
  When "soi-chay-dem.mp3" is also present
  Then it returns an error naming both files and the clashing ship name
```

TC-02 covers: AC-FE-02, AC-FE-14

```gherkin
Scenario: The build prints the ship list and stops on an oversized file
  Given public/music/ holds north-pole-gp.mp3, werewolf-howl.mp3 and werewolf-start.mp3
  When pnpm build runs
  Then it prints three lines starting "music: "
  When long-mix.mp3 of 5,000,000 B is added and pnpm build runs again
  Then the build exits non-zero naming long-mix.mp3, its size and the 4 MiB limit
  When "Sói Chạy Đêm.mp3" is added and pnpm build runs again
  Then dist/music/ holds soi-chay-dem.mp3 and no non-ASCII name
  And the dev server serves music/soi-chay-dem.mp3 with the source's bytes
```

TC-03 covers: AC-FE-03, AC-FE-04

```gherkin
Scenario: Nine tracks in the dropdown
  Given the production build with the three files
  When the setup screen opens in Vietnamese and then in English
  Then the dropdown lists today's seven names, then "Werewolf Howl" and "Werewolf Start" in both languages
  And "Race beat" is selected
  And no string is clipped at 1280x720 or 1920x1080
```

TC-04 covers: AC-FE-05

```gherkin
Scenario: A folder file plays as the race music
  Given "Werewolf Howl" is picked and sound is on
  When the seed 4602 race starts at the 30 s preset
  Then one GET to music/werewolf-howl.mp3 with no query was made
  And the cue log shows C4 start with tune "werewolf-howl" within 100 ms of GO
```

TC-05 covers: AC-FE-05

```gherkin
Scenario: A folder file that fails falls back
  Given the request to music/werewolf-howl.mp3 is aborted
  When the host picks "Werewolf Howl" and starts the race
  Then the failure line shows by the dropdown
  And C4 starts on time with tune "race-beat" and fallback_from "werewolf-howl"
```

TC-06 covers: AC-FE-06, AC-FE-08

```gherkin
Scenario: Budget and levels
  Given the production build
  When the journey and audio budget specs and the levels render run
  Then added gzipped JS over 475,554 B is at most 1,024 B
  And no request goes to music/ before GO with "Race beat"
  And every file track's master peak is at most -1 dBFS in the busiest mix
```

TC-07 covers: AC-FE-07

```gherkin
Scenario: The race is the same with any track
  Given 100 seeds with track seed mod 9 and 10 seeds with a failing file fetch
  When each 200-runner race runs through createShell
  Then places, crossing times, DNF lists and step hashes equal the silent run
```

TC-08 covers: AC-FE-09, AC-DC-01, AC-DC-02

```gherkin
Scenario: The whole suite and the documents
  Given the lane branch at its last commit
  When typecheck, unit tests, build, e2e, doc_audit and the R-024 wording check run
  Then every one exits 0
```

## 10. Risks and irreversible steps

| Risk | Likelihood | Impact | Mitigation | Owner |
|---|---|---|---|---|
| A fault in the plugin stops every build, dev start and unit run | low | high: nothing builds | pure function with fixture tests (AC-FE-01, AC-FE-10 to AC-FE-13); trunk review with break-it rows; revert is one commit | FE lane, RV |
| A non-NFC Vietnamese name plays on the Mac and 404s on Pages (CH-01) | removed by construction in v2 | - | every non-ASCII name ships and is fetched under its ASCII ship name (A-490) | FE lane |
| The plugin leaves the non-ASCII original in `dist/music/` or emits a copy that differs from the source (v2) | low | low: duplicate bytes on Pages, or a broken track | AC-FE-14 b; AC-FE-06 b | FE lane |
| The dev server and the build disagree on a ship name (v2) | low | medium: works in one, 404 in the other | one fold function serves both; AC-FE-14 c | FE lane |
| A file in the folder by mistake ships at the next deploy (RK-44) | low | medium | the `music:` lines at every build; the commit shows each added file | Virgo |
| Werewolf Howl plays 2.1 dB under the bed window; the short files loop audibly (RK-42, RK-43) | high | low | Task 8.a listening check before launch (L3); delete the file and redeploy to drop it | Virgo |
| NFR-62's 1,024 B is an estimate (A-478) | low | low: a failed budget test | measured in T-FE-06; a miss is NEEDS-DECISION, never code cut to fit | FE lane |
| `audio.html` render time grows with more files past the 110 s wait in `e2e/audio-levels.spec.ts` (A-486) | low with three files | low: a test timeout | the lane measures and may raise the wait with the figure recorded | FE lane |

**Irreversible steps needing human approval:** none in the build. After the merge, the root copies of `werewolf-howl.mp3` and `werewolf-start.mp3` are deleted from the main checkout only by Virgo or with his yes, after `cmp` against the committed copies (A-487). Deploying to `gh-pages` stays Virgo's own step (README).

**Trunk paths:** `vite.config.ts`, `src/build/music-files.ts`, `src/app/audio/tunes.ts`, `src/app/seam.test.ts`

### Rollout

**Flag:** none: the repository has no flag client, and the change is additive: "Race beat" stays the default, so the race sounds as today until a host picks a folder track
**Kill switch:** to drop one track, delete its file from `public/music/`, rebuild and push to `gh-pages`; to drop the feature, revert the merge commit, `pnpm build` and push by the README's rollback step; each about a few minutes, the duration WI-20261216-01's Rollout gives for the same steps
**Exposure steps:** n/a: one static site
**Launch checks:**
- L1: the release build prints three `music:` lines, one per file, with the sizes of the delta §2 (DRV-03, FR-144)
- L2: the added gzipped JS over 475,554 B as `journey-budget.spec.ts` logs it, ≤ 1,024 B (DRV-02)
- L3: Task 8.a: Virgo hears "Werewolf Howl" and "Werewolf Start" over a full 60 s race and keeps or deletes each (RK-42, RK-43)
- L4: on the live Pages site, picking "Werewolf Howl" gets a 200 for `music/werewolf-howl.mp3` and C4 logs `tune: "werewolf-howl"` (FR-141 through the real deploy)
**Flag cleanup:** n/a

## 11. Traceability

| Source (BA / DRV) | AC | TC |
|---|---|---|
| FR-135, FR-136, FR-137, FR-139, DRV-01 | AC-FE-01, AC-FE-10, AC-FE-11, AC-FE-03, AC-FE-04 | TC-01, TC-03 |
| FR-138 | AC-FE-11, AC-FE-03 | TC-01, TC-03 |
| FR-140, FR-141, Story 8.4 | AC-FE-03, AC-FE-05, AC-FE-08 | TC-04, TC-05, TC-06 |
| FR-142, FR-143, FR-144, DRV-03, DRV-04, CH-05 | AC-FE-12, AC-FE-13, AC-FE-02, AC-FE-06 | TC-01, TC-02, TC-06 |
| Task 8.b | AC-FE-03 | TC-03 |
| FR-141 as amended in v2, A-490 to A-493 | AC-FE-10, AC-FE-12, AC-FE-14, AC-FE-03 | TC-01, TC-02 |
| BR-24, R-024 (Q-108) | AC-FE-07, AC-DC-02 | TC-07, TC-08 |
| NFR-61, NFR-62, DRV-02 | AC-FE-06 | TC-06 |
| NFR-63, DRV-05 | AC-FE-07 | TC-07 |
| NFR-64 | AC-FE-08 | TC-06 |
| delta §10 (tests that change) | AC-FE-09 | TC-08 |
| Story 8.4 documentation | AC-DC-01 | TC-08 |

## 12. Open questions and assumptions

1. A-479: should a file name that is not in Unicode NFC stop the build? Recommended: yes. Answered yes at G0 of v1, then replaced on 2026-12-20 by Virgo: "auto convert to ascii", "Label keeps accents" (A-490). (answered: superseded by A-490)
   v1 text: it added one rule to FR-142 so the live site and the Mac fetch the same name (CH-01).
2. A-480 to A-489 below, accepted with v1. (answered: accepted with v1)
3. A-490 to A-493, the ASCII ship-name rule, awaiting confirmation at G0 of v2. A-493 is the one exception to "convert instead of stopping": a name with no Latin letter or digit has nothing to convert to, so it stops the build. (non-blocking)

**This Brief overrides the delta where they differ (v2):** FR-141 (the fetch now uses the ship name), FR-142 (adds the ship-name clash and A-493) and A-470 (the fetch no longer uses the name as copied into `dist/`) read as A-490 to A-493 say. The delta file itself is not edited in this step; the BA folds this into the next requirements version.

**IDs defined elsewhere:** CH-01 to CH-06 in RR-WI-20261220-01-r1; A-468 (dev server needs a restart), A-475 (a removed file 404s on old pages, which fall back), A-477 (non-`.mp3` files ship unrequested), A-478 (the 1,024 B estimate) in the delta §6; RK-42 to RK-44 in the delta §8; NG-38 (no run-time listing) in the delta §4; BR-23 (the pick never reaches the engine) and Q-102 (b) (later Briefs set their own JS bound) in the WI-20261216-01 delta and SB-WI-20261218-01.

| ID | Assumption | Source |
|---|---|---|
| A-479 | superseded by A-490 (v2). Was: a listed file whose name is not NFC stops the build | CH-01; confirmed at G0 of v1, replaced by Virgo on 2026-12-20 |
| A-480 | The seven track-name pairs move into the data-only `src/app/audio/track-names.ts`; `strings.ts` spreads it; the build reads reserved IDs and labels from it | CH-02 |
| A-481 | No `@types/node`: the plugin's folder read is typed by `src/build/node-fs.d.ts`, declaring only the calls it uses | CH-03 |
| A-482 | Tests over the real folder derive the expected file tracks from `listMusic`; only fixture tests pin exact lists | CH-06 |
| A-483 | The print format is `music: <label> · <file> · <bytes> B`, one line per file track, North Pole GP included; it also appears at dev start and in unit runs | FR-144 |
| A-484 | The 40-character cut counts code points of the NFC label | FR-136 |
| A-485 | OPT-1's effect on `public/` files (hashed copies instead of `music/` paths) is judged from Vite's public-directory rule, not measured; OPT-2 does not depend on it | §3 |
| A-486 | `audio.html` renders three files within its 110 s wait; the lane records the time | NFR-64 |
| A-487 | The two root files are untracked, so a lane worktree cannot see them: the lane copies them from the main checkout (`$MAIN`) into its `public/music/` and commits them there | Task 8.b |
| A-488 | AC-FE-02's check writes and removes `public/music/long-mix.mp3` in the lane worktree only | AC-FE-02 |
| A-490 | Virgo's decision of 2026-12-20, "auto convert to ascii" and "Label keeps accents": an all-ASCII name ships unchanged; any other name ships as its fold (AC-FE-10) and is fetched under it; the label and ID keep the original NFC name; two ship names equal ignoring case stop the build (FR-142). This amends FR-141 | Virgo, 2026-12-20; fold details are the strategist's |
| A-491 | The source file in `public/music/` is never renamed or changed. In the build the plugin emits a copy under the ship name and removes the non-ASCII copy Vite placed in `dist/music/`; Vite copies `public/` before the bundle is written (judgment from Vite's build order, proved by AC-FE-14 b). If that order does not hold, the fallback is to emit nothing and rename the copied file in `writeBundle` | v2 |
| A-492 | The dev server serves `/music/<ship name>` from the source file through the plugin's middleware. In dev the original non-ASCII URL still resolves through Vite's `public/` handler, and in the build it does not; the game never requests it, so the difference is harmless | v2 |
| A-493 | A non-ASCII name whose fold is empty (no Latin letter or digit, e.g. `日本.mp3`) stops the build: there is no name to ship it under | v2 |
| A-489 | The label order uses the ICU data bundled with the Node that builds; AC-FE-11 pins the fixture order, so an ICU change that reorders them fails the unit test rather than changing the dropdown silently | FR-139 |

**Terms.** File track: a track played from a file in `public/music/`. Reserved names: the IDs and both languages' labels of the six synthesised tracks and North Pole GP. Ship list: the `music:` lines the build prints.

### Implementation FAQ

| Q | Question | Answer | Status |
|---|---|---|---|
| Q-01 | What happens when a file is removed from the folder? | The next build drops its track; a page still open from the old deploy gets a failed fetch and falls back to "Race beat" (A-475). The pick lives in memory only, so a reload starts at "Race beat" | answered |
| Q-02 | Two files give the same ID or label, or a file matches a synthesised track or North Pole GP? | The build stops and names both files, or the file and the reserved track (FR-142). `north-pole-gp.mp3` itself takes the reserved entry and is not a clash; `North Pole GP.mp3` would clash | answered |
| Q-03 | Who can add a track, and can a name inject anything? | Only a file committed to `public/music/` (BR-24). Injection: §3 security lens and AC-FE-13 | answered |
| Q-04 | Where do labels and order get computed? | At build, in `listMusic`. The browser receives the ordered `{ id, label, file }` array and adds the six synthesised tracks in front | answered |
| Q-05 | What does `tunes.ts` hold for North Pole GP now? | The same as any file track: gain −8 dB, loops 0/0, no approval note. Its label stays `track_north_pole_gp` in `track-names.ts`, and it stays seventh when present (FR-138) | answered |
| Q-06 | Does the dev server see a file added while it runs? | No; restart it (A-468). No file watcher is added | answered |
| Q-07 | The plugin needs Node's file system, but `tsconfig` has no Node types | Keep the rules in the pure `listMusic`; declare only `readdirSync` with `withFileTypes` and `statSync` in `src/build/node-fs.d.ts` (A-481). `package.json` stays unchanged (AC-FE-09) | answered |
| Q-08 | `vitest.stat.config.ts` has no plugins: does any statistical test import `tunes.ts`? | No: on 2026-12-20 `ls src/**/*.stat.test.ts` found all seven suites under `src/engine/stat/`, and `grep -rln "tunes\|audio" src/engine/stat/` found no file. If one ever imports `tunes.ts`, add the plugin there | answered |
| Q-09 | How do the type changes reach `index.ts`, `harness.ts` and `setup.ts`? | `TrackId` and `FileTrackId` become `string`; `SynthTrackId` stays the literal union for `TUNES`. The setup screen binds `track_<id>` for the seven reserved tracks and sets a file track's option text from `FILES[id].label`, the same in both languages | answered |
| Q-10 | A file has a `.MP3` ending or spaces, `#`, `?` or `%` in its name? | The ID drops the ending in any case. An all-ASCII name keeps its form, percent-encoded; a non-ASCII name ships as its fold, which has none of these (v2). `seam.test.ts` matches `^music/[^/?#]+$` | answered |
| Q-13 | Does the ship name change the ID or the cue log? | No. The ID stays the NFC name without `.mp3` (FR-137), so `tune` in the cue log and the option value keep the accents; only `file` uses the ship name | answered |
| Q-14 | `north-pole-gp.mp3` and the two Werewolf files? | All ASCII: they ship and are fetched under their own names, as in v1 | answered |
| Q-11 | How are the two root files moved, and when do the root copies go? | See A-487: copied into the lane worktree and committed (T-FE-02). The root copies stay until after the merge and are deleted only with Virgo's yes, after `cmp` (§10) | answered |
| Q-12 | Does the plugin's print in every unit run matter? | No; it is a few lines. It is printed with `console.log` (no logger prefix, so `^music: ` matches) from `buildStart`, which by Vite's plugin model runs once per build or server start (judgment, not run: the lane confirms in T-FE-02 and records it) | answered |

## 13. As built

Written by `run_ledger.py report` for RUN-WI-20261220-01-20261220T1505; don't edit by hand.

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
