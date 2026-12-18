# Test cases: WI-20261211-01 (SB-WI-20261211-01-v3)

Part 1, drafted from the Brief and requirements-delta (Stories 7.1 to 7.6, Tasks 7.a and 7.b), before any build exists. Targets: production build by `vite preview`, Chrome at 1280x720 and 1920x1080, vi and en. Phones are out of scope (D-01, NG-21).

Legend. **Auto** = Playwright spec in `specs/` (or vitest where the AC names vitest, run by the QA lane as a check, not drafted here). **Manual** = executed by hand with evidence. Hooks: existing `data-testid`s of the built app (`arena-status`, `name-tag`, `find-input`, `find-option`, `find-result`, `find-live`, `follow-leader`, `strip-pin`, `leaderboard-row`, `band`, `race-clock`, `arena-stage`, `winner-card`, `results-row`) and `window.__arenaTest.trace()`. Brief section 8 names no new test IDs, so every ID marked `NEW?` is an assumption (see Gaps G-1).

Common data. Seeds 1 to 10 (TC-03: 1 to 10; `FAIR=100`: 1 to 100); 200 runners named `Người chơi {n}`; short races use `clock=30`, long `clock=60`. URL form: `arena.html?seed=S&clock=C&lang=vi|en&names=a|b|...`; harness params `scenery=0`, `log=1`, `freeze=1`, `rolelines=0`, `find=5`.

## A. Brief cases

| TC | AC / story | Preconditions and data | Steps | Expected | Mode |
|---|---|---|---|---|---|
| TC-01 | AC-FE-01 / 7.1, Q-46 | 20 seeds, 200 runners, 30 s preset, fixed nowMs steps | Step engine; read `snapshot().crossedAtMs` each step; compare to merge-base hashes; write into returned array | One entry per lane, null until crossing; equals `rankings[].crossedAtMs` at FINISHED; position hashes, places, drawCounts equal merge base; writes change nothing; runtime exports only `createGame`, `validateRegistry` | Auto: vitest `game.test.ts`, `boundary.test.ts` (run as check) |
| TC-02 | AC-FE-02 / 7.1 | Seed fixed, leader 41%, runner 148 at 38% (found by trace scan, see spec) | Select 148 via find; sample plan during the pan; read header | Plan passes S2-to-S3 blend into S2; header "Cánh đồng lúa" once `view.center` < 39.5%; 1,000 views give equal plans | Auto: vitest `journey.test.ts` + `journey-scenery.spec.ts` |
| TC-03 | AC-FE-03 / BR-15 | 10 seeds, 200 runners, 30 s, `log=1&freeze=1`, `page.clock` | Run 4 ways: scenery on/off x reduced motion on/off; collect call-and-hash log | 4 logs identical per seed; `FAIR=100` same over 100 seeds; guard test finds no forbidden tokens or engine imports | Auto: `journey-fairness.spec.ts`, vitest `journey-guard.test.ts` |
| TC-04 | AC-FE-04 / Task 7.a | Reference Mac, headed Chrome, nothing else running | `node spike/measure-7a.mjs` (12 races) | Report has per-race median, 1% low, peak texture, tag collisions, key-tag visibility; `NFR-40: PASS|FAIL`; gz JS delta; 0 images; NFR-48 halfway line with Virgo's name or NOT RUN | Manual: depends on Mac and Virgo; QA checks the report and greps |
| TC-05 | AC-FE-05, 07 / 7.1, 7.3 | Camera centre 5, 30, 50, 70, 95% (drive by following a runner at that position, or `?pos=` if the harness offers it: G-3) | Read header label and plan setting | S1..S5 and the label pairs of the Brief table, both languages | Auto: `journey-chrome.spec.ts` (label), `journey-scenery.spec.ts` |
| TC-06 | AC-FE-05 / 7.1 | Window holds 0%, 50%, 100% | Screenshot each; check chips; list files under `public/` vs merge base | Start arch + "XUẤT PHÁT"/"START" chip; bridge + "50%" banner; finish arch + "ĐÍCH"/"FINISH"; nothing new below the fence; no file added to `public/` | Auto: `journey-scenery.spec.ts` (chips, git diff); pixel check below fence is Manual (screenshot review) |
| TC-07 | AC-FE-06 / 7.1 | (a) finish race, leader followed; (b) clock runs out, none across; (c) stopped race; (d) reduced motion | Watch `confetti-piece`/canvas confetti from first `winner.method==='finish'` snapshot until Verification | Confetti only in (a); layers, details still and no confetti in (d) | Auto: `journey-scenery.spec.ts -g "confetti\|reduced"` |
| TC-08 | AC-FE-08, 13 / 7.2 | Leader 169, followed 148 (found by trace) | Inspect tags, ring, pointer, hidden text; then follow the leader; 3 seeded 60 s races at 1920x1080 sampling every frame | Per Brief; combined tag when same; no overlapping visible tags, key tags visible 100% of RACING frames, at most 50 tags | Auto: `journey-tags.spec.ts` |
| TC-09 | AC-FE-09 / 7.3 | Leader and followed both at 15% | Read bar labels, bounding boxes, bar `aria` name | Crown label above, triangle label below, opposite sides, unclipped; bridge at 50%, flag at 100%; name includes "Nửa đường 50%" and "Đích 100%" | Auto: `journey-chrome.spec.ts -g bar` |
| TC-10 | AC-FE-10 / 7.4 | 200 runners, runner 148 "Lan Anh" | Type each query of the Brief outline | Results as outline (148 first for the four number forms; "lan a" includes 148; "201" names or none) | Auto: `arena-find.spec.ts` (extended) |
| TC-11 | AC-FE-10 / 7.4 | RACING with several matches; start line | Read rows, status line | Row: sprite/placeholder, name, "Người chạy {n} · Hạng {r}"; no rank on start line; 0 matches shows `Không tìm thấy “{q}”` | Auto: `arena-find.spec.ts` |
| TC-12 | AC-FE-11, 13 / 7.5 | RACING following leader, seed fixed | Select 148; measure pan; wait 30 s; press "Theo dõi dẫn đầu"; run same seed twice | Per Brief: next-frame marks, pan <= 400 ms, 148 at 35% to 45%, button not pressed, still followed after 30 s and through Finishing; pressed follows first place; same places and times | Auto: `journey-follow.spec.ts` |
| TC-13 | AC-FE-12 / 7.5 | 148 followed; (a) crosses; (b) time ends first; (c) 148 gets a place by random pick | Read follow status and Final results | Within 100 ms "Về đích thứ {k} · {t} giây"; persists to Verification; equals Final results time; DNF and "Hạng {p} · Chọn ngẫu nhiên" strings | Auto: `journey-follow.spec.ts -g finish` |
| TC-14 | AC-FE-14 / 7.3 | Both sizes, both languages, start line to Finishing, five settings | Audit new text: clipping, font size, contrast; layout fractions | 0 clipped; numbers and bar labels >= 12 px, header label >= 18 px; contrast pairs; race area >= 75%, band <= 10% | Auto: `journey-chrome.spec.ts`, `race-layout.spec.ts`; contrast by vitest |
| TC-15 | AC-FE-15 / Task 7.b | Reference Mac | `FAIR=100` fairness; `measure-7a.mjs --full`; package diff; install/typecheck/test/build/e2e | Per Brief command chain exits 0, `NFR-40: PASS`, gz JS <= 40 KB, lockfile unchanged | Manual (Mac, Virgo) plus Auto `journey-budget.spec.ts` |
| TC-16 | AC-DC-01, 02 | Merged build | `doc_audit.py`; grep heading; official/unofficial count; numstat on design spec | Heading present; counts equal; 0 deleted lines | Manual: shell checks, results recorded as a case |
| TC-17 | AC-FE-16, 03 / 7.6 | Vietnamese; "Lan" dealt "Sói Khổng Lồ"; a role with name_vi > 22 code points | Read tag lines, accessible text, switch language, compare logs with `rolelines=0` | Per Brief | Auto: `journey-tags.spec.ts -g role`, `journey-fairness.spec.ts` |
| TC-18 | AC-FE-17, 15 / 7.6 | Dense frame: seed 20261210, 60 s, 1920x1080, S2 pack at 30%, longest roles first | Count tags, overlaps, ladder; contrast; fps from 7.b | 0 overlaps, >= 48 of 50 shown; key tags two-line; ladder order; contrast; median >= 108, 1% low >= 86 | Auto: `journey-tags.spec.ts` (layout); fps Manual (TC-15 run) |

## B. Added cases (TC-Q)

| TC | AC / story | Case (data, steps) | Expected | Mode |
|---|---|---|---|---|
| TC-Q01 | AC-FE-01 a, b | Read `crossedAtMs` before any race and right after `startRace` | `[]` before a race, then 200 nulls; mutating the array does not change the next call | Auto: vitest |
| TC-Q02 | AC-FE-02 c, d | Move centre 41% back to 38%, then 39.6 to 39.4 to 39.6 | Passes back through the S2-S3 blend; label flips only after > 0.5% past a boundary in the direction of travel (no flicker at the edge) | Auto: vitest + `journey-scenery.spec.ts` |
| TC-Q03 | AC-FE-02 e, AC-FE-05 a | Pan during a span ease; read fence vs layer offsets | Layers world-fixed; fence parallax 1.0; blend edge hash-dithered, next setting enters from right | Auto: vitest; dither look Manual (screenshot) |
| TC-Q04 | AC-FE-05 d | Open "Nước rút" panel, ranked list, banner, winner card while a landmark chip is in window | Landmark chip not shown under each panel | Auto: `journey-scenery.spec.ts` |
| TC-Q05 | AC-FE-06 a | Strip-layer ambient anchors per 300 scenery px, max 2 in view, placement same on two runs, phase differs by wall clock | <= 2 instances; same positions; wolf visible 2 s of 8 s | Auto: vitest `ambient.test.ts` |
| TC-Q06 | AC-FE-06 b | Winner by random pick; stopped race; no crossing | No confetti in any; confetti stays at arch (world position) when a far-behind runner is followed | Auto: `journey-scenery.spec.ts` |
| TC-Q07 | AC-FE-06 c | `emulateMedia reducedMotion=reduce`: scroll values, track step, pans, S4 leaves | Layers still; track steps by 64 px; pans cut; leaves drawn still (not hidden); label and blends still follow | Auto: `journey-scenery.spec.ts`; visual Manual |
| TC-Q08 | AC-FE-07 a, b | Read header label from start line to Finishing; on Verification, Podium, Results, Rules, Setup | Present with hidden prefix "Vị trí:"/"Location:", >= 18 px, no live region; absent elsewhere | Auto: `journey-chrome.spec.ts -g label` |
| TC-Q09 | AC-FE-07 c | All label keys in both languages (strings test) | Keys exist; missing key fails typecheck | Auto: vitest + `pnpm typecheck` |
| TC-Q10 | AC-FE-08 a, b | Number = lane + 1 for lanes 0, 9, 199; leader scale 0.5x, followed found runner that leads 1.0x | Numbers 1, 10, 200; no number in rank, row or place; scales as stated | Auto: `journey-tags.spec.ts` |
| TC-Q11 | AC-FE-08 d, f, g | Followed runner leads | One tag with both icons, number, name; no second tag or bar label; hidden text "Dẫn đầu: người chạy {n}, {p}%" / "Đang theo dõi {n}"; triangle, ring, pointer present (3 non-colour cues); crown + rank 1 (2 cues) | Auto: `journey-tags.spec.ts -g marks` |
| TC-Q12 | AC-FE-08 c | Followed runner's tag above head | Pointer still reaches the figure | Auto + screenshot check |
| TC-Q13 | AC-FE-09 a to c | Leader at 0% and 100%, adjacent leader and followed, combined | At ends both labels on side with room; combined label "crown triangle n · p%" above, none below; not over participant count | Auto: `journey-chrome.spec.ts -g bar` |
| TC-Q14 | AC-FE-10 a | "0", "007", "Runner  7" (two spaces), "RUNNER 7", " 7 ", "201", a runner named "148" | 0: none by number; "007" and spaced forms = runner 7; "201" names/none; runner 148 and the one named "148" both listed, number first; <= 10 rows | Auto: `arena-find.spec.ts` |
| TC-Q15 | AC-FE-10 c, d | Names `<img src=x onerror=...>` and `<b>x</b>` in rows and tags | Rendered as text; no element injected; `listbox`/`option` roles; each row height >= 44 px | Auto: `arena-find.spec.ts` |
| TC-Q16 | AC-FE-10 b | 48 px frame-0 sprite or faction placeholder in the row | Present; no role shown | Auto + Manual look |
| TC-Q17 | AC-FE-11 b, d | Race again, New race, new race from Setup after following 148 | Follow resets to leader; label to S1; confetti stops | Auto: `journey-follow.spec.ts` |
| TC-Q18 | AC-FE-11 a (Q-03) | Select 148, then 60 ms later select 77 during strip wait | Marks on 77 at once; pan targets 77 | Auto: `journey-follow.spec.ts` |
| TC-Q19 | AC-FE-11 c | Lead changes while following leader; with reduced motion | Crown moves same frame; pan (cut under reduced motion); "Theo dõi dẫn đầu" shown pressed | Auto: `journey-follow.spec.ts` |
| TC-Q20 | AC-FE-11 e | Two runs of one seed, one with selections at set times | Same places and crossing times; no engine command from selection (log) | Auto: `journey-fairness.spec.ts` |
| TC-Q21 | AC-FE-11 d (Q-04) | Followed runner has crossed, race continues | Camera holds at line; finish text shown; leader button pressed to watch pack | Auto: `journey-follow.spec.ts` |
| TC-Q22 | AC-FE-12 a, d | English ordinals k = 1, 2, 3, 4, 11, 12, 13, 21, 22 (unit); comma decimals vi, point en; tie on time resolves by lane | "1st 2nd 3rd 4th 11th 12th 13th 21st 22nd"; "52,40 giây" vs "52.40 s"; polite live region, announced once per change | Auto: vitest `follow-status.test.ts` + spec |
| TC-Q23 | AC-FE-12 e | Compare status time with Final results row for 5 runners | Equal text | Auto: `journey-follow.spec.ts -g finish` |
| TC-Q24 | AC-FE-12 c (Q-12) | Follow-leader mode finish | Status opens with triangle and number (14f) | Auto |
| TC-Q25 | NFR (Q-17) | 1 and 2 runners | Journey, marks work; combined tag with 1 runner; no console errors | Auto: `journey-tags.spec.ts` |
| TC-Q26 | AC-FE-13 c, e | Followed found runner via search at 3 seeds | Every pan <= 400 ms; centre 35 to 45% in >= 95% of frames from 2 s after GO to within 10% of finish; mean visible tags reported | Auto: `journey-tags.spec.ts` |
| TC-Q27 | AC-FE-14 a | Contrast table computed from tokens: text >= 4.5, marks >= 3 against all `scene.*`, "50%" chip >= 4.5 | Pass; scenery bridge not gated | Auto: vitest `journey-contrast.test.ts` |
| TC-Q28 | AC-FE-16 b | Roles of 21, 22, 23 code points; NFC vs NFD input; trailing space at cut; 18 cap fallback | 22 kept exactly; 23 cut to 22 + "…", trailing spaces trimmed before "…" | Auto: vitest `tags.test.ts` |
| TC-Q29 | AC-FE-16 c, d | Switch language in RACING | Role lines in new language from the second frame; names unchanged; role line `lang` = UI language, name `lang="vi"`; accessible text "{name}, {role}" after key-tag prefixes | Auto: `journey-tags.spec.ts -g role` |
| TC-Q30 | AC-FE-16 e | Find list and ranked list | No role in either | Auto |
| TC-Q31 | AC-FE-16 f (R-002) | All 195 registry names in both languages; rendered tags | None contains "official" or "chính thức" (case-insensitive); seam.test.ts passes | Auto: vitest + spec |
| TC-Q32 | AC-FE-16 g | Role in Reveal card vs role line, same participant, on start line, START_COUNTDOWN, RACING, FinalStretch, Finishing, both languages | Same `roleId` and language | Auto: `journey-tags.spec.ts -g role` |
| TC-Q33 | AC-FE-17 a (A-426, A-427) | Before GO: first 10 names + followed; from GO: key tags and top 10; rank move across rank 10 repeatedly | Coverage as stated; a role line shows or hides at most once per 2,000 ms per tag; first change immediate | Auto: `journey-tags.spec.ts` with `page.clock` |
| TC-Q34 | AC-FE-17 b, c | Crowded plain tag | Drops role line, then 12 px small size (no role line), then hides; key tags never hide; heights 41 / 27 px at 1080p | Auto: vitest `tags.test.ts` + spec |
| TC-Q35 | AC-FE-17 d | If 22 cap misses the dense frame, set 18 and rerun; if 18 misses | Record the cap; NEEDS-DECISION if 18 fails | Auto: `journey-tags.spec.ts` |
| TC-Q36 | AC-FE-17 e | 3 seeded races: visible tag mean vs Task 6.a option D; share of tags with role line | >= 85%; reported | Manual: baseline number comes from the 7.b report |
| TC-Q37 | AC-FE-17 f | Role text #C9C3EE on 92% plate, plate on gold | >= 4.5:1; every role line >= 12 px, 0 clipped other than "…" at both sizes, both languages | Auto: vitest + `journey-chrome.spec.ts` |
| TC-Q38 | AC-FE-03 b | Source guard over journey, ambient, scenery, scenery-draw, tags, overlay, arena | No forbidden tokens or engine imports | Auto: vitest `journey-guard.test.ts` |
| TC-Q39 | AC-FE-15 b | `package.json`, `pnpm-lock.yaml`, `public/` unchanged; gz JS delta | Diff empty; <= 40 KB | Auto: `journey-budget.spec.ts` |
| TC-Q40 | Q-16 | Hide tab mid-race, return | Race catches up as built; confetti only if a finish winner exists | Manual: tab visibility is unreliable to drive headless |
| TC-Q41 | Sound (WI-05) | Race with sound on vs off | No cue reads find, follow or leader; audio seam tests pass | Auto: existing `audio-*.spec.ts` rerun |

## Gaps

- G-1. Brief section 8 names no new `data-testid`s (follow status, header label, bar, tag icons, role line, confetti, landmark chips). Specs use `NEW?` IDs: `header-location`, `follow-status`, `bar` (aria role `img`), `tag-role`, `tag-icon-crown`, `tag-icon-triangle`, `tag-pointer`, `ground-ring`, `landmark-chip`. Need the FE lane to confirm or rename.
- G-2. `log=1` output channel is unnamed. Specs assume `window.__arenaTest.log()` returning `{calls, hashes}`.
- G-3. No way is named to put the camera at a given % (TC-05) or to find "runner 148 at 38% while leader at 41%" (TC-02) deterministically. Specs search the seed's trace; the FE lane should expose a position hook or fix the seed.
- G-4. NFR-48 viewer tests, fps (DRV-02, TC-15, TC-18 last clause) and `NFR-40` need the reference Mac and Virgo; QA can only check the reports.
- G-5. AC-FE-17 e's baseline (Task 6.a option D mean) is in the 7.b report only; no number exists now.
- G-6. AC-FE-04 e: Virgo's go (Q-56) is outside QA; AC-FE-15 e depends on `NFR-40: PASS`.
- G-7. Ambiguous: AC-FE-11 a "250 ms after the selection" vs "when its strip is ready": test takes the later start bound but ends <= 400 ms from the actual pan start, read from trace. Needs a pan-start field in `trace()`.
- G-8. Ambiguous: AC-FE-13 d "within 10% of the finish" for the DNF case; assumed frames up to the followed runner's crossing or race end.
- G-9. The Brief's TC-16 text says README and design spec; AC-DC-01 says doc_audit from `<technical-writer-agent>` whose path is not given; QA will locate it in Part 2.
- G-10. No test exists for the hidden "Vị trí:" prefix in English beyond "Location:" (assumed from AC-FE-07 a).
- G-11. A-426 hold uses wall clock; assumed testable with `page.clock`, but the arena may use `performance.now()`; confirm the clock source.
