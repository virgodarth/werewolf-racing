# Test cases: WI-20261225-03, Normal in Virgo's design

2026-12-26 · QA lane, Part 1 (test design) · Brief SB-WI-20261225-03-v1, requirements version 17, design spec of 2026-12-25 · Nothing has been run: no build exists yet.

**Environment:** the Chrome installed on this Mac, the production build at `http://127.0.0.1:4173/`, no login. Races last 60 s at most. `D=docs/delivery/WI-20261225-03`.

| Run as | Meaning |
|---|---|
| app | Drafted in `specs/qa-normal-look-app.spec.ts`, on the real app |
| harness | Drafted in `specs/qa-normal-look-harness.spec.ts`, on `arena.html?theme=normal&look=1`, most of them with a paused clock so every run samples the same moments |
| cmd | A command QA runs on the head SHA |
| manual | Run by a person or by QA with a screenshot; the reason is given |

**Test data:** `names(n)` and `LONG_NAME` of `e2e/app-helpers.ts`; seeds 1, 2, 3 and 7; the 195 role ids of `role-roster-195.json`. Normal is always picked by hand, because New Year is the default look until 20 February 2027. Stage px are pixels of the 1280 x 720 drawing area.

## 1. Brief cases

### TC-01 Every role has its own picture
- **Proves:** AC-FE-02, AC-FE-12 · Story 14.1, 14.2 · **Given:** Normal picked on Setup

| # | Run as | Step | Expected |
|---|---|---|---|
| 1 | app | Wait until all art is ready | 195 different roles asked for a still or a stand-in; no file of `art/themes/normal/` failed; no placeholder message |
| 2 | cmd | AC-FE-12's command | exit 0: 195 stand-ins, same bytes on a second run, 195 manifest rows that match |
| 3 | cmd | Look for `manifest.json` in `dist/art/themes/normal/` | the manifest is not shipped |

### TC-02 The pack is easier to see and the order is true
- **Proves:** AC-FE-04, AC-FE-06 · Story 14.3 · **Given:** 60 s, 200 runners, seeds 1 to 3

| # | Run as | Step | Expected |
|---|---|---|---|
| 1 | harness | Stop the clock with the leader at 50% | at least 190 runners in view |
| 2 | harness | Compare runners of the same row and depth | the one ahead in the engine is further right, for every pair |

### TC-03 The finish is true
- **Proves:** AC-FE-05 · Story 14.3 · **Given:** 60 s, 200 runners, the leader followed and just finished

| # | Run as | Step | Expected |
|---|---|---|---|
| 1 | harness | Step one frame at a time until 30 runners have finished | nobody is past the line before crossing it; each is on the line within one frame of its crossing |
| 2 | harness | Wait 3 s, then 0.5 s | each finisher ran on by at most 192 stage px (15%) and stands still |

### TC-04 Reduced motion
- **Proves:** AC-FE-01, AC-FE-07 · Story 14.1, 14.4 · **Given:** 40 runners, reduced motion on, then off

| # | Run as | Step | Expected |
|---|---|---|---|
| 1 | harness | Two pictures 1.5 s apart in each of the five places, on the start line | on: identical. Off: different |
| 2 | harness | Read the hop of every runner for 120 frames of a race | on: 0. Off: more than 1 and at most 9% of the height |
| 3 | cmd | `pnpm exec vitest run src/arena/pose.test.ts` | exit 0 |

### TC-05 The host keeps every control
- **Proves:** AC-FE-08 · Story 14.4 · **Given:** Normal, Vietnamese, 200 runners, 60 s, full HD

| # | Run as | Step | Expected |
|---|---|---|---|
| 1 | app | Find "Người chạy 150", press Enter | "Đang theo dõi 150"; the triangle with 150 under the bar; "Theo dõi dẫn đầu" not pressed |
| 2 | app | Press "Theo dõi dẫn đầu" | pressed; the triangle under the bar is gone |
| 3 | app | Press "Âm thanh" | not pressed any more |
| 4 | app | "Dừng đua", then "Dừng, không có người thắng" | Cancelled, then the positions at the stop |
| 5 | app | Measure all race text after steps 1 and 3 | none clipped |
| 6 | manual: a machine cannot hear it | Listen before and after step 3 | the music stops |

### TC-06 Changing the look between races
- **Proves:** AC-FE-03, AC-FE-09, AC-FE-10 · Story 14.1, 14.5

| # | Run as | Step | Expected |
|---|---|---|---|
| 1 | app | Race under Normal, pick Christmas, deal, pick Normal, deal | canvas 1920 x 1080, then 1280 x 720, then 1920 x 1080; under Christmas no file of `art/themes/normal/` is asked for |
| 2 | app | Christmas start line after Normal, and without Normal before it, seed 7 | the same picture, 0 changed pixels |
| 3 | cmd | the commands of AC-FE-09 and AC-FE-10 | exit 0; no record file and none of `public/art/sprites`, `christmas`, `newyear` changed |
| 4 | cmd | `git diff --stat $(git merge-base main HEAD) -- docs/delivery/WI-2026122[23]*` | empty: the old hash records were not rewritten to pass |

### TC-07 The game beside the design
- **Proves:** AC-FE-11, AC-FE-15 · Story 14.5

| # | Run as | Step | Expected |
|---|---|---|---|
| 1 | cmd | AC-FE-11's commands, one headed race, nothing else running | median ≥ 55 fps, 1% low ≥ 45 fps; JS ≤ +10,240 B and CSS ≤ +4,096 B, compressed; no new image outside `public/art/themes/normal/` |
| 2 | manual: only Virgo may approve (R-007) | Read `$D/look-gate.md` | it holds every view AC-FE-15 lists and quotes Virgo's own approval |
| 3 | cmd | `pnpm exec playwright test e2e/normal-look.spec.ts -g records` | exit 0 |

### TC-08 Only approved artwork is used
- **Proves:** AC-FE-13, AC-FE-14 · Story 14.2, 14.4

| # | Run as | Step | Expected |
|---|---|---|---|
| 1 | cmd | In a throwaway copy of the checkout, remove one batch's quote from `art-gates.md`; run AC-FE-13's command | exit code not 0, and the batch is named |
| 2 | cmd | The same with one place's quote and AC-FE-14's command | exit code not 0, and the place is named |
| 3 | cmd | Both commands on the untouched head | exit 0: 195 stills ≤ 3,000,000 B, none above 25,000 B; 16 pieces ≤ 3,500,000 B |
| 4 | cmd | Compare `public/art/themes/normal/index.json` with the approved batches | the same roles |
| 5 | manual: a person must compare pictures | Look at each contact sheet and scene piece | the figure matches Virgo's; no generator mark, tile, label or text |

### TC-09 Five places and clear name tags
- **Proves:** AC-FE-06, AC-FE-07, AC-FE-08 · Story 14.3, 14.4 · **Given:** 200 runners, 60 s, Vietnamese and English

| # | Run as | Step | Expected |
|---|---|---|---|
| 1 | harness | Read the place name from start to finish | the five places once each, in today's order, in the picked language |
| 2 | harness | Collect distance signs and landmark signs | 10% to 90% each seen; start arch, bridge and finish arch each seen |
| 3 | harness | Read the tags every 5 s | only the leader's tag has signs (crown and triangle, as it is followed) and a role; the others show a name alone |

## 2. Added cases

| ID | Proves | Story | Run as | Given and steps | Expected |
|---|---|---|---|---|---|
| TC-Q01 | AC-FE-02 | 14.1 | app | (a) the approved list names V001 and I141. (b) V001 is listed, but its still is missing or has the wrong size. (c) every still and stand-in fails; race to the podium | (a) those two load a still, the other 193 a stand-in. (b) V001 shows its stand-in. (c) the placeholder shows in the find list and on the podium; the race ends without an error |
| TC-Q02 | AC-FE-02 | 14.1 | app | the approved list is missing, a web page, not a list, or empty | all 195 roles show their stand-in |
| TC-Q03 | AC-FE-02, AC-FE-10 | 14.1, 14.5 | app | under Christmas and under New Year, V001's own files are missing | V001 comes from `art/sprites`; nothing of `art/themes/normal/` is asked for |
| TC-Q04 | AC-FE-02 (UI state: loading) | 14.1 | app | hold back every picture, deal 6 runners, go to the start line, then release | the start line stays empty, then all runners show; no placeholder in between |
| TC-Q05 | AC-FE-02 (UI state: success) | 14.1 | app | find a runner; race 3 runners to the podium | the find list uses the new picture; the podium shows the role's own picture |
| TC-Q06 | AC-FE-04 | 14.3 | harness, cmd | seeds 1 to 3, leader at 10, 30, 50, 70 and 90%; then AC-FE-04's command | at least 190 in view at each point; the command exits 0: crowding ≤ 65% on average, none of the five averages above 75%; it prints the lowest count of the race |
| TC-Q07 | AC-FE-04, AC-FE-06 | 14.3 | harness | 200 runners, to 80% of the course | 5 rows, at most 16 depths a row; no runner changes row or depth |
| TC-Q08 | AC-FE-05 | 14.3 | harness | the leader followed for a whole race | 60 to 70% of the width in at least 95% of samples from 2 s after GO to 85% of the course; 50% at the line; no jump in between |
| TC-Q09 | AC-FE-05, AC-FE-06 | 14.3 | harness | the runner in rank 60 is followed until it finishes | 40 to 60% of the width in at least 95% of samples, also after the leader has finished; drawn at twice the size |
| TC-Q10 | AC-FE-02 | 14.1 | harness | 40 frames of running | every runner's feet and shadow keep their place on the road while it hops |
| TC-Q11 | AC-FE-07 | 14.4 | cmd, manual: a seam is judged by eye | `pnpm exec vitest run src/arena/road-scene.test.ts`; watch a 10 s capture of each place | exit 0; no seam, no piece over a runner, no flash |
| TC-Q12 | AC-FE-06 | 14.3 | harness | the runner in rank 40 is followed | crown and role on the leader's tag; triangle and role on the found runner's; no other signs; its number under the bar |
| TC-Q13 | AC-FE-06 | 14.4 | harness | the start line, before GO | every tag is a name alone |
| TC-Q14 | AC-FE-06 (BR-70) | 14.3, 14.5 | harness | seeds 1 to 3 under the new Normal, today's Normal and Christmas | the same places, crossing times and engine calls |
| TC-Q15 | AC-FE-07 (UI state: error) | 14.4 | harness | every scene piece is missing | the race runs to its end on the plain road, without an error |
| TC-Q16 | AC-FE-08 | 14.4 | harness | a found runner, at 1920 x 1080 and 1280 x 720, both languages | status, place name, follow line, find field, follow button and lead message inside the boxes of the design spec (4 stage px slack); percent above the bar, triangle under it; no text clipped |
| TC-Q17 | AC-FE-08 | 14.4 | app | both sizes, both languages: start line, countdown, racing | Start, New race, Restart countdown, Stop, Find, Follow, Sound, VI, EN and Fullscreen are there by name; those checked on the start line and in the race are at least 30 stage px high and nothing covers them |
| TC-Q18 | AC-FE-08 | 14.4 | harness | text on tags, clock, Top 10, status, place and percent, in all five places | contrast at least 4.5:1 against the pixels behind it |
| TC-Q19 | AC-FE-07 | 14.4 | harness | the strip behind the far kerb for 10 s, in all five places | brightness of each 64 px tile varies by at most 10% |
| TC-Q20 | AC-FE-03 | 14.1 | app | windows 1920, 900, 899 and 812 px wide | canvas 1920 x 1080 for the first two, 1280 x 720 for the others |
| TC-Q21 | AC-FE-09 | 14.5 | app | `?parts=-look`, then the page without it | today's Normal: `art/sprites` and 1280 x 720; then the new look again, so nothing was stored |
| TC-Q22 | AC-FE-02 | 14.1 | app | the date is 21 February 2027 and nothing is picked | Normal is the default and loads 195 new pictures |
| TC-Q23 | AC-FE-02, AC-FE-03 | 14.1 | harness | a race with 200 runners and a found runner, at 1920 x 1080 and 812 x 375 | textures ≤ 128 MB and ≤ 64 MB |
| TC-Q24 | AC-FE-09 | 14.5 | harness | the arena test page without and with `look=1` | today's Normal; then the new look |
| TC-Q25 | AC-FE-06, AC-FE-08 | 14.4 | app | one runner whose name is `<img src=x onerror=…>` | shown as plain text on the tag, in the Top 10 and on the podium; no script runs; a race with one runner works |
| TC-Q26 | AC-FE-08 | 14.4 | app | 12 runners, 30 s, until the Final stretch, both languages | one clock only; it grows from 40 to 56 px in its place at the top left; the status reads "Nước rút" / "Final stretch"; no text clipped |
| TC-Q27 | AC-FE-06, AC-FE-08 | 14.3, 14.4 | manual: rings, skull and bar are drawn on the canvas, with no text or id | full-HD screenshots with the leader followed and with a found runner; pick colours with a colour picker | golden ring for the leader, white for the found runner, each at least 3:1 against the lightest road stone; gold bar to the skull; no other runners, camera window, bridge or flag on the bar |
| TC-Q28 | AC-FE-05, AC-FE-08 | 14.3 | manual: needs a judgement by eye; the rule itself is in `road-camera.test.ts` | leader and found runner at the Top 10's height and beside the lead message; "Xuất phát" and "Đích" with the triangle near each end | no plate covers the followed runner; each end label hides while the triangle is within 80 px of it |
| TC-Q29 | AC-FE-01, AC-FE-02 (UI state: success) | 14.1 | cmd, manual: a movement is judged by eye | `pnpm exec vitest run src/arena/animation.test.ts src/arena/pose.test.ts`; watch a finish and the podium | exit 0; victory jumps, defeat slumps once and holds; when the clock runs out, the picked runner stands idle and the others that have not crossed show defeat |
| TC-Q30 | AC-FE-09 | 14.5 | cmd | `grep -rnE "normal" src --include='*.ts' --include='*.css'`, read against the merge base | no new line outside `themes.ts` names Normal for this look (R-026) |
| TC-Q31 | AC-FE-13, AC-DC-01 | 14.2 | cmd | the added lines of the diff, searched for "official" and "chính thức"; AC-DC-01's command | no text or comment calls a role official (R-002); exit 0 |

**Left to the FE lane's own tests**, because no page can show it: depth ties by lane, the gap factor's speed (0.2 per second), the "no plate covers" rule for all 80 places on the road, and the share of a sudden step in a movement (AC-FE-01, AC-FE-04, AC-FE-05). QA runs those commands and reads their assertions.

## 3. Cases per acceptance criterion

| AC | Cases | IDs |
|---|---|---|
| AC-FE-01 | 2 | TC-04, TC-Q29 |
| AC-FE-02 | 10 | TC-01, TC-Q01, TC-Q02, TC-Q03, TC-Q04, TC-Q05, TC-Q10, TC-Q22, TC-Q23, TC-Q29 |
| AC-FE-03 | 3 | TC-06, TC-Q20, TC-Q23 |
| AC-FE-04 | 3 | TC-02, TC-Q06, TC-Q07 |
| AC-FE-05 | 4 | TC-03, TC-Q08, TC-Q09, TC-Q28 |
| AC-FE-06 | 9 | TC-02, TC-09, TC-Q07, TC-Q09, TC-Q12, TC-Q13, TC-Q14, TC-Q25, TC-Q27 |
| AC-FE-07 | 5 | TC-04, TC-09, TC-Q11, TC-Q15, TC-Q19 |
| AC-FE-08 | 9 | TC-05, TC-09, TC-Q16, TC-Q17, TC-Q18, TC-Q25, TC-Q26, TC-Q27, TC-Q28 |
| AC-FE-09 | 4 | TC-06, TC-Q21, TC-Q24, TC-Q30 |
| AC-FE-10 | 2 | TC-06, TC-Q03 |
| AC-FE-11 | 1 | TC-07 |
| AC-FE-12 | 1 | TC-01 |
| AC-FE-13 | 2 | TC-08, TC-Q31 |
| AC-FE-14 | 1 | TC-08 |
| AC-FE-15 | 1 | TC-07 |
| AC-DC-01 | 1 | TC-Q31 |

## 4. Gaps

Questions marked **Virgo** need his answer. The others are for the orchestrator or a lane. No answer was guessed: the last column says what the drafts do until then.

| ID | For | Gap | What the drafts do until then |
|---|---|---|---|
| G-01 | FE | Brief section 8 names no test ids | They use the ids already on `main` (`arena-root`, `name-tag`, `leader-pct`, `strip-pin`, `final-stretch` and others) and a few classes (`.ar-tag-name`, `.ar-find-sprite`). FE keeps these, or lists the new ones |
| G-02 | FE | The API sketch does not say what the arena test page reports for the new look | They need `x`, `row`, `bob`, `scale` and `footY` in stage px, with `footY` on the road and `bob` 0 at rest |
| G-03 | FE | No file names are given for the 16 scene pieces | Any other picture under `art/themes/normal/` counts as a scene piece |
| G-04 | **Virgo** | When scene pieces or the approved list fail to load, should Setup show a message, as New Year does? No text exists for Normal | Not checked |
| G-05 | FE | "45 px to the left for each row": in steps, or evenly across the 16 depths too? | Half a row (22.5 px) of tolerance in every position check |
| G-06 | **Virgo** | "At most 10%" light change: from darkest to brightest, or 10% each way? "Slowly" has no number either | Darkest to brightest, at most 10% |
| G-07 | **Virgo** | A distance sign "every 10%": also at 50%, where the bridge already says 50%, and at 0 and 100%, where the arches stand? | 10% to 90% must each be readable; one 50% on the bridge is enough |
| G-08 | FE | The window crosses 900 px during a race: does the drawing size change at once or at the next race? | Only the size on Setup is checked |
| G-09 | FE | The design gives no place for Start, New race, Restart countdown, Skip to results, the finished count, the winner card and Fullscreen | FR-371: where they are today; only name, height and "not covered" are checked |
| G-10 | **Virgo** | The skull shows "the percent". Today the label also has the runner's number ("144 · 43%") | Only that a percent is there and stands above the bar |
| G-11 | FE | "In view" is not defined for a runner behind the Top 10 or cut by the edge | A runner counts when its feet are between x 0 and 1280 |
| G-12 | FE | The loading rule has no limit: a picture that never answers would keep the start line empty for ever | Not checked |
| G-13 | - | "The game beside his picture", "same style" and "no visible seam" have no measure except Virgo's eye | Manual cases TC-07, TC-08 and TC-Q11 |

Every acceptance criterion and every story has at least one case.
