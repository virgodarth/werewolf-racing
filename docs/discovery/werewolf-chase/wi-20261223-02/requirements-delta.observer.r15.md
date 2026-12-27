**Observer report: requirements-delta.md — FAIL**

Narrow check of revision 3.2 (preview bugs). Open: 1 Critical, 4 Major, 3 Minor. Verdict: fix then ship.

| ID | Status | Severity | Location | Problem | Fix |
|---|---|---|---|---|---|
| V-01 | Open | Critical | FR-301, NFR-151 vs FR-52, NFR-20 | FR-52 hides the lower tag on any overlap today (`tags.ts`), and NFR-20 allows 0 overlapping frames. FR-301 acts only above 30%, so New Year would show more overlap than Normal. Neither ID is listed as changed, and both are still live. | Keep FR-52 and add only the nudge before hiding, or state the change to FR-52 and NFR-20 and ask Virgo. |
| V-02 | Open | Major | NFR-151 | The leader's and followed runner's tags never hide, so when they overlap each other beyond the nudge, "0 pairs" cannot be met. | Exclude that pair. |
| V-03 | Open | Major | FR-300, A-850, NFR-150, Q-210 | `draw.ts` already staggers each lane at 8 depths over ±31.1 px at 1080p (41.5 stage px). A-850 reads the band as 21 px below the baseline only. FR-300 does not say whether it replaces that stagger. A 52 px body box in a 41.5 px band leaves little room, so halving the share is unproven, with no rule if it is missed. | State that it replaces `laneOffset`, give the true band, measure before fixing Q-210, and say what happens on a miss. |
| V-04 | Open | Major | FR-300 | The offset depends on how many drawn runners are within one body width, which changes frame to frame, so runners would hop up and down. "Same for the same snapshot" does not stop that, and no NFR measures it. | Fix the offset per lane, or bound the vertical speed and test it. |
| V-05 | Open | Major | FR-302, A-853, NFR-153 | `arena.html` (the harness) is a production build input (`vite.config.ts`) and e2e runs it from `vite preview`. "The arena harness, never a production build" cannot both hold, and NFR-153 checks files only, not a shipped code path to `docs/`. | Limit the stand-in to the Vite dev server or test-side routing, and check `dist/` for the `docs/` path and label strings. |
| V-06 | Open | Minor | NFR-150, NFR-152 | NFR-150 does not say per seed or mean, or the viewport. NFR-152 does not say both renders use the same rig scale. | State them. |
| V-07 | Open | Minor | NFR-152 | It checks the face and signature prop only. "Kit items on a runner" may also mean kit over kit or over clothes. | Ask Virgo, or add those checks. |
| V-08 | Open | Minor | §6, §10, §1 | FR-300 to FR-302 and NFR-150 to NFR-154 are in no story, traceability row or summary bullet. | Add them. |
| C-01 | Confirmed | - | Why, Q-211 | Matches his answers: "In New Year only", "Yes, stand-in in preview only", "Many runners look identical". The closing of that item rests on the writer's run at cccbaff, not rerun here. | |
| C-02 | Confirmed | - | FR-300, BR-60, NFR-100, NFR-101, NFR-136 | The spread is draw-only, reads no seed, role or name, and is off under Normal and Christmas. NFR-110 covers same results across themes. | |
| C-03 | Confirmed | - | NFR-154 | Measurable; 195 distinct and at most 2 per role fits 200 runners. | |

**Open for the owner:** Virgo: may New Year tags overlap by up to 30% instead of never (V-01)? Does "Kit items on a runner" mean more than face and prop (V-07)?
