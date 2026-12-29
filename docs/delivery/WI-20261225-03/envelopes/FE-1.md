## Stage return: WI-20261225-03/FE attempt 1

**Verdict:** NEEDS-DECISION
**Brief:** SB-WI-20261225-03-v1 · **Skill:** nextjs-principal · **Date:** 2026-12-25T18:05:00Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| F-01 | S2-high | docs/delivery/WI-20261223-02/records/normal-arena-hashes.json, christmas-arena-hashes.json, christmas-arena-180-hashes.json; docs/delivery/WI-20261222-01/normal-scene-hashes.json; docs/delivery/WI-20261223-03/scene-hashes-180.json; e2e/theme-newyear.spec.ts:221 | Main fails its own picture checks: five arena hash cases and `lion-fallback` fail on 40eb35d5 without this work. Probable cause for the five: 2ec79931 changed the track in all three themes and the records were not taken again. This branch draws all 28 arena views exactly as main does | Decide who takes the five records again on 40eb35d5, and what happens to `lion-fallback` (cause not looked into). See Open questions | AC-FE-09, AC-FE-10, AC-FE-15 |
| F-02 | S4-low | src/arena/scenery-draw.test.ts, "every layer moves by exactly its parallax share" | Takes 3.4 s of the 5 s limit while the whole suite runs and timed out once on this loaded Mac. It is main's test; a second full run also had one failure whose name I did not capture | Give it a longer limit, in its own change | - |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| feat/WI-20261225-03-fe at 932e8dbd | branch | local only; holds a merge of feat/WI-20261225-03-art at 6d49bf3b |
| src/arena/pose.ts, src/arena/road.ts | code | movement of a still; road, gap factor and camera |
| src/arena/assets.ts, residency.ts, arena.ts, overlay.ts, src/app/screens/podium.ts, src/styles/themes.ts | code | stills, sharp canvas, the two theme fields |
| e2e/normal-look.spec.ts | test | parts `stills` and `canvas` |
| docs/delivery/WI-20261225-03/records/budget-base.md | doc | size base at 40eb35d5: JS 488,333 B, CSS 9,139 B |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261225-03-20261225T1710/evidence/fe/race-loading.png | screenshot | from the running app, with stand-ins; road and HUD are still today's |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261225-03-20261225T1710/evidence/fe/race-start-line-success.png | screenshot | from the running app, with stand-ins; road and HUD are still today's |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261225-03-20261225T1710/evidence/fe/race-success.png | screenshot | from the running app, with stand-ins; road and HUD are still today's |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261225-03-20261225T1710/evidence/fe/find-list-success.png | screenshot | from the running app, with stand-ins; road and HUD are still today's |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261225-03-20261225T1710/evidence/fe/find-list-error.png | screenshot | from the running app, with stand-ins; road and HUD are still today's |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261225-03-20261225T1710/evidence/fe/podium-success.png | screenshot | from the running app, with stand-ins; road and HUD are still today's |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261225-03-20261225T1710/evidence/fe/podium-error.png | screenshot | from the running app, with stand-ins; road and HUD are still today's |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| T-FE-01 | AC-FE-12's command | n/a | n/a (FE/art); merged from feat/WI-20261225-03-art at 6d49bf3b |
| T-FE-02 | pnpm exec vitest run src/styles/themes.test.ts && pnpm build && pnpm exec playwright test e2e/theme-art.spec.ts e2e/theme-records.spec.ts e2e/journey-budget.spec.ts | 1 | 936b923e. Unit tests, build, theme-art, setup records and size budget pass; three theme-records arena cases fail exactly as they do on main (F-01) |
| T-FE-03 | pnpm exec vitest run src/arena/pose.test.ts | 0 | 35a35970, 7 tests |
| T-FE-04 | pnpm exec vitest run src/arena/assets.test.ts src/arena/residency.test.ts && pnpm build && pnpm exec playwright test e2e/normal-look.spec.ts -g stills | 0 | a33c4d24 and 932e8dbd, 46 unit tests and 9 browser cases |
| T-FE-04 | pnpm build && pnpm exec playwright test e2e/normal-look.spec.ts -g canvas | 0 | 932e8dbd, 6 browser cases |
| T-FE-05 | pnpm exec vitest run src/arena/road.test.ts src/arena/road-crowding.test.ts | 0 | ae9e424f (in-view ruling G-11 applied in b9e00475), 9 tests |
| T-FE-06 | pnpm exec vitest run src/arena/road-camera.test.ts | 0 | b9e00475, 16 tests |
| T-FE-07 | not run | n/a | n/a (later attempt) |
| T-FE-08 | not run | n/a | n/a (later attempt) |
| T-FE-09 | not run | n/a | n/a (later attempt) |
| T-FE-10 | not run | n/a | n/a (later attempt) |
| T-FE-11 | not run | n/a | n/a (FE/art) |
| T-FE-12 | not run | n/a | n/a (FE/art) |
| T-FE-13 | not run | n/a | n/a (FE/art) |
| T-FE-14 | not run | n/a | n/a (FE/art) |
| T-FE-15 | not run | n/a | n/a (FE/art) |
| T-FE-16 | not run | n/a | n/a (later attempt) |
| test (red) T-FE-03 | pnpm exec vitest run src/arena/pose.test.ts | 1 | against a stub: 4 of 7 fail |
| test (red) T-FE-05 | pnpm exec vitest run src/arena/road.test.ts src/arena/road-crowding.test.ts | 1 | no road.ts yet: both files fail to load |
| test (red) T-FE-06 | pnpm exec vitest run src/arena/road-camera.test.ts | 1 | with the easing, found-runner anchor and run-on taken out: 6 of 16 fail |
| test (red) T-FE-04 | pnpm exec vitest run src/arena/assets.test.ts src/arena/residency.test.ts | 1 | 5 of 46 fail before the code |
| main at 40eb35d5, F-01 | pnpm exec playwright test e2e/theme-records.spec.ts e2e/theme-landscape.spec.ts -g "unchanged: normal arena\|unchanged: christmas arena\|normal:\|180:" (in a scratch copy of main) | 1 | the same 5 cases fail on main; its 28 arena hashes and this branch's are identical |
| main at 40eb35d5, F-01 | pnpm exec playwright test e2e/theme-newyear.spec.ts -g lion-fallback (in the same copy) | 1 | fails on main with the same picture hash |
| look-off cases | pnpm exec playwright test e2e/theme-landscape.spec.ts e2e/theme-screens.spec.ts e2e/theme-newyear.spec.ts -g "normal\|Normal\|180\|undress\|loads: a pick\|toggle: \|cr02: never" | 1 | 27 pass; the 3 that fail are 2 landscape records and lion-fallback, all failing on main (F-01) |
| theme cases of Setup | pnpm exec playwright test e2e/app-setup.spec.ts -g theme | 0 | 4 pass |
| all unit tests | pnpm exec vitest run | 0 | 823 pass, twice; the run just before had 1 failure whose name I did not capture (F-02) |
| typecheck | pnpm typecheck | 0 | at 932e8dbd |
| project audit | python3 $B/scripts/audit_project.py /Users/devvirgo/Workspace/primetech/werewolf-racing (and the worktree) | 0 | 0 findings on both |
| untouched folders | git diff --quiet 40eb35d5 -- public/art/sprites public/art/themes/christmas public/art/themes/newyear src/engine | 0 | no change |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | pose.test.ts, exit 0 |
| AC-FE-02 | met | exit 0. Peak textures with 200 runners and a found one: 31.1 MB at 1920 x 1080, 9.6 MB at 812 x 375. Pictures are stand-ins; no still is approved yet |
| AC-FE-03 | met | exit 0. Christmas after Normal is pixel for pixel Christmas alone |
| AC-FE-04 | met | exit 0. Crowding by point 65.7, 53.0, 53.9, 54.4, 57.4%, mean 56.9%. In view at 90%: 190, 190, 191. Lowest of the whole race: 170 (175, 190, 170 for seeds 1 to 3) |
| AC-FE-05 | met | exit 0, on the engine and against the HUD plates of the design spec. The game does not draw this road yet: T-FE-07 wires it in |
| AC-FE-06 | n/a (later attempt) | T-FE-07 |
| AC-FE-07 | n/a (later attempt) | T-FE-08 |
| AC-FE-08 | n/a (later attempt) | T-FE-09 |
| AC-FE-09 | n/a (later attempt) | T-FE-10. The switch and its unit test exist (T-FE-02) |
| AC-FE-10 | n/a (later attempt) | T-FE-10. Cannot pass until F-01 is decided |
| AC-FE-11 | n/a (later attempt) | T-FE-16. Size so far: JS +1,348 B of 10,240, CSS +18 B of 4,096 |
| AC-FE-12 | n/a (FE/art) | T-FE-01 |
| AC-FE-13 | n/a (FE/art) | T-FE-11, 14, 15 |
| AC-FE-14 | n/a (FE/art) | T-FE-12, 13 |
| AC-FE-15 | n/a (later attempt) | T-FE-16 |

### Assumptions
- Order of work: FE/art's stand-ins were not there after T-FE-03, so T-FE-05 and T-FE-06 came first, as the prompt allows.
- A found runner who takes the lead stays a found runner: 50% of the width, gap factor 1. FR-363 and FR-374 both apply there and the Brief does not choose.
- Ruling G-11 is used in the gap rule and the tests. With it the lowest count of a whole race is 170 of 200; RK-162 says 174 by a looser count.
- The approved list is read once. If it fails, the console warns and stand-ins show (G-04); there is no second try after 2 s as the other themes have.
- The podium draws a still at 86% of its canvas, so the highest jump is not cut off.
- `road` is `{ scene } | null` for now; Brief section 6 also names `hud`, which T-FE-09 adds with its first use.
- The app cases that expect main's Normal use one helper, `lookOff()`. Cases that only pick Normal (Setup's picker, notices, "undress") keep the look on, so they test the new look.
- Two commits (T-FE-02, T-FE-03) were made before I read the house rule to run /simplify first; I then went over the source diff by hand and wrote no report file.

### Open questions
- F-01: may the five stale records be taken again on 40eb35d5, before T-FE-10? AC-FE-09 and AC-FE-10 say the records stay unchanged, and with them unchanged both fail whatever this branch does. My suggestion: take them on main's own code, in a commit of their own, with Virgo's yes, since R-025 rests on them.
- `lion-fallback` fails on main too. Fix it in New Year's own work item, or leave it out of AC-FE-10?

### Handoff notes for next lane
- No new test ID. One new class: `still` on `.ar-find-sprite`. New on the arena page: `look=1`. New in the app: `?parts=-look`.
- The trace follows ruling G-02: `bob` is the hop in stage px, 0 at rest; `footY` stays on the road.
- T-FE-07: `Motion` stops a runner from being drawn ahead of the one ranked above, by screen x. On the slanted road x is not rank order, so that rule must be off there. `figureBox` still has today's size (about 25 x 52 px); the road's figure is 35 x 54.
- T-FE-11 can show stills in motion now: add the role ids to `index.json` and put the files beside it.
- Running `e2e/theme-newyear.spec.ts` rewrites two reports in docs/delivery/WI-20261223-02/perf/; I put them back.
