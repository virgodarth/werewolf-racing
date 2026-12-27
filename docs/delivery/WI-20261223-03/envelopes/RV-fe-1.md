## Stage return: WI-20261223-03/RV attempt 1

**Verdict:** PASS
**Brief:** SB-WI-20261223-03-v1 · **Skill:** nextjs-reviewer-agent · **Date:** 2026-12-25T09:25:00Z

### Findings
Part 1 (`[spec]`) first, then Part 2 (`[quality]`). No S1 or S2.

| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV-fe-1-01 | S4-low | src/arena/arena.ts:419 | 🟢 [spec] Brief FAQ Q-06 says finishers stop at the same screen place at every clock. They do not in short races with few runners. The race ends when the last runner crosses, and the run-out now takes about 1.7 s instead of 0.3 s at 30 s. Simulated, 6 seeds, where the winner stands when the race ends: 30 s with 10 runners 54% to 65% of the width (70% with k = 1); 30 s with 3 runners 44% to 59% (63% to 70% with k = 1); 60 s with 10 runners 53% to 70%. On the live site: in a small 30 s or 60 s race the winner stops nearer the finish line than before, still in view. Places are not affected | Accept, and correct Q-06 in the as-built section. No code change needed: 180 s races with 3 runners already did this (40% to 70%) | AC-FE-05 |
| RV-fe-1-02 | S3-medium | src/arena/camera.ts:103 | 🟡 [quality] `SPAN_SNAP` (0.0005 of the track) is not scaled by k, while the span it settles is. At 600 s the final-stretch span is 0.0105, so the zoom ends with a 4.8% jump in one frame. Measured with `CameraView` alone at 60 Hz: a point near the right edge moves 3.0 stage px per frame, then 35.8 px in the last one (about 54 px at 1080p). At 180 s the last frame moves 11.2 px. At 300 s it is 18.4 px. On the live site: in a Marathon the picture hitches once as the camera finishes zooming in near the line, and again when it widens after the winner. The result is not affected | Give `CameraView.step` a last argument `k = 1`, compare with `SPAN_SNAP * k`, and pass the race's k at the call in `arena.ts` (and in `speed.stat.test.ts`). 180 s stays identical. Test: at k = 0.3 the last ease frame moves the edge no more than it does at k = 1 | AC-FE-03 |
| RV-fe-1-03 | S3-medium | src/arena/scenery-draw.ts:568; src/arena/arena.ts:443 | 🟡 [quality] Two of the places that pass k have no test. I removed k from the `planJourney` call in `drawScenery`, then from the Verification still's `viewTarget` call: all 277 tests under src/arena passed both times. The tests call `planJourney` directly, and the 60 s picture hashes that would see the blend are excluded (`@q171`). The live code is right today; a later edit could bring back abrupt setting changes at 30 s, or a Verification picture zoomed in 6 times too far, with no failure | In `decor.test.ts`, assert that `drawScenery(..., 30).plan` equals `planJourney(view, reduced, 6)` inside a blend, for example at centre 0.34. In `journey.test.ts`, extend the arena source guard to both `viewTarget` calls. T-FE-11's 60 s hashes will also cover the blend | AC-FE-04, AC-FE-05 |
| RV-fe-1-04 | S4-low | src/arena/animation.ts:24 | 🟢 [quality] The leg cadence still follows track speed, not screen speed. Followed leader, seed 1, 200 runners: median 103 ms per run frame at 30 s, 120 ms (the cap) at 60, 180 and 600 s. On the live site: at 30 s the legs move about 17% faster than at 180 s although the ground passes at the same speed. The Brief does not mention it, and 30 s behaved this way before | Leave it, or ask Virgo at the next look review. If wanted, scale the speed given to `runFrameMs` by 1/k | AC-FE-07 |
| RV-fe-1-05 | S4-low | e2e/same-speed.spec.ts:153 | 🟢 [quality] The `overlap` test is not opt-in, so every whole `pnpm e2e` run rewrites the tracked record `perf/overlap.md` with a new date and new figures. Nothing changes on the live site; the delivery record drifts and the tree is dirty after a test run | Write the file only when an environment variable such as `OVERLAP_REPORT=1` is set, as the `SPEED` and `PERF` tests do; keep the console lines otherwise | AC-FE-10 |
| RV-fe-1-06 | S4-low | src/app/screens/setup.ts:49 | 🟢 [quality] The button shows "Marathon · 10:00" but its accessible name is "Marathon, 10 minutes". WCAG 2.5.3 (Label in Name) wants the visible text inside the name. A host using voice control who says "Marathon 10:00" may not hit it; "Marathon" should work. The code does exactly what FR-244 asks, so this is a note on the requirement | Keep it, or change FR-244 so the name starts with the visible label, for example "Marathon · 10:00, 10 phút" | AC-FE-06 |
| RV-fe-1-07 | S4-low | src/app/setup-parse.ts:43; e2e/qa-harness.spec.ts:29; src/engine/stat/one-winner.stat.test.ts:17,19 | 🟢 [quality] Comments and one test title still say "six presets". Nothing changes on the live site | Change them to seven; add 600 to the `checkPreset` and `presetWindow` tables in `setup-parse.test.ts` | AC-FE-06 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| `git diff 6f16184b d994fbf3 -- src e2e` | diff | The reviewed change, 31 files, read in full |

### Checks run
Simulations and planted faults ran in a throwaway copy of d994fbf3, not in the worktree. "Sim" is a script that steps the real engine with the real `viewTarget`, `stretchTightens` and `CameraView` at 60 Hz. No browser was used.

| Check | Command | Exit code | Result |
|---|---|---|---|
| audit_project.py (copied) | from envelopes FE-1 and FE-2; FE-6 has no such row | 0 | 0 blocking, 0 should-fix. Not re-run: no dependency file changed in the diff |
| unit tests, affected files | `vitest run` on camera, journey, decor, scenery-draw and pacing tests | 0 | 81 passed |
| break-it: (part 1) an old seed gives another winner, a 300 s seed included | `vitest run src/app/replay-base.test.ts` | 0 | held: 480 races at 30 to 300 s equal the merge-base record; only the 600 s row was added |
| break-it: (part 1) 1 runner at 600 s gives a zero or broken camera span | Sim, 600 s, 1 runner, seed 1 | 0 | held: span stays between 0.0105 and 0.015, no NaN, the race finishes |
| break-it: (part 1) a clock between or above the presets gets in and uses a wrong pacing row | Read options.ts:30, setup-parse.ts:44, harness.ts:99-100 and pacing.ts | 0 | held: 450 and 900 are refused by the harness, and `set()` takes listed values only; the engine interpolates or holds the 600 s row |
| break-it: (part 2) at 30 s, following a back runner while FinalStretch shows zooms too early | Sim, 30 s, 200 runners, rank 150 followed | 0 | held: tightening starts with the leader at 0.8503; span stays between 0.21 and 0.30 |
| break-it: (part 2) a stop mid-Marathon, then a 30 s race with the same seed keeps the old k | Script driving the engine and `raceChange` through both races | 0 | held: k goes 0.3, then 1 at Setup, then 6 before READY; Setup clears the seed, so the change is always seen |
| break-it: (part 2) the Verification still is framed wrongly at 30 s or 600 s | Read arena.ts:436-445 with the `viewTarget` limits | 0 | held: k is passed and finalStretch is false; the span is 0.30 to 0.90 at 30 s and 0.015 to 0.045 at 600 s, with the line at 40% |
| break-it: (part 2) the kill switch, `courseK` returning 1, breaks a race | Sim with k = 1 at 30 s and 600 s | 0 | held: spans return to 0.035 to 0.077; only the 85% wait remains, as the Brief says |
| break-it: (part 3) the wide 30 s view needs more distance labels than exist | Read overlay.ts:40 and scenery.ts:77-80 | 0 | held: 12 label elements, at most 9 markers |
| break-it: (part 3) following a far-back runner at 600 s makes the scenery jump during the pan | Sim, 600 s, widest field 0.028 of the track, against `TrackScroll`'s reset rule | 0 | held: the 400 ms pan moves at most about 0.0018 per 60 Hz frame, and the reset needs more than 0.0105 |
| break-it: (part 3) reduced motion at 30 s cuts or labels a setting at the wrong place | Read scenery-draw.ts:568-570 and journey.ts:77-88 | 0 | held: the cut stays at the boundary; the label switches 0.03 of the course later, the same screen distance as at 180 s |
| break-it: (part 4) switching language with Marathon picked leaves old text or loses the pick | Read dom.ts `Texts.setLang` and `write`, and setup.ts:46-50 | 0 | held: text and aria-label are both rewritten; the selection lives in `aria-checked` and options |
| break-it: (part 4) Setup shows no clock after a stopped Marathon | Read setup.ts:314-318 and `checkPreset` | 0 | held: `checkPreset` reads PRESETS, so 600 stays selected |
| break-it: (part 4) the race clock or the music fails past 5 minutes | Read clock-text.ts and audio/file-voice.ts | 0 | held: the clock reads 10:00, and the music voice loops |
| break-it: (part 5) the tests pass with the same-speed rule switched off | `courseK` returning 1 in the copy, affected tests run | 0 | held: vitest exited 1 and 2 tests failed, as they should (camera, snow) |
| break-it: (part 5) the tests pass without the 85% wait | `stretchTightens` ignoring the position in the copy | 0 | held: vitest exited 1 and the FR-250 test failed, as it should |
| break-it: (part 5) the tests pass without k in the snow drawing | `drawScenery` using k = 1 in the copy | 0 | held: vitest exited 1 and the snow test failed, as it should. The blend and still wiring did not hold: RV-fe-1-03 |

### Acceptance criteria status
None

### Assumptions
- The committed records (speed, replay, frame rate) were read as they are. Only the replay check was run again.
- Virgo's rulings listed in the prompt were not raised as findings: the last 15%, the 60 s view, NFR-52 at 180 s, the crown over marks, and no test race over 60 s.

### Open questions
- None

### Handoff notes for next lane
- Suggested fix list: RV-fe-1-02 and RV-fe-1-03. The rest can be logged.
- Cannot verify from this diff: AC-FE-14 (T-FE-11 and the whole e2e suite are still open) and AC-DC-01. README.md at d994fbf3 still says six presets (lines 121, 314, 373, 413) and does not name Marathon or ADR-014, although Marathon is live.
- Not looked at in a browser. The zoom hitch in RV-fe-1-02 is measured from the camera code. To see it: play a 600 s race in the app and watch the runners at the edges when the "Nước rút" zoom ends, near 98% of the course.
- At 600 s, following a back runner puts the leader outside the view in 22% to 39% of frames (sim, seed 1, ranks 5, 100 and 200). The leader's tag is then held at the screen edge. This follows from FR-241, so it is not a finding.
- Read these yourself: src/arena/camera.ts (the span rule and the snap) and src/arena/arena.ts:383-450 (where k is read and used).
