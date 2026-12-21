# SB-WI-20261221-01-v1: Solution brief

## 1. Header

**Brief:** SB-WI-20261221-01-v1
**Work item:** WI-20261221-01
**Type:** feature
**Version:** 1
**Track:** full (not eligible for the fast track: the item is `trunk`)
**Status:** accepted

Accepted by Virgo on 2026-12-21 in his own words: "Accept, four parts" (four-part review; A-507 to A-517 accepted with the Brief, including the 100 B per file over three on the NFR-65 JS bound).
**Risk tier:** trunk (it changes the session default every screen reads (`options.ts`), adds a build rule that can stop every build (`music-files.ts`) and rewrites the cue map and mixer of the audio module the shell drives; `shell.ts` changes only if the default's status needs wiring (FAQ Q-12); no flag client, so only a revert turns it off; trunk paths in §10)
**Readiness:** RR-WI-20261221-01-r1 (READY-WITH-ASSUMPTIONS; challenges CH-01 to CH-09)
**ADR:** ADR-010 (`docs/architecture/adr/ADR-010-race-sound-only-picked-mp3.md`), superseding ADR-006 and ADR-008 in part; ADR-009 stands
**Analysis record:** AR-WI-20261221-01 (§3 of this Brief, as WI-20261220-01 did)
**Date:** 2026-12-21
**Source:** `docs/discovery/werewolf-chase/wi-20261221-01/requirements-delta.md` (requirements version 10 delta, accepted by Virgo at P2 on 2026-12-21; Q-111 "Keep playing on podium", Q-112 start when ready, Q-113 stop the build, Q-114 R-024 wording), Epic-8 Story 8.5, Task 8.c
**Base:** WI-20261220-01 as reviewed, `feat/WI-20261220-01-int` at `d06c358`, which merges to `main` first

**In one line:** the "Race music" dropdown lists only Virgo's `.mp3` files, the first is the default and downloads at page load, and the picked file is the only sound in the game: it starts at GO and plays through the podium and results until a confirmed stop, Race again or New race. Every code-made sound is deleted.

**Targets:** with today's folder the dropdown shows "North Pole GP", "Werewolf Howl", "Werewolf Start" with the first selected; one request to `music/` before GO; over a whole race the cue log holds only C4 (music) entries; gzipped JS ≤ 475,708 B and audio payload ≤ 5,615 B with today's three files, both measured at `d06c358` before any code change (NFR-65); with more files the JS bound adds 100 B per file over three, a tolerance Virgo is asked to confirm (A-507).

**Decision and accepted cost:** OPT-2, cut the existing Web Audio module down to one music bed (ADR-010). We accept a large diff, about 1,740 counted changed lines (judgment) plus 1,483 lines of whole deleted files, because it leaves no synthesised sound code (FR-148: no tick, horn, crowd, chime or fanfare; NFR-67: a source check finds none) while keeping R-024's Web Audio route, which Virgo approved on 2026-12-21, and the tested unlock, mute and hidden-tab code.

**Review size:** the trunk limit is 500 changed lines per review. Whole deleted files are listed, not counted (1,483 lines of tests and recipes at `d06c358`); the rest is reviewed in four parts at task boundaries, each estimated at 380 to 480 lines (§5 "Review size"). A part that measures over 500 is split at its task commits, never by cutting code.

**Decisions for Virgo at G0** (§12): **1** accept v1; **2** review in four parts (recommended) or as one; **3** confirm A-507 to A-517, among them **4** the NFR-65 per-file tolerance (A-507).

## 2. Goal

The race plays only the mp3 Virgo picked from his folder, with no code-made noise. **Done when:** the dropdown lists the folder's files in the build plugin's order with the first selected; the default file is fetched at page load and nothing else is fetched before a pick; a whole race logs one C4 `start` at GO and no C4 `stop` or `cut` until a confirmed stop, Race again or New race; a file not ready at GO starts late, and a failed file leaves the race silent with FR-151's message; an empty `public/music/` stops the build; the budgets of NFR-65 hold; R-024 and the README carry the new wording; the whole suite passes.

## 3. Chosen approach

**Analysis record AR-WI-20261221-01.** Problem: the audio module renders 14 cues and six tracks from code (`synth.ts`, `tunes.ts`), mixes a crowd, one-shots and ducking (`mixer.ts`), and falls back to "Race beat" when a file is not ready (`index.ts`). Virgo wants only his files (FR-145 to FR-153). Mode: feature, inside the Race Spectacle context; no engine change (BR-23).

| Option | Approach | Main cost |
|---|---|---|
| OPT-0 | Defer: keep the synthesised tracks and cues | ignores Virgo's request and his accepted delta |
| OPT-1 | Silence in place: list only files; make every non-C4 recipe play nothing; keep cue map, mixer, recipes | NFR-67's source check fails; dead recipes stay |
| OPT-2 | Cut down the Web Audio module to one music bed; delete recipes, tunes, crowd, one-shots, ducking and the fallback | about 1,740 counted changed lines, reviewed in four parts |
| OPT-3 | Replace the module with an `HTMLAudioElement` player | breaks R-024 as just approved (Web Audio decode); unlock, mute and hidden-tab code rewritten |

| Criterion | Weight | OPT-0 | OPT-1 | OPT-2 | OPT-3 |
|---|---|---|---|---|---|
| Meets the accepted delta: FR-145 to FR-153, NFR-67, R-024 (DRV-01, DRV-02) | 0.35 | 1: none of it | 2: the list and default, but the source check fails | 5: all of it | 2: plays files, but against R-024 and NFR-67's render |
| Risk to the rest of the app, reversibility | 0.20 | 5: nothing changes | 5: a small revert | 4: trunk files, one revert | 4: one revert, new playback path |
| Bytes (DRV-03) | 0.15 | 3: as today | 3: as today | 5: the recipes and tunes leave the payload | 5: smallest code |
| Review effort (DRV-06) | 0.15 | 5: nothing to read | 5: about 300 lines (judgment) | 2: about 1,740 counted lines in four parts | 3: a new module to read |
| Reuse of tested code (unlock, mute, hidden tab) | 0.15 | 5: all kept | 5: all kept | 5: loader, unlock, mute, hidden tab kept | 2: rewritten and re-proved |
| **Weighted total** | **1.00** | **3.30** | **3.65** | **4.35** | **3.00** |

Security lens: no new input. Only files committed to `public/music/` play (BR-24), and names stay data as ADR-009 built it (JSON module, `encodeURIComponent`, `textContent`). The default fetch at load is the same plain GET of a fixed same-origin path the loader makes today.

> In the context of Virgo's request "remove the noise, audio only play the mp3 file", facing R-024's wording approved on 2026-12-21 and a JS budget no larger than at WI-20261220-01's merge, we decided for OPT-2, cutting the Web Audio module down to one music bed, and neglected OPT-0, OPT-1 and OPT-3, to achieve a game whose only sound is the picked file from GO through Verification, Podium and Results, accepting the large diff stated in §1.

**Revisit when:** Virgo wants effects from files (NG-42), or the decoded copy's memory hurts on a phone (RK-48).

**Figure: The music's life in one race, after this item: one start at GO (or late), no stop on the end screens, a cut only on a host press**

```mermaid
flowchart LR
    L["page load: fetch TRACKS[0]"] --> U["first tap: decode"]
    U --> G{"GO: file decoded?"}
    G -->|"yes"| S["C4 start (tune = picked ID)"]
    G -->|"no"| D["C4 drop, not-ready or locked"]
    D -->|"decoded before the end"| LS["C4 start, reason late"]
    S --> P["plays on: Racing, FinalStretch, Finishing, Verification, Podium, Results"]
    LS --> P
    P -->|"confirmed stop, Race again, New race"| C["C4 cut within 200 ms"]
    G -.->|"fetch or decode failed"| F["silent race, FR-151 message"]
```

## 4. Drivers

| ID | Scenario | Measure |
|---|---|---|
| DRV-01 | A host runs a whole race with sound on (FR-148, NFR-67) | the cue log holds only `C4` entries; a source check finds 0 `createOscillator` and 0 cue IDs other than C4 in `src/app/audio/` outside tests |
| DRV-02 | The race ends by finishing, time up or Skip, and the end screens show (FR-147, Q-111) | 0 C4 `stop` or `cut` entries until a confirmed stop, Race again or New race; each of those logs one C4 `cut` whose ramp ends ≤ 200 ms after the event |
| DRV-03 | A host opens the game and starts a race (NFR-65, NFR-66) | gzipped JS of `dist/assets/*.js` ≤ 475,708 B + 100 B per `.mp3` over three; audio payload ≤ 5,615 B; exactly 1 request to `music/` before GO, for `TRACKS[0]`'s file |
| DRV-04 | The picked file is still downloading at GO (FR-150, Q-112) | GO on time; C4 `drop` reason `not-ready`, then C4 `start` reason `late` once decoded |
| DRV-05 | Any track, sound off, or a failing file (NFR-63) | places, crossing times, DNF lists and step hashes identical over 100 seeds with track `seed mod N` and 10 failing-fetch seeds |
| DRV-06 | Two reviewers read the change (trunk limit) | each review part ≤ 500 changed lines by the counting rule of §5 |

## 5. Lane split

| Lane | Skill | Scope in this WI | Acceptance criteria | Depends on | Artifacts expected |
|---|---|---|---|---|---|
| DB | dba-agent | not applicable: no database; nothing is stored (R-016) | - | - | - |
| WF | camunda-senior-agent | not applicable: no process engine | - | - | - |
| BE | backend-principal-agent | not applicable: no server; a static site | - | - | - |
| FE | nextjs-principal-agent, the TypeScript lane as in WI-01 to WI-05 (A-46) | `src/build/music-files.ts` and its test; `src/app/audio/` (`index.ts`, `cues.ts`, `mixer.ts`, `tunes.ts`, `track-names.ts`, `harness.ts`; `synth.ts` deleted, new `file-voice.ts`; tests of removed behaviour deleted, new `music.test.ts`); `src/app/options.ts`, `strings.ts`, `screens/setup.ts`, `shell.ts` (only if the default fetch needs it); `src/app/seam.test.ts`; e2e specs of delta A-505, with `audio-flow`, `music-qa`, `music-qa2` replaced by a new `e2e/audio-music.spec.ts`; the NFR-65 base check (T-FE-01) | AC-FE-01 to AC-FE-13 | G0; WI-20261220-01 merged to `main` | code, tests, audit report, the list of deleted files with line counts |
| MO | mobile-principal-agent | not applicable: no native app | - | - | - |
| RV | nextjs-reviewer-agent (RV-fe) + engineering:code-review (RV-cr) | each review part's diff (§5 "Review size"), with break-it passes (trunk): a late start after a cut; a re-pick during the default's download; GO while hidden; a late decode while hidden; no `AudioContext` at all; a one-file folder; an empty folder; a folder without `north-pole-gp.mp3`; `options.set({ tune: 'race-beat' })`; a status callback for a track no longer picked; any cue other than C4 in the log; the track reaching the engine | each reviewer PASS per part; no open S1 or S2; at least three `break-it:` rows per code reviewer per part | FE | one review envelope per reviewer per part |
| QA | qa-manual-agent (case design), then playwright-qa-agent (execution) | in Chrome on the production build served by `vite preview` on this Mac at 1280×720: TC-02 to TC-06; as unit or shell runs on the same head: TC-01, TC-07, TC-08; TC-09 is the whole suite | all TC pass | G3 | test cases, run report, JUnit, traces |
| DC | technical-writer-agent (README); project-governance-agent (rule register) | `README.md` "Sound" rewritten: only the picked mp3 plays, from GO until a stop, Race again or New race; the first track is the default and loads with the page; the failure message; no cue table, no "Race beat"; links ADR-010. R-024 clauses (1), (2), (3) in `docs/steering/principles.md` as delta §9 words them, `docs/steering/constraints.md` regenerated, a `docs/steering/governance/CHANGELOG.md` entry citing Virgo's approval of 2026-12-21 (Q-114) | AC-DC-01, AC-DC-02 | G3 | doc diffs, doc_audit report, governance changelog entry |

**Acceptance criteria:**

| AC | Statement | Task | Check |
|---|---|---|---|
| AC-FE-01 | Track list and default (FR-145, FR-146, BR-25): (a) `TRACKS` equals the build plugin's IDs in its order and nothing else; (b) the session default is `TRACKS[0]`; (c) `isTrack('race-beat')` and the five tune IDs are false and `options.set` refuses them; (d) `SYNTH_TRACKS`, `TUNES`, `SynthTrackId` and the `track_*` strings of the six synthesised tracks are gone | T-FE-02 | `pnpm typecheck && pnpm exec vitest run src/app/audio/tunes.test.ts src/app/options.test.ts && ! git grep -nE "race-beat\|SYNTH_TRACKS\|TUNES\b\|track_race_beat" -- src ':!*.test.ts'` |
| AC-FE-02 | Build rules (FR-152, FR-142 restated): (a) `listMusic` over no `.mp3` entry returns one error naming `public/music/` and saying it needs at least one `.mp3`; (b) `race-beat.mp3` and `jingle bells.mp3` are now plain tracks, while `North Pole GP.mp3` beside `north-pole-gp.mp3` still clashes; (c) with every `.mp3` moved out of `public/music/`, `pnpm build` exits non-zero and its output names `public/music`; the files are moved back, pass or fail | T-FE-02 | `pnpm exec vitest run src/build/music-files.test.ts -t AC-FE-02 && mkdir -p test-results/hold && mv public/music/*.mp3 test-results/hold/ && (pnpm build > test-results/empty.log 2>&1; rc=$?; mv test-results/hold/*.mp3 public/music/; test $rc -ne 0) && grep -q 'public/music' test-results/empty.log` |
| AC-FE-03 | Dropdown (FR-145, FR-146, Story 8.5 scenario 1): (a) `#setup-music` lists each file track's label in the plugin's order, the same in both languages, expected values derived from `listMusic` over the real folder (A-482); (b) the first is selected on a fresh load and after a reload; (c) a pick survives Race again and New race; (d) 0 clipped strings in both languages at 1280×720 and 1920×1080 | T-FE-02 | `pnpm build && pnpm exec playwright test e2e/app-setup.spec.ts -g music` |
| AC-FE-04 | Default fetched at load (FR-149, NFR-66, A-508): (a) on the fake sink, `createAudio` plus the shell's first `setTune(TRACKS[0])` calls the loader once before any unlock; the status goes `loading`, then `fetched` when the bytes arrive, then `ready` after `attach`; (b) the loading line shows while the status is `loading` and not for `fetched` or `ready`; a pick after the unlock goes from `loading` straight to `ready`, so its line shows until decoded; a pick before the unlock behaves as the default does; (c) in Chrome, from page load to GO, exactly 1 request to `music/`, for `TRACKS[0]`'s file, with no query and no body | T-FE-03 | `pnpm exec vitest run src/app/audio/file.test.ts -t AC-FE-04 && pnpm build && pnpm exec playwright test e2e/audio-budget.spec.ts -g music && pnpm exec playwright test e2e/app-setup.spec.ts -g music` |
| AC-FE-05 | Late start (FR-150, Q-112): on the fake sink, (a) GO with the file undecoded logs C4 `drop` reason `not-ready`, or `locked` with no context; (b) decoding during any state from Racing to Results logs C4 `start` reason `late` with `tune` the picked ID; (c) decoding after a cut, or after Race again or New race, starts nothing; (d) decoding while hidden starts nothing until the tab returns; (e) in Chrome, with the default file's response held and released during Racing, the log shows `not-ready` then `late` with `tune: "north-pole-gp"` | T-FE-04 | `pnpm exec vitest run src/app/audio/file.test.ts -t AC-FE-05 && pnpm build && pnpm exec playwright test e2e/audio-file.spec.ts -g late` |
| AC-FE-06 | Failure (FR-151): (a) with the request for `music/werewolf-howl.mp3` aborted, and again with it answered 200 with bytes that are not audio, the message of FR-151 shows by the dropdown in the current language, word for word, and the race runs with no C4 `start`; (b) the pick is kept; picking another track and then Werewolf Howl again makes one new GET; (c) no `fallback_from` field and no `race-beat` value appear in the cue log | T-FE-04 | `pnpm exec playwright test e2e/audio-file.spec.ts && pnpm exec vitest run src/app/audio/file.test.ts -t AC-FE-06` |
| AC-FE-07 | Play-on and cuts (FR-147, Q-111, A-506): on the fake sink over full flow sequences, (a) one C4 `start` at GO; (b) no C4 `stop` or `cut` through every runner stopping, the clock reaching 0:00, Skip, Verification, Podium and Results; (c) a confirmed stop, Race again and New race each log one C4 `cut` with `ramp_end_at − event_at` ≤ 200 ms; (d) Restart countdown logs nothing; (e) the cue log never holds a C4 `stop` | T-FE-05 | `pnpm exec vitest run src/app/audio/music.test.ts -t AC-FE-07` |
| AC-FE-08 | Only the music (FR-148, NFR-67 source part): (a) `seam.test.ts` finds 0 whole-word matches of `C([1-35-9]\|1[0-5])` and 0 of `createOscillator` in `src/app/audio/**/*.ts`, excluding `*.test.ts` and `test-support/`; (b) `synth.ts` does not exist and `file-voice.ts` holds `prepareFile` and `fileVoice` unchanged in behaviour; (c) the mixer has one bed, `cut` and `setMuted`, and no crowd, one-shot or duck | T-FE-05, T-FE-07 | `pnpm exec vitest run src/app/seam.test.ts src/app/audio/music.test.ts -t AC-FE-08 && ! test -e src/app/audio/synth.ts` |
| AC-FE-09 | Toggle, unlock, hidden tab (FR-153, A-509): on the fake sink, (a) mute ramps the master to silence and back while C4 plays, and a late start under mute is silent until unmute; (b) nothing plays before the unlock; (c) a hidden tab suspends the context; on return the music resumes only while FR-147 says it plays; GO while hidden starts the music on return with reason `catch-up`; nothing is stopped on return; (d) in Chrome, `e2e/audio-unlock.spec.ts` and `e2e/toggles-race-only.spec.ts` pass | T-FE-05, T-FE-06 | `pnpm exec vitest run src/app/audio/music.test.ts -t AC-FE-09 && pnpm exec vitest run src/app/audio/unlock.test.ts src/app/audio/mute.test.ts && pnpm build && pnpm exec playwright test e2e/audio-unlock.spec.ts e2e/toggles-race-only.spec.ts` |
| AC-FE-10 | Whole race in Chrome (Story 8.5 scenario 2): with "Werewolf Howl" picked and decoded, the seed 4602 race at 60 s logs C4 `start` with `tune: "werewolf-howl"` ≤ 100 ms after GO, no C4 `stop` or `cut` while Verification, Podium and Results show, one C4 `cut` ≤ 200 ms after Race again, and no cue other than C4 | T-FE-06 | `pnpm build && pnpm exec playwright test e2e/audio-music.spec.ts` |
| AC-FE-11 | Levels (NFR-67 render part): `audio.html` renders each file track alone at −8 dB with `prepareFile`'s 10 ms fades; each has master peak ≤ −1 dBFS and seam step ≤ its largest inner step, and its bed RMS is reported to `test-results/music-files.measure.json`; North Pole GP's RMS is −24 to −18 dBFS; no synthesised cue, busiest mix or duck is rendered | T-FE-07 | `pnpm build && pnpm exec playwright test e2e/audio-levels.spec.ts` |
| AC-FE-12 | Budgets and fairness (NFR-65, NFR-66, NFR-63): (a) `journey-budget.spec.ts` reads the one `docs/delivery/WI-20261221-01/merge-base-js-*.json` and passes only if the gzipped JS of `dist/assets/*.js` ≤ `gzipBytes` + 100 × max(0, N − 3), N being the `.mp3` files in `dist/music/`; (b) `audio-budget.spec.ts` bounds the audio payload by `audioPayloadGzipBytes` from the same file and keeps its `dist/music/` ship-name check; (c) `inv1.test.ts` runs 100 seeds with track `seed mod TRACKS.length` and 10 failing-fetch seeds with identical places, crossing times, DNF lists and step hashes | T-FE-07 | `pnpm exec vitest run src/app/audio/inv1.test.ts && pnpm build && pnpm exec playwright test e2e/journey-budget.spec.ts e2e/audio-budget.spec.ts` |
| AC-FE-13 | Frozen files and the whole suite (R-015): `package.json`, `pnpm-lock.yaml`, `src/engine/`, `src/arena/` unchanged against `main`; install, typecheck, unit tests, build and e2e pass | T-FE-08 | `git diff --exit-code main -- package.json pnpm-lock.yaml src/engine src/arena && pnpm install --frozen-lockfile && pnpm typecheck && pnpm test && pnpm build && pnpm e2e` |
| AC-DC-01 | `README.md` "Sound" describes the mp3-only game as the DC row states; it calls no track official, names no performer, and no longer mentions "Race beat" or a synthesised cue | T-DC-01 | `python3 <technical-writer-agent>/scripts/doc_audit.py README.md && grep -q 'public/music' README.md && ! grep -qi 'race beat' README.md` |
| AC-DC-02 | R-024 clauses (1) and (3) read the delta §9 wording word for word, clause (2) lost its opening "Exception:" and is otherwise unchanged, clauses (4) and (5) unchanged; `constraints.md` carries the same text; `CHANGELOG.md` records the change with Virgo's approval of 2026-12-21 (Q-114) | T-DC-02 | `grep -F 'Race sound is only the race music' docs/steering/principles.md docs/steering/constraints.md && grep -F "The default track's file is fetched when the game loads" docs/steering/principles.md && ! grep -F 'Exception: a race-music' docs/steering/principles.md && grep -q 'R-024' docs/steering/governance/CHANGELOG.md` |

In the table cells above and below, `\|` is Markdown escaping and stands for `|` in the shell command.

**Tasks:**

Build order T-FE-01 to T-FE-08. Each task commits on its own with its ID on the lane branch (R-021), and its proving command passes on that commit. Between tasks, some browser specs that still assert synthesised sound or the fallback may fail until their task rewrites them (FAQ Q-04 lists them); the whole suite passes at T-FE-08. T-DC-01 and T-DC-02 run after G3 and before the merge.

| Task | Lane | AC | Review part | Files or area | Proving command |
|---|---|---|---|---|---|
| T-FE-01 | FE | AC-FE-12 (its base) | 1 | NFR-65's base: check that the lane branch's merge-base with `main` builds from the same inputs as `d06c358`; if not, build the merge-base in a scratch worktree, measure as `merge-base-js-d06c358.json` states, write `merge-base-js-<short ref>.json` and delete the `d06c358` file, so the folder holds exactly one. No code change | `B=$(git merge-base HEAD main) && (git diff --quiet d06c358 "$B" -- src public vite.config.ts tsconfig.json package.json pnpm-lock.yaml index.html audio.html arena.html \|\| test -f "docs/delivery/WI-20261221-01/merge-base-js-$(git rev-parse --short=7 "$B").json") && test "$(ls docs/delivery/WI-20261221-01/merge-base-js-*.json \| wc -l)" -eq 1` |
| T-FE-02 | FE | AC-FE-01, AC-FE-02, AC-FE-03 | 1 | `src/build/music-files.ts` (reserved names: North Pole GP only; FR-152 error), `music-files.test.ts`; `src/app/audio/track-names.ts` (North Pole GP only), `src/app/strings.ts`, `tunes.ts` (files only; `SYNTH_TRACKS`, `TUNES`, `Tune` gone), `options.ts` (default `TRACKS[0]`), `screens/setup.ts` (every option's text from `FILES[id].label`); `synth.ts` loses `tuneRecipe`, `renderTrack`, `dropTunes` (its race-beat C4 recipe stays as the internal fallback until T-FE-04); type follow-ups in `index.ts`, `harness.ts`; tests `tunes.test.ts`, `options.test.ts`; `tune.test.ts`, `synth.test.ts` and `catchup-track.test.ts` deleted; `e2e/app-setup.spec.ts` (`music` cases) | `pnpm typecheck && pnpm exec vitest run src/build src/app`, then AC-FE-02's and AC-FE-03's commands |
| T-FE-03 | FE | AC-FE-04 | 2 | `src/app/audio/index.ts` (`tune` starts unset so the first `setTune` fetches; status `fetched`), `screens/setup.ts` (no line for `fetched`), `shell.ts` only if the status at load needs it; `file.test.ts` (default fetch cases); `e2e/audio-budget.spec.ts` (`music` case: 1 request), `e2e/app-setup.spec.ts` (status line at load) | AC-FE-04's command |
| T-FE-04 | FE | AC-FE-05, AC-FE-06 | 2 | `src/app/audio/index.ts` (no fallback: `raceTrack` is the picked file; `not-ready` drop, `late` start; `fallback_from` gone; the race-beat C4 path gone), `strings.ts` (FR-151's text in both languages), `file.test.ts` (fallback cases rewritten), `e2e/audio-file.spec.ts` (failure, silent race, late start with a held response) | `pnpm typecheck && pnpm exec vitest run src/app/audio && pnpm build && pnpm exec playwright test e2e/audio-file.spec.ts` |
| T-FE-05 | FE | AC-FE-07, AC-FE-08, AC-FE-09 | 3 | `cues.ts` (C4 start at GO; C4 cut at a confirmed stop, Race again, New race; `CueView`, `cueView` and `Hint` kept), `mixer.ts` (one bed, cut, mute), `src/app/seam.test.ts` (its AC-FE-07 b file list without `synth.ts`), `index.ts` (reconcile only starts, A-509; no catch-up drops of other cues), `synth.ts` deleted, new `file-voice.ts` (A-513), `harness.ts` imports; new `music.test.ts`; `cues.test.ts`, `mixer.test.ts`, `visibility.test.ts` deleted (their kept behaviour moves to `music.test.ts`); `unlock.test.ts`, `mute.test.ts`, `inv1.test.ts`, `test-support/fake-audio.ts` follow-ups | `pnpm typecheck && pnpm exec vitest run src/app && ! test -e src/app/audio/synth.ts` |
| T-FE-06 | FE | AC-FE-09, AC-FE-10 | 4 | new `e2e/audio-music.spec.ts` (Story 8.5 scenario 2); `audio-flow.spec.ts`, `music-qa.spec.ts`, `music-qa2.spec.ts` deleted; `e2e/audio-helpers.ts` (C4-only cut check, a `musicReady` wait, A-511), `audio-unlock.spec.ts`, `toggles-race-only.spec.ts`, `app-perf.spec.ts` follow-ups | `pnpm build && pnpm exec playwright test e2e/audio-music.spec.ts e2e/audio-unlock.spec.ts e2e/toggles-race-only.spec.ts e2e/audio-file.spec.ts` |
| T-FE-07 | FE | AC-FE-08, AC-FE-11, AC-FE-12 | 4 | `src/app/audio/harness.ts` (file tracks only), `e2e/audio-levels.spec.ts`, `e2e/journey-budget.spec.ts`, `e2e/audio-budget.spec.ts` (payload bound from the JSON), `src/app/seam.test.ts` (NFR-67 source check), `src/app/audio/inv1.test.ts` | `pnpm exec vitest run src/app/seam.test.ts src/app/audio/inv1.test.ts && pnpm build && pnpm exec playwright test e2e/audio-levels.spec.ts e2e/journey-budget.spec.ts e2e/audio-budget.spec.ts` |
| T-FE-08 | FE | AC-FE-02, AC-FE-13 | 4 | the whole suite, last; the lane lists every deleted file with its line count in its envelope | AC-FE-13's command, then AC-FE-02's |
| T-DC-01 | DC | AC-DC-01 | - | `README.md` "Sound" | AC-DC-01's command |
| T-DC-02 | DC | AC-DC-02 | - | `docs/steering/principles.md`, `constraints.md`, `governance/CHANGELOG.md`, through project-governance-agent | AC-DC-02's command |

### Review size

The change is mostly deletion, so the count separates what a reviewer must read from what a reviewer only confirms is gone (A-512).

1. **Counted:** added plus deleted lines of every added, modified or renamed file outside `docs/`: `git diff --numstat -M --diff-filter=AMR <part start> <part end> -- . ':!docs'`, both columns summed. Code moved into `file-voice.ts` counts as added.
2. **Listed, not counted:** whole deleted files (`--diff-filter=D`), each with its line count and the test or file that now covers what it kept. Tests of removed behaviour are deleted whole, not edited down; the behaviour that stays gets new focused tests (`music.test.ts`, `audio-music.spec.ts`).
3. **Parts:** the orchestrator reviews at the last commit of each part, both reviewers per part.

| Part | Tasks | Counted lines (estimate, judgment) | Listed deletions (lines at `d06c358`) |
|---|---|---|---|
| 1 Track list and build rule | T-FE-01, T-FE-02 | about 380 | `tune.test.ts` 121, `synth.test.ts` 57, `catchup-track.test.ts` 137 |
| 2 Default fetch, late start, failure | T-FE-03, T-FE-04 | about 450 | none |
| 3 One music bed | T-FE-05 | about 480 | `synth.ts` 241, `cues.test.ts` 136, `mixer.test.ts` 155, `visibility.test.ts` 201 |
| 4 Browser specs, levels, budgets | T-FE-06 to T-FE-08 | about 430 | `audio-flow.spec.ts` 253, `music-qa.spec.ts` 63, `music-qa2.spec.ts` 119 |

If a part measures over 500 at its boundary, the orchestrator splits its review at the task commits inside it. Part 3 is one task; if it measures over 500, it is reviewed as source (`cues.ts`, `mixer.ts`, `index.ts`, `file-voice.ts`) and tests (`music.test.ts` and follow-ups) in two passes over the same commit.

### NFR-65 measurement

- **Recorded before any code change:** `docs/delivery/WI-20261221-01/merge-base-js-d06c358.json`: 475,708 B gzipped JS over `dist/assets/*.js` and 5,615 B audio payload (audio entry 2,060 B, tunes chunk 723 B, synth chunk 2,832 B), with the three files of `d06c358`, built in a clean worktree on 2026-12-21 with Node v26.14.0 and `gzipSync` at its default level, the method both specs use.
- **Base check:** NFR-65 binds to WI-20261220-01's merge on `main`. T-FE-01 confirms that the merge-base builds from the same inputs as `d06c358`; if not, it re-measures there and replaces the file (A-507).
- **Bound:** with today's three files, JS ≤ `gzipBytes`, exactly NFR-65. With more files the base cannot be rebuilt with the same folder, so the spec adds 100 B per `.mp3` over three, WI-20261220-01's per-file allowance. That tolerance is not in NFR-65 and awaits Virgo's confirmation (A-507). Audio payload ≤ `audioPayloadGzipBytes`, which also meets NFR-25's 30 KB.

## 6. Data delta

**Migration intent:** none stored. The changes are to in-memory types only: the session default, the cue-log entry and the track status. Nothing is persisted (R-016).

```dbml
// In memory only (R-016); no table is stored.
Table RuleOptions {
  tune varchar [note: 'a file track ID; default TRACKS[0] (FR-146), was race-beat']
}

Table CueLogEntry {
  cue varchar [note: 'always C4 (FR-148)']
  action varchar [note: 'start | cut | drop; never stop (FR-147)']
  reason varchar [note: 'start: null at GO, late, catch-up on return from hidden; drop: locked, hidden, not-ready (FR-150, A-509)']
  tune varchar [note: 'on start only: the picked file track ID; fallback_from removed']
}

Table TrackStatus {
  status varchar [note: 'loading | fetched | ready | failed; fetched is new (A-508)']
}
```

### Process delta

not applicable

## 7. API sketch

Module interfaces; no HTTP API. The game's only request is still the loader's GET of a file under `music/`, now also made at page load for the default track.

| Method | Path | Request | Response | Errors |
|---|---|---|---|---|
| `createAudio` | `src/app/audio/index.ts` | `(initial, muted, env?)` | `Audio`: `update`, `attach`, `setMuted`, `setTune`, `trackStatus`, `onTrackStatus`, `log`, `state`; `state.bed` is `'C4'` or `null` | none thrown (A-315); a failed file sets status `failed` |
| `cueActions` | `src/app/audio/cues.ts` | `(prev: CueView, next: CueView)` | `{ cue: 'C4'; action: 'start' \| 'cut' }[]`: start on Countdown → Racing or FinalStretch; cut on a confirmed stop, or Race again or New race from the end screens | - |
| `createMixer` | `src/app/audio/mixer.ts` | `(ctx, voice)` | `{ play(at), cut(seconds, at), setMuted(on, at), bed }` | - |
| `prepareFile`, `fileVoice` | `src/app/audio/file-voice.ts` | as in `synth.ts` at `d06c358` | as there | - |
| `listMusic` | `src/build/music-files.ts` | `(entries, reserved)`; reserved is North Pole GP's ID and label | `{ tracks, errors }`; no `.mp3` adds the FR-152 error | the plugin fails the build through `this.error` |
| `TRACKS`, `FILES`, `isTrack`, `isFileTrack` | `src/app/audio/tunes.ts` | - | `TRACKS` = the plugin's IDs; never empty after FR-152 | - |

## 8. UI states

| Screen or component | Loading | Empty | Error | Success |
|---|---|---|---|---|
| Setup: "Race music" dropdown | at page load "Loading music…" while the default downloads, cleared when the download ends; after a pick, shown until decoded, except a pick before the first tap, which clears when its download ends, as the default does (A-508) | not reachable: an empty folder stops the build (FR-152); one file shows a one-entry dropdown | FR-151's message by the dropdown; the pick stays; races run silent | the folder's tracks, labels the same in both languages, the first selected |

## 9. Test cases

TC-01 covers: AC-FE-01, AC-FE-02

```gherkin
Scenario: Only files are tracks, and an empty folder stops the build
  Given public/music/ holds north-pole-gp.mp3, werewolf-howl.mp3 and werewolf-start.mp3
  When the app is built
  Then TRACKS is "north-pole-gp", "werewolf-howl", "werewolf-start" and the default is "north-pole-gp"
  And options.set refuses "race-beat"
  When every .mp3 is moved out of public/music/ and the app is built
  Then the build exits non-zero naming public/music
```

TC-02 covers: AC-FE-03, AC-FE-04

```gherkin
Scenario: The dropdown and the default download
  Given the production build with the three files
  When the setup screen opens in Vietnamese and then in English
  Then the dropdown lists "North Pole GP", "Werewolf Howl", "Werewolf Start" with the first selected
  And one request to music/north-pole-gp.mp3 is made before any pick
  And the loading line clears when that download ends
```

TC-03 covers: AC-FE-07, AC-FE-08, AC-FE-10

```gherkin
Scenario: A whole race plays only the picked file, on through the end screens
  Given the host has tapped the page and "Werewolf Howl" is picked and decoded
  When the host starts the seed 4602 race at 60 s and it runs to the results
  Then the cue log holds a C4 start with tune "werewolf-howl" within 100 ms of GO
  And no C4 stop or cut while Verification, Podium and Results show
  When the host presses Race again
  Then the cue log holds a C4 cut within 200 ms
  And no other cue ID appears in the cue log
```

TC-04 covers: AC-FE-05

```gherkin
Scenario: The file is still loading at GO
  Given "North Pole GP" is picked and its download is held back
  When GO shows
  Then the race starts on time and the cue log holds a C4 drop with reason "not-ready"
  When the download completes during Racing
  Then the cue log holds a C4 start with reason "late" and tune "north-pole-gp"
```

TC-05 covers: AC-FE-06

```gherkin
Scenario: The file cannot be loaded
  Given the request for music/werewolf-howl.mp3 is aborted
  When the host picks "Werewolf Howl" and starts the race
  Then "Couldn't load the music; the race will have no music. Pick another track or reload the page to retry." shows by the dropdown
  And the race runs with no C4 start in the cue log
```

TC-06 covers: AC-FE-09

```gherkin
Scenario: Toggle, unlock and hidden tab act on the music
  Given a race with the music playing
  When the host turns sound off and on
  Then the music ramps to silence and back
  When the tab is hidden and shown again during Podium
  Then the music resumes and no C4 stop is logged
```

TC-07 covers: AC-FE-11, AC-FE-12

```gherkin
Scenario: Levels and budgets
  Given the production build
  When the levels render and the journey and audio budget specs run
  Then every file track peaks at or under -1 dBFS and North Pole GP's RMS is within -24 to -18 dBFS
  And gzipped JS is at most 475,708 B and the audio payload at most 5,615 B with the three files of d06c358
```

TC-08 covers: AC-FE-12

```gherkin
Scenario: The race is the same with any track
  Given 100 seeds with track seed mod 3 and 10 seeds with a failing file fetch
  When each 200-runner race runs through createShell
  Then places, crossing times, DNF lists and step hashes equal the silent run
```

TC-09 covers: AC-FE-13, AC-DC-01, AC-DC-02

```gherkin
Scenario: The whole suite and the documents
  Given the lane branch at its last commit
  When typecheck, unit tests, build, e2e, doc_audit and the R-024 wording check run
  Then every one exits 0
```

## 10. Risks and irreversible steps

| Risk | Likelihood | Impact | Mitigation | Owner |
|---|---|---|---|---|
| A late start fires after a cut, or for a track no longer picked | medium | medium: music on the setup screen | AC-FE-05 c; break-it rows in RV | FE lane, RV |
| Browser specs that need music at GO fail at random while 3 MB decodes (CH-06) | high without the wait | low: flaky suite | A-511's `musicReady` wait; only the late-start case holds the response | FE lane |
| The review parts exceed 500 lines | medium | low: one more review pass | §5 "Review size": split at task commits | orchestrator |
| Every load downloads 3.07 MB on venue Wi-Fi (RK-47) | high | low: music starts late | GO never waits (FR-150); the browser caches the file | Virgo |
| No sound at GO or at the finish (RK-49) | certain | low | every event stays visible (FR-77); Task 8.c | Virgo |
| A short file becomes the default if North Pole GP is removed (RK-50) | low | low | the build prints the list (FR-144) | Virgo |

**Irreversible steps needing human approval:** none in the build. Deploying to `gh-pages` stays Virgo's own step (README).

**Trunk paths:** `src/app/shell.ts`, `src/app/options.ts`, `src/build/music-files.ts`, `src/app/audio/index.ts`, `src/app/audio/cues.ts`, `src/app/audio/mixer.ts`

### Rollout

**Flag:** none: the repository has no flag client, and Virgo asked for the synthesised sound to go, so there is no old path to keep reachable
**Kill switch:** the README's rollback: revert the last commit on `gh-pages` and push, which restores the previous build; afterwards revert the merge on `main` so the next build does not bring it back. Expected to take a few minutes, not measured
**Exposure steps:** n/a: one static site
**Launch checks:**
- L1: the release build prints three `music:` lines and exits 0 (FR-144, FR-152)
- L2: gzipped JS and audio payload as the budget specs log them, ≤ 475,708 B and ≤ 5,615 B (DRV-03)
- L3: Task 8.c: Virgo runs one 60 s race with the default track and one with sound toggled off and on, and hears nothing but his music (DRV-01)
- L4: on the live Pages site, a fresh load makes one 200 request to `music/north-pole-gp.mp3`, and a race logs C4 `tune: "north-pole-gp"` (FR-149 through the real deploy)
- L5: Task 8.a's loop check of "Werewolf Howl" and "Werewolf Start" (RK-43), carried from WI-20261220-01
**Flag cleanup:** n/a

## 11. Traceability

| Source (BA / DRV) | AC | TC |
|---|---|---|
| FR-145, FR-146, BR-25 | AC-FE-01, AC-FE-03 | TC-01, TC-02 |
| FR-152, FR-142 restated | AC-FE-02 | TC-01 |
| FR-149, NFR-66, DRV-03 | AC-FE-04 | TC-02 |
| FR-150, DRV-04 | AC-FE-05 | TC-04 |
| FR-151 | AC-FE-06 | TC-05 |
| FR-147, DRV-02, Story 8.5 | AC-FE-07, AC-FE-10 | TC-03 |
| FR-148, NFR-67 (source), DRV-01 | AC-FE-08, AC-FE-10 | TC-03 |
| FR-153 | AC-FE-09 | TC-06 |
| NFR-67 (render) | AC-FE-11 | TC-07 |
| NFR-65, NFR-63, DRV-03, DRV-05 | AC-FE-12 | TC-07, TC-08 |
| delta A-505 (tests that change), DRV-06 | AC-FE-13 | TC-09 |
| R-024 (Q-114), README (A-516) | AC-DC-01, AC-DC-02 | TC-09 |
| Task 8.c | launch check L3 | - |

## 12. Open questions and assumptions

1. Accept SB-WI-20261221-01-v1 and ADR-010. (non-blocking)
2. Review in four parts, each ≤ 500 counted lines with whole deleted files listed (recommended), or review the whole diff as one? Virgo's "Review as one" for WI-20261220-01 (`docs/delivery/WI-20261220-01/run-ledger.md`, ruling of 2026-12-21) covered 513 lines, not about 1,740. (non-blocking)
3. Confirm A-507 to A-517 below. (non-blocking)
4. A-507: keep the 100 B per file over three on NFR-65's JS bound when the folder grows (recommended: yes, it matches WI-20261220-01), or hold "no larger than" for any folder? With today's three files the two read the same. (non-blocking)

**IDs defined elsewhere:** CH-01 to CH-09 in RR-WI-20261221-01-r1; A-494 to A-506, RK-43, RK-47 to RK-50, NG-42 to NG-45, Q-111 to Q-114 in the delta; A-46 (the TypeScript lane), A-315 (nothing throws out of the audio module), A-454 (one decoded file, desktop host) and A-482 (tests over the real folder derive their lists) in earlier Briefs; BR-23 and BR-24 in the WI-20261216-01 and WI-20261220-01 deltas.

| ID | Assumption | Source |
|---|---|---|
| A-507 | NFR-65's base is `d06c358`'s build (475,708 B JS, 5,615 B audio payload, three files), replaced by a re-measure at the merge-base if its build inputs differ (T-FE-01); the JS bound allows 100 B per file over three | CH-01 |
| A-508 | `TrackStatus` gains `fetched`; no line shows for it. So a pick made before the first tap clears its line when the download ends, not when decoded: a narrowing of FR-149's "until decoded" for that case, since decoding must wait for the tap | CH-02 |
| A-509 | No cut can arrive while the tab is hidden: every cut follows a host press (A-506). On return the module only starts the music, when FR-147 says it plays and it is not playing; that start logs reason `catch-up`, or `late` if the file was not decoded at GO. No C4 `stop` is ever logged | CH-03 |
| A-510 | FR-151's message also shows when the browser has no usable `AudioContext` | CH-07 |
| A-511 | Browser specs that need music at GO wait for the decoded state before pressing Start | CH-06 |
| A-512 | The review count excludes whole deleted files, which are listed with line counts; tests of removed behaviour are deleted whole | §5 "Review size" |
| A-513 | `synth.ts` is deleted; `prepareFile`, `fileVoice` and the buffer-source helper move unchanged to `file-voice.ts` (delta §10 said "reduced"; same code, new name) | CH-08 |
| A-514 | `AudioState.voices` goes with the one-shots; `bed` stays (`'C4'` or `null`) and the e2e helpers follow | §7 |
| A-515 | The plugin keeps North Pole GP's reserved ID and label, so `North Pole GP.mp3` beside `north-pole-gp.mp3` still clashes; the six synthesised names are free | FR-142 restated |
| A-516 | The DC lane rewrites `README.md` "Sound" | CH-09 |
| A-517 | The arena is untouched: it keeps `audio: { noAudio: true }` and has no audio call site (`git grep audio src/arena` at `d06c358` finds only that line) | NG-45, A-504 |

**Terms.** File track: a track played from a file in `public/music/`. Cut: the music ramped to −60 dB within 200 ms and stopped. Review part: the diff between two task commits that both reviewers read together.

### Implementation FAQ

| Q | Question | Answer | Status |
|---|---|---|---|
| Q-01 | What goes with the synthesised sound (deletion cascade)? | `synth.ts` (after its file code moves), `SYNTH_TRACKS`, `TUNES`, `Tune`, `SynthTrackId`, `SOUNDING`, `prewarm`, `renderTrack`, `dropTunes`, `CHIME_GAP_MS`, `C13_CUT_S`, the crowd, one-shots and duck of `mixer.ts`, `fallback_from`, the six `track_*` strings and the old `music_failed` text. Kept: `CueView`, `cueView`, `Hint` (the shell sends them), `loader.ts`, `prepareFile`, `fileVoice`, the cue log's shape | answered |
| Q-02 | The host picks another track while the default still downloads (conflicting state)? | As today: the running fetch's result is dropped when its track is no longer picked, and the new pick fetches (`fetchFile`'s `file !== me` guard). Options are locked during a race, so the race's track cannot change after GO | answered |
| Q-03 | Who can make the game play a file (access control)? | Nobody at run time: only files committed to `public/music/` are listed (BR-24, ADR-009); there are no users or roles | answered |
| Q-04 | Which specs may fail between tasks? | `audio-file.spec.ts` (T-FE-02 to T-FE-04: it expects the Race beat fallback), the `music` case of `audio-budget.spec.ts` (T-FE-02 to T-FE-03: it expects 0 requests), `audio-flow`, `music-qa`, `music-qa2` (until T-FE-06 replaces them), `audio-unlock`, `toggles-race-only` and `app-perf` (T-FE-05 to T-FE-06, follow-ups for the C4-only log and state), and `audio-levels` (until T-FE-07). Every proving command passes on its own commit; the whole suite passes at T-FE-08 | answered |
| Q-05 | The merge-base differs from `d06c358`? | T-FE-01 re-measures at the merge-base with the same method and replaces the JSON file; the specs read whichever single file is there (A-507) | answered |
| Q-06 | What does the cue log hold now? | Only C4 entries: `start` (reason `null` at GO, `late` after a late decode, `catch-up` on return from a hidden tab), `cut` (reason `null`), `drop` (reason `locked`, `hidden` or `not-ready`). Never `stop` (FR-147) | answered |
| Q-07 | What happens on return from a hidden tab? | The context resumes. If FR-147 says the music plays and it is not playing (GO or a late decode happened while hidden), it starts with reason `catch-up` or `late`; nothing is ever stopped on return. The catch-up window for other cues goes, since there are none (A-509) | answered |
| Q-08 | The folder has no `north-pole-gp.mp3`? | `TRACKS[0]` is the first file by label (FR-139's `vi` collation), and it is the default and the file fetched at load (delta §3 table) | answered |
| Q-09 | Does Restart countdown or the countdown need anything? | No. The music starts at GO, so nothing plays during the countdown, and Restart countdown logs nothing (A-498) | answered |
| Q-10 | What if the browser has no `AudioContext`? | The shell's `audioGone` path stays: the track is not handed over (no download of a file that could never be decoded: a review fix of WI-20261216-01, commented in `shell.ts`) and FR-151's message shows (A-510). The race runs as usual | answered |
| Q-11 | Does the default fetch happen with sound off? | Yes (FR-149). Sound is on at every load today; muting only ramps the master, it never stops a fetch | answered |
| Q-12 | Does `shell.ts` have to change? | Probably not: after the module loads, the shell already calls `setTune(picked())`, which now fetches the default because `tune` starts unset. Change it only if a status at load needs wiring; any change is a trunk path | answered |
| Q-13 | Does `audio.html` stay a build input? | Yes; it renders the file tracks only (AC-FE-11) | answered |

## 13. As built

Written by `run_ledger.py report` for RUN-WI-20261221-01-20261221T0504; don't edit by hand.

**Rulings** (decided by the orchestrator during the build):

- QA G-1: Part 2 runs in a clean worktree of the feature head, so the untracked jingle-bells file is not in the build; three tracks as the Brief says / why: the file is not committed and not part of this item / cost if wrong: if Virgo commits it later, TC-02/03/07 expectations change in that change
- QA G-2: the ramp to silence on mute is proven by the fake-sink unit tests; the browser case checks the muted flag only / why: Chrome exposes no gain; no product change for a test hook / cost if wrong: a ramp bug only a real browser shows would be missed
- QA G-3/G-4/G-5: locked reason unit-only; NFR-60 checked as the line showing, not its timing; no case for fetch-with-sound-off (unreachable) / why: not reachable or not timed in a browser / cost if wrong: timing of the loading line is unmeasured
- QA G-6: Task 8.c and launch checks stay launch rows / why: need Virgo or the deploy / cost if wrong: none before G5
- Four-part review run as two reviewers (nextjs-reviewer-agent, engineering:code-review), each reading the parts in order as separate diffs in review/parts/ (T-FE-01 has no code; part 1 = T-FE-02; part 3 split into source and tests); whole deleted files listed, not reviewed line by line / why: Virgo accepted four parts; one reviewer per side keeps context across parts at half the cost of eight spawns / cost if wrong: a reviewer tired by part 4 reads it less sharply
- Fix before merge (FE, one round): RV-fe-1-01 musicReady helper waits on data-status=ready; RV-fe-1-03/RV-cr S3 tests robust to a one-file folder and a race-beat.mp3; RV-fe-1-04 and RV-cr S4 leftovers removed (unused imports/helpers/comments, unreachable settle arm, unused CueView fields, 'stop' action type) / why: small, inside the Brief; the helper race could make the suite flaky / cost if wrong: one FE round, QA re-runs affected cases
- RV-fe-1-05 (stale comment) and RV-fe-1-06 (always-false 'stop' filter in e2e/audio-music.spec.ts:50) left as follow-ups / why: S4, no behaviour effect; fixing moves the head and costs another full QA run / cost if wrong: an editor shows TS2367 in one e2e spec until fixed
- TC-09 / AC-FE-13: Virgo, 2026-12-21: 'smoke test no need full'. The full-suite single pass is waived; QA runs a smoke set on 8a334a2 instead (QA's mp3-only spec, audio-music, audio-unlock, audio-file, app-setup music cases, journey and audio budgets, arena-race-reset, journey-chrome) plus TC-Q14's two builds / why: Virgo's decision after two full runs were stopped by the disk; attempt 1's full pass had 238 pass and 4 load timeouts that passed on rerun / cost if wrong: specs outside the smoke set are covered only by attempt 1's run

**Assumptions the lanes made:**

- DC-1: constraints.md edited by hand with the same replacement, since the repo has no generator or governance.py.
- DC-1: ADR-010 is untracked in the main checkout, so the README link resolves only once it is committed.
- DC-1: Removed the README's "about 5.5 KB gzipped" claim rather than re-measure; README's "fades within 200 ms" follows the Brief's cut definition.
- DC-1: Approval column cites Virgo's Q-114 acceptance ("Accept delta and R-024") dated 2026-12-21.
- FE-1: Fix round 1 ran its browser tests with a temporary config, `playwright.fe-alt.config.ts` (not committed, deleted). It is the repository config moved to port 4273, because another lane's preview held 4173 and 4174. The build and specs are unchanged. dist/ and test-results/ were removed afterwards.
- FE-1: RV-fe-1-04: removing the four count fields from CueView means the shell no longer computes the countdown digit for the audio module. That is a 2-line change to `shell.ts`, a trunk path. Without the counts, music.test.ts's three race endings differ only by flow path and Skip's command; inv1.test.ts still runs real races that end each way.
- FE-1: **Steering against the Brief (R-024).** `docs/steering/constraints.md` still says, in R-024, "Race sound is synthesised" and that a file is "fetched only after the host picks its track". This Brief removes synthesis and fetches the default at load. The Brief's own DC lane rewrites R-024 under Q-114, and the coordinator's record shows Virgo accepting the delta and the R-024 wording at P2. So I treated this as a rule change already under way, not as a fork to decide. If the orchestrator disagrees, the verdict should become NEEDS-DECISION. See Open questions.
- FE-1: **Shell change (Q-12, Q-10, A-510).** `shell.ts` got one line in `tellAudio`: with no `AudioContext` constructor, audio is marked gone. Without it, the default fetched at load would be requested in a browser that can never decode it, and the RV-fe-2-01 specs (no request) would fail. This is a trunk path.
- FE-1: **`context.ts`.** The `musicStatus` type gained `fetched` as a type follow-up (A-508). It is not in the lane row's file list.
- FE-1: **Cut logging.** A cut is logged only when the music is playing. A Race again after a stop, or after a race whose file never decoded, logs nothing. A cut always clears the "should play" state, so a later decode starts nothing (AC-FE-05 c).
- FE-1: **Late versus catch-up.** A decode after GO always logs `late`. A start on the tab's return logs `catch-up` when the file was decoded at GO, and `late` otherwise (A-509). The start on return happens in the `visibilitychange` handler, not on the next view.
- FE-1: **No API client.** The API sketch is module interfaces only, so there is no HTTP client to mock. The "mock behind a flag" requirement maps to the existing `AudioEnv.load` injection: the real `loadFile` is the default, and tests inject a loader.
- FE-1: **Out-of-scope skill rules.** The nextjs-principal-agent rules on Server Actions, Route Handlers, authentication, IDOR and caching do not apply. This is a Vite and Phaser static site with no server code and no users (Q-03). I did not open the reference files nextjs-core, security and data-state, because none of their sections applies to this stack.
- FE-1: **Base file.** `docs/delivery/WI-20261221-01/` is untracked in the main checkout, so I committed only `merge-base-js-d06c358.json` (identical content) so the budget specs read it from the branch. When the orchestrator commits that folder, the copies will be identical.
- FE-1: **Work that moved between tasks.** Deleting synth.ts forced some T-FE-07 work into T-FE-05: the harness rewrite (file tracks only), inv1 (which imported `noise` from synth.ts and now inlines it as a seeded toggle generator) and the NFR-67 seam check. T-FE-07 then did audio-levels, journey-budget and audio-budget.
- FE-1: **Interim test edits.** visibility.test.ts and unlock.test.ts were edited in T-FE-04 so they picked a decoded file and the full suite stayed green. visibility.test.ts was then deleted in T-FE-05.
- FE-1: **Kept checks from audio-flow.** The TC-10 visual-twin checks (FR-77, which the delta keeps) and TC-07 mute were carried from audio-flow.spec.ts into audio-music.spec.ts, so no kept requirement lost its check.
- QA-1: Ran with `--trace=off` on the command line. The committed config was not changed. With traces retained on failure, the first 8a334a2 attempt wrote a trace of more than 2.9 GB during one test and was filling the disk, so I stopped it and started again. Failure screenshots still apply.
- QA-1: run_suite.py was pointed at the repo root with `--skip-preflight`. The config's webServer builds and serves on 4173 and 4174, so the preflight's reachability check fails before Playwright starts. Both ports were free.
- QA-1: The QA spec changes one line from Part 1: `(e.action as string) === 'stop'`, because the cue-log type no longer has `stop` at 580e4d8.
- QA-1: Rulings G-1 to G-6 were applied as recorded in the run ledger.
- QA-3: Playwright ran with `--trace=off` on the command line. The committed config was not changed.
- QA-3: In attempt 3 Playwright ran directly rather than through run_suite.py, because of QA-F4.
- QA-3: app-setup ran in full (32 tests), which includes its music cases.
- QA-3: The QA spec changes one line from Part 1: `(e.action as string) === 'stop'`, because the cue-log type no longer has `stop` at 580e4d8.
- QA-3: Rulings G-1 to G-6 were applied as recorded in the run ledger.
- RV-cr-1: Branch `feat/WI-20261221-01` was not resolvable by name in the main checkout; I read commit 955d6d8 with `git show`, as the notes allow.
- RV-cr-1: I did not re-run the suite; the lane's recorded exit codes are taken as given.
- RV-fe-1: Attempt 1's assumptions still hold: this is not a Next.js app; CodeGraph was unavailable, so callers were checked with grep; severities map to S1–S4.
- RV-fe-1: I ran typecheck and the four changed unit files because the fix round came with no recorded exit codes. I did not run the whole suite or e2e; those belong to QA.
- RV-fe-1: 8a334a2 has no source change against 580e4d8 outside `docs/`, `README.md` and `CHANGELOG.md`, so the code checks at 8a334a2 cover the fix head.
