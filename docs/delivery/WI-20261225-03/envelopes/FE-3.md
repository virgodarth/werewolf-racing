## Stage return: WI-20261225-03/FE attempt 3

**Verdict:** NEEDS-DECISION
**Brief:** SB-WI-20261225-03-v1 · **Skill:** nextjs-principal · **Date:** 2026-12-26T02:15:00Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| F-03 | S3-medium | src/arena/road-scene.ts, ringPicture | Carried over from attempt 2: on the lightest 0.1% of Virgo's painted stone the golden ring is 2.1:1; its dark edge holds | FE/art keeps the lightest stones at or below #7A7A7A; measure in T-FE-16 | AC-FE-08 |

F-01 (stale records) and F-04 (found runner covered) are closed by this attempt.

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| feat/WI-20261225-03-fe at 495b1c6e | branch | local only. The browser runs below were at 21259ee7; the one later commit changes only a unit test, src/app/records.test.ts |
| src/arena/tags.ts, src/arena/arena.ts, src/styles/arena.css | code | Top 10 tags; found runner, ring and tag in front |
| e2e/normal-look.spec.ts | test | new part `off`; the race cases check the two new rules |
| docs/delivery/WI-20261225-03/records/arena-records.md | doc | names the five records, the reason and Virgo's words |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261225-03-20261225T1710/evidence/fe/race-leader-followed-success-vi-1920.png | screenshot | new, replaces the old one |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261225-03-20261225T1710/evidence/fe/race-found-runner-success-vi-1920.png | screenshot | new, replaces the old one |

The other screenshots of the race, HUD, find list and podium in that folder were taken again on this commit under the same names.

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| T-FE-01 | AC-FE-12's command | n/a | FE/art |
| T-FE-02 | its three specs ran inside the commands of T-FE-10 and the size budget | n/a | attempt 1; its red cases of then are green now |
| T-FE-03 | pnpm exec vitest run src/arena/pose.test.ts | 0 | 35a35970, unchanged; run at 21259ee7 |
| T-FE-04 | pnpm exec vitest run src/arena/assets.test.ts src/arena/residency.test.ts && pnpm build && pnpm exec playwright test e2e/normal-look.spec.ts -g stills | 0 | run at 21259ee7 |
| T-FE-04 | pnpm build && pnpm exec playwright test e2e/normal-look.spec.ts -g canvas | 0 | run at 21259ee7 |
| T-FE-05 | pnpm exec vitest run src/arena/road.test.ts src/arena/road-crowding.test.ts | 0 | run at 21259ee7 |
| T-FE-06 | pnpm exec vitest run src/arena/road-camera.test.ts | 0 | run at 21259ee7 |
| T-FE-07 | pnpm build && pnpm exec playwright test e2e/normal-look.spec.ts -g race | 0 | 1fb5dfe9; Top 10 tags and the found runner in front; run at 21259ee7 |
| T-FE-08 | pnpm exec vitest run src/arena/road-scene.test.ts && pnpm build && pnpm exec playwright test e2e/normal-look.spec.ts -g scene | 0 | run at 21259ee7 |
| T-FE-09 | pnpm build && pnpm exec playwright test e2e/normal-look.spec.ts -g hud | 0 | run at 21259ee7 |
| T-FE-10 | pnpm exec vitest run src/styles/themes.test.ts && pnpm build && pnpm exec playwright test e2e/normal-look.spec.ts -g off && pnpm exec playwright test e2e/theme-landscape.spec.ts -g normal | 0 | 1fb5dfe9 and 21259ee7 |
| T-FE-10 | pnpm build && pnpm exec playwright test e2e/theme-landscape.spec.ts e2e/theme-records.spec.ts e2e/theme-newyear.spec.ts e2e/theme-art.spec.ts --grep-invert lion-fallback && git diff --quiet $(git merge-base main HEAD) -- public/art/sprites public/art/themes/christmas public/art/themes/newyear | 0 | 73 pass in 37 minutes, one spec file after the other because they share a port; run at 21259ee7 |
| T-FE-11 | not run | n/a | FE/art |
| T-FE-12 | not run | n/a | FE/art |
| T-FE-13 | not run | n/a | FE/art |
| T-FE-14 | not run | n/a | FE/art |
| T-FE-15 | not run | n/a | FE/art |
| T-FE-16 | not run | n/a | waits for the artwork |
| test (red), tags and found runner | pnpm exec vitest run src/arena/tags.test.ts | 1 | before the code, 1 of 25 fails |
| records, written | RECORDS_WRITE=1, SCENE_HASH_RECORD=1 and SCENE_HASH_180_RECORD=1 runs of theme-records and theme-landscape in a scratch clone at 40eb35d5 | 0 | five files; the 28 hashes equal the ones main drew in attempt 1 |
| records, compared twice | pnpm exec playwright test e2e/theme-records.spec.ts e2e/theme-landscape.spec.ts -g "unchanged: (normal\|christmas) arena\|normal: the 7 views\|180: the 7 views", in the same clone | 0 | 5 of 5, both times |
| size budget | pnpm exec playwright test e2e/journey-budget.spec.ts | 0 | see AC-FE-11 |
| unit tests after the new records | pnpm exec vitest run | 1 | 1 of 838 failed, twice: src/app/records.test.ts wanted every record from the old commit |
| all unit tests | pnpm exec vitest run | 0 | 838 pass at 495b1c6e |
| typecheck | pnpm typecheck | 0 | at 21259ee7 |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | exit 0. The hop is as before; Virgo now wants running legs, so this criterion will change |
| AC-FE-02 | met | exit 0, with stand-ins |
| AC-FE-03 | met | exit 0 |
| AC-FE-04 | met | exit 0 |
| AC-FE-05 | met | exit 0 |
| AC-FE-06 | met | exit 0. Only the Top 10 and the followed runner have tags; a found runner is painted last, its ring over the others, and no other tag lies on it |
| AC-FE-07 | met | exit 0, on test pieces |
| AC-FE-08 | met | exit 0, both languages and sizes |
| AC-FE-09 | met | exit 0, against the records taken on main |
| AC-FE-10 | met | exit 0 with `--grep-invert lion-fallback`, as ruled: 73 pass. That case fails on main too |
| AC-FE-11 | n/a | T-FE-16. Size so far: JS +6000 B of 10,240, CSS +883 B of 4,096 |
| AC-FE-12 | n/a | FE/art |
| AC-FE-13 | n/a | FE/art |
| AC-FE-14 | n/a | FE/art |
| AC-FE-15 | n/a | T-FE-16, waits for the artwork |

### Assumptions
- Item 1, the stronger hop, was withdrawn before I changed anything: `pose.ts` and its test are as on 4eda4c7c.
- Before GO, tags show for the ten runners the start-line list names, because there is no Top 10 yet.
- A Top 10 tag that finds no room between the others still hides, as today, so fewer than ten can show. The leader's and the followed runner's always show.
- The leader's tag moves to the left of a found runner it would cover. A tag with no room above the head stands beside the figure.
- The guard in `src/app/records.test.ts` now takes the commit of the three arena records it covers from the retake note. The other three records keep the old commit and the old rule.
- Virgo's words on the records reached me through you, not from him; the note says so.

### Open questions
- How the frames of the running movement are made. You said Virgo will choose. FR-354, AC-FE-01 and the "one still a role" of the Brief all describe the hop, so they need a new wording before that work starts.
- All tasks of FE/code that can run now are done. The envelope check accepts PASS only when every task of the lane has exited 0, so the verdict names the decision that is open.

### Handoff notes for next lane
- Running `e2e/theme-newyear.spec.ts` in full rewrites four reports in docs/delivery/WI-20261223-02/perf/; put them back before a commit.
- With several frames a role, the places to change are `loadStill` (assets.ts), the still branch of the sprite loop (arena.ts), `isStill` in the podium, and the texture sum: 195 stills at 192 px take 29 MB, so 8 frames at that size would take about 230 MB, over the 128 MB of NFR-184.
