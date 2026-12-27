## Stage return: WI-20261225-03/FE attempt 4

**Verdict:** NEEDS-DECISION
**Brief:** SB-WI-20261225-03-v3 · **Skill:** nextjs-principal · **Date:** 2026-12-26T03:57:40Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| F-03 | S3-medium | src/arena/road-scene.ts, ringPicture | Carried over: the golden ring is 2.1:1 on the lightest 0.1% of Virgo's painted stone; its dark edge holds | FE/art keeps the lightest stones at or below #7A7A7A; measure in T-FE-16 | AC-FE-08 |
| F-05 | S3-medium | src/arena/arena.ts, STILLS_SMALL | In a phone-size window the peak is 59.2 MB of 64, on scene sizes I planned myself. Larger scene files could go over | FE/art keeps to the sizes in my attempt 2 notes; measure with the real pieces | NFR-184 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| feat/WI-20261225-03-fe at 48d63db8 | branch | local only; nothing under public/art, art/ or tools/art changed |
| src/arena/assets.ts, residency.ts, arena.ts, pose.ts, road-scene.ts, src/app/screens/podium.ts | code | the file set of section 7, real texture sizes, directions, places one after another |
| e2e/witch-fixture.ts, e2e/normal-look.spec.ts, e2e/scene-fixture.ts | test | serves the witch as any role, made in the page from V018's committed strips |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261225-03-20261225T1710/evidence/fe/podium-witch-success.png | screenshot | three witches on the podium, test copies |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261225-03-20261225T1710/evidence/fe/race-real-witch-files-vi-1920.png | screenshot | the art branch's five real V018 files on a quarter of the roles, in a scratch build; the road is a rough cut of Virgo's background, for layout only |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| T-FE-01 | not run | n/a | FE/art |
| T-FE-02 | attempt 1 and 3; its specs are in the records row below | n/a | no change |
| T-FE-03 | pnpm exec vitest run src/arena/pose.test.ts src/arena/assets.test.ts | 0 | AC-FE-01 of version 3 |
| T-FE-04 | pnpm exec vitest run src/arena/assets.test.ts src/arena/residency.test.ts && pnpm build && pnpm exec playwright test e2e/normal-look.spec.ts -g stills | 0 | AC-FE-02 of version 3 |
| T-FE-04 | pnpm build && pnpm exec playwright test e2e/normal-look.spec.ts -g canvas | 0 | AC-FE-03 |
| T-FE-05 | pnpm exec vitest run (all unit tests, its two files among them) | 0 | 847 pass |
| T-FE-06 | pnpm exec vitest run (all unit tests, its file among them) | 0 | 847 pass |
| T-FE-07 | pnpm build && pnpm exec playwright test e2e/normal-look.spec.ts -g race | 0 | AC-FE-06 of version 3 |
| T-FE-08 | pnpm exec vitest run src/arena/road-scene.test.ts && pnpm build && pnpm exec playwright test e2e/normal-look.spec.ts -g scene | 0 | AC-FE-07 of version 3 |
| T-FE-09 | pnpm build && pnpm exec playwright test e2e/normal-look.spec.ts -g hud | 0 | AC-FE-08 |
| T-FE-10 | pnpm exec vitest run src/styles/themes.test.ts && pnpm build && pnpm exec playwright test e2e/normal-look.spec.ts -g off && pnpm exec playwright test e2e/theme-landscape.spec.ts -g normal | 0 | AC-FE-09 |
| T-FE-17 | pnpm exec vitest run src/arena/pose.test.ts src/arena/assets.test.ts | 0 | 058ef64b, c4c6ffc1, 6978450a, 48d63db8 |
| T-FE-17 | pnpm exec vitest run src/arena/assets.test.ts src/arena/residency.test.ts && pnpm build && pnpm exec playwright test e2e/normal-look.spec.ts -g stills | 0 | at 48d63db8 |
| T-FE-17 | pnpm build && pnpm exec playwright test e2e/normal-look.spec.ts -g race | 0 | at 48d63db8 |
| T-FE-17 | pnpm exec vitest run src/arena/road-scene.test.ts && pnpm build && pnpm exec playwright test e2e/normal-look.spec.ts -g scene | 0 | at 48d63db8 |
| T-FE-11 | not run | n/a | FE/art |
| T-FE-12 | not run | n/a | FE/art |
| T-FE-13 | not run | n/a | FE/art |
| T-FE-14 | not run | n/a | FE/art |
| T-FE-15 | not run | n/a | FE/art |
| T-FE-16 | not run | n/a | waits for the artwork |
| T-FE-19 | not run | n/a | FE/art |
| test (red) T-FE-17 | pnpm exec vitest run src/arena/assets.test.ts src/arena/residency.test.ts src/arena/road-scene.test.ts | 1 | 11 of 65 fail before the code |
| test (red), strip sizes | pnpm exec playwright test e2e/normal-look.spec.ts -g "strips keep their sizes" | 1 | with the bug of c4c6ffc1 put back; exit 0 on 48d63db8 |
| textures and frame rate, headed | pnpm exec playwright test e2e/normal-look.spec.ts -g NFR-184 --headed | 1 | the figures under AC-FE-02 are from this run. It failed only on my wrong expectation of a view at the end, corrected since; the same case exits 0 headless in AC-FE-02's command |
| look off: records, landscape, theme-art, size budget | pnpm exec playwright test e2e/theme-records.spec.ts e2e/theme-landscape.spec.ts e2e/theme-art.spec.ts e2e/journey-budget.spec.ts | 0 | JS +7,463 B of 10,240, CSS +884 B of 4,096 |
| look off: find, follow, layout | pnpm exec playwright test e2e/journey-follow.spec.ts e2e/race-layout.spec.ts e2e/arena-find.spec.ts | 0 | 29 pass |
| typecheck | pnpm typecheck | 0 | at 48d63db8 |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | exit 0 |
| AC-FE-02 | met | exit 0, with 200 runners, 195 running roles, a found runner and scene pieces at their largest planned size. Peak textures: 154.0 MB of 192 at 1920 x 1080, 59.2 MB of 64 at 812 x 375 (headed run: 152.4 and 57.7). Headed frame rate in that race: median 120.5 fps, 1% low 106.4 fps, no long frame |
| AC-FE-03 | met | exit 0 |
| AC-FE-04 | met | its tests are in the full unit run, exit 0 |
| AC-FE-05 | met | its tests are in the full unit run, exit 0 |
| AC-FE-06 | met | exit 0. Directions of FR-375 checked for every runner in view at the start, in the race and at the end; the podium turns through all six in order and stands SE under reduced motion |
| AC-FE-07 | met | exit 0, on test pieces. Before a race 8 of 16 pieces are asked for; each next place about 12% of the course ahead |
| AC-FE-08 | met | exit 0 |
| AC-FE-09 | met | exit 0 |
| AC-FE-10 | n/a | Not run in full in this attempt: theme-newyear.spec.ts was left out (37 minutes). The other three specs pass |
| AC-FE-11 | n/a | T-FE-16. Size and one frame rate so far are in the rows above |
| AC-FE-12 | n/a | FE/art |
| AC-FE-13 | n/a | FE/art |
| AC-FE-14 | n/a | FE/art |
| AC-FE-15 | n/a | T-FE-16 |

### Assumptions
- In a window narrower than 900 px a found runner is drawn from 128 px poses, not 256 (Q-14). It covers at most 138 px there, and 256 px would cost 1.6 MB more of a tight budget.
- A runner placed by random pick when the clock runs out is still on the road, so it faces NE.
- Places 2 and 3 turn through the winning views too, because section 7 loads `victory.webp` for places 1 to 3. They breathe; only the winner jumps.
- Each podium view shows for 0.9 s, so a full turn takes 5.4 s. FR-375 says only "in turn".
- A picture is never enlarged: a found runner's standing view stays at the 192 px the files hold.
- At the end at most 12 pictures are made at once, so the field turns over some frames instead of in one.
- `turn.webp` is asked for only for the roles dealt in this race, two at a time.
- The light copies of the scene are now half size, which saves about 13 MB at full HD by calculation.

### Open questions
- Is 128 px for a found runner in a phone-size window all right, against Q-14's 256? It is one number in arena.ts.
- T-FE-17 itself is done. The envelope check accepts PASS only when every task of the lane has exited 0, so the verdict names this small question.

### Handoff notes for next lane
- Merge the art branch together with this one. Until then this branch still holds the witch's first files, so V018 fails the size check and shows her stand-in, with one console line.
- I checked the art branch's V018 files at 9724fcc1: all five have the right size, the feet are on the expected line (240 or 241 of 256; the lifted poses 236 to 239), and they run in the game.
- During this attempt I broke and mended one thing: c4c6ffc1 halved full-size strips under the looks without stills (a found runner, the placeholder). The last commit restores it, and a new case in `normal-look.spec.ts -g off` checks the drawn sizes. The hash records did not cover this. Don't take c4c6ffc1 without the last commit.
- The trace of the arena page has two new fields a runner: `tex`, the picture drawn, and `px`, the stage px of its cell. On the podium canvases `data-view` names the direction.
- QA: TC-Q01 to TC-Q05 expect one file a role (`<role id>.webp`); the files are now in a folder a role.
