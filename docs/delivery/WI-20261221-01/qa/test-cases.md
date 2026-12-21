# WI-20261221-01 test cases (QA Part 1, Brief SB-WI-20261221-01-v1)

Sources: Brief §9 TC-01 to TC-09 and the AC table; requirements delta Story 8.5, Task 8.c (FR-145 to FR-153, NFR-65 to NFR-67); UI states §8; API sketch §7.
Environment for browser cases: production build served by `vite preview` at `http://127.0.0.1:4174/werewolf-racing/`, Chrome, 1280×720, `AUTOPLAY_LAUNCH` (autoplay needs a gesture), a fresh browser context per case. Selectors: `#setup-music`, `#setup-music-status` (the only test IDs §8 and today's specs use), the cue log `window.__audioLog` and state `window.__audioState` through `e2e/audio-helpers.ts`.
Shared precondition for every case: `public/music/` holds exactly the three committed files (`north-pole-gp.mp3`, `werewolf-howl.mp3`, `werewolf-start.mp3`). See Gap G-1 for the untracked fourth file in the working tree.

Messages (FR-151, word for word): vi "Không tải được nhạc, cuộc đua sẽ không có nhạc. Chọn bài khác hoặc tải lại trang để thử lại." / en "Couldn't load the music; the race will have no music. Pick another track or reload the page to retry." Loading line: vi "Đang tải nhạc…" / en "Loading music…".

| TC | Proves | Story | Kind | Automated by |
|---|---|---|---|---|
| TC-01 | AC-FE-01, AC-FE-02 | 8.5 sc. 1, 5 | unit + shell | AC-FE-01 and AC-FE-02 commands, run by QA |
| TC-02 | AC-FE-03, AC-FE-04 | 8.5 sc. 1 | e2e | `specs/mp3-only.spec.ts` TC-02; AC-FE-03, AC-FE-04 commands |
| TC-03 | AC-FE-07, AC-FE-08, AC-FE-10 | 8.5 sc. 2 | e2e + unit | `specs/mp3-only.spec.ts` TC-03; AC-FE-07, AC-FE-08, AC-FE-10 commands |
| TC-04 | AC-FE-05 | 8.5 sc. 3 | e2e + unit | `specs/mp3-only.spec.ts` TC-04; AC-FE-05 command |
| TC-05 | AC-FE-06 a | 8.5 sc. 4 | e2e | `specs/mp3-only.spec.ts` TC-05; AC-FE-06 command |
| TC-06 | AC-FE-09 | 8.5 | e2e + unit | `specs/mp3-only.spec.ts` TC-06; AC-FE-09 command |
| TC-07 | AC-FE-11, AC-FE-12 a, b | 8.5 | e2e | AC-FE-11, AC-FE-12 commands (lane specs) |
| TC-08 | AC-FE-12 c | 8.5 | unit | `inv1.test.ts` |
| TC-09 | AC-FE-13, AC-DC-01, AC-DC-02 | all | shell | AC-FE-13, AC-DC-01, AC-DC-02 commands |
| TC-Q01 | AC-FE-04 b, UI state Loading at page load | 8.5 sc. 1 | e2e | TC-Q01 |
| TC-Q02 | AC-FE-04 b, pick after the unlock: line until decoded | 8.5 | e2e | TC-Q02 |
| TC-Q03 | AC-FE-06 a, 200 with non-audio bytes, English text | 8.5 sc. 4 | e2e | TC-Q03 |
| TC-Q04 | AC-FE-06 b, c: pick kept, retry makes one new GET, no fallback | 8.5 sc. 4 | e2e | TC-Q04 |
| TC-Q05 | AC-FE-03 b, c: reload restores the first; pick survives Race again and New race; nothing stored | 8.5 sc. 1 | e2e | TC-Q05 |
| TC-Q06 | AC-FE-07 c: confirmed stop logs one C4 cut ≤ 200 ms | 8.5 sc. 2 | e2e | TC-Q06 |
| TC-Q07 | AC-FE-07 b: clock 0:00 with a runner running, and Skip, cut nothing | 8.5 sc. 2 | e2e | TC-Q07 |
| TC-Q08 | AC-FE-07 d: Restart countdown logs nothing | 8.5 | e2e | TC-Q08 |
| TC-Q09 | AC-FE-05 c: a decode after Race again starts nothing | 8.5 sc. 3 | e2e | TC-Q09 |
| TC-Q10 | AC-FE-05 d: a late decode while hidden waits for the tab | 8.5 sc. 3 | e2e | TC-Q10 |
| TC-Q11 | AC-FE-09 a, c: late start under mute; GO while hidden → `catch-up` | 8.5 | e2e | TC-Q11 |
| TC-Q12 | FAQ Q-02: a pick while the default downloads | 8.5 | e2e | TC-Q12 |
| TC-Q13 | A-510, FAQ Q-10: no `AudioContext` | 8.5 sc. 4 | e2e | TC-Q13 |
| TC-Q14 | UI state Empty: one file, one-entry dropdown; no `north-pole-gp.mp3` → Werewolf Howl default | 8.5 sc. 1 | manual | needs two rebuilds with files moved out; see the case |
| TC-Q15 | AC-FE-05 a (`locked`), AC-FE-04 a (fake-sink status order) | 8.5 sc. 3 | unit | manual in a browser is impossible: pressing Start is a gesture, so GO before the unlock cannot happen; AC-FE-04, AC-FE-05 unit filters |
| TC-Q16 | Task 8.c, L3: listening check | 8.5 | manual | Virgo listens; QA cannot judge "nothing but his music" from a log |

## TC-01 Only files are tracks; an empty folder stops the build (Brief)
Pre: branch head, three files. Steps: run the AC-FE-01 command, then the AC-FE-02 command verbatim. Expected: both exit 0. The `-t AC-FE-02` filter matches at least one test (a 0-test filter is `not met`). `TRACKS` = `north-pole-gp`, `werewolf-howl`, `werewolf-start`; default `north-pole-gp`; `options.set` refuses `race-beat`. `test-results/empty.log` names `public/music` and says at least one `.mp3` (QA greps `.mp3` too, which the AC command does not). Afterwards `git status --porcelain public/music` shows no tracked change and the three files are back.

## TC-02 The dropdown and the default download (Brief)
Pre: production build, fresh context, `vi`. Steps: record every request whose path contains `/music/`; open setup; read `#setup-music` options and value; switch to English through the start line (A-382); read again; check clipping at 1280×720 and 1920×1080; then press Start for a race and wait for GO. Expected: options in both languages = `listMusic` labels over the real folder = "North Pole GP", "Werewolf Howl", "Werewolf Start"; value `north-pole-gp`; `#setup-music-status` ends empty; from load to GO exactly 1 request, GET, path ends `/music/north-pole-gp.mp3`, no query, no body; 0 clipped strings. AC-FE-03 and AC-FE-04 commands exit 0.

## TC-03 A whole race plays only the picked file, on through the end screens (Brief)
Pre: `?seed=4602`; tap the page; pick "Werewolf Howl"; wait for `#setup-music-status` empty. Steps: 8 names, 60 s, Start; run with no Skip through Verification, Podium, Final results; press Race again. Expected: no cue log entry before GO; exactly one C4 `start`, `tune: "werewolf-howl"`, reason `null`, `start_at − event_at ≤ 100` ms; `__audioState.bed` is `C4` on Verification, Podium and Results; no `stop` and no `cut` before Race again; after it, exactly one C4 `cut` with `ramp_end_at − event_at ≤ 200` ms and bed `null`; every entry's `cue` is `C4`; no `fallback_from` key. AC-FE-07, AC-FE-08, AC-FE-10 commands exit 0.

## TC-04 The file is still loading at GO (Brief)
Pre: route `**/music/north-pole-gp.mp3` held (not answered). Steps: open, tap, keep the default, 8 names, 30 s, Start; at Racing release the route. Expected: at GO one C4 `drop`, reason `not-ready`; the race clock runs (flow reaches Racing on time); after release one C4 `start`, reason `late`, `tune: "north-pole-gp"`, while the flow is Racing to Results; no C4 `stop`. AC-FE-05 command exits 0.

## TC-05 The file cannot be loaded (Brief)
Pre: route `**/music/werewolf-howl.mp3` aborted. Steps: pick "Werewolf Howl"; read `#setup-music-status`; 8 names, 30 s, Start; run to Podium. Expected: status = FR-151 vi text word for word; `#setup-music` keeps `werewolf-howl`; the race runs to Podium; the cue log has no C4 `start`; no entry carries `fallback_from` or the value `race-beat`.

## TC-06 Toggle, unlock and hidden tab act on the music (Brief)
Pre: TC-03's start, music playing (`bed` = `C4`). Steps: press Sound off, then on; run to Podium; hide the tab (emulated `visibilitychange`), show it again. Expected: `muted` goes true then false, `bed` stays `C4`; hidden → `context_state` `suspended`; visible → `running`, `bed` `C4`; no C4 `stop` or `cut` logged across the hide. The ramp shape (to silence and back) is proven on the fake sink by the AC-FE-09 unit filter, not in Chrome (G-2). AC-FE-09 command exits 0.

## TC-07 Levels and budgets (Brief)
Steps: AC-FE-11 command, then AC-FE-12's two e2e specs. Expected: exit 0; `test-results/music-files.measure.json` lists each of the three tracks with master peak ≤ −1 dBFS and North Pole GP's RMS in −24 to −18 dBFS; journey spec logs gzipped JS ≤ 475,708 B (+100 B × (N − 3)) and audio spec logs payload ≤ 5,615 B; `dist/music/` holds exactly the three ship names.

## TC-08 The race is the same with any track (Brief)
Steps: `pnpm exec vitest run src/app/audio/inv1.test.ts`. Expected: exit 0; the run covers 100 seeds with track `seed mod 3` and 10 failing-fetch seeds (QA reads the test to confirm the counts, since a smaller loop would also pass).

## TC-09 The whole suite and the documents (Brief)
Steps: AC-FE-13, AC-DC-01, AC-DC-02 commands verbatim. Expected: each exits 0.

## TC-Q01 Loading line at page load (UI state Loading)
Pre: route `**/music/north-pole-gp.mp3` held. Steps: open setup without tapping; read the status; release the route. Expected: status "Đang tải nhạc…" while held; empty once the response ends, with no tap yet (status `fetched` shows no line, A-508); 1 request.

## TC-Q02 A pick after the unlock shows the line until decoded
Pre: default decoded after a tap. Steps: route `**/music/werewolf-start.mp3` held; pick "Werewolf Start". Expected: "Đang tải nhạc…" within 100 ms; still shown while held; empty after release; one new GET to `music/werewolf-start.mp3`.

## TC-Q03 A 200 answer that is not audio, in English
Pre: route `**/music/werewolf-howl.mp3` fulfilled 200 `audio/mpeg` with text bytes; language English. Steps: tap, pick "Werewolf Howl", Start a 30 s race. Expected: status = FR-151 en text word for word; no C4 `start` once Racing shows.

## TC-Q04 Pick kept and retry after a failure
Pre: abort `werewolf-howl.mp3` once, then let it through. Steps: pick "Werewolf Howl" (fails); pick "Werewolf Start"; pick "Werewolf Howl" again. Expected: after the failure value stays `werewolf-howl`; the re-pick makes exactly one new GET to `music/werewolf-howl.mp3` and the status clears; a race then logs C4 `start` `tune: "werewolf-howl"`.

## TC-Q05 Default after reload; pick survives Race again and New race
Steps: pick "Werewolf Start"; 3 names, 30 s, race to Podium; Final results; Race again; New race; Continue. Then reload. Expected: Setup shows `werewolf-start` after New race; URL has no `music|tune|werewolf`; localStorage and sessionStorage empty (R-016, R-024 (4)); after reload value `north-pole-gp`.

## TC-Q06 A confirmed stop cuts the music
Steps: TC-03's start with the default decoded; at Racing press Stop race, then "Stop, no winner". Expected: flow Cancelled; exactly one C4 `cut`, `ramp_end_at − event_at ≤ 200` ms; bed `null`.

## TC-Q07 Clock at 0:00 with a runner running, and Skip, cut nothing
Steps (a): seed 4602, 8 names, 30 s, no Skip, to Podium (the clock reaches 0:00 with one runner running, Q-25). Steps (b): seed 21, 5 names, 30 s, Skip to results. Expected both: one C4 `start`, no `stop`, no `cut`; bed `C4` on Podium.

## TC-Q08 Restart countdown logs nothing
Steps: tap; 5 names, 30 s; Start; during the countdown press Restart countdown; back on the start line. Expected: cue log empty.

## TC-Q09 A decode after Race again starts nothing
Pre: `north-pole-gp.mp3` held. Steps: tap, race (Skip) to Podium, Race again (flow Ready), release. Expected: one C4 `drop` `not-ready`, no C4 `start` after the release (wait until status clears).

## TC-Q10 A late decode while hidden waits for the tab
Pre: `north-pole-gp.mp3` held. Steps: tap, Start, at Racing hide the tab, release, wait for status empty, show the tab. Expected: no C4 `start` while hidden; after showing, one C4 `start` reason `late`.

## TC-Q11 Late start under mute; GO while hidden
(a) Pre: file held. Steps: Start, at the countdown turn Sound off, release at Racing. Expected: C4 `start` reason `late`, `muted` true; Sound on → `muted` false, bed `C4`.
(b) Steps: default decoded; Start; hide the tab during the countdown; wait for Racing; show. Expected: no C4 `start` while hidden (a `drop` reason `hidden` at GO is allowed); after showing, one C4 `start` reason `catch-up`.

## TC-Q12 A pick while the default still downloads
Pre: `north-pole-gp.mp3` held. Steps: pick "Werewolf Howl"; wait status empty; release the default; race. Expected: C4 `start` `tune: "werewolf-howl"` only; the late default response starts nothing.

## TC-Q13 No AudioContext
Pre: init script deletes `window.AudioContext` and `window.webkitAudioContext`. Steps: open setup; race 30 s with Skip. Expected: FR-151 vi text by the dropdown; 0 requests to `/music/`; race reaches Podium.

## TC-Q14 Empty-state variants (manual)
Steps: (a) move `werewolf-howl.mp3` and `werewolf-start.mp3` to `test-results/hold/`, build, preview, open setup; (b) move them back and move `north-pole-gp.mp3` out, build, open setup; restore every file and `git status public/music` clean. Expected: (a) one-entry dropdown "North Pole GP", selected; (b) "Werewolf Howl", "Werewolf Start", "Werewolf Howl" selected and fetched at load. Manual because each needs its own build; the unit cases of AC-FE-02 cover the plugin side.

## TC-Q15 Unit-only branches
Steps: AC-FE-04 and AC-FE-05 unit filters. Expected: exit 0 and each filter matches ≥ 1 test; status order `loading` → `fetched` → `ready`; GO with no context logs `drop` `locked`.

## TC-Q16 Task 8.c listening check (manual, Virgo)
Steps: one 60 s race with the default track; one with sound toggled off and on. Expected: Virgo confirms he hears nothing but his music. QA records his answer; it is L3 of the launch checks, after merge.

## Gaps
- G-1: The working tree holds an untracked `public/music/nastelbom-jingle-bells-647253.mp3` (2,427,507 B). If it is present at the Part 2 build it becomes a fourth track: TC-02's and TC-03's expected lists, the JS bound (+100 B) and the audio payload of TC-07 change, and Brief TC-02 names exactly three. Decision for Virgo: may QA run Part 2 on a clean worktree of `feat/WI-20261221-01` (file absent), or move the file aside and back for the run?
- G-2: TC-06 "the music ramps to silence and back" cannot be measured in Chrome; only `muted` is observable there. The ramp is proven only on the fake sink (AC-FE-09 a). Accept that split, or ask FE to publish the master gain in `__audioState`?
- G-3: AC-FE-05 a's `locked` reason cannot be reached in a browser (Start is a gesture). Unit only (TC-Q15).
- G-4: NFR-60 as restated ("loading line ≤ 100 ms after the audio module loads for the default") has no AC and no clear start event in the browser. TC-Q01 checks the line shows while held, not its 100 ms timing.
- G-5: FR-149/Q-11 "fetched whether sound is on or off": the sound toggle sits on the race screen only and sound is on at every load, so "off at load" is not reachable. No case.
- G-6: Task 8.c and L3 to L5 are Virgo's or post-deploy checks, outside this QA run.
