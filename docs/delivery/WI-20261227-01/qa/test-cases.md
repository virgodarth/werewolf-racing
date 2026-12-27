# Test cases: WI-20261227-01 spread the pack (QA, Part 1)

**Status:** designed from the requirements; nothing has run against a build. Sources: Brief SB-WI-20261227-01-v1 (sections 5, 7, 8, 9) and `requirements-delta.md`. There is no story backlog, so each case names its requirement (FR or NFR) in place of a story.

**Setup for every case:** a local build at `http://127.0.0.1:4173/`, never the live site. Unless a row says otherwise: the race page `arena.html`, 200 names, 60 s, seed 1, Normal, stage 1,280 px wide, 60 frames a second.

- **auto** cases are in `specs/spread.spec.ts`, helpers in `specs/spread-helpers.ts`. They step held page time (`e2e/stepped.ts`), so no race waits on the clock and every frame is read.
- The leader's place and the width factor are worked out from the drawn x, the engine's positions and the camera view. No test reads them from the new code.
- **Today's view** in an expected result means every drawn runner is within 0.1 px of `1280 × (0.4 + (position − centre) ÷ span)`. Runners already over the line are left out (gap G-5).

## Brief cases

| TC | Proves | Test data | Steps | Expected | Mode |
|---|---|---|---|---|---|
| TC-01 | AC-FE-01, 02, 03; FR-417, 418, 423; NFR-46, 210 to 213 | Normal and New Year, seeds 1 to 3 | Start; read every frame until the leader is at 85% | Leader at 65% ± 5 points in ≥ 95% of frames from 10% to 80%. Crowding, mean of 10% to 80%: ≤ 60% Normal, ≤ 50% New Year. Sliding back over the ground faster than 10 px/s: ≤ 8% in each of 0 to 1 s, 1 to 3 s, 3 to 6 s and 6 s to 85%. ≥ 180 on screen; 0 pairs in the wrong order. The bar shows the leader's true percentage and its window marks the track the scenery shows | auto |
| TC-02 | AC-FE-01, 04; FR-422 | 49 names, 60 s; 200 names, 300 s | Ready, start, run until the leader finishes. Then run `theme-records`, `journey-scenery` and `same-speed` | Today's view in every frame read, the bar's window as today. Every scene hash equals its record, and `git diff --exit-code a647a12f -- 'docs/delivery/*/records'` gives 0 | auto; existing specs |
| TC-03 | AC-FE-02, 07; FR-421, 419 | Leader at 30%; a runner with a tenth of the field behind it | Find the runner, wait 3 s; press "Theo dõi dẫn đầu", wait 6 s | Within 400 ms of the camera starting (gap G-2), the runner is at 40% in today's view and stays so. After the press the leader is at 65% within 400 ms; the pack spreads by FR-419; order stays true; the leader's place never moves more than 3 points in a frame | auto |
| TC-04 a | AC-FE-05 | New Year, 30 s | Start; sum the ground's travel until the leader is at 85% | Speed within 10% of the 180 s figure in `WI-20261223-03/speed-base.json` (157.6 px/s) | auto |
| TC-04 b | AC-FE-08 | New Year, 30 s, 1920 x 1080, headed, nothing else running, once by day and once with Night race | `PERF=1 pnpm exec playwright test e2e/spread-perf.spec.ts --headed` | Median ≥ 55 fps, 1% low ≥ 45 | auto, `specs/spread-perf.spec.ts` |
| TC-05 | AC-FE-06, AC-DC-01; BR-81 | `results-a647a12f.json`: five races recorded with the engine at `a647a12f` | Run each race to the end. Run `git diff --exit-code a647a12f -- src/engine`. Read the README's camera text | Places 1 to 3 and all crossing times equal the record; exit 0. README gives 65%, 50 names, 180 s, 85% and 97%, and says gaps look wider than they are | auto; shell; README manual: prose needs a reader |
| TC-06 | AC-FE-02, 07; FR-420 | "Nước rút" set at 75% of the course | Read every frame from 75% to the end of the race | 65% until 85%. From 85% to 97% the leader only moves left, at most half a point a frame. From 97% to the end, today's view | auto |

## Added cases

| TC | Proves | Test data | Steps | Expected | Mode |
|---|---|---|---|---|---|
| TC-Q01 | AC-FE-02; FR-417, A-971 | 50 names | Run to 80% | Leader at 65%, gaps wider than true (49 names: TC-02) | auto |
| TC-Q02 | AC-FE-02; FR-418 | 180 s, the longest clock that spreads | Run to 80% | As TC-Q01 (300 s: TC-02) | auto |
| TC-Q03 | AC-FE-03; NFR-210 to 213 | 30 s, Normal and New Year, seeds 1 to 3 | As TC-01 | As TC-01, with crowding ≤ 65% Normal and ≤ 55% New Year, sliding ≤ 15% | auto |
| TC-Q04 | AC-FE-03; NFR-210 | Christmas, seeds 1 to 3 | As TC-01 | Normal's limits. The Brief never measured Christmas | auto |
| TC-Q05 | AC-FE-01, 02; FR-417; UI state "Loading" and "Empty" | 200, 50 and 49 names | Stay on the start line, then start and read the countdown | Every runner at 65% with 200 and 50 names, 40% with 49; the bar's window agrees | auto |
| TC-Q06 | AC-FE-02; FR-421, Q-264 | Runner 150 | Find on the start line, start, run to 20%, press "Theo dõi dẫn đầu" | Today's view through the countdown and race; then the leader at 65% within 400 ms | auto |
| TC-Q07 | AC-FE-02; FR-421 | a: the leader at 30%. b: a runner who takes the lead later | a: find the leader. b: find the runner at 20%, run to 75% | Today's view, also while the found runner leads | auto |
| TC-Q08 | AC-FE-02; FR-420, 421 | Leader at 87% | Find a back runner; press "Theo dõi dẫn đầu" before 97%; find again after 97% | Today's view when found. After the return the leader's place only moves left. From 97%, today's view, found or not | auto |
| TC-Q09 | AC-FE-02; FR-421 | Reduced motion | As TC-03 | Both changes complete in one frame | auto |
| TC-Q10 | AC-FE-04; FR-422 | Leader at 50% | Place the camera with `viewAt`; then show the Verification still | Today's view in both | auto |
| TC-Q11 | AC-FE-02, 04 | Spread race at 50% | Stop, start 49 names; stop, start 50; stop, start 200 | 49: today's view. 50 and 200: 65%, with no width carried over from the last race | auto |
| TC-Q12 | AC-FE-02; FR-421 | The app, 200 names, runner 150 found on the start line | Start; press "Đếm lại"; start; in the race press "Theo dõi dẫn đầu" | The found runner's tag stays at 40% ± 5 points through "Đếm lại" and GO; then the leader's tag is at 65% ± 5 | auto, by name tag: the app page has no trace |
| TC-Q13 | AC-FE-02; NFR-46; Brief review focus | Seeds 1 to 3; then a find | Read every frame to 84%, lead changes included; press "Theo dõi dẫn đầu" 170 ms into a pan | The leader's place holds at 65% to 0.01 point; a new leader is there within 400 ms; the return never jumps and stays between 40% and 65% | auto |
| TC-Q14 | AC-FE-02; FR-418, 419 | none | Read every frame to 84% | One factor for all runners, between 1 and 4.5. The back of the pack falls back at no more than half the leader's advance | auto |
| TC-Q15 | AC-FE-07; FR-27 | 200 names, 30 and 60 s, leader followed and `find=5` | Run `same-speed` (tags), `race-layout`, `journey-tags` and `journey-follow` | 0 tag overlaps, 0 frames without a key tag, ≥ 95% of frames in place, pans ≤ 400 ms | existing specs, updated by FE |
| TC-Q16 | AC-FE-01, 02; FR-423 | Each theme, one 60 s race in the app | Watch the race; compare the bar's marks with the Top 10 list | No shake or jump of ground or runners; the marks are not widened | manual: marks are canvas pixels, and smoothness needs an eye |

## Coverage

| AC | Cases | Count |
|---|---|---|
| AC-FE-01 | TC-01, TC-02, Q05, Q16 | 4 |
| AC-FE-02 | TC-01, TC-03, TC-06, Q01, Q02, Q05 to Q09, Q11 to Q14, Q16 | 15 |
| AC-FE-03 | TC-01, Q03, Q04 | 3 |
| AC-FE-04 | TC-02, Q10, Q11 | 3 |
| AC-FE-05 | TC-04 | 1 |
| AC-FE-06 | TC-05 | 1 |
| AC-FE-07 | TC-03, TC-06, Q15 | 3 |
| AC-FE-08 | TC-04 | 1 |
| AC-DC-01 | TC-05 | 1 |

At 90, 120 and 180 s, the limits of NFR-210 to NFR-213 are checked only by FE's `spread.stat.test.ts`; QA reruns it and does not repeat it in the browser.

## Gaps

Every acceptance criterion has a case. These points are unclear or cannot be tested as written.

| ID | Gap | What the cases do meanwhile |
|---|---|---|
| G-1 | FR-422 says "above 180 s", but the host can pick only 30, 60, 90, 120, 180, 300 or 600 s, so 181 s cannot be raced | Test 180 and 300 s |
| G-2 | FR-421 says "within 400 ms" of following a runner. Today the camera first waits up to 250 ms for the runner's picture. Does the 400 ms include that wait? | Count 400 ms from the camera's start, as FR-27's tests do; allow 250 ms before it |
| G-3 | NFR-210 and NFR-211 do not say whether each race must meet the limit or the mean of the three seeds | Judge the mean, as the prototype did, and print crowding for each seed |
| G-4 | AC-FE-08 names `tet-speed.spec.ts` for a 30 s race, but that spec measures a 60 s race. The AC does not say if Night race is on | Measure 30 s in a new spec, with Night race off and on |
| G-5 | FR-420 asks for today's view "to the end of the race". Runners over the line run on past it, to a point that depends on the frame before | Check all runners who have not crossed |
| G-6 | Phones are not covered (Brief open question 3) | No case |
| G-7 | Section 8 of the Brief lists no test IDs | Use the IDs already in the build, plus the class `.ar-window` for the bar's window |
