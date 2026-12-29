**Observer report: requirements-delta.md (WI-20261223-03), Gate 2, round 3** · 9 findings: 2 Critical, 5 Major, 2 Minor · Verdict: rework

Earlier rounds: r2 C-02, M-01 and m-01 are closed. r2 C-01 is closed only while the final stretch is left out (see C-01 below).

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| C-01 | Critical | NFR-120, FR-241, §1 "trade-off" (+7% at every preset), A-681, Story 13.1 Gherkin | R4, S2 | The final stretch (MIN_SPAN_FINAL, due when remaining ≤ 0.1 C + 10 s, `app/flow.ts:63`, `arena.ts:432`) fails the target at short clocks. It covers about 10 s of 27 s at 30 s and 10 of 162 s at 180 s. A run with the real `CameraView` and `TrackScroll`, FR-241 and that trigger (seeds 1 to 3) gave at 30 s +22% (8 runners), +18% (10), +12% (200), and at 60 s +15% (8). Without the trigger every cell is within +7%. A Vitest built as NFR-120 words it ("real viewTarget") either fails, or omits the flag and passes while the room sees faster scroll. | Decide the final stretch at short clocks (unscaled tightening, trigger, or NFR-120 window), state whether the Vitest drives it, then re-run and restate the figures. |
| C-02 | Critical | §8 Q-172, "With 200 runners both keep the speed and 99% to 100% in view"; §1 "The cost is at long clocks with small fields" | S2 | False for (b). `s4.mjs`, the mode that yields the quoted 53 and 93 to 95 px/s (`limits`), gives 200 runners 95 px/s at 300 s and 52 at 600 s, against 158 at 180 s. (b) slows every field size, so Virgo would weigh a benefit for large fields that does not exist. | State that (b) slows 200-runner races the same way; define (b) as a formula. |
| M-01 | Major | §3a hashes row, Q-171, NFR-121 | R4, F3 | Only the 60 s arena views are said to change. The seventh preset button (FR-243) also changes the setup screen, and v13 NFR-87 hashes Normal setup (empty and 12 names) in `normal-screen-hashes.json`. Those break at any clock, so options (b) and (c) do not cover them and NFR-121 does not check them. | Add the setup-screen hashes to §3a and Q-171 as a re-record. |
| M-02 | Major | NFR-124, Task 13.b, §3 test row | R4 | `pacing.test.ts:33` asserts `RATIOS` has length 6. It is not in the lines NFR-124 allows to change, so it fails once the 600 s row is added. | Add line 33. |
| M-03 | Major | NFR-124, "`pacing.stat.test.ts` passes for the 600 s row (median first finish 90% ± 0.2 points)" | S2 | That test checks median 88% to 92% and ≥ 90% of races inside the NFR-13 window. ±0.2 points is the tolerance of `calibrate.stat.test.ts` on the calibration seeds. | Cite each test with its own threshold. |
| M-04 | Major | FR-247 "WHERE C is below 180 s ... (scaling them there would overlap blends)" | S2, F5 | The reason holds only at 30 s (4% × 6 = 24%). At 60, 90 and 120 s the scaled blend is 12%, 8% and 6%, below the 20% spacing. The wipe is therefore left up to 3 times faster than at 180 s for no stated reason. | Scale below 180 s where blends do not overlap, or give the real reason. |
| M-05 | Major | NFR-123, Task 13.a, §3a JS base row | R4 | "`journey-budget.spec.ts` enforces both": today it has no CSS check and reads `merge-base-js-ffc6dc5.json`, not `merge-js-965105f.json`. If this item merges before 13 and 14, no CSS base is recorded, and no task records one or lists the spec change. | Have Task 13.a record the CSS base; list the spec edit in Task 13.b. |
| m-01 | Minor | NFR-125, last sentence | R5 | Drift per scroll pixel is proportional to span × C / 180. The span varies with the fit (MIN to MAX), so "the same at every preset" holds only for a span equal to k × a fixed value. | Say "at span = k × s". |
| m-02 | Minor | §8 Q-172 recommendation, "the gap shows only in small Marathons" | R4 | The same row's own figures show the gap at 300 s as well (86% and 90% in view). | Say "300 s and 600 s". |

**Fix first:** C-01. The target NFR-120 fails at 30 s for every field size with the camera the room actually sees.

**Open for the owner:**
- Virgo: in the last seconds the camera tightens (FR-57). At 30 s that is over a third of the race and reads faster than 180 s. Keep the tightening, or keep the speed?

Evidence: `/private/tmp/claude-502/s/939113858209/scratchpad/sim/obsr3.mjs` (approximation: follows the leader, no find, not the harness); `s4.mjs` re-run matches the draft's other figures.

VERDICT FAIL Critical=2 Major=5
