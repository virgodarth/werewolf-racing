# Test cases: WI-20261223-02, the Happy New Year theme (v3)

2026-12-24 · QA lane, Part 1 revised to Brief SB-WI-20261223-02-v3 · Requirements version 14 revision 3 (with 3.1 and 3.2) · Design spec revision 2.1 (Chợ Tết, lowered horizon). Every character keeps its own body and clothes and gets the Tết kit; the 15 leaders ride seated on a lân or kiệu, 21 roles get an aura, all 195 get the `celebrate` clip.

**Retired:** v1 TC-03, TC-04, TC-05, TC-Q18, TC-Q19 (AC-FE-04 to 08, AC-FE-10); v2's pending outfit and sheet rows (AC-FE-30, 31, 33, 35). Their IDs are not reused.

**Environment** (ruling G-05): Chrome (`channel: 'chrome'`), production build by `vite preview` at `http://127.0.0.1:4173/`, `--trace=off`. Viewports 1280 × 720 (config default), 1920 × 1080 and 375 × 812 where a case says so. Dates through `openApp(page, { today })` (ruling G-02): `E2E_TODAY` 2026-12-20 by default, 2027-01-10 for the second run. No login. TC-19 step 3 alone needs a dev server (`DEV_URL`).

**Run-ledger rulings applied:**

| Ruling | How the cases use it |
|---|---|
| G-01 | test ids `ny-greeting`, `theme-notice`, `theme-notice-retry`, `scenery-notice` |
| G-02 | `openApp(page, { today })`; QA's `openAt` calls it |
| G-03, G-04 | a re-inserted alert is the re-announcement; one attempt per Try again |
| G-05 | `vite preview` at 4173 |
| G-06, G-08 | AC-FE-11, 19, 51 and the live-site rows are launch evidence (TC-13) |
| V2-G01 | `trace().market = { lion, burstFiredAtMs, still }`, `trace().layers` per setting `{ state: approved \| fallback \| normal, decoded }` |
| V2-N02 | podium sprites carry `data-clip="celebrate\|victory"` |
| V2-N04 | under reduced motion the still switch shows checked and disabled with a note |
| V2-N06 | the scenery notice alone sits under the Theme row |
| V2-N07 | QA sets `LAYER_DIR` to FE/art's staged layers until they are placed |
| Shipped manifests | `index.json` and `bg/index.json` ship as `[]`; a non-JSON answer is a load failure |
| PILOT_FILL dropped | the M1 frame run uses placed kit and mount sets and normal sprites for the rest (TC-13) |
| Tag stability | hide at once on overlap; re-show after 500 ms clear; a nudge holds 500 ms (TC-18) |
| N-16 | banner bottom at or above stage y 160, top 121 or 122 (TC-06) |
| Fence, parts.json, texture memory | art-side checks inside AC-FE-38 and AC-FE-51; no browser case |

**Which cases are not applicable at M1:**

| Rule | n/a at M1 when it applies | Still run at M1 |
|---|---|---|
| Q-212 (a): version 13 not merged by about 27 Dec | greeting chips and line (TC-09, TC-Q17); Setup notices (TC-08, TC-Q06 to Q16, Q22 to Q24, Q36); banner gold border and Top 10 restyle (TC-06's border and ornament checks, TC-Q31's ornament check); tag rule (TC-18 step 3); podium celebrate (TC-07, TC-Q34, Q38, Q39) | lowered horizon, compact panel and moved banner (TC-06's position and fit checks, TC-18 steps 1 and 2), still switch, everything else |
| Q-202 (a): S1 layers not ready by 28 Dec 12:00 | layer-backed checks move to INC-2: TC-02 step 2, TC-04 step 2, TC-05 step 2's lion and firework clause, TC-12 step 3, TC-Q23, TC-Q27 | the fallback-scene cases (TC-Q25, Q26, Q42, Q43) |

The orchestrator states at Part 2 which rule applies; QA reports those cases as `n/a` with the rule's name.

| Run as | Meaning |
|---|---|
| e2e | Drafted Playwright test in `qa/specs/`, moved to `e2e/` in Part 2; titles start with the case ID |
| unit | A Vitest test the FE lane writes; QA runs the AC's command |
| cmd | A shell command from the AC's check, run by QA on the head SHA |
| launch | Launch evidence (rulings G-06, G-08); QA reads the report |
| manual | Run by a person; reason given |

**Test data:** `names(n)` and `LONG_NAME` from `e2e/app-helpers.ts`; harness `arena.html?n=40&seed=7&clock=60&lang=<vi|en>&hold=1&theme=newyear` with `&force=1`, `&still=1`, `&phasestep=1`, `&parts=-<key>`.
- Greeting: "Happy New Year" / "Chúc Mừng Năm Mới".
- Header names S1 to S5: "Chợ Tết", "Chợ hoa", "Bến sông", "Làng quê", "Phố đèn lồng" / "Tết market", "Flower market", "Riverside", "Village fields", "Lantern street".
- Notices: the CR-02 and scenery texts of design spec 2.1.
- Still switch: "Cảnh tĩnh" / "Still scenery".
- Panel: "NƯỚC RÚT" / "FINAL STRETCH" (Normal "Nước rút").
- Stand-in label: "Stand-in: Virgo's reference plate, not shipped" / "Ảnh tạm: ảnh tham khảo của Virgo, không phát hành".
- Colours: `ny.gold` `#F4A93A`, `ny.ivory` `#FFF2D5`.
- Stage positions (design 2.1): panel y 52 to 116; banner top 122 (≤ 122), bottom ≤ 155 (≤ 160 by N-16); Normal banner top 56.

## 1. Brief cases (TC-01 to TC-20)

### TC-01 The date picks New Year and the theme is data
- **Proves:** AC-FE-02, AC-FE-03, AC-FE-40

| # | Step | Expected |
|---|---|---|
| 1 | cmd: AC-FE-02, AC-FE-03, AC-FE-40 checks | exit 0 (8 switches on, `sparkles`, `branches`, `awnings` off, `cutStep` 0 before any gate; no season row; direction A gone) |
| 2 | e2e: 2027-01-10, 2027-02-21, 2026-12-26 | `newyear`, `normal`, `christmas` |

### TC-02 Each setting draws its layers, or the Chợ Tết layers
- **Proves:** AC-FE-41, AC-FE-42

| # | Step | Expected |
|---|---|---|
| 1 | cmd: `layers.test.ts`, `layer-draw.test.ts` | exit 0 |
| 2 | e2e (needs layers): `bg/index.json` → `["s1"]`; harness VI then EN at S1 to S5 | `location-name` reads each A-744 name; `trace().layers.s1.state` `approved`, S2 to S5 `fallback` |

### TC-03 The market moves, the lion dance keeps race time
- **Proves:** AC-FE-43, AC-FE-44, AC-FE-45

| # | Step | Expected |
|---|---|---|
| 1 | cmd: AC-FE-43, 44, 45 checks | exit 0 |
| 2 | e2e: paused clock, 60 s, seeds 1 and 2, elapsed 12 s | `trace().market.lion` equal and non-null |
| 3 | e2e: seed 1 at 5 s | `lion` null |

### TC-04 Fireworks at a dusk finish, no flash hazard
- **Proves:** AC-FE-46

| # | Step | Expected |
|---|---|---|
| 1 | cmd: AC-FE-46's check | exit 0; `flash-v2.md` "windows over 3: 0" with bursts drawn |
| 2 | e2e (needs layers): harness `still=1`, S1 and finish, with and without `parts=-fireworks` | S1 equal; finish differs |

### TC-05 The still switch and reduced motion stop the scenery
- **Proves:** AC-FE-09, AC-FE-47

| # | Step | Expected |
|---|---|---|
| 1 | cmd: AC-FE-09 and AC-FE-47 checks | exit 0 |
| 2 | e2e: harness `force=1`, reduced motion, READY and finish view, two captures 1 s apart | equal, ≥ 8 colours |
| 3 | e2e: harness `force=1&still=1`, motion on | equal |
| 4 | e2e: no still, motion on, S1 | differ |

### TC-06 The race UI is dressed only under New Year
- **Proves:** AC-FE-48 (design 2.1 positions; ruling N-16)

| # | Step | Expected |
|---|---|---|
| 1 | e2e at 1920 × 1080 and 375 × 812, VI and EN, six 40-code-point names; first lead change | `data-ui-ornament` set; banner top ≤ 122 and bottom ≤ 160 stage px, border `2px rgb(244, 169, 58)`, unclipped, full opacity ≤ 400 ms after attach |
| 2 | e2e: FinalStretch | panel top 52, bottom ≤ 116; "NƯỚC RÚT" / "FINAL STRETCH"; corners `aria-hidden`; unclipped |
| 3 | cmd: AC-FE-48's check (`race-ui\|banner-place`) | exit 0 |

### TC-07 Podium runners celebrate
- **Proves:** AC-FE-49

| # | Step | Expected |
|---|---|---|
| 1 | e2e: `index.json` and `celebrate.json` list all 195; strips from the normal files | no `celebrate.webp` before the podium; 1 to 3 after; a podium sprite has `data-clip="celebrate"` |
| 2 | cmd: AC-FE-49's check | exit 0 |

### TC-08 Failures are visible
- **Proves:** AC-FE-14

| # | Step | Expected |
|---|---|---|
| 1 | cmd: AC-FE-14's unit part | exit 0 |
| 2 | e2e: role index 500; S1 mid layer 500 | `theme-notice`, then `scenery-notice` below it; 2 mid-layer requests; names box 85 px; deal reaches READY under `newyear` |

### TC-09 The greeting follows the language
- **Proves:** AC-FE-13

| # | Step | Expected |
|---|---|---|
| 1 | e2e: harness VI at 25% and the finish | "Chúc Mừng Năm Mới" visible and unclipped |
| 2 | cmd: AC-FE-13's check | exit 0 |

### TC-10 Normal and Christmas are untouched
- **Proves:** AC-FE-15, AC-FE-37

| # | Step | Expected |
|---|---|---|
| 1 | cmd: AC-FE-15's check | exit 0 |
| 2 | cmd: AC-FE-37's check | exit 0 (ledger lines = `forge-ledger-lines-v3.txt` (398); no sheet, plate or mockup under `public/` or `src/`) |
| 3 | e2e (TC-Q31) | Normal and Christmas: no ornament, no still switch, "Nước rút", banner top 56px, 0 `bg/` or `anim/` requests |

### TC-11 Neither theme nor animation changes the result
- **Proves:** AC-FE-16. cmd: its check exits 0.

### TC-12 Budgets and loads
- **Proves:** AC-FE-01, AC-FE-17, AC-FE-18

| # | Step | Expected |
|---|---|---|
| 1 | cmd: AC-FE-01, 17, 18 checks | exit 0 |
| 2 | e2e (needs layers): 50 Mbps, pick New Year | every `bg/` and `anim/` request finishes OK within 10 s |

### TC-13 The market holds the frame floor
- **Proves:** AC-FE-11, AC-FE-19, AC-FE-51. **Run as:** launch. QA reads the four perf reports and checks these figures:
  - median ≥ 55 fps and 1% low ≥ 45 fps per seed;
  - total on minus off ≤ 3.8 ms;
  - layer textures ≤ 64 MB, with total GPU textures reported for the gate;
  - 0 decode long tasks;
  - cut steps named.

  The M1 run uses the placed kit and mount sets (PILOT_FILL dropped).

### TC-14 Art tools and staged art
- **Proves:** AC-FE-32, 34, 36, 38, 39, 52, 53, 54, 55, 61

| # | Step | Expected |
|---|---|---|
| 1 | cmd: AC-FE-32 self-tests | exit 0 each |
| 2 | cmd: AC-FE-52 (kit pilot: 8 sets, `--check-unchanged`, `--check-mounts`, `--check-auras`, pilot report) | exit 0 |
| 3 | cmd: AC-FE-53 (15 leaders seated, ≥ 0.75), AC-FE-54 (exactly 21 auras), AC-FE-55 (celebrate ≤ 4,000 B, rows 0 to 7 empty) over pilot and staging | exit 0 |
| 4 | cmd: AC-FE-61 `--check-occlusion` | exit 0; no kit pixel over a face or signature prop |
| 5 | cmd: AC-FE-34 checks per batch; render one `kits.md` row twice and `cmp` | exit 0; byte-identical |
| 6 | cmd: AC-FE-36 placement (`FINAL=1` after kit gate 3) | exit 0; `celebrate.json` = approved celebrate rows |
| 7 | cmd: AC-FE-38 self-tests, AC-FE-39 `--tag-band 0.99` | exit 0 |
| 8 | manual: Virgo's kit, mount, aura, celebrate and background gates | approvals only from Virgo (R-007) |

### TC-15 Gate pack and gate record agree
- **Proves:** AC-FE-12, AC-FE-20

| # | Step | Expected |
|---|---|---|
| 1 | cmd: AC-FE-12's check (or its `FALLBACK=1` form under Q-202 (a)) | ≥ 20 stills and 11 captures (≥ 10 and 3 on the fallback) |
| 2 | cmd: AC-FE-20's check | exit 0 |

### TC-16 The whole suite and the documents
- **Proves:** AC-FE-21, AC-DC-01, AC-DC-02. cmd: each check exits 0.

### TC-17 New Year colours keep tags readable
- **Proves:** AC-FE-50. cmd: `journey-contrast.test.ts` exits 0.

### TC-18 The lowered horizon and the tag rule
- **Proves:** AC-FE-56, AC-FE-57

| # | Step | Expected |
|---|---|---|
| 1 | cmd: AC-FE-56's check | exit 0: track top 272, feet 325 to 920 in 5 bands × 16 depths, Normal and Christmas unchanged, fairness logs equal |
| 2 | cmd: read `$D/perf/pack-overlap.md` | both themes' shares per seed; the 90%-of-Normal target met or the miss named for the kit pilot gate (Q-210) |
| 3 | e2e: harness 200 runners, seeds 1 to 3, leader ≥ 10%, 120 frames | 0 frames with two visible `name-tag`s overlapping, except a leader and followed pair |
| 4 | cmd: AC-FE-57's check | exit 0 (nudge and re-show timing, visible-tag share ≥ Normal's) |

### TC-19 The plate is a dev-only stand-in
- **Proves:** AC-FE-58, AC-FE-59

| # | Step | Expected |
|---|---|---|
| 1 | cmd: AC-FE-58, AC-FE-59 checks | exit 0; `grep -rl virgo-tet dist` finds nothing |
| 2 | e2e: production build, app and harness under New Year, no layers placed | 0 requests to `virgo-tet` or `/docs/`; no stand-in label |
| 3 | e2e on a dev server (`DEV_URL`) | the stand-in label shows (VI) |

### TC-20 Runners do not repeat roles
- **Proves:** AC-FE-60

| # | Step | Expected |
|---|---|---|
| 1 | cmd: AC-FE-60's check | exit 0 |
| 2 | e2e: harness `n=200`, New Year, seeds 1 to 3, `roles()` | 200 dealt, ≥ 195 distinct, none more than 2 |

## 2. Added cases

| ID | Proves | Run as | Steps and data | Expected |
|---|---|---|---|---|
| TC-Q01 | AC-FE-03 | e2e | 2026-11-30, 12-01, 12-26, 12-27, 2027-01-01, 02-20, 02-21 at 00:00:30 and 23:59:30 | normal, christmas, christmas, newyear, newyear, newyear, normal |
| TC-Q02 | AC-FE-03 | e2e | `Asia/Ho_Chi_Minh` 27 Dec 00:30, 26 Dec 23:30; `America/Los_Angeles` 20 Feb 23:30 | newyear, christmas, newyear |
| TC-Q03 | AC-FE-03 · A-622 | e2e | open 26 Dec 23:59:50, clock past midnight, back to Setup | christmas |
| TC-Q04 | AC-FE-03 · R-016 | e2e | pick New Year on 12-20, reload | christmas; nothing stored or sent |
| TC-Q05 | AC-FE-02 | e2e | EN at 1280 and 1920 | "Normal", "Christmas", "Happy New Year"; unclipped |
| TC-Q06 | AC-FE-14 | e2e | role index 404; VI, EN | notice text, button, under Theme row, box 110, 2 requests ≥ 1.9 s apart |
| TC-Q07 | AC-FE-14 | e2e | index aborts | notice; 2 requests |
| TC-Q08 | AC-FE-14 | e2e | `{}`, `[1, 2]`, `["V001", null]`, `not json` | notice each |
| TC-Q09 | AC-FE-14 | e2e | index `[]` | no notice; 1 request; only `sprites/` |
| TC-Q10 | AC-FE-14 | e2e | 500 then valid | notice never inserted |
| TC-Q11 | AC-FE-14 · G-03, G-04 | e2e | Try again held, pressed twice, released as 500 | busy label, `aria-disabled`, focusable; no extra request; button returns; no extra retry; alert re-inserted |
| TC-Q12 | AC-FE-14 | e2e | Enter on Try again, index OK | notice gone; `#setup-theme` focused |
| TC-Q13 | AC-FE-14 · FAQ Q-02 | e2e | pick Christmas; pick Normal with both notices; pick inside the retry window | notices gone; Normal makes no index, `bg/` or `anim/` request; stale answer dropped |
| TC-Q14 | AC-FE-14 | e2e | Christmas index 500; then Normal | CR-02 under Christmas, no scenery notice; none under Normal |
| TC-Q15 | AC-FE-14 · FR-174 | e2e | CR-02 notice, deal 12 | READY; no theme strips |
| TC-Q16 | AC-FE-14 · R-010 | e2e | both notices at 1920 and 375, VI and EN | unclipped; button ≥ 44 px; Deal in view; Tab reaches Try again |
| TC-Q17 | AC-FE-13 · FR-224 | e2e | Setup, Podium, Results; Normal; Christmas; index failing | `ny-greeting` at right 1248, `rgb(255, 242, 213)`; none under Normal; shown with the index failing |
| TC-Q20 | AC-FE-02 · R-002 | e2e | Setup under New Year | no "official" except the credit's "unofficial" |
| TC-Q21 | AC-FE-16 · BR-42 | manual | - | no input reaches the race; TC-11 proves no effect |
| TC-Q22 | AC-FE-14 · V2-N06 | e2e | `bg/index.json` 500, VI and EN | scenery notice alone under the Theme row, `role="alert"`, no button, box 130, 2 requests |
| TC-Q23 | AC-FE-14, 41 | e2e (needs layers) | S1 `anchors.json`, an S1 far layer, the crowd sheet 500 | requested twice; scenery notice; Deal works |
| TC-Q24 | AC-FE-14, 15 | e2e | `bg/index.json` 500; Christmas, then Normal | no scenery notice; no `bg/` or `anim/` request |
| TC-Q25 | AC-FE-42, 46 · FR-267 | e2e | `bg/index.json` 500; `still=1` | not blank; differs from Normal at S1; no fireworks at the finish |
| TC-Q26 | AC-FE-42 · A-780 | e2e | fallback, S5, VI and EN | "Phố đèn lồng" / "Lantern street" |
| TC-Q27 | AC-FE-02, 43 · A-777 | e2e (needs layers) | `still=1` with and without `force=1` at S1 | differ |
| TC-Q28 | AC-FE-46 | e2e | in TC-04 step 2 | - |
| TC-Q29 | AC-FE-47 · A-793 | e2e | Setup, start line, press, EN, race, Podium, Race again, reload | `role="switch"` between Stop race and VI; `aria-checked` false → true; ≥ 44 px; clock keeps running; held after Race again; nothing stored; false after reload |
| TC-Q31 | AC-FE-15, 48 | e2e | in TC-10 step 3 | - |
| TC-Q32 | AC-FE-48 · FR-280 | e2e | reduced motion, first lead change | banner at rest within 50 ms; 0 animations |
| TC-Q33 | AC-FE-45 · FAQ Q-06 | e2e | harness 12 names, 30 s; first finish; end; Race again | `burstFiredAtMs` set once; unchanged to the end; null after Race again |
| TC-Q34 | AC-FE-49 · A-783 | e2e | `celebrate.webp` 500 | `data-clip="victory"`, none `celebrate` |
| TC-Q35 | AC-FE-41 · FAQ Q-02 | e2e | New Year, pick Normal at once, deal | no `bg/` or `anim/` after the pick; scene `normal`; no page error |
| TC-Q36 | AC-FE-14 | e2e | `bg/index.json` held | no spinner, no `aria-busy`, no notice; Deal works |
| TC-Q37 | AC-FE-47 · FAQ Q-04 | e2e | app with `?force=1&still=1&phasestep=1` | switch `aria-checked="false"` |
| TC-Q38 | AC-FE-49 | e2e | `celebrate.json` 404, not JSON, `[]` | no `celebrate.webp`; victory plays; no alert |
| TC-Q39 | AC-FE-49 · NFR-136 | e2e | Normal and Christmas podiums | no `celebrate.json` or `celebrate.webp` request |
| TC-Q40 | AC-FE-47 · V2-N04 | e2e | reduced motion, start line | switch `aria-checked="true"`, `aria-disabled="true"`, a note by `aria-describedby` or `title` |
| TC-Q42 | AC-FE-42 · A-830 | e2e | `bg/index.json` 500, `anim/lion*` 404, paused clock 12 s | `layers.s1.state` `normal`; `market.lion` null |
| TC-Q43 | AC-FE-41, 14 · shipped `[]` ruling | e2e | no routing, New Year | no notice in 4 s; no theme strips; `layers.s1.state` `normal` |

Not used: TC-Q18, TC-Q19, TC-Q30, TC-Q41.

## 3. Coverage per AC

| AC | Cases | AC | Cases |
|---|---|---|---|
| AC-FE-01 | TC-12 | AC-FE-40 | TC-01 |
| AC-FE-02 | TC-01, Q05, Q20, Q27 | AC-FE-41 | TC-02, Q23, Q35, Q43 |
| AC-FE-03 | TC-01, Q01 to Q04 | AC-FE-42 | TC-02, Q25, Q26, Q42 |
| AC-FE-09 | TC-05 | AC-FE-43 | TC-03, Q27 |
| AC-FE-11 | TC-13 (launch) | AC-FE-44 | TC-03 |
| AC-FE-12 | TC-15 | AC-FE-45 | TC-03, Q33 |
| AC-FE-13 | TC-09, Q17 | AC-FE-46 | TC-04, Q25, Q28 |
| AC-FE-14 | TC-08, Q06 to Q16, Q22 to Q24, Q36, Q43 (17) | AC-FE-47 | TC-05, Q29, Q37, Q40 |
| AC-FE-15 | TC-10, Q24, Q31 | AC-FE-48 | TC-06, Q31, Q32 |
| AC-FE-16 | TC-11, Q21 | AC-FE-49 | TC-07, Q34, Q38, Q39 |
| AC-FE-17 | TC-12 | AC-FE-50 | TC-17 |
| AC-FE-18 | TC-12 | AC-FE-51 | TC-13 (launch) |
| AC-FE-19 | TC-13 (launch) | AC-FE-52 | TC-14 |
| AC-FE-20 | TC-15 | AC-FE-53 | TC-14 |
| AC-FE-21 | TC-16 | AC-FE-54 | TC-14 |
| AC-FE-32 | TC-14 | AC-FE-55 | TC-14 |
| AC-FE-34 | TC-14 | AC-FE-56 | TC-18 |
| AC-FE-36 | TC-14 | AC-FE-57 | TC-18 |
| AC-FE-37 | TC-10 | AC-FE-58 | TC-19 |
| AC-FE-38 | TC-14 | AC-FE-59 | TC-19 |
| AC-FE-39 | TC-14 | AC-FE-60 | TC-20 |
| AC-DC-01 | TC-16 | AC-FE-61 | TC-14 |
| AC-DC-02 | TC-16 | | |

## 4. Gaps (v3)

| # | Gap | Effect |
|---|---|---|
| V3-G01 | How the leader's and the followed runner's tags are marked in the DOM is not named; the tag rule exempts that pair | TC-18 step 3 exempts a pair only when both carry `data-leader` or `data-followed`; with other markers it reports false overlaps |
| V3-G02 | The harness `race().positions` scale (course fraction or px) is not stated; TC-18 waits for the leader at 10% | TC-18 step 3 reads it as a fraction |
| V3-G03 | AC-FE-47 says the switch is 44 px high; design spec 2.1 says "the top bar's button size, at least 24 px" | TC-Q29 asserts ≥ 44 px (the AC); which governs? |
| V3-G04 | The reduced-motion note's wording (ruling V2-N04) is not given in either language | TC-Q40 checks only that a note exists |
| V3-G05 | FE's `openApp(page, { today })` (feat/WI-20261223-02-code) pins local noon of a day only, by replacing `Date` in an init script, so a time of day cannot be set and `page.clock` cannot move it | TC-Q01's 00:00:30 and 23:59:30 edges, TC-Q02 (time zones near midnight) and TC-Q03 (across midnight) cannot run as written; proposal: `today` also takes `YYYY-MM-DDTHH:MM:SS` and the pin follows `page.clock`. Until then TC-Q01 runs at noon and Q02, Q03 are reported not run |
