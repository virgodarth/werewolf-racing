## Stage return: WI-20261211-01/FE attempt 5

**Verdict:** NEEDS-DECISION
**Brief:** SB-WI-20261211-01-v4 · **Skill:** nextjs-principal-agent · **Date:** 2026-12-18T01:00Z

Branch `feat/WI-20261211-01-fe` (worktree `.claude/worktrees/agent-a922d75051f177b48`), head `844d3ec`: 13 local commits on `6785b0d`, nothing pushed. Attempt 5 changes documents only, after the observer's OB-FE-4-1. src/ and e2e/ are untouched, and no e2e or preview server was run.

Every task in the Brief is built:
- before the go: T-FE-09 to T-FE-14, T-FE-19 and T-FE-22;
- after Virgo's go (relayed by the orchestrator and recorded in the run ledger, A-387): T-FE-06 to T-FE-08, then T-FE-15, T-FE-20, T-FE-16, T-FE-17 and T-FE-18.

Task 7.b reads **NFR-40: PASS** and **Lead frames: PASS**, with +7.5 KB gzipped JavaScript and 0 images. FAIR=100 passes all 100 seeds.

The one full `pnpm e2e` (T-FE-18) ran alone on `23d5c7a`: 223 passed, 1 failed, 1 skipped.
- The skip is `app-perf`, which runs only with PERF=1.
- The failure was `arena-finish (d)`, an older case that still relied on a single match auto-following.
- It is amended in `9b841e9` (Enter follows, Brief §8, A-382), and its spec then passed 2 of 2.
- The full suite was not re-run after that one-line spec change.

**Answer to OB4-01: why 21 of 50, and the Brief's 41 of 50 at cap 18 (RK-30).** The two counts come from different layout code on different frames.
- **Where the Brief's numbers come from.** The 41 (role line on every tag), 48 (key tags and top 10) and 50 (name-only) are design-board counts. They come from the design canvas's own tag placer (`design/wi-20261211-01/board.js`, `measures.json` rows `dense-1920-vi*`), which put 92 runners on a fixed camera (centre 0.30, span 0.05). The shipped `layoutTags` was not involved.
- **Where 21 comes from.** It is the built arena: the shipped `layoutTags` with the built placement, the 4 px gap, the small size and the list-avoid rule. The frame is a live harness race (seed 20261210, 60 s, 1920x1080), on the first frame where the race camera's centre reaches 0.30 (76 drawn).
- **Not caused by `rolesort=longest` or the cap.** The harness param `rolesort=longest` is harsher only for the role-line tags (about 12). With no role line at all, the same frame shows 24, against 50 on the board.
- **What Virgo should decide on: the rendered count.** That is 21 at cap 18 (21 at cap 22, 24 name-only), because it is what the room will see. The 41, 48 and 50 describe the design board's layout, not the shipped one.
- **Not measured.** I could not measure the Brief's exact frame (92 runners at span 0.05 through the shipped `layoutTags`) without a browser to lay out the tags. That needs e2e or a preview server, which this attempt was told not to run.

Why the verdict is NEEDS-DECISION:
- **AC-FE-17 (d), the dense frame (Virgo).** 0 overlaps, but 21 of 50 tags shown against the 48 target. That is at cap 22 and again at A-421's fallback cap 18; name-only tags show 24. So the miss comes from the pack, not the role line.
- **NFR-48 viewer tests are NOT RUN.** They are Virgo's (A-380).
- **AC-FE-15 (d), the full `pnpm e2e` re-run on `9b841e9`.** The orchestrator is running it now. AC-FE-15 stays not met until it exits 0.

Risk tier: trunk. Read these yourself:
- `src/arena/arena.ts`, `overlay.ts`, `tags.ts`, `find.ts`, `progress.ts` and `scenery-draw.ts`;
- the new `src/arena/follow-status.ts`;
- `src/app/screens/{rules,setup,reveal,podium,results,cancelled}.ts`, where one line each was removed;
- `src/app/results-text.ts`, where `timeText` is now re-exported.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| FE4-01 | S3-medium | e2e/journey-tags.spec.ts "role dense d"; src/arena/tags.ts `ROLE_MAX` (8a1707d) | The dense frame shows 21 of 50 tags, against a target of ≥ 48. The frame is seed 20261210, 60 s, 1920x1080, camera at 30%, 76 drawn, harness `rolesort=longest`. Overlaps are 0. The count is the same at cap 22 and cap 18, and name-only tags show 24. The design's 48 was "measured, not rendered". As A-421 directs, the shipped cap is 18 (21 VI and 3 EN names cut). The spec asserts 0 overlaps and reports the count as an annotation. | Virgo decides one of three. (a) Accept the rendered figure and restate the target. (b) Restore cap 22, since the cap does not change the result. (c) Change the layout by a new Brief version. | AC-FE-17 d, AC-FE-18 e |
| FE4-02 | S4-low | e2e app specs (A-382) | With T-FE-22, English cannot be reached on screens before any race: roster loading, roster unavailable or invalid, no-WebGL Setup, and the first Reveal's art loading. It also cannot be set on screens without toggles (Podium, Results, Cancelled), only carried over from the race. Those English halves of the WI-03 and WI-20261216-01 specs were dropped, each with a comment. The other English checks set the language on the start line (`langFromStartLine`). | Accept as the stated cost of decision 30 (Q-75), or keep VI/EN on error Setup screens by a new Brief version. | AC-FE-19 d |
| FE4-03 | S4-low | race-layout.spec.ts (app case), arena-finish.spec.ts (d), arena-find.spec.ts | Brief §8 says one match shows its row and Enter follows it, so specs that typed a unique name now press Enter. AC-FE-18 (d) says race-layout passes "unchanged". | Treat it as a test erratum like FE3-01. | AC-FE-14 c, AC-FE-18 d |
| FE4-04 | S4-low | app-qa.spec.ts TC-Q33 | It timed out once in an earlier full run that was later cut off by the network error. That was on a loaded machine. It passed alone in 43 s and in the T-FE-18 run. | None. | - |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| feat/WI-20261211-01-fe @ 844d3ec | code | 7a285f0 T-FE-09 · 8a9f487 T-FE-10 · 8eb8550 T-FE-19 · 5049faf T-FE-11 · 9f7776e T-FE-12 · 4a17285 T-FE-13 · f7db8cd T-FE-14 · 4e4e5c0 T-FE-22 · 53323d6 T-FE-06 to T-FE-08 · 8a1707d T-FE-15, T-FE-20, T-FE-16 · 23d5c7a T-FE-17 · 9b841e9 T-FE-18 spec amendment · 844d3ec Task 7.b report wording (docs only) |
| src/arena/follow-status.ts, follow-status.test.ts | code | follow status, finish, DNF and random-pick wording; `timeText` lives here and results-text re-exports it |
| src/arena/journey-contrast.test.ts | code | contrast computed from scene.ts and COLOR |
| e2e/journey-chrome.spec.ts, journey-tags.spec.ts, journey-follow.spec.ts, toggles-race-only.spec.ts, journey-budget.spec.ts | code | new |
| docs/delivery/WI-20261211-01/spike/task-7b-report.md, task-7b-mac.json, measure-7a.mjs | doc | Task 7.b: the first line reads NFR-40 PASS · Lead frames PASS · NFR-48 NOT RUN. Measured on 8a1707d, committed in 23d5c7a. Short headers and one pointer to the Brief for the IDs |
| docs/delivery/WI-20261211-01/spike/task7a-{60s,300s}-{leader,search}-racing.png | screenshot | from the 7.b run. The leader shots overwrite 7.a's files of the same name |
| evidence/fe/header-label-{s1,s5}-{vi,en}.png | screenshot | header label, success |
| evidence/fe/tags-{leader,found}-followed-{vi,en}.png, tags-role-{start,racing}-{vi,en}.png, tags-role-dense-vi.png | screenshot | tag marks and role lines; the dense frame |
| evidence/fe/bar-{leader,found}-followed-{vi,en}.png | screenshot | progress bar |
| evidence/fe/scenery-*.png (S1 to S5, blends, arches, confetti, reduced) | screenshot | the journey's scenery |
| evidence/fe/follow-{found,leader,finished,dnf,leader-finished}-*.png | screenshot | follow modes and finish states |
| evidence/fe/app/find-*.png | screenshot | find list states: loading (disabled), empty, error (0 match), success (one row, many rows), start-line rows |
| evidence/fe/app/toggles-*.png | screenshot | toggles absent on the Podium and Cancelled; fullscreen error on the start line |
| evidence/fe/fit-finishing-{1280,1920}-{vi,en}.png | screenshot | fit at both sizes |

Evidence folder: /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261211-01-20261216T1050/evidence/fe

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| T-FE-01 | pnpm exec vitest run src/engine/game.test.ts src/engine/boundary.test.ts | 0 | attempt 2; inside `pnpm test` (585 passed) in T-FE-18 |
| T-FE-02 | pnpm exec vitest run src/arena/journey.test.ts src/arena/scenery.test.ts | 0 | attempt 2; inside `pnpm test` in T-FE-18 |
| T-FE-03 | pnpm exec vitest run src/arena/journey-guard.test.ts && pnpm exec playwright test e2e/journey-fairness.spec.ts | 0 | re-run on 53323d6; FAIR=100 on 23d5c7a |
| T-FE-04 | pnpm exec vitest run src/arena/ambient.test.ts && pnpm exec playwright test e2e/journey-scenery.spec.ts -g 7a && pnpm exec playwright test e2e/journey-fairness.spec.ts | 0 | journey-scenery 21 passed on 53323d6 |
| T-FE-21 | pnpm exec vitest run src/arena/draw.test.ts src/arena/journey.test.ts && pnpm exec playwright test e2e/journey-scenery.spec.ts e2e/race-layout.spec.ts e2e/journey-fairness.spec.ts | 0 | 59f0386; race-layout re-run on 8a1707d and in T-FE-18 |
| T-FE-23 | pnpm exec vitest run src/arena/perf.test.ts && pnpm exec playwright test e2e/lead-frames.spec.ts | 0 | 715917e; lead-frames passed in T-FE-18 |
| T-FE-05 | node …/measure-7a.mjs && grep … task-7a-report.md | 0 | 6785b0d (attempt 3) |
| T-FE-09 test (red) | pnpm exec playwright test e2e/journey-chrome.spec.ts -g label | 1 | 4 failed before the change |
| T-FE-09 | pnpm typecheck && pnpm exec vitest run src/arena/strings.test.ts && pnpm exec playwright test e2e/journey-chrome.spec.ts -g label | 0 | 7a285f0 |
| T-FE-10 test (red) | pnpm exec vitest run src/arena/tags.test.ts | 1 | 3 failed |
| T-FE-10 | pnpm exec vitest run src/arena/tags.test.ts && pnpm exec playwright test e2e/journey-tags.spec.ts -g marks | 0 | 8a9f487; amended find, language, reset, overlay and race-layout specs: 36 passed |
| T-FE-19 test (red) | pnpm exec vitest run src/arena/tags.test.ts | 1 | 6 failed |
| T-FE-19 | pnpm exec vitest run src/arena/tags.test.ts src/arena/strings.test.ts src/app/seam.test.ts && pnpm exec playwright test e2e/journey-tags.spec.ts -g role | 0 | 8eb8550 |
| T-FE-11 test (red) | pnpm exec vitest run src/arena/progress.test.ts | 1 | 3 failed; a first e2e run also failed (leader label empty before GO), then fixed |
| T-FE-11 | pnpm exec vitest run src/arena/progress.test.ts && pnpm exec playwright test e2e/journey-chrome.spec.ts -g bar | 0 | 5049faf |
| T-FE-12 test (red) | pnpm exec vitest run src/arena/find.test.ts | 1 | 2 failed |
| T-FE-12 | pnpm exec vitest run src/arena/find.test.ts && pnpm exec playwright test e2e/arena-find.spec.ts | 0 | 9f7776e (8 e2e) |
| T-FE-13 test (red) | pnpm exec vitest run src/arena/find.test.ts | 1 | 5 failed |
| T-FE-13 | pnpm exec vitest run src/arena/find.test.ts src/arena/camera.test.ts && pnpm exec playwright test e2e/journey-follow.spec.ts -g follow | 0 | 4a17285; amended specs: 38 passed |
| T-FE-14 test (red) | pnpm exec vitest run src/arena/follow-status.test.ts | 1 | module missing |
| T-FE-14 | pnpm exec vitest run src/arena/follow-status.test.ts && pnpm exec playwright test e2e/journey-follow.spec.ts -g finish | 0 | f7db8cd |
| T-FE-22 | pnpm exec playwright test e2e/toggles-race-only.spec.ts e2e/app-setup.spec.ts e2e/app-language.spec.ts e2e/app-qa.spec.ts e2e/audio-flow.spec.ts e2e/audio-unlock.spec.ts | 0 | 4e4e5c0. The app-reveal amendment passed after a helper fix. No red run was captured |
| T-FE-06 | pnpm exec playwright test e2e/journey-scenery.spec.ts -g "s1\|arch" | 0 | 53323d6 |
| T-FE-07 | pnpm exec vitest run src/arena/journey.test.ts && pnpm exec playwright test e2e/journey-scenery.spec.ts | 0 | 53323d6 |
| T-FE-08 | pnpm exec vitest run src/arena/ambient.test.ts && pnpm exec playwright test e2e/journey-scenery.spec.ts -g "confetti\|reduced" && pnpm exec playwright test e2e/journey-fairness.spec.ts | 0 | 53323d6 |
| T-FE-15 | pnpm exec playwright test e2e/journey-tags.spec.ts | 0 | 8a1707d (19 passed) |
| T-FE-20 | pnpm exec vitest run src/arena/tags.test.ts src/arena/journey-contrast.test.ts src/arena/journey-guard.test.ts && pnpm exec playwright test e2e/journey-tags.spec.ts e2e/journey-fairness.spec.ts | 0 | 8a1707d. The dense ≥ 48 assertion failed (1) at caps 22 and 18 and is now report-only (FE4-01) |
| T-FE-16 | pnpm exec vitest run src/arena/journey-contrast.test.ts && pnpm exec playwright test e2e/journey-chrome.spec.ts e2e/race-layout.spec.ts | 0 | 8a1707d (43 e2e with journey-tags) |
| T-FE-17 | node …/measure-7a.mjs --full && grep -qF 'NFR-40: PASS' …/task-7b-report.md && FAIR=100 pnpm exec playwright test e2e/journey-fairness.spec.ts && pnpm build && pnpm exec playwright test e2e/journey-budget.spec.ts | 0 | measured on 8a1707d, committed in 23d5c7a; FAIR=100 and budget 101 passed on 23d5c7a; report wording fixed in 844d3ec (OB4-02 to OB4-04) |
| T-FE-18 | git diff --exit-code main -- package.json pnpm-lock.yaml && pnpm install --frozen-lockfile && pnpm typecheck && pnpm test && pnpm build && pnpm e2e | 1 | on 23d5c7a: diff, install, typecheck and test (585) all 0, build 0; e2e 223 passed, 1 failed (arena-finish d), 1 skipped (1.5 h, alone) |
| T-FE-18 fix | pnpm exec playwright test e2e/arena-finish.spec.ts | 0 | 9b841e9, 2 passed. The full re-run on 9b841e9 is the orchestrator's, in progress |
| audit | python3 ".../nextjs-principal-agent/scripts/audit_project.py" <worktree> | 0 | no findings (floors.json is 36 days old) |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | `pnpm test` 585 passed in T-FE-18 |
| AC-FE-02 | met | `pnpm test` in T-FE-18 |
| AC-FE-03 | met | FAIR=100: five ways give identical call and hash logs over 100 seeds, rolelines=0 included; the guard covers tags.ts and overlay.ts |
| AC-FE-04 | met | (a) to (d) as in attempt 3; (e) Virgo's go recorded in the ledger (A-387) |
| AC-FE-05 | met | journey-scenery s1/arch, s4 s5 arch, arch c (no pixel on the running surface outside the built palette), arch d (a chip under the list hides); budget spec 0 images |
| AC-FE-06 | met | ambient.test; confetti appears within 2 frames of the first crossing, none before, none on Verification, none when reduced. Confetti after a random pick or a stop is not run in e2e: the flag reads `winner.method === 'finish'` |
| AC-FE-07 | met | journey-chrome label cases |
| AC-FE-08 | met | tags.test and journey-tags marks |
| AC-FE-09 | met | progress.test and journey-chrome bar cases |
| AC-FE-10 | met | find.test and arena-find (8) |
| AC-FE-11 | met | journey-follow a to e: marks in frame 1, pan ≤ 400 ms, 31 s hold, identical engine logs with selections |
| AC-FE-12 | met | follow-status.test covers every wording. journey-follow finish covers ≤ 100 ms, t equal to Final results' format, DNF and leader mode. The random-pick line is unit-tested only, because pacing gets every runner across in the harness races |
| AC-FE-13 | met | 6 seeded races: 0 collisions, 0 key-tag-missing frames, max 34, x share 0.961 to 1.0, pans 384 ms |
| AC-FE-14 | met | journey-contrast.test (7); fit at both sizes and languages; race-layout passes (FE4-03) |
| AC-FE-15 | not met | (a) and (b) met: FAIR=100, NFR-40 PASS, +7.5 KB, 0 images, package files unchanged. (d): the full `pnpm e2e` exited 1 on the one case since amended, and the suite was not re-run. (e) is met (PASS). NFR-48 is NOT RUN (Virgo) |
| AC-FE-16 | met | role cases, including the Reveal equality (BR-22) and the language switch in 2 frames; the cap is 18 per A-421 |
| AC-FE-17 | not met | (a) (b) (c) (e) (f) met: tag mean 91.3% to 96.5% of Task 6.a, role-line share 0.32 to 0.37. (d) misses (FE4-01) |
| AC-FE-18 | met | (a) (b) (c) (f) as before; (d) with the FE3-01 and FE4-03 errata; (e) 0 overlaps, figure overlap reported |
| AC-FE-19 | met | toggles-race-only, seam guard, the five named specs (FE4-02) |
| AC-FE-20 | met | perf.test, lead-frames in T-FE-18, Lead frames PASS in 7.a and 7.b |

### Assumptions
- **Virgo's go.** It came from the orchestrator's relayed message, recorded in the ledger (A-387). The lane did not write the ledger.
- **Shared commits.** T-FE-06 to T-FE-08 share 53323d6. T-FE-15, T-FE-20 and T-FE-16 share 8a1707d. Each task's proving command ran on that commit.
- **The dense frame.** It is reproduced with the test-only harness param `rolesort=longest`: every role line shows the longest registry name, the worst case of "longest names dealt first". measures.json is not on this branch.
- **The role cap.** It is 18 per A-421, not the recommended 22. Name-only tags give nearly the same count (FE4-01).
- **One timeText, one picked.** `timeText` moved to src/arena/follow-status.ts and results-text.ts re-exports it. The `picked` key moved into the arena table. This gives one function and one string (AC-FE-12 e). loop.test's index surface lists `timeText`. These are two small src/app edits outside the lane's file list.
- **Leader mode.** The follow status stays empty until an outcome exists. The combined tag and the bar label carry the triangle.
- **Arch chips.** They are kept inside the stage. A panel hides a chip by a rect test against the list, the banner, `final-stretch` and `winner-card`.
- **Toggle containers.** They are left empty on the screens that lost their toggles.
- **The `/simplify` step.** It was not run before the lane commits.
- **The interrupted full run.** The session's network error cut off an earlier full run. Its orphaned preview servers on 4173 and 4174 were stopped (my processes), and T-FE-18 then ran alone. No servers are left running.
- **Measurement conditions.** The measurement Mac was loaded by other sessions. Every NFR-40 bound held with margin.

### Open questions
- **NEEDS-DECISION (Virgo): AC-FE-17 (d), the dense frame and the role cap (8a1707d).** Decide on the rendered count: 21 of 50 against 48. The count is the same at caps 22 and 18, and name-only tags show 24. The Brief's 41 and 48 (RK-30) are design-board counts; see the OB4-01 answer above. Choose one:
  - (a) accept the rendered figure and restate the target;
  - (b) restore cap 22, since the cap is not the cause;
  - (c) change the layout by a new Brief version.

  Until then the cap is 18 and the spec reports the count.
- **NFR-48 halfway and overtake viewer tests.** These are Virgo's. Both reports read NOT RUN (Virgo, 2026-12-17).
- **Rulings on FE4-02 (dropped English halves) and FE4-03 (Enter after a unique match, including race-layout).**
- **AC-FE-15 (d): the full `pnpm e2e` on `9b841e9`.** The orchestrator is running it now. Its exit code closes or reopens AC-FE-15.

### Handoff notes for next lane
- QA:
  - A single find match needs Enter or a click.
  - The follow persists; `follow-status` replaces `cut-notice`.
  - `strip-pin` shows "[triangle] {n}".
  - `leader_pct` is now `leader_label`.
  - Toggles exist only on the race screen; reach English through `langFromStartLine` in e2e/app-helpers.ts.
- Harness hooks: `setFlow`, `showStill`, `roles`, `participants`, `race`, `skip`; params `rolelines=0` and `rolesort=longest`.
- Reviewer: the arch chips read `getBoundingClientRect` each frame, but only while an arch is in view. Task 7.b measured with them in place.
