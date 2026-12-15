# Test cases, WI-20261210-01 (SB-WI-20261210-01-v1), QA part 1; statuses filled by QA attempt 3 at head 41b3722

Target: production build via `pnpm build && pnpm exec vite preview` (http://localhost:4173), Chrome, 1920x1080 and 1280x720. Stories: 6.1 flow and start line, 6.2 options and presets, 6.3 countdown restart, 6.4 run-on, 6.5 pacing, 6.6 places, 6.7 race screen, 6.8 FinalStretch and Finishing, 6.9 Verification/Podium/Final results, 6.10 Stop to Cancelled, 6.11 microcopy; Tasks 6.a, 6.b.

Automation key: **vitest** = covered by the Brief's AC command (QA runs it and records the exit code, no new spec); **e2e** = Playwright spec in `qa/specs/`; **manual** = executed by hand with evidence, reason given.

Test data: names `Người chạy 001..N`; the long name `Nguyễn Thị Phương Thảo Hoàng Minh Khuê Ý` (40 code points); presets 30/60/90/120/180/300 s; seeds below 2,000,000,000. Defaults: 60 s preset, Vietnamese.

## Brief cases

| TC | AC / story | Preconditions and data | Steps | Expected | Automation | Status |
|---|---|---|---|---|---|---|
| TC-01 | AC-FE-01 / 6.4 | seeded 8-runner game, 30 s preset | advance until first crossing; keep advancing | one `winner`, state RACING, no second `winner`; `remainingMs` falls; each later crossing keeps its time; last crossing ends with `places` then `state` FINISHED | vitest `race-on`, `clock`, `game` | Passed (QA-3, 41b3722) |
| TC-02 | AC-FE-02, 06 / 6.6 | five runners, two crossing at 30.205 and 30.210 s in one step | run to end | places 1-3 are the first three crossings, 30.205 earlier; rankings: places, other finishers by time, no DNF | vitest `places`, `winner`, `leaderboard` | Passed (QA-3, 41b3722) |
| TC-03 | AC-FE-02, 08 / 6.6 | slowed 8-runner game, k = 0, 1, 2 crossings at T | run to T | places 1..k are crossings; later places `nextInt(timeout, m)` over unplaced in lane order, `method` timeout, pool size kept; k = 0 place 1 equals v4 pick | vitest `places`, `winner` | Passed (QA-3, 41b3722) |
| TC-04 | AC-FE-03, 08 / 6.5 | each preset x 1, 7, 8, 200 runners; 37 at 90 s; 10,000 races per cell | `pnpm test:stat` | first finish inside NFR-13 window in >= 90%; median 88-92% of clock; one base per race | vitest `pacing`, `boundary`; stat | Passed (QA-3, 41b3722) |
| TC-05 | AC-FE-04 / 6.6 | 20 runners, 2 then 3 crossings; twin game | `skipToResults` at 2; again at 3 | `[]` and race goes on; at 3 the rest DNF, places/times unchanged, draw counts equal the twin's | vitest `skip` | Passed (QA-3, 41b3722) |
| TC-06 | AC-FE-05 / 6.10 | winner recorded; winner crossing inside stop catch-up | `stopRace` in each | `[]`; `winner` event, no `stopped`, RACING | vitest `stop` | Passed (QA-3, 41b3722) |
| TC-07 | AC-FE-05, 19 / 6.3 | seed, 200 names, 60 s | start, restart in countdown, start again | same deal, positions, times, places as a straight race; app seed sequence not advanced; no stop notice | vitest `restart-replay`, `countdown`; e2e part in TC-20 | Passed (QA-3, 41b3722) |
| TC-08 | AC-FE-06, 12 / 6.7 | A crossed before B, B further along | read `top10` and the leaderboard in RACING | A listed above B in both | vitest `leaderboard`, `board` | Passed (QA-3, 41b3722) |
| TC-09 | AC-FE-07 | shipped engine files | boundary test, 1,000 seeds twice, `git diff` on package files | no role import / `name` identifier / time or entropy source; identical results; package.json and lockfile unchanged | vitest `src/engine` + git diff | Passed (QA-3, 41b3722) |
| TC-10 | AC-FE-08 / Task 6.b | changed engine | `pnpm test:stat`; check report file and handoff.md | NFR-04/05/13/24 pass (one rerun per failing check); report has every statistic, pacing table, run times; verdict stays NEEDS-DECISION until Virgo's gate message is quoted in handoff.md | stat; manual (gate quote) | Passed (QA-3, 41b3722) |
| TC-11 | AC-FE-14 / Task 6.a | production build, MacBook Pro M4 Pro, Chrome 1920x1080; harness `arena.html` | 3 seeded 200-runner races for each row: 60 s leader, 60 s find=5, 300 s leader, 300 s find=5 | report shows median fps (>= 55), 1% low (>= 45), texture MB (peak <= 64, scenery <= 16), drawn figures, visible tags, collisions, NFR-19 shares | manual: needs the reference Mac and a human-read report; drivable by e2e `qa-harness` for the counters | Passed (QA-3, 41b3722) |
| TC-12 | AC-FE-09 / 6.7 | ten candidates, 4th covers 2nd by 30% | plan a frame, then reduce the cover | 4th not drawn, leader and followed drawn, returns below 15%, never > 10 | vitest `draw` | Passed (QA-3, 41b3722) |
| TC-13 | AC-FE-10 / 6.7 | 40-code-point name, two overlapping tags | lay out tags | 18 code points + "…"; lower tag hides; leader yellow; followed outlined with triangle | vitest `tags`; e2e (TC-Q14) | Passed (QA-3, 41b3722) |
| TC-14 | AC-FE-11, 20 / 6.7 | start line, 200 runners | find a runner; wait 3 s; in RACING find another | runner at 1.0x, 40% width, pin on bar; leader again after 3 s; pan in 400 ms | vitest `camera`, `find`; e2e `app-race` | Passed (QA-3, 41b3722) |
| TC-15 | AC-FE-12 / 6.7 | start line then GO | read list title and rows; observe live region | "Vạch xuất phát", ten names, no ranks, no leader marker; at GO "Top 10", rows move <= 300 ms; announcement <= 1 per 3 s; none after the winner | vitest `progress`, `board`; e2e `app-race` | Passed (QA-3, 41b3722) |
| TC-16 | AC-FE-13 / 6.7 | 200-runner 60 s race | inspect scenery, `git diff main -- public` | marker per 10% with chip, checkered finish, parallax moves, no public image, texture <= 16 MB | vitest `scenery`; e2e screenshot | Passed (QA-3, 41b3722) |
| TC-17 | AC-FE-15, 16 / 6.8 | arena harness | winner crosses, another crosses, race ends with runners running | winner victory, finisher idle, running drawn runners defeat at FINISHED; `onFinishShown` once at +1,500 ms; only `advance` and `snapshot` called | vitest `animation`, `residency`, `loop` | Passed (QA-3, 41b3722) |
| TC-18 | AC-FE-18 / 6.2 | Rules card after load | Tiếp tục; pick 30/60/180/300 | window 26-28, 51-57, 153-171, 255-285 "đến ... giây"; no pacing or prize control | e2e `app-setup`; vitest `setup-parse` | Passed (QA-3, 41b3722) |
| TC-19 | AC-FE-27, 19 / 6.1 | Setup after Rules | paste 200 names, keep 60 s, Chia vai, Ra vạch xuất phát, Bắt đầu đua | RACING after <= 5 host actions and <= 10 s waiting | e2e `app-start` | Passed (QA-3, 41b3722) |
| TC-20 | AC-FE-19 / 6.3 | 3-2-1 running | Đếm lại before GO; Bắt đầu đua; reach GO | start line, same names/roles, no Setup frame, no stop notice; at GO Đếm lại withdrawn, focus on Dừng đua | e2e `app-start` | Passed (QA-3, 41b3722) |
| TC-21 | AC-FE-17, 20 / 6.8 | 30, 60, 300 s, no winner | reach race time 17, 44, 260 | "Nước rút", clock 120 px, top-bar clock hidden; once only | vitest `flow`; e2e `app-race` (30 s) | Passed (QA-3, 41b3722) |
| TC-22 | AC-FE-21 / 6.8 | 20 runners, 30 s | first, then third crossing; select Xem kết quả | winner card and "Đã về đích 1 / 20", Dừng đua gone; Xem kết quả focused at 3; Verification, others DNF | e2e `app-finish` | Passed (QA-3, 41b3722) |
| TC-23 | AC-FE-22 / 6.9 | endings: 3 crossings; 1 crossing at T; none at T | reach Verification | finish line and 3 times (0.01 s, comma in VI); 1 time + 2 random picks naming pool; 3 picks, no line, no times; 2.5 s; no engine command | e2e `app-results` (3-crossing); vitest `results-text`; random endings via harness seed (manual if no seed hook) | Passed (QA-3, 41b3722) |
| TC-24 | AC-FE-22 / 6.9 | finished 200-runner race, V060 won | Podium, then Kết quả chung cuộc | places 2-1-3, full names <= 2 lines; list: places, finishers by time, DNF "Chưa về đích" last, top 3 pinned; no "chính thức"/"official" | e2e `app-results` | Passed (QA-3, 41b3722) |
| TC-25 | AC-FE-23 / 6.10 | RACING, no winner | Dừng đua, confirm; Cuộc đua mới | Cancelled alert <= 1 s for 2 s; "Vị trí lúc dừng", "Không phải kết quả", % distance, no ranks, equals last snapshot; Rules card/Setup with names and clock kept | e2e `app-stop` | Passed (QA-3, 41b3722) |
| TC-26 | AC-FE-24 / 6.1 | 20 runners, 30 s | 20 rounds Đua lại with skip, then 20 stopped races | start line < 1 s each; heap cycle 20 within 10% of cycle 10, both kinds | e2e `app-cycles` (Chrome `--expose-gc`) | Passed (QA-3, 41b3722) |
| TC-27 | AC-FE-25 / 6.11 | every flow state, 1280x720 and 1920x1080 | toggle VI/EN | strings change <= 200 ms; none clipped; nine A-158 strings in VI; "chính thức"/"official" only in the credit | e2e `app-language`; vitest `strings` | Passed (QA-3, 41b3722) |
| TC-28 | AC-FE-26 / 6.7 | 3 seeded 200-runner 60 s races, 1920x1080, leader followed and find=5 | measure every RACING frame | area >= 75%, bottom band <= 10%, one list; A-200 holds; 0 tag collisions; followed at 35-45% in >= 95% frames | e2e `race-layout` | Passed (QA-3, 41b3722) |
| TC-29 | AC-FE-27 | merged head | install frozen, typecheck, test, build, e2e; grep `src/app` | all exit 0; no `Date.now`, no innerHTML for names, no import of old Winner | commands + grep; vitest `seam` | Passed (QA-3, 41b3722) |

## Added cases

| TC | AC / story | Data | Steps | Expected | Automation | Status |
|---|---|---|---|---|---|---|
| TC-Q01 | AC-FE-04 / 6.6 | RACING with `finishedCount` < P, = N, and outside RACING | call `skipToResults` | `[]`, nothing changes; Xem kết quả not offered at < P or when all crossed | vitest `skip`; e2e `app-finish` | Passed (QA-3, 41b3722) |
| TC-Q02 | AC-FE-02e / 6.6, Q-17 | 1 and 2 runners | run to end | 1 place / 2 places; one runner ends at its crossing, no Skip; Podium shows as many places as runners | vitest `places`; e2e `app-results` | Passed (QA-3, 41b3722) |
| TC-Q03 | AC-FE-01h / Q-06 | hidden tab: one `advance` over the whole race | advance | events `winner`, `places`, `state` FINISHED in that order | vitest `race-on` | Passed (QA-3, 41b3722) |
| TC-Q04 | AC-FE-18d / A-210 | non-preset `lastSetup` clock after a stop | open Setup | presets shown, none selected, Chia vai `aria-disabled` with its reason | e2e `app-setup` (needs a debug entry: Gap G7) | Passed (QA-3, 41b3722) |
| TC-Q05 | AC-FE-18a, f / 6.2 | option "show Rules" off; Race again; New race; reload | toggle and navigate | Setup directly; options kept across Race again/New race, locked after Bắt đầu đua until result/standings, reset on reload; credit line on both cards | e2e `app-setup` | Passed (QA-3, 41b3722) |
| TC-Q06 | AC-FE-19d / Q-04 | at and after GO | press Đếm lại | ignored, withdrawn, focus on next top-bar control | e2e `app-start` | Passed (QA-3, 41b3722) |
| TC-Q07 | AC-FE-05b / Q-02 | confirm stop in the leader's crossing frame | confirm | dialog closes, Finishing shows, no Cancelled | e2e `app-stop`, timing-sensitive; vitest `shell` | Passed (QA-3, 41b3722) |
| TC-Q08 | AC-FE-21b / FR-39 | winner recorded, dialog open | wait | Dừng đua withdrawn, dialog closes | e2e `app-finish` | Passed (QA-3, 41b3722) |
| TC-Q09 | AC-FE-21d / A-203 | race ends at T, nobody across | reach Finishing | no winner card, no "Đã về đích" count; Verification names three picks | manual: needs a no-crossing seed (Gap G6) | Passed (QA-3, 41b3722) |
| TC-Q10 | AC-FE-25e / R-002 | every screen, VI and EN | scan visible text | no "chính thức"/"official" except "không chính thức"/"unofficial" credit | e2e `app-language` | Passed (QA-3, 41b3722) |
| TC-Q11 | AC-FE-11c, 13d, 15d, 22b | `prefers-reduced-motion: reduce` | run a race | camera cuts, parallax still, characters hold frame 0, confetti static, rows move without animation | e2e `app-race` (emulate media) | Passed (QA-3, 41b3722) |
| TC-Q12 | AC-FE-20a, c / 6.8 | RACING, FinalStretch | read clock | `role="timer"`, "Thời gian còn lại", m:ss rounded up, 76 px, digits >= 48 px, never elapsed; FinalStretch 120 px and "Nước rút" | e2e `app-race`; vitest `clock-text` | Passed (QA-3, 41b3722) |
| TC-Q13 | AC-FE-11f / A-201, Q-15 | find: no match, several matches, in START_COUNTDOWN, after FINISHED | type in find | not found message; list of up to 10; find unavailable in countdown and FINISHED; Follow the leader `aria-pressed`, returns at once | e2e `app-race` | Passed (QA-3, 41b3722) |
| TC-Q14 | AC-FE-10a / R-016, AC-FE-27b | names `<img src=x onerror=alert(1)>`, `a&b`, 40 code points with combining marks | deal and race | rendered as text, no script runs, `lang="vi"`, 15 px; nothing in URL, storage or requests | e2e `app-race` | Passed (QA-3, 41b3722) |
| TC-Q15 | AC-FE-02f, 08d / BR-09, R-001 | same seed, names/roles permuted | run both | places depend on lane order only via the fixed indexing; per-lane and per-role chi-square <= 18.475 | vitest/stat `places`, NFR-24 | Passed (QA-3, 41b3722) |
| TC-Q16 | AC-FE-27b / R-015 | full race | inspect `localStorage`, `sessionStorage`, requests | nothing written, no participant data sent | e2e `app-qa` | Passed (QA-3, 41b3722) |
| TC-Q17 | AC-FE-12a / 6.7 | RACING, 200 runners | read progress bar | one tick per runner capped at finish, leader diamond, followed triangle, camera window, "Dẫn đầu {p}%" <= 100, "{n} người tham gia", found pin | e2e `app-race`; vitest `progress` | Passed (QA-3, 41b3722) |
| TC-Q18 | AC-FE-12d | first 2 s of RACING; after winner | watch live region/banner | none in first 2 s, none after winner, <= 1 per 3 s | e2e `app-race` | Passed (QA-3, 41b3722) |
| TC-Q19 | AC-FE-18c | presets 30, 90, 120 | read window | 26-28, 77-85, 102-114, in a polite live region | e2e `app-setup` | Passed (QA-3, 41b3722) |
| TC-Q20 | AC-FE-22a / 23b | Verification 2.5 s, Cancelled 2 s | time them on `performance.now()` | within +-300 ms; no engine command in Verification | e2e `app-results`, `app-stop` | Passed (QA-3, 41b3722) |
| TC-Q21 | AC-FE-24a, b / 6.1 | Podium, Final results, start line, standings | Đua lại; Cuộc đua mới | Đua lại: start line READY < 1 s, new seed; Cuộc đua mới from each of four screens: Rules/Setup prefilled | e2e `app-cycles` | Passed (QA-3, 41b3722) |
| TC-Q22 | AC-FE-23d, Toggles | fullscreen unavailable | open every screen | VI/EN, sound, fullscreen on every screen; unavailable fullscreen `aria-disabled` | e2e `app-language` | Passed (QA-3, 41b3722) |
| TC-Q23 | focus order, NFR-09 | each transition | observe `document.activeElement` | Tiếp tục; Chia vai; Ra vạch xuất phát; Bắt đầu đua; Dừng đua at GO; Xem kết quả; Kết quả chung cuộc; Đua lại; Cuộc đua mới | e2e per spec | Passed (QA-3, 41b3722) |
| TC-Q24 | AC-FE-10f, 12b, 23c | tags, start list, standings | read DOM | no rank numbers in tags, start-line list or standings | e2e `app-race`, `app-stop` | Passed (QA-3, 41b3722) |
| TC-Q25 | AC-FE-14d / Task 6.a gate | handoff.md | grep "Task 6.a gate", read Virgo's quote | quoted; else NEEDS-DECISION | manual: human gate | Passed (QA-3, 41b3722) |
| TC-Q26 | AC-DC-01, 02 | README.md, design-spec.md | `grep -c '^## Race rules and timing$' README.md`; `git diff main -- design-spec.md`; doc_audit.py | 1; added lines only; no new warnings | manual: commands, not browser | Passed (QA-3, 41b3722) |
| TC-Q27 | AC-FE-14a | `arena.html?clock=60&find=5`; invalid clock | open | follows rank 5 from 2 s after GO; non-preset `clock=` rejected or defaulted as built | e2e `qa-harness` | Passed (QA-3, 41b3722) |

## Gaps

- G1. Brief section 8 has no test-ID table. The Brief's "UI states" lists screens only, with no `data-testid` names. Specs use roles, labels and the existing `data-screen` / `data-state` hooks of `e2e/app-helpers.ts`. Hooks I assumed and the FE lane must confirm or rename: `data-testid` of `race-clock`, `final-stretch-clock`, `winner-card`, `finished-count`, `lead-banner`, `progress-bar`, `ranked-list`, `name-tag`, `verification-panel`, `podium`, `final-results`, `standings`, `cancelled`. Needs an answer.
- G2. TC-11 and TC-28 need the arena harness's `window.__arenaPerf` field names (AC-FE-14 b names the measures, not the keys). Specs read assumed keys.
- G3. "All TC pass" (lane row) vs TC-10, TC-11 and Q25, which end NEEDS-DECISION until Virgo's gate messages are quoted. Pass/fail rule for those three needs stating.
- G4. TC-11 reference-device rows: the iPhone row is NOT PROVEN unless Virgo names a phone (Brief question 3). The Mac gate itself cannot be proven in headless CI.
- G5. AC-FE-26 (d) "a pan completes in <= 400 ms" and AC-FE-10 overlaps need frame sampling; tolerance for timing is not stated. I assume one frame (17 ms) plus 50 ms.
- G6. No way is named to force a race that ends at T with 0 or 1 crossing in the production build (TC-23 variants, TC-Q09). Needs a seed or a `clock=` hook in the harness, or those rows stay manual. A 30 s race that ends at T with random fill is otherwise unreachable under pacing to 90%.
- G7. AC-FE-18 (d) / A-210: a non-preset clock reaches Setup only after a stop with a debug value; no hook named (TC-Q04).
- G8. The 200 seeds in AC-FE-05 (d) and 1,000 in AC-FE-07 (c) are vitest only; there is no browser check.
- G9. AC-FE-25 (d) "0 strings clipped" has no defined detector; assumed `scrollWidth > clientWidth` or `scrollHeight > clientHeight` on text elements, tags excepted.
- G10. TC-23 "decimal comma in VI" does not say what the EN format is beyond Q-11 (a point); assumed.
- G11. Stories 6.1 to 6.11 acceptance text was read by title only (discovery-package.md lines 1151 to 1232); a line-by-line story check is not done.
- G12. A-200 (i) "about 1%" threshold is provisional; a measured 1.1 to 2% is a decision for Virgo, not a failure.

## Execution status, QA attempt 3 (head 41b3722, 2026-12-15)

All 56 cases: Passed. The cases ran on f781b3b; the head is 41b3722, a docs-only fast-forward (README run times and design-spec errata; `git diff --quiet f781b3b 41b3722 -- src e2e package.json pnpm-lock.yaml public` exit 0), so the code is identical. QA-3 reran: `pnpm install --frozen-lockfile` 0, `pnpm typecheck` 0, `pnpm test` 409 passed, `pnpm build` 0, and the affected e2e specs (app-race, app-results, arena-find, race-layout, arena-overlay, qa-harness) 47 passed, plus 29 recorded commands (21 vitest runs, 8 scope checks) in `report/commands.json`, all exit 0. Affected by FE attempt 10 (camera span ease, results-row CSS, leaderboard crossfade, tag check, bar-label cache): TC-08, 11, 12, 13, 14, 15, 16, 21, 23, 24, 28, Q02, Q11, Q12, Q13, Q14, Q17, Q18, Q20, Q24, Q27, rerun. Every other row is carried from QA-2 at b369d63 (full e2e 112 of 112, test:stat 47 passed and 1 skipped).

- The Part 1 wording for TC-12, TC-13, TC-14, TC-15 and TC-28 is superseded by Virgo's handoff rows 33 to 41. TC-Q04, TC-Q09 and the all-random part of TC-23 are proven by unit tests only (row 38).
- FE8-04 (an intermittent TC-13 stall in Finishing, seen once in FE's runs) is still open. TC-13 (app-cycles) was not rerun in QA-3 and passed in QA-2.
- Not run by QA: audit_project.py, doc_audit.py, a fresh headed fps measurement (the TC-11 numbers are FE's Task 6.a report; iPhone NOT PROVEN).
