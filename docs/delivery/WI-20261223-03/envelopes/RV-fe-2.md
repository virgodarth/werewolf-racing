## Stage return: WI-20261223-03/RV attempt 2

**Verdict:** PASS
**Brief:** SB-WI-20261223-03-v1 · **Skill:** nextjs-reviewer-agent · **Date:** 2026-12-25T09:30:00Z

### Findings
Re-review of the fix, `git diff d994fbf3 1a9a4527`. No S1 or S2. One new S4.

| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV-fe-2-01 | S4-low | e2e/same-speed.spec.ts:124, 239 | 🟢 [quality] `overlap` and `gate` are now skipped unless `OVERLAP=1` or `GATE=1` is set, but the proving commands of AC-FE-10 and AC-FE-13 in the Brief do not set them. Run as written, Playwright skips those cases without failing, and the file checks after it can pass on old files. AC-FE-10's gated part, the tag tests, still runs. Nothing changes on the live site; QA could report a check that did not run | Give QA the commands with the variables: `OVERLAP=1` for AC-FE-10 (TC-09), `GATE=1` for AC-FE-13 (TC-10). Note the change in the Brief's as-built section | AC-FE-10, AC-FE-13 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| 1a9a4527 | commit | The reviewed fix, 12 files, on fix/WI-20261223-03-review |

### Checks run
Everything ran in a throwaway copy of 1a9a4527. No browser was used. "Sim" steps the real engine with the old and the new `CameraView` side by side at 60 Hz: all 7 presets, 10 and 200 runners, seeds 1 to 3.

| Check | Command | Exit code | Result |
|---|---|---|---|
| audit_project.py (copied) | from envelopes FE-1 and FE-2 | 0 | 0 blocking, 0 should-fix. Not re-run: the fix changes no dependency file |
| unit tests | `vitest run src/arena/ src/app/setup-parse.test.ts src/app/replay-base.test.ts src/engine/pacing.test.ts` | 0 | 316 passed |
| typecheck | `tsc --noEmit` | 0 | clean |
| break-it: the new settle distance changes the picture at 180 s or below | Sim, old against new, 30 to 180 s | 0 | held: 0 frames differ, so `min(1, k)` is right; `SPAN_SNAP * k` would have changed 30 to 120 s |
| break-it: with a smaller settle distance, a drifting span target never settles in a Marathon | Sim at 300 s and 600 s | 0 | held: the span is exactly on target in 99.5% to 99.8% of racing frames (old: 99.6% to 99.9%), and on target 1.5 s after the race ends in every run |
| break-it: the Marathon zoom still ends with a jump | Sim at 600 s, largest settling step | 0 | held: 1.51% of the view width, the same as at 180 s; it was 4.68% |
| break-it: the zoom test passes with the old settle distance | planted `SPAN_SNAP` unscaled | 0 | held: vitest exited 1 and the new camera test failed, as it should |
| break-it: the wiring test passes when a camera call loses k | planted one at a time: the still, the follow camera and `camera.step` without k | 0 | held: vitest exited 1 each time, on the new journey test |
| break-it: the wiring test passes when k is kept from the previous race | planted a condition on the k line, then removed the line | 0 | held: the journey tests failed both times |
| break-it: the blend test passes when `drawScenery` drops k | planted `planJourney(view, reduced)` | 0 | held: vitest exited 1 and the new decor test failed, as it should |

### Acceptance criteria status
None

### Assumptions
- The `min` in `min(1, k)` has no unit test: with plain `k` all 280 arena tests still pass. The effect at short clocks would be a slightly earlier settle, so I did not raise it.
- The uncommitted change to docs/delivery/WI-20261222-01/normal-scene-hashes.json in the worktree belongs to the separate hash work and was not reviewed.

### Open questions
- None

### Handoff notes for next lane
- Closed: RV-fe-1-02 and RV-cr-1-02 (zoom jump); RV-fe-1-03 and RV-cr-1-03 (k wiring tests); RV-fe-1-05 and RV-cr-1-04 (opt-in tests, with RV-fe-2-01 as follow-up); RV-cr-1-05 (PERF_SEEDS comment); RV-fe-1-07 and RV-cr-1-06 ("six presets").
- Left as they are, by the coordinator's choice: RV-fe-1-01, RV-fe-1-04, RV-fe-1-06, all S4.
- Still open, not reviewed here: RV-cr-1-01 (S3, a prize winner can be outside the Marathon's Verification still) waits for Virgo. If its fix changes the still's k argument, the new journey test must change with it: it expects both `viewTarget` calls to end in `, k)`.
- The wiring test in journey.test.ts matches source text. It catches the faults above, but a harmless reformat of those lines will also fail it. No test runs a 600 s race and then a 30 s one in the arena itself.
- Read this yourself: src/arena/camera.ts:82-107.
