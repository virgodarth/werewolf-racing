## Stage return: WI-20261225-03/FE attempt 2

**Verdict:** NEEDS-DECISION
**Brief:** SB-WI-20261225-03-v1 · **Skill:** nextjs-principal · **Date:** 2026-12-25T19:15:00Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| F-01 | S2-high | the five arena hash records on main, as in attempt 1 | Carried over, nothing new: the records are out of date on main. With Virgo. It blocks T-FE-10, not the three tasks of this attempt | Virgo's answer | AC-FE-09, AC-FE-10 |
| F-03 | S3-medium | src/arena/road-scene.ts, ringPicture; reference/race-background.webp | On Virgo's painted road the golden ring is 3:1 or more on about 99% of the stone, but 2.1:1 on the lightest 0.1% of pixels (white: 3.0:1). Its dark edge is far above 3:1 everywhere | FE/art keeps the lightest stones at or below #7A7A7A in brightness, or Virgo accepts the dark edge as the contrast. Measure on the final road in T-FE-16 | AC-FE-08, NFR-185 |
| F-04 | S3-medium | src/arena/arena.ts, tags and paint order | In a dense pack, runners in front and other name tags can cover much of a found runner. The order in front is FR-361's; no rule keeps tags off a found runner | For the design review: hide a plain tag that would lie over the found runner | FR-361, FR-374 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| feat/WI-20261225-03-fe at 4eda4c7c | branch | local only |
| src/arena/road-scene.ts, road.ts | code | scene pieces, plain road, signs, rings, bar; the road's geometry |
| src/arena/arena.ts, overlay.ts, tags.ts, animation.ts, scenery-draw.ts, src/styles/themes.ts, arena.css | code | the race on the road and the dark HUD; colours in Normal's entry |
| e2e/normal-look.spec.ts, e2e/scene-fixture.ts | test | parts `race`, `scene` and `hud`; test pieces painted by the test |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261225-03-20261225T1710/evidence/fe/race-loading.png | screenshot | the running app with stand-ins on the plain road |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261225-03-20261225T1710/evidence/fe/find-list-success.png | screenshot | the running app with stand-ins on the plain road |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261225-03-20261225T1710/evidence/fe/find-list-error.png | screenshot | the running app with stand-ins on the plain road |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261225-03-20261225T1710/evidence/fe/podium-success.png | screenshot | the running app with stand-ins on the plain road |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261225-03-20261225T1710/evidence/fe/podium-error.png | screenshot | the running app with stand-ins on the plain road |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261225-03-20261225T1710/evidence/fe/race-start-line-success-vi-1920.png | screenshot | the running app with stand-ins on the plain road |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261225-03-20261225T1710/evidence/fe/race-start-line-success-vi-1280.png | screenshot | the running app with stand-ins on the plain road |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261225-03-20261225T1710/evidence/fe/race-start-line-success-en-1920.png | screenshot | the running app with stand-ins on the plain road |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261225-03-20261225T1710/evidence/fe/race-start-line-success-en-1280.png | screenshot | the running app with stand-ins on the plain road |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261225-03-20261225T1710/evidence/fe/race-leader-followed-success-vi-1920.png | screenshot | the running app with stand-ins on the plain road |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261225-03-20261225T1710/evidence/fe/race-leader-followed-success-vi-1280.png | screenshot | the running app with stand-ins on the plain road |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261225-03-20261225T1710/evidence/fe/race-leader-followed-success-en-1920.png | screenshot | the running app with stand-ins on the plain road |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261225-03-20261225T1710/evidence/fe/race-leader-followed-success-en-1280.png | screenshot | the running app with stand-ins on the plain road |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261225-03-20261225T1710/evidence/fe/race-found-runner-success-vi-1920.png | screenshot | the running app with stand-ins on the plain road |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261225-03-20261225T1710/evidence/fe/race-found-runner-success-vi-1280.png | screenshot | the running app with stand-ins on the plain road |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261225-03-20261225T1710/evidence/fe/race-found-runner-success-en-1920.png | screenshot | the running app with stand-ins on the plain road |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261225-03-20261225T1710/evidence/fe/race-found-runner-success-en-1280.png | screenshot | the running app with stand-ins on the plain road |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261225-03-20261225T1710/evidence/fe/race-final-stretch-success-vi-1920.png | screenshot | the running app with stand-ins on the plain road |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261225-03-20261225T1710/evidence/fe/race-final-stretch-success-vi-1280.png | screenshot | the running app with stand-ins on the plain road |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261225-03-20261225T1710/evidence/fe/race-final-stretch-success-en-1920.png | screenshot | the running app with stand-ins on the plain road |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261225-03-20261225T1710/evidence/fe/race-final-stretch-success-en-1280.png | screenshot | the running app with stand-ins on the plain road |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261225-03-20261225T1710/evidence/fe/race-finish-success-vi-1920.png | screenshot | the running app with stand-ins on the plain road |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261225-03-20261225T1710/evidence/fe/race-finish-success-vi-1280.png | screenshot | the running app with stand-ins on the plain road |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261225-03-20261225T1710/evidence/fe/race-finish-success-en-1920.png | screenshot | the running app with stand-ins on the plain road |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261225-03-20261225T1710/evidence/fe/race-finish-success-en-1280.png | screenshot | the running app with stand-ins on the plain road |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261225-03-20261225T1710/evidence/fe/layout-try-with-race-background-vi-1920.png | screenshot | layout only: the arena page with pieces cut roughly from Virgo's background, not committed. It shows the generator mark and a seam that real pieces must not have |

`race-start-line-success.png` and `race-success.png` in the same folder are taken on this commit too, by the stills case.

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| T-FE-01 | AC-FE-12's command | n/a | n/a (FE/art) |
| T-FE-02 | done in attempt 1 | n/a | n/a (attempt 1) |
| T-FE-03 | done in attempt 1 | n/a | n/a (attempt 1) |
| T-FE-04 | done in attempt 1 | n/a | n/a (attempt 1) |
| T-FE-05 | done in attempt 1 | n/a | n/a (attempt 1) |
| T-FE-06 | done in attempt 1 | n/a | n/a (attempt 1) |
| T-FE-07 | pnpm build && pnpm exec playwright test e2e/normal-look.spec.ts -g race | 0 | 9921fb8c; run at 4eda4c7c |
| T-FE-08 | pnpm exec vitest run src/arena/road-scene.test.ts && pnpm build && pnpm exec playwright test e2e/normal-look.spec.ts -g scene | 0 | 743adec3; run at 4eda4c7c |
| T-FE-09 | pnpm build && pnpm exec playwright test e2e/normal-look.spec.ts -g hud | 0 | 3901aaa4 and 4eda4c7c; run at 4eda4c7c |
| T-FE-10 | not run | n/a | n/a (later attempt) |
| T-FE-11 | not run | n/a | n/a (FE/art) |
| T-FE-12 | not run | n/a | n/a (FE/art) |
| T-FE-13 | not run | n/a | n/a (FE/art) |
| T-FE-14 | not run | n/a | n/a (FE/art) |
| T-FE-15 | not run | n/a | n/a (FE/art) |
| T-FE-16 | not run | n/a | n/a (later attempt) |
| test (red) T-FE-08 | pnpm exec vitest run src/arena/road-scene.test.ts | 1 | before the code; and with the step down the slope taken out, 3 of 9 fail, the seam check among them |
| AC-FE-02 again | pnpm exec vitest run src/arena/assets.test.ts src/arena/residency.test.ts && pnpm build && pnpm exec playwright test e2e/normal-look.spec.ts -g stills | 0 | at 4eda4c7c |
| AC-FE-03 again | pnpm build && pnpm exec playwright test e2e/normal-look.spec.ts -g canvas | 0 | at 4eda4c7c |
| look off, arena | pnpm exec playwright test e2e/theme-records.spec.ts e2e/theme-landscape.spec.ts -g "unchanged: normal arena\|unchanged: christmas arena\|normal:\|180:" | 1 | exits 1 on the stale records (F-01 of attempt 1); all 28 arena hashes equal main's own drawings, checked after T-FE-07, after T-FE-08 and on the final commit |
| look off, other records | pnpm exec playwright test e2e/theme-records.spec.ts -g "Normal setup\|Christmas setup\|race UI" | 0 | Setup, the Christmas screens and the race UI unchanged |
| size budget | pnpm exec playwright test e2e/journey-budget.spec.ts | 0 | JS +5,862 B of 10,240; CSS +868 B of 4,096 |
| all unit tests | pnpm exec vitest run | 0 | 837 pass |
| typecheck | pnpm typecheck | 0 | at 4eda4c7c |
| QA drafts, tried on a temporary copy | pnpm exec playwright test e2e/qa-normal-look-harness.spec.ts e2e/qa-normal-look-app.spec.ts, 26 chosen cases, before the last small commit | 1 | 25 pass; TC-Q18 fails for a reason in the test, see the handoff notes. The copies are removed |
| project audit | python3 $B/scripts/audit_project.py on the worktree | 0 | 0 findings |
| untouched folders | git diff --quiet 40eb35d5 -- public/art/sprites public/art/themes/christmas public/art/themes/newyear src/engine docs/delivery/WI-20261223-02 docs/delivery/WI-20261222-01 | 0 | no change |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | its command, exit 0 at 4eda4c7c, 7 tests |
| AC-FE-02 | met | exit 0 again at 4eda4c7c; 31.3 MB and 9.8 MB, without scene pieces |
| AC-FE-03 | met | exit 0 again at 4eda4c7c |
| AC-FE-04 | met | its command, exit 0 at 4eda4c7c, 11 tests |
| AC-FE-05 | met | its command, exit 0 at 4eda4c7c, 16 tests; the game now draws this road |
| AC-FE-06 | met | exit 0. Same places, crossing times and engine calls as Christmas on seed 3 with 60 runners |
| AC-FE-07 | met | exit 0, on test pieces. Step across a join 208 to 228 against 447 to 463 inside a piece; light changes by at most 2.6%. T-FE-12's real pieces need the same check |
| AC-FE-08 | met | exit 0. Both languages at 1920 x 1080 and 1280 x 720. Ring contrast holds on the plain road; on painted stone see F-03 |
| AC-FE-09 | n/a | Out of this attempt (later attempt). T-FE-10. All arena views with the look off equal main's drawings |
| AC-FE-10 | n/a | Out of this attempt (later attempt). T-FE-10 |
| AC-FE-11 | n/a | Out of this attempt (later attempt). T-FE-16 |
| AC-FE-12 | n/a | Out of this attempt (FE/art). T-FE-01 |
| AC-FE-13 | n/a | Out of this attempt (FE/art). T-FE-11, 14, 15 |
| AC-FE-14 | n/a | Out of this attempt (FE/art). T-FE-12, 13 |
| AC-FE-15 | n/a | Out of this attempt (later attempt). T-FE-16 |

### Assumptions
- For T-FE-07 and T-FE-09 I wrote the browser specs after the code, not before, so they have no red run.
- Tags stand over the runner's head, as in `race-view.webp`; today they stand behind it. The design spec does not say.
- Arches and bridge stand on the far kerb, behind the runners. One that spans the road would cover them.
- A sign or board shows only right of the place name (x 504) and fully on the stage; further left it would peep out from behind the HUD.
- "Thời gian còn lại" and the find field's label are for screen readers only; the empty field shows its label inside. The picture has no room for them.
- The outcome in the follow line can take a second line, upwards from y 648, because one line does not fit in 220 px.
- The finish confetti stays, behind the runners. No document removes it.
- The Top 10 stands at y 58, 2 px lower than today, so its steel brackets clear the controls.
- Muted HUD text is #A3AABB, a little lighter than `iso.steel`, for contrast.

### Open questions
- F-01 is the only decision open, and it is with Virgo already. T-FE-07, T-FE-08 and T-FE-09 are done and would be a PASS for this scope; the envelope check accepts PASS only when every task of the lane has a row that exits 0, so the verdict names the decision T-FE-10 waits for.

### Handoff notes for next lane
- FE/art, what a scene file must be. Drawn at 1.5 file px for each stage px. All sizes here are stage px, for a piece T wide.
  - Repeating pieces (`s1` to `s5`, `road`, both fogs): file width a multiple of 10 px, at most 1920. The right edge continues at the left edge 0.1 x T further down.
  - `sN-far`: opaque; its bottom right corner is on the far kerb's upper edge; at least 182 + 0.1 x T high.
  - `road` and `fog-road`: the bottom right corner is on the near kerb's lower edge, 513 px below the far kerb's upper edge; clear above the far kerb. `road` holds both kerbs and the row lines. The game draws `fog-road` at 25%.
  - `sN-near` and `fog-near`: the top left corner is on the near kerb's lower edge; at least 153 px high. The game cuts away whatever is above that edge.
  - `bridge`, `arch-start`, `arch-finish`: the bottom centre stands on the far kerb; the middle of the board is 84 px above it. The text is HTML, so paint none. Only about 120 px show above the kerb at mid-screen.
  - Lit windows, lamps and fires are found by colour (red at least 150, and 1.5 times the blue) and brightened by the game.
- Estimated textures with 16 pieces at the largest size: about 65 MB for the scene at full HD, so about 96 MB in all against 128 MB. Calculated, not measured.
- Not measured: frame rate on the new road (T-FE-16).
- QA: TC-Q18 reads the Top 10 row as a whole; it hides the row's own text colour but not the golden rank number, so it compares white with gold (1.44:1). Use `leaderboard-name`. In TC-Q17, a trial click on "Theo dõi dẫn đầu" may wait until the timeout on the start line, because the button is off there; mine did.
- No new test ID. New: the attribute `data-road` on the element the arena mounts in, and `rings` and `scene` in the arena page's trace.
