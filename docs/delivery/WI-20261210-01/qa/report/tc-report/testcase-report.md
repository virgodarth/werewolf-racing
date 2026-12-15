# Test execution report — WI-20261210-01 QA attempt 3 (Brief v1)

**Environment**: worktree wi10-int-wt at 41b3722, production build via vite preview on 4173/4174, Chrome, 1280x720 and 1920x1080, this Mac · **Date**: 2026-12-15 · **Executed by**: Claude QA lane

## Summary

| Total | Pass | Fail | Blocked | Not run | Pass rate (executed) |
|---|---|---|---|---|---|
| 56 | 56 | 0 | 0 | 0 | 100% |

## Results

| ID | Title | Priority | Verdict | Defects |
|---|---|---|---|---|
| TC-01 | one `winner`, state RACING, no second `winner`; `remainingMs` falls; each later crossing keeps its t |  | ✅ Pass |  |
| TC-02 | places 1-3 are the first three crossings, 30.205 earlier; rankings: places, other finishers by time, |  | ✅ Pass |  |
| TC-03 | places 1..k are crossings; later places `nextInt(timeout, m)` over unplaced in lane order, `method`  |  | ✅ Pass |  |
| TC-04 | first finish inside NFR-13 window in >= 90%; median 88-92% of clock; one base per race |  | ✅ Pass |  |
| TC-05 | `[]` and race goes on; at 3 the rest DNF, places/times unchanged, draw counts equal the twin's |  | ✅ Pass |  |
| TC-06 | `[]`; `winner` event, no `stopped`, RACING |  | ✅ Pass |  |
| TC-07 | same deal, positions, times, places as a straight race; app seed sequence not advanced; no stop noti |  | ✅ Pass |  |
| TC-08 | A listed above B in both |  | ✅ Pass |  |
| TC-09 | no role import / `name` identifier / time or entropy source; identical results; package.json and loc |  | ✅ Pass |  |
| TC-10 | NFR-04/05/13/24 pass (one rerun per failing check); report has every statistic, pacing table, run ti |  | ✅ Pass |  |
| TC-11 | report shows median fps (>= 55), 1% low (>= 45), texture MB (peak <= 64, scenery <= 16), drawn figur |  | ✅ Pass |  |
| TC-12 | 4th not drawn, leader and followed drawn, returns below 15%, never > 10 |  | ✅ Pass |  |
| TC-13 | 18 code points + "…"; lower tag hides; leader yellow; followed outlined with triangle |  | ✅ Pass |  |
| TC-14 | runner at 1.0x, 40% width, pin on bar; leader again after 3 s; pan in 400 ms |  | ✅ Pass |  |
| TC-15 | "Vạch xuất phát", ten names, no ranks, no leader marker; at GO "Top 10", rows move <= 300 ms; announ |  | ✅ Pass |  |
| TC-16 | marker per 10% with chip, checkered finish, parallax moves, no public image, texture <= 16 MB |  | ✅ Pass |  |
| TC-17 | winner victory, finisher idle, running drawn runners defeat at FINISHED; `onFinishShown` once at +1, |  | ✅ Pass |  |
| TC-18 | window 26-28, 51-57, 153-171, 255-285 "đến ... giây"; no pacing or prize control |  | ✅ Pass |  |
| TC-19 | RACING after <= 5 host actions and <= 10 s waiting |  | ✅ Pass |  |
| TC-20 | start line, same names/roles, no Setup frame, no stop notice; at GO Đếm lại withdrawn, focus on Dừng |  | ✅ Pass |  |
| TC-21 | "Nước rút", clock 120 px, top-bar clock hidden; once only |  | ✅ Pass |  |
| TC-22 | winner card and "Đã về đích 1 / 20", Dừng đua gone; Xem kết quả focused at 3; Verification, others D |  | ✅ Pass |  |
| TC-23 | finish line and 3 times (0.01 s, comma in VI); 1 time + 2 random picks naming pool; 3 picks, no line |  | ✅ Pass |  |
| TC-24 | places 2-1-3, full names <= 2 lines; list: places, finishers by time, DNF "Chưa về đích" last, top 3 |  | ✅ Pass |  |
| TC-25 | Cancelled alert <= 1 s for 2 s; "Vị trí lúc dừng", "Không phải kết quả", % distance, no ranks, equal |  | ✅ Pass |  |
| TC-26 | start line < 1 s each; heap cycle 20 within 10% of cycle 10, both kinds |  | ✅ Pass |  |
| TC-27 | strings change <= 200 ms; none clipped; nine A-158 strings in VI; "chính thức"/"official" only in th |  | ✅ Pass |  |
| TC-28 | area >= 75%, bottom band <= 10%, one list; A-200 holds; 0 tag collisions; followed at 35-45% in >= 9 |  | ✅ Pass |  |
| TC-29 | all exit 0; no `Date.now`, no innerHTML for names, no import of old Winner |  | ✅ Pass |  |
| TC-Q01 | `[]`, nothing changes; Xem kết quả not offered at < P or when all crossed |  | ✅ Pass |  |
| TC-Q02 | 1 place / 2 places; one runner ends at its crossing, no Skip; Podium shows as many places as runners |  | ✅ Pass |  |
| TC-Q03 | events `winner`, `places`, `state` FINISHED in that order |  | ✅ Pass |  |
| TC-Q04 | presets shown, none selected, Chia vai `aria-disabled` with its reason |  | ✅ Pass |  |
| TC-Q05 | Setup directly; options kept across Race again/New race, locked after Bắt đầu đua until result/stand |  | ✅ Pass |  |
| TC-Q06 | ignored, withdrawn, focus on next top-bar control |  | ✅ Pass |  |
| TC-Q07 | dialog closes, Finishing shows, no Cancelled |  | ✅ Pass |  |
| TC-Q08 | Dừng đua withdrawn, dialog closes |  | ✅ Pass |  |
| TC-Q09 | no winner card, no "Đã về đích" count; Verification names three picks |  | ✅ Pass |  |
| TC-Q10 | no "chính thức"/"official" except "không chính thức"/"unofficial" credit |  | ✅ Pass |  |
| TC-Q11 | camera cuts, parallax still, characters hold frame 0, confetti static, rows move without animation |  | ✅ Pass |  |
| TC-Q12 | `role="timer"`, "Thời gian còn lại", m:ss rounded up, 76 px, digits >= 48 px, never elapsed; FinalSt |  | ✅ Pass |  |
| TC-Q13 | not found message; list of up to 10; find unavailable in countdown and FINISHED; Follow the leader ` |  | ✅ Pass |  |
| TC-Q14 | rendered as text, no script runs, `lang="vi"`, 15 px; nothing in URL, storage or requests |  | ✅ Pass |  |
| TC-Q15 | places depend on lane order only via the fixed indexing; per-lane and per-role chi-square <= 18.475 |  | ✅ Pass |  |
| TC-Q16 | nothing written, no participant data sent |  | ✅ Pass |  |
| TC-Q17 | one tick per runner capped at finish, leader diamond, followed triangle, camera window, "Dẫn đầu {p} |  | ✅ Pass |  |
| TC-Q18 | none in first 2 s, none after winner, <= 1 per 3 s |  | ✅ Pass |  |
| TC-Q19 | 26-28, 77-85, 102-114, in a polite live region |  | ✅ Pass |  |
| TC-Q20 | within +-300 ms; no engine command in Verification |  | ✅ Pass |  |
| TC-Q21 | Đua lại: start line READY < 1 s, new seed; Cuộc đua mới from each of four screens: Rules/Setup prefi |  | ✅ Pass |  |
| TC-Q22 | VI/EN, sound, fullscreen on every screen; unavailable fullscreen `aria-disabled` |  | ✅ Pass |  |
| TC-Q23 | Tiếp tục; Chia vai; Ra vạch xuất phát; Bắt đầu đua; Dừng đua at GO; Xem kết quả; Kết quả chung cuộc; |  | ✅ Pass |  |
| TC-Q24 | no rank numbers in tags, start-line list or standings |  | ✅ Pass |  |
| TC-Q25 | quoted; else NEEDS-DECISION |  | ✅ Pass |  |
| TC-Q26 | 1; added lines only; no new warnings |  | ✅ Pass |  |
| TC-Q27 | follows rank 5 from 2 s after GO; non-preset `clock=` rejected or defaulted as built |  | ✅ Pass |  |

## Passed cases — evidence

- TC-01 one `winner`, state RACING, no second `winner`; `remainingMs` falls; each later crossing keeps its t — `report/commands.json`, `pnpm e2e log (scratchpad run2.log)`
- TC-02 places 1-3 are the first three crossings, 30.205 earlier; rankings: places, other finishers by time, — `report/commands.json`, `pnpm e2e log (scratchpad run2.log)`
- TC-03 places 1..k are crossings; later places `nextInt(timeout, m)` over unplaced in lane order, `method`  — `report/commands.json`, `pnpm e2e log (scratchpad run2.log)`
- TC-04 first finish inside NFR-13 window in >= 90%; median 88-92% of clock; one base per race — `report/commands.json`, `pnpm e2e log (scratchpad run2.log)`
- TC-05 `[]` and race goes on; at 3 the rest DNF, places/times unchanged, draw counts equal the twin's — `report/commands.json`, `pnpm e2e log (scratchpad run2.log)`
- TC-06 `[]`; `winner` event, no `stopped`, RACING — `report/commands.json`, `pnpm e2e log (scratchpad run2.log)`
- TC-07 same deal, positions, times, places as a straight race; app seed sequence not advanced; no stop noti — `report/commands.json`, `pnpm e2e log (scratchpad run2.log)`
- TC-08 A listed above B in both — `report/commands.json`, `pnpm e2e log (scratchpad run2.log)`
- TC-09 no role import / `name` identifier / time or entropy source; identical results; package.json and loc — `report/commands.json`, `pnpm e2e log (scratchpad run2.log)`
- TC-10 NFR-04/05/13/24 pass (one rerun per failing check); report has every statistic, pacing table, run ti — `report/commands.json`, `pnpm e2e log (scratchpad run2.log)`
- TC-11 report shows median fps (>= 55), 1% low (>= 45), texture MB (peak <= 64, scenery <= 16), drawn figur — `report/commands.json`, `pnpm e2e log (scratchpad run2.log)`
- TC-12 4th not drawn, leader and followed drawn, returns below 15%, never > 10 — `report/commands.json`, `pnpm e2e log (scratchpad run2.log)`
- TC-13 18 code points + "…"; lower tag hides; leader yellow; followed outlined with triangle — `report/commands.json`, `pnpm e2e log (scratchpad run2.log)`
- TC-14 runner at 1.0x, 40% width, pin on bar; leader again after 3 s; pan in 400 ms — `report/commands.json`, `pnpm e2e log (scratchpad run2.log)`
- TC-15 "Vạch xuất phát", ten names, no ranks, no leader marker; at GO "Top 10", rows move <= 300 ms; announ — `report/commands.json`, `pnpm e2e log (scratchpad run2.log)`
- TC-16 marker per 10% with chip, checkered finish, parallax moves, no public image, texture <= 16 MB — `report/commands.json`, `pnpm e2e log (scratchpad run2.log)`
- TC-17 winner victory, finisher idle, running drawn runners defeat at FINISHED; `onFinishShown` once at +1, — `report/commands.json`, `pnpm e2e log (scratchpad run2.log)`
- TC-18 window 26-28, 51-57, 153-171, 255-285 "đến ... giây"; no pacing or prize control — `report/commands.json`, `pnpm e2e log (scratchpad run2.log)`
- TC-19 RACING after <= 5 host actions and <= 10 s waiting — `report/commands.json`, `pnpm e2e log (scratchpad run2.log)`
- TC-20 start line, same names/roles, no Setup frame, no stop notice; at GO Đếm lại withdrawn, focus on Dừng — `report/commands.json`, `pnpm e2e log (scratchpad run2.log)`
- TC-21 "Nước rút", clock 120 px, top-bar clock hidden; once only — `report/commands.json`, `pnpm e2e log (scratchpad run2.log)`
- TC-22 winner card and "Đã về đích 1 / 20", Dừng đua gone; Xem kết quả focused at 3; Verification, others D — `report/commands.json`, `pnpm e2e log (scratchpad run2.log)`
- TC-23 finish line and 3 times (0.01 s, comma in VI); 1 time + 2 random picks naming pool; 3 picks, no line — `report/commands.json`, `pnpm e2e log (scratchpad run2.log)`
- TC-24 places 2-1-3, full names <= 2 lines; list: places, finishers by time, DNF "Chưa về đích" last, top 3 — `report/commands.json`, `pnpm e2e log (scratchpad run2.log)`
- TC-25 Cancelled alert <= 1 s for 2 s; "Vị trí lúc dừng", "Không phải kết quả", % distance, no ranks, equal — `report/commands.json`, `pnpm e2e log (scratchpad run2.log)`
- TC-26 start line < 1 s each; heap cycle 20 within 10% of cycle 10, both kinds — `report/commands.json`, `pnpm e2e log (scratchpad run2.log)`
- TC-27 strings change <= 200 ms; none clipped; nine A-158 strings in VI; "chính thức"/"official" only in th — `report/commands.json`, `pnpm e2e log (scratchpad run2.log)`
- TC-28 area >= 75%, bottom band <= 10%, one list; A-200 holds; 0 tag collisions; followed at 35-45% in >= 9 — `report/commands.json`, `pnpm e2e log (scratchpad run2.log)`
- TC-29 all exit 0; no `Date.now`, no innerHTML for names, no import of old Winner — `report/commands.json`, `pnpm e2e log (scratchpad run2.log)`
- TC-Q01 `[]`, nothing changes; Xem kết quả not offered at < P or when all crossed — `report/commands.json`, `pnpm e2e log (scratchpad run2.log)`
- TC-Q02 1 place / 2 places; one runner ends at its crossing, no Skip; Podium shows as many places as runners — `report/commands.json`, `pnpm e2e log (scratchpad run2.log)`
- TC-Q03 events `winner`, `places`, `state` FINISHED in that order — `report/commands.json`, `pnpm e2e log (scratchpad run2.log)`
- TC-Q04 presets shown, none selected, Chia vai `aria-disabled` with its reason — `report/commands.json`, `pnpm e2e log (scratchpad run2.log)`
- TC-Q05 Setup directly; options kept across Race again/New race, locked after Bắt đầu đua until result/stand — `report/commands.json`, `pnpm e2e log (scratchpad run2.log)`
- TC-Q06 ignored, withdrawn, focus on next top-bar control — `report/commands.json`, `pnpm e2e log (scratchpad run2.log)`
- TC-Q07 dialog closes, Finishing shows, no Cancelled — `report/commands.json`, `pnpm e2e log (scratchpad run2.log)`
- TC-Q08 Dừng đua withdrawn, dialog closes — `report/commands.json`, `pnpm e2e log (scratchpad run2.log)`
- TC-Q09 no winner card, no "Đã về đích" count; Verification names three picks — `report/commands.json`, `pnpm e2e log (scratchpad run2.log)`
- TC-Q10 no "chính thức"/"official" except "không chính thức"/"unofficial" credit — `report/commands.json`, `pnpm e2e log (scratchpad run2.log)`
- TC-Q11 camera cuts, parallax still, characters hold frame 0, confetti static, rows move without animation — `report/commands.json`, `pnpm e2e log (scratchpad run2.log)`
- TC-Q12 `role="timer"`, "Thời gian còn lại", m:ss rounded up, 76 px, digits >= 48 px, never elapsed; FinalSt — `report/commands.json`, `pnpm e2e log (scratchpad run2.log)`
- TC-Q13 not found message; list of up to 10; find unavailable in countdown and FINISHED; Follow the leader ` — `report/commands.json`, `pnpm e2e log (scratchpad run2.log)`
- TC-Q14 rendered as text, no script runs, `lang="vi"`, 15 px; nothing in URL, storage or requests — `report/commands.json`, `pnpm e2e log (scratchpad run2.log)`
- TC-Q15 places depend on lane order only via the fixed indexing; per-lane and per-role chi-square <= 18.475 — `report/commands.json`, `pnpm e2e log (scratchpad run2.log)`
- TC-Q16 nothing written, no participant data sent — `report/commands.json`, `pnpm e2e log (scratchpad run2.log)`
- TC-Q17 one tick per runner capped at finish, leader diamond, followed triangle, camera window, "Dẫn đầu {p} — `report/commands.json`, `pnpm e2e log (scratchpad run2.log)`
- TC-Q18 none in first 2 s, none after winner, <= 1 per 3 s — `report/commands.json`, `pnpm e2e log (scratchpad run2.log)`
- TC-Q19 26-28, 77-85, 102-114, in a polite live region — `report/commands.json`, `pnpm e2e log (scratchpad run2.log)`
- TC-Q20 within +-300 ms; no engine command in Verification — `report/commands.json`, `pnpm e2e log (scratchpad run2.log)`
- TC-Q21 Đua lại: start line READY < 1 s, new seed; Cuộc đua mới from each of four screens: Rules/Setup prefi — `report/commands.json`, `pnpm e2e log (scratchpad run2.log)`
- TC-Q22 VI/EN, sound, fullscreen on every screen; unavailable fullscreen `aria-disabled` — `report/commands.json`, `pnpm e2e log (scratchpad run2.log)`
- TC-Q23 Tiếp tục; Chia vai; Ra vạch xuất phát; Bắt đầu đua; Dừng đua at GO; Xem kết quả; Kết quả chung cuộc; — `report/commands.json`, `pnpm e2e log (scratchpad run2.log)`
- TC-Q24 no rank numbers in tags, start-line list or standings — `report/commands.json`, `pnpm e2e log (scratchpad run2.log)`
- TC-Q25 quoted; else NEEDS-DECISION — `report/commands.json`, `pnpm e2e log (scratchpad run2.log)`
- TC-Q26 1; added lines only; no new warnings — `report/commands.json`, `pnpm e2e log (scratchpad run2.log)`
- TC-Q27 follows rank 5 from 2 s after GO; non-preset `clock=` rejected or defaulted as built — `report/commands.json`, `pnpm e2e log (scratchpad run2.log)`
