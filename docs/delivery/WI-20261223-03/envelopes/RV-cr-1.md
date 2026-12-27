## Stage return: WI-20261223-03/RV attempt 1

**Verdict:** PASS
**Brief:** SB-WI-20261223-03-v1 · **Skill:** engineering:code-review · **Date:** 2026-12-25T09:20:15Z

### Findings
Reviewed `git diff 6f16184b d994fbf3 -- src e2e` in five parts. No S1 or S2. Spec findings come first, then quality.

| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV-cr-1-01 | S3-medium | src/arena/arena.ts:443 | [spec] In a Marathon, the Verification still can leave a prize winner out of the picture. Its span is now capped at 0.045 of the course (0.15 before), centred on the finish line. In 13 of 120 simulated 600 s races (6 of 30 with 10 runners, 4 of 30 with 30, 3 of 30 with 200, 0 of 30 with 8), the 2nd or 3rd placed runner stood left of the screen edge. It was 0 of 240 at 180 s and 300 s. On the live site: for the 2.5 s of the referee still, the room sees the winner at the line but not every prize runner, and the still has no name tags or ranked list. The result is right. The Brief (section 8, A-722) asks for this framing and does not mention the effect | The strategist or Virgo decides. If prize runners must show, pass `Math.max(k, 1)` to the still's `viewTarget` call only: 300 s and 600 s then frame as before this item and 30 s to 180 s do not change | AC-FE-05 |
| RV-cr-1-02 | S3-medium | src/arena/camera.ts:21, 103 | [quality] The camera's settle distance `SPAN_SNAP` (0.0005 of the course) did not scale with k. In a Marathon the final-stretch zoom ends with a jump: its last 11% closes in one frame, a 4.9% change of view width. A figure at the left edge moves about 25 px and one at the right edge about 38 px on the 1280 px stage (at 180 s: 8 and 12 px; at 30 s: 1 and 2 px). This passes the limit camera.test.ts sets for a step (at most 10% of the gap in a frame). On the live site: a small hitch near the end of each Marathon | Scale it: give `CameraView.step` a `k = 1` argument, compare with `SPAN_SNAP * k`, and pass k in arena.ts:445. At k = 1 nothing changes. Add the existing one-frame test at k = 0.3 | AC-FE-03 |
| RV-cr-1-03 | S3-medium | src/arena/journey.test.ts:109 | [quality] The k wiring in arena.ts is thinly tested. Three broken copies each passed all 277 tests under src/arena: the still without k, the follow camera without k, and k kept from the previous race. The e2e `tighten` case should catch the second, by reading. No test in the diff covers the other two: the guard only matches source text, and no test runs a second race at another clock. On the live site nothing is wrong today; a later edit could run a 30 s race with Marathon framing unnoticed | Add to the guard: both `viewTarget` calls end in `, k)`, and the k line stands alone inside the `change !== 'none'` block. Better: one harness case that runs 600 s, stops, starts 30 s and expects `trace().k` to be 6 | AC-FE-05 |
| RV-cr-1-04 | S4-low | e2e/same-speed.spec.ts:123, 153, 262 | [quality] The `overlap` and `gate` cases have no opt-in switch. Every `pnpm e2e` runs 12 full races for a report nobody gates, waits for a gap in a live Marathon, and rewrites the tracked `perf/overlap.md` with a new date. Hosts see nothing; the suite is slower and leaves a changed record behind | Skip them unless an environment variable is set, as `harness-rate` does with SPEED=1, and set it in the AC-FE-10 and AC-FE-13 commands | AC-FE-10, AC-FE-13 |
| RV-cr-1-05 | S4-low | e2e/app-perf.spec.ts:12 | [quality] `PERF_SEEDS` is a list of seeds, but its comment says "PERF_SEEDS=1 runs one race". `PERF_SEEDS=3` runs only seed 3, not three races. Hosts see nothing | Reword: "a comma-separated list of seeds; PERF_SEEDS=1 runs seed 1 only" | AC-FE-11 |
| RV-cr-1-06 | S4-low | src/app/setup-parse.ts:43, e2e/qa-harness.spec.ts:29 | [quality] Two comments still say "six presets"; there are seven. Hosts see nothing | Change both to "seven", or drop the number | AC-FE-06 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| d994fbf3 | commit | Reviewed in the read-only worktree; nothing in it was changed |
| /private/tmp/claude-502/s/939113858209/scratchpad/rv | scratch copy | Used for the simulations and broken copies; not for committing |

### Checks run
"Simulated" means the real engine and the real camera functions stepped in Vitest in the scratch copy, without a browser.

| Check | Command | Exit code | Result |
|---|---|---|---|
| affected unit tests | `vitest run` on the camera, journey, decor, scenery-draw, options, strings, replay-base and pacing tests | 0 | 96 passed on the unchanged copy |
| break-it: engine: a 300 s seed gives another result | `replay-base.test.ts` on the new `pacing.ts`, then on the one from 6f16184b | 0 | held: all 480 recorded races match with both files, so the record is the old engine's |
| break-it: engine: the new table row moves an old preset | compared the rows of `pacing.ts` at 6f16184b and d994fbf3 | 0 | held: one added row, equal to the one in calibrate.log; the other six are identical |
| break-it: engine: clocks 45, 450 and 900 give a broken pace | called `baseCrossSeconds` with 200 runners | 0 | held: ratios 0.937, 0.912 and 0.910; 900 s uses the 600 s row; neither page can pick these clocks |
| break-it: camera: a 30 s race following a back runner zooms before the leader reaches 85% | simulated 30 s with 200 runners (40th followed) and 10 runners (8th followed), 60 s with 200, 3 seeds each | 0 | held: span never below 0.05 × k before 85%, then down to 0.035 × k; the panel leads the zoom by about 6 s at 30 s and 1 to 2 s at 60 s |
| break-it: camera: a race stopped mid-Marathon leaves its k on the next 30 s race | stepped the engine through 600 s, stop, 30 s with the same seed, applying arena.ts's race-change rule | 0 | held: k goes 0.3, then 1 on setup, then 6 |
| break-it: camera: 1 runner at 600 s gives a zero or invalid view | simulated 3 seeds | 0 | held: span 0.015, then 0.0105 in the final stretch |
| break-it: camera: `courseK` returning 1 does not restore today's view | scratch copy with `courseK` = 1, `vitest run src/arena` | 1 | held: only the two tests that assert scaling fail (275 of 277 pass); every use of k then has its k = 1 value |
| break-it: camera: the Verification still loses a prize runner | simulated 30 races for each of 180, 300 and 600 s with 8, 10, 30 and 200 runners; 3 races each at 30 s | 0 | broke at 600 s only (RV-cr-1-01); 30 s, 180 s and 300 s held |
| break-it: camera: the zoom jumps at some clock | stepped `CameraView` from 0.05 × k to 0.035 × k at 60 and 120 Hz | 0 | broke at 600 s (RV-cr-1-02); 30 s and 60 s are smoother than 180 s |
| break-it: journey: the wide 30 s blends overlap or the header name flickers | swept the camera over the course at k = 6; simulated full races at 5 clocks | 0 | held: never two blends at once; the header name never goes back and ends on the last setting |
| break-it: journey: the 30 s view needs more 10% labels than the page has | `planScenery` at span 0.9 | 0 | held: at most 9, and overlay.ts has 12 |
| break-it: decor: reduced motion at 30 s moves the snow or wipes a blend | read `flakes`, `drawScenery`, `planScenery` | 0 | held: the snow's clock stays at 0, though it still shifts with the camera as before; a blend is a cut; the far layers stand still |
| break-it: decor: the scenery restarts when a back runner is found in a Marathon | simulated `find` on the last runner at 50% and 84%, 3 seeds | 0 | held: the largest camera step is 0.08 of the view; a restart needs more than 1 |
| break-it: setup: switching language with Marathon picked loses the button's spoken name | read `Texts.bind`, `Texts.write` and setup.ts:46-50 | 0 | held: text and `aria-label` are both rewritten; the picked clock is not touched |
| break-it: setup: 450 or 900 gets in through the options or the harness | read `set`, `checkPreset` and the harness `PRESETS` check; options.test.ts | 0 | held: both refuse any clock not in the list |
| break-it: setup: Marathon is lost after a stop, or the arrow keys stop at it | read setup.ts `show` and the arrow-key handler | 0 | held: `lastSetup` 600 is a preset and stays picked; the keys wrap by list length |
| break-it: tests: the camera and snow tests pass with the feature off | the `courseK` = 1 copy above | 1 | held: AC-FE-03 and the AC-FE-04 snow test fail, as they should |
| break-it: tests: arena.ts can lose k unnoticed | three broken copies of arena.ts, `vitest run src/arena` each | 0 | broke: all three pass 277 of 277 (RV-cr-1-03) |
| break-it: tests: the pause for the mid-race still distorts the frame-rate figures | read app-perf.spec.ts | 0 | held: a NaN marks the pause and both gaps around it are filtered out |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | Records are in the tree; the seeded-results record was checked against the old engine |
| AC-FE-02 | met | Three engine lines changed; replay passes. The statistic runs are the lane's |
| AC-FE-03 | met | Tests and simulation; see RV-cr-1-02 |
| AC-FE-04 | met | Tests and simulation |
| AC-FE-05 | met | Code read; the lane's `tighten` run exited 0; see RV-cr-1-01 and RV-cr-1-03 |
| AC-FE-06 | met | Code read, unit tests; the browser half is the lane's run |
| AC-FE-07 | met | Test read; speed.md: 21 cells, 0.997 to 1.031 |
| AC-FE-08 | met | The lane's run; not repeated |
| AC-FE-09 | met | The lane's run; not repeated |
| AC-FE-10 | met | Test read; the lane's run |
| AC-FE-11 | met | Reports at 5b69481f pass: three races at 30 s, one at 600 s. The report cites Virgo's decision for one race; the ledger was not read |
| AC-FE-12 | met | The lane's run: 1.010 and 1.001 |
| AC-FE-13 | met | look-gate.md lists 14 stills; the images were not opened |
| AC-FE-14 | n/a | Not reviewed, and still open. The Brief puts it after this review (T-FE-11, review part 5), and that work is not in the diff: two test titles still carry the @q171 tag and there is no rerecord.md |

### Assumptions
- AC-FE-14 is marked n/a because the validator refuses a PASS beside "not met". The criterion is not met: the change went live without it.
- PASS means no open S1 or S2 in this code. It is not approval of the merge that already happened, and it does not close AC-FE-14.
- The simulations use the leader or a found runner and the engine's own positions. They do not draw a frame.

### Open questions
- RV-cr-1-01: must the referee still show all prize runners in a Marathon? For the strategist or Virgo. (non-blocking)
- cannot-verify: frame rate on anything but the M4 Pro. A default 60 s race with 200 runners now draws all 200 for the whole race (79 to 96 before, leader followed; overlap.md). Step: on the event machine and one phone, run a 60 s race with 200 names and record the median and 1% low fps. (non-blocking)
- cannot-verify: how visible RV-cr-1-01 and RV-cr-1-02 are. Step: open `arena.html?n=10&seed=2&clock=600&lang=vi`. In the simulation of that seed, the 2nd and 3rd runners were at x = -78 and -230 in the still. The final-stretch zoom and the still need the app page (`/?seed=2`, 10 names, Marathon) or the harness's `setFlow` and still hooks. (non-blocking)

### Handoff notes for next lane
- RV-cr-1-02 is the simplest to fix: one argument and one test, with no change at 180 s.
- T-FE-11 still has to re-record the @q171 hashes and run the whole e2e suite; the diff alone does not show that suite passing.
