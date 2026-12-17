# Test cases: WI-20261216-01 race music picker (QA attempt 1, Part 1)

Source: Brief SB-WI-20261216-01-v1 (§5 ACs, §9 TC-01..09, §8 UI states), requirements-delta Stories 8.1 and 8.2. No build existed when this was written; expected results come from the requirements, not from code.

Conventions. Track IDs: `race-beat`, `merry-christmas`, `jingle-bells`, `deck-the-halls`, `william-tell`, `mountain-king`. Names EN/VI are Brief §1. Viewports: V1 = 1280x720, V2 = 1920x1080. Server: `vite preview` of `pnpm build`, Chrome, `AUTOPLAY_LAUNCH` for audio flows. Seed 4602, 8 runners, 30 s preset is "S4602". Mode: **auto-vitest** = FE-owned vitest, QA runs it on the merged head; **auto-pw** = Playwright spec drafted in `qa/specs/`; **manual** = QA executes by hand in a browser session.

## A. Brief cases

| TC | AC / Story | Preconditions and data | Steps | Expected | Mode |
|---|---|---|---|---|---|
| TC-01 | AC-FE-01 / 8.2 | none | `pnpm exec vitest run src/app/audio/tunes.test.ts` | 0 differences between each cited print reference and the note table; exit 0 | auto-vitest |
| TC-02 | AC-FE-02 / NFR-50 | production build; `audio.html` harness | `pnpm exec vitest run src/app/audio && pnpm exec playwright test e2e/audio-levels.spec.ts` at V1 and V2; for each of 6 tracks read the harness result | pass 2 equals pass 1 sample for sample; bed RMS -24..-18 dBFS; master peak <= -1 dBFS with track, crowd, 4 one-shots; duck 6 +/- 1 dB within 50 ms; seam step <= max inner step | auto-pw (FE spec `audio-levels.spec.ts`; QA adds a Node-side check that all six track IDs are reported, see specs/music-levels.spec.ts) |
| TC-03 | AC-FE-03 | fake sink | `pnpm exec vitest run src/app/audio` | setTune("jingle-bells") then C4 plays Jingle Bells buffer; log entry has `tune:"jingle-bells"`; setTune("deck-the-halls") mid-C4 leaves playing buffer unchanged | auto-vitest |
| TC-04 | AC-FE-04 | none | `pnpm exec vitest run src/app/options.test.ts src/app/seam.test.ts` | default `race-beat`; "not-a-track" ignored; locked set ignored | auto-vitest |
| TC-05 | AC-FE-05 / 8.1 | setup screen EN, V1 then V2 | as Brief gherkin; spec `music-setup.spec.ts` | see Brief; plus TC-Q13..Q21 | auto-pw |
| TC-06 | AC-FE-06 / 8.2 | 100 seeds | `pnpm exec vitest run src/app/audio/inv1.test.ts src/app/seam.test.ts` | races identical with sound off vs track `seed mod 6`; 0 track identifiers in engine and seed.ts | auto-vitest |
| TC-07 | AC-FE-07 / 8.2 | S4602, "We Wish You a Merry Christmas" picked, AUTOPLAY_LAUNCH, test timeout 150 s | pick on setup, deal, to start line, Start; poll log to final | C4 start has `tune:"merry-christmas"`, `start_at - event_at` <= 100 ms; C4 stop then C5 start; C1,C3,C5,C6,C7,C11,C12 ids/actions equal run with Race beat | auto-pw `music-flow.spec.ts` |
| TC-08 | AC-FE-08 / NFR-54 | `pnpm build` | `pnpm exec playwright test e2e/audio-budget.spec.ts` | audio payload <= 11,837 B gzipped; 0 audio files in dist/ | auto-pw `music-budget.spec.ts` (runs after FE's, same measure) |
| TC-09 | AC-FE-09, AC-DC-01 | merged head | AC-FE-09 and AC-DC-01 commands verbatim | exit 0 on each | auto (shell) |

## B. Added cases

| TC | AC / Story | Test data and preconditions | Steps | Expected | Mode |
|---|---|---|---|---|---|
| TC-Q01 | AC-FE-01a | none | read `TRACKS` | exactly the six IDs, in Brief §1 order | auto-vitest (FE test) + QA check in `music-flow` via DOM option order (Q13) |
| TC-Q02 | AC-FE-01b boundary | each of 5 tunes | read tempo and length | tempo 110..160 bpm; whole bars; 8 s <= length <= 24 s; boundaries 8 and 24 inclusive | auto-vitest |
| TC-Q03 | AC-FE-01d | source of `tunes.ts` | grep comment "melody line as sung; no print before 1931; Q-63" next to `merry-christmas` and (if modern chorus) `jingle-bells`; no harmony table | comment present; no chord/harmony arrays copied from an arrangement | manual: needs a reader, can't prove "no arrangement" by machine |
| TC-Q04 | AC-FE-01c negative | temporarily alter one note in a copy of a table | rerun TC-01 | test fails with a named difference (the check can fail) | manual: mutation check on a scratch copy |
| TC-Q05 | AC-FE-02a | commit 267ef30 and head | render C4 `race-beat` at both | sample-for-sample equal | auto-vitest (FE); QA confirms test names 267ef30 reference |
| TC-Q06 | AC-FE-02c | all six tracks | start C4 on fake sink | `loop === true` for every track including race-beat | auto-vitest |
| TC-Q07 | AC-FE-03a | fresh module | `setTune('race-beat')` unchanged: no render; `setTune(new)` with context: one render; before context: none, `attach` renders current; start state `race-beat` | as stated | auto-vitest |
| TC-Q08 | AC-FE-03c / FR-127 | a full race log | inspect entries | `tune` only on C4 `start`; absent on C4 stop, C5, every other cue; value is an ID, never a display name | auto-pw (in music-flow) + auto-vitest |
| TC-Q09 | AC-FE-03e | tune picked | WI-05 `mute.test.ts`, `visibility.test.ts` unchanged, with picked tune | pass; mute silences the track and unmute resumes in place; hidden pause and resume | auto-vitest; manual hidden-tab check in TC-Q27 |
| TC-Q10 | AC-FE-04b negative | values `""`, `"RACE-BEAT"`, `"jingle-bells "`, `"__proto__"`, `"constructor"`, `null`, `undefined`, `42` | `options.set({tune})` each | tune stays previous value; no throw | auto-vitest |
| TC-Q11 | AC-FE-04c / FR-122 / 8.1 "No change once the race starts" | race started (locked) | try `set({tune:'jingle-bells'})`; after the result screen, unlock and set again | ignored while locked; accepted after unlock (New race); in a live race the C4 that plays is the track picked at Start | auto-vitest + auto-pw (music-flow Q11) |
| TC-Q12 | AC-FE-04d / FR-121 | after pick and a race | read `localStorage`, `sessionStorage`, `location.href`, request list | none contains a track ID or name | auto-pw |
| TC-Q13 | AC-FE-05a | EN, V1 | find `#setup-music`; label "Race music" with `for=setup-music`; options text and order; DOM/tab order | one native select; six names in order; "Race beat" selected on fresh load; after presets, before names field | auto-pw |
| TC-Q14 | AC-FE-05b | EN and VI, V1 and V2 | measure select box vs clock row | at end of clock row without wrap if it fits, otherwise on its own line directly under presets; never overlapping presets | auto-pw (records which placement per language and viewport) |
| TC-Q15 | AC-FE-05c | fresh page | Tab from last preset; ArrowDown; ArrowUp | focus lands on select (not names); focus ring visible (non-zero outline or box-shadow); ArrowDown -> "We Wish You a Merry Christmas"; ArrowUp back | auto-pw. Boundary: ArrowUp on first and ArrowDown on last option keep the pick |
| TC-Q16 | AC-FE-05d / FR-126 | "Jingle Bells" picked | switch VI, then EN | label "Nhạc cuộc đua"; selected text "Chuông ngân vang"; six VI names in order; back to EN keeps pick; select `value` unchanged | auto-pw |
| TC-Q17 | AC-FE-05e / 8.1 | pick Jingle Bells, run race to Final results | Race again; later New race (with Rules card on, continue) ; reload | pick kept after each; after reload "Race beat" | auto-pw (short race, skip to podium) |
| TC-Q18 | AC-FE-05f contrast | EN and VI, focus and blur | compute colour contrast of label and select text vs their background | >= 4.5:1 both languages, both states | auto-pw |
| TC-Q19 | AC-FE-05f clipping | EN, VI, V1, V2; select sized to longest option | `scrollWidth <= clientWidth` on closed select with each option selected; same on label | 0 clipped. Longest VI: "Khúc dạo đầu William Tell (phần cuối)" | auto-pw |
| TC-Q20 | AC-FE-05f evidence | EN, VI | open the list (Playwright cannot render native popup in headless) | screenshot of open list per language attached | manual: native popup is OS-drawn, absent from page screenshots; capture with OS screenshot in headed Chrome |
| TC-Q21 | AC-FE-05g | computed styles | font-family starts Be Vietnam Pro; border colour and radius equal the setup text field's; no `#FFD23F` in resting state, yes on focus | auto-pw |
| TC-Q22 | UI state Loading | roster slowed (`openApp` with roster `slow` if the harness offers it, else delayed route) | look at setup while roster loads | select shown with the session pick, interactive | auto-pw (skipped if no slow roster hook, then manual) |
| TC-Q23 | UI state Error | roster unavailable/invalid | open app with roster failing | requirement silent (see Gaps G3); expected as Loading: select shown. Do not mark pass until Virgo/BA answer | manual: expectation ambiguous |
| TC-Q24 | AC-FE-06b/c | grep `src/engine`, `src/app/seed.ts` non-test .ts | search `TRACKS`, `TrackId`, `setTune`, `.tune`; inspect `createGame`, `drawSeed` call sites | 0 hits; no arg derived from `tune` | auto-vitest (seam.test) + manual read of call sites |
| TC-Q25 | AC-FE-06d | `src/app/audio/**` | guard test | no `Math.random`, `crypto`, `Date.now`, engine command incl. `tunes.ts` | auto-vitest |
| TC-Q26 | AC-FE-07a all tracks / NFR-27 | S4602 for each of the other 5 tracks | run to Racing, read C4 start | `tune` equals the picked ID; start latency <= 100 ms for each of the six tracks | auto-pw (parametrised) |
| TC-Q27 | 8.2 Hidden tab, Sound off/on | "William Tell" picked, Racing before final; "Jingle Bells" with sound off | hide tab, show; separately mute, then unmute in Racing | resumes where it paused, no hidden-spell one-shots; muted: nothing audible, log still C4; unmute brings tune back in place (FAQ Q-04) | auto-pw via `setVisibility` and Sound button (state `__audioState.muted`); audibility by ear manual |
| TC-Q28 | 8.2 repeat on long clock / FR-124 | 300 s preset, "Deck the Halls", nobody finishes before final stretch | run; observe C4 and C5 | tune loops from first bar until C5 at about 260 s; no tempo change | manual: 260 s real time; loop equality itself is covered by TC-02 d |
| TC-Q29 | FAQ Q-02 | pick made before audio chunk loads / before the first gesture | throttle audio chunk; pick Jingle Bells; then gesture; run | C4 logs `jingle-bells`; no error; module state starts race-beat then follows pick | auto-pw |
| TC-Q30 | FAQ Q-07 | full race with a tune | grep cue log JSON, `__audioState`, DOM text outside the select for display names | only IDs in log; names only as option text | auto-pw |
| TC-Q31 | FAQ Q-08 | pick, race, Race again | start second race | goes to start line (no setup), second C4 uses the same track | auto-pw |
| TC-Q32 | AC-FE-08 baseline | checkout 267ef30 | measure payload | baseline 3,645 B recorded; head minus baseline <= 8,192 B | auto-pw (head only) + manual baseline check against FE envelope |
| TC-Q33 | AC-FE-09a/b | `git diff --exit-code main -- ...` | run | exit 0 | auto (shell) |
| TC-Q34 | AC-DC-01 | README | the three AC-DC-01 checks; read "Sound" for race music paragraph, six tracks with basis, session-only, 8 to 11 bars on 30 s clock; no performer or recording named | all true | manual read + shell |
| TC-Q35 | AC-FE-07c "Race beat" baseline | S4602 with Race beat | log for same seed | the C1,C3,C5,C6,C7,C11,C12 id/action sequence recorded as the control for TC-07; control must itself equal WI-05 TC-01 sequence | auto-pw |
| TC-Q36 | 8.1 no-race change, forms | Setup with errors | pick a track with invalid names then fix, deal | pick unchanged by validation errors and Deal | auto-pw |

## C. Gaps

- G1. NFR-52 / AC-FE-01c: whether `jingle-bells` uses the 1857 or modern chorus is Q-63 (answered: modern). Then AC-FE-01c has no print for jingle-bells and TC-01 covers three tunes only; the carol and modern Jingle Bells are only checked by comment (TC-Q03) and ear (Task 8.a). Not a test gap QA can close.
- G2. AC-FE-05b "if it fits in both languages" is not measurable as written (what is "fits": no wrap? no overflow?). TC-Q14 records placement and asserts no overlap and no clipping; the placement choice itself has no pass/fail.
- G3. UI state Error and the roster-failing setup screen: Brief §8 says "not applicable", but setup can show roster errors; whether the select is shown, disabled or hidden then is unstated.
- G4. Story 8.1 "No change once the race starts": the select is on setup, which is not visible during a race, so a user cannot attempt it; only `options.set` while locked is testable (TC-Q11). If the select can still be reached (e.g. Back to setup while Ready, locking at Start), behaviour needs stating.
- G5. FR-123 "never on the GO frame": rendering time is not an AC (Q-09 says reported, not gated). No automated check; TC-07 latency only checks C4 start.
- G6. Story 8.2 "no one-shot from the hidden spell plays" has no AC id; covered by TC-Q09 and TC-Q27 only through WI-05 tests.
- G7. AC-FE-02 e: "the duck is 6 +/- 1 dB within 50 ms" and AC-FE-02 d depend on harness fields FE adds in `harness.ts`; their names are unknown, so `music-levels.spec.ts` is a skeleton to align after merge.
- G8. NFR-56 contrast 4.5:1 is for text; the focus ring's own contrast (WCAG 1.4.11, 3:1) is not required, not tested.
- G9. AC-FE-05f "screenshot of the open list" cannot be produced by headless page screenshots; needs headed Chrome and an OS capture (TC-Q20).
- G10. NFR-29/30 phone layouts parked: no case.
- G11. Section 8 gives only `#setup-music` as a selector; no data-testid. Specs use roles, labels and that id.
