# Task 6.a report: the version 5 race screen on the paced engine

WI-20261210-01, FE lane attempt 2, 2026-12-11. Arena at commit `267c13a` on branch `feat/WI-20261210-01-fe`, on the engine whose Task 6.b numbers are in `task-6b-report.md`.

**Result:** on the reference Mac, every measured run meets NFR-01, the A-200 thresholds, NFR-20 (no tag collisions) and the texture budgets. The followed runner's x share is 97% or more in every run. Two observations need Virgo's eye: the drawn figures average 7.9 to 9.1 of 10, below the design's 9.0 to 9.3 at 300 s, and the art pops in for 38 to 53 frames per race when the leader is followed. The iPhone row is NOT PROVEN.

**Gate:** Virgo decides the Task 6.a gate (the Brief, §4, items 1 to 4). Until his message is quoted in `handoff.md` under a heading containing "Task 6.a gate", no task from T-FE-15 on starts.

## How it ran

| Item | Value |
|---|---|
| Device | MacBook Pro Mac16,7, Apple M4 Pro (`sysctl hw.model`), the reference by Virgo's choice of 2026-12-09; built-in Retina display, 120 Hz |
| Browser | Google Chrome 159, headed (real GPU), viewport 1920x1080 |
| Build | production build (`pnpm build`), served by `pnpm exec vite preview --port 4180` |
| Command | `node docs/delivery/WI-20261210-01/spike/measure-6a.mjs <out> 4180 60,300`, exit 0 |
| Races | 200 runners, `arena.html?n=200&seed={1,2,3}&clock={60,300}&lang=vi`, each once with the leader followed and once with `&find=5` (A-200: the runner ranked 5th at 2 s after GO, held for the race) |
| Raw data | `task-6a-mac.json` beside this report (one record per race, `window.__arenaPerf` plus sizes) |
| Wall time | about 38 minutes for the 12 races |

Fields come from `window.__arenaPerf`, counted over RACING frames: from GO to the frame the race ends. Definitions:

- **Drawn**: figures drawn per frame (of at most 10).
- **Tags**: name tags shown per frame.
- **Key tag missing**: frames in which the leader's or the followed runner's tag was not shown.
- **>20% share**: A-200 (i), the share of frames in which a pair other than leader and followed overlaps by more than 20% of the smaller box.
- **>50% other**: A-200 (ii), frames in which such a pair overlaps by more than 50%.
- **L-F >50% share**: A-200 (iv), the share of frames with another runner followed in which the leader and the followed runner overlap by more than 50%.
- **x share**: AC-FE-26 (d), the share of frames, from 2 s after GO until the followed runner is within 10% of the finish, in which its centre is at 35% to 45% of the width.
- **Pan**: the longest pan after a change of followed runner.
- **Pop-in**: frames in which a drawn runner showed the placeholder outside the grace that follows an animation change.

## Results

| Preset | Mode | Seed | Median fps | 1% low | Long | Peak tex MB | Scenery MB | Drawn mean | Drawn min | Tags mean | Tag collisions | Key tag missing | >20% share | >50% other | L-F >50% share | x share | Pan ms | Pop-in | Finish placeholder |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 60 s | leader | 1 | 120.5 | 97.1 | 0 | 26.0 | 0.0 | 8.75 | 1 | 7.88 | 0 | 0 | 0.00% | 0 | n/a | 99.44% | 392 | 49 | 9 |
| 60 s | leader | 2 | 120.5 | 97.1 | 0 | 26.0 | 0.0 | 8.44 | 1 | 7.48 | 0 | 0 | 0.00% | 0 | n/a | 98.07% | 393 | 50 | 7 |
| 60 s | leader | 3 | 120.5 | 97.1 | 0 | 26.0 | 0.0 | 8.74 | 1 | 7.82 | 0 | 0 | 0.00% | 0 | n/a | 97.04% | 392 | 44 | 9 |
| 60 s | find=5 | 1 | 120.5 | 96.2 | 0 | 26.0 | 0.0 | 9.08 | 2 | 8.28 | 0 | 0 | 0.00% | 0 | 0.19% | 100.00% | 392 | 9 | 9 |
| 60 s | find=5 | 2 | 120.5 | 97.1 | 0 | 26.0 | 0.0 | 8.92 | 2 | 7.62 | 0 | 0 | 0.00% | 0 | 0.66% | 100.00% | 391 | 18 | 7 |
| 60 s | find=5 | 3 | 120.5 | 96.2 | 0 | 26.0 | 0.0 | 9.14 | 2 | 8.33 | 0 | 0 | 0.00% | 0 | 1.02% | 100.00% | 392 | 16 | 9 |
| 300 s | leader | 1 | 120.5 | 97.1 | 0 | 26.0 | 0.0 | 8.23 | 1 | 6.86 | 0 | 0 | 0.00% | 0 | n/a | 100.00% | 392 | 51 | 10 |
| 300 s | leader | 2 | 120.5 | 96.2 | 0 | 26.0 | 0.0 | 7.88 | 1 | 6.74 | 0 | 0 | 0.05% | 0 | n/a | 100.00% | 392 | 53 | 10 |
| 300 s | leader | 3 | 120.5 | 96.2 | 0 | 26.0 | 0.0 | 8.11 | 1 | 7.03 | 0 | 0 | 0.00% | 0 | n/a | 100.00% | 393 | 38 | 9 |
| 300 s | find=5 | 1 | 120.5 | 96.2 | 0 | 26.0 | 0.0 | 8.72 | 2 | 7.37 | 0 | 0 | 0.00% | 0 | 0.38% | 100.00% | 392 | 9 | 10 |
| 300 s | find=5 | 2 | 120.5 | 97.1 | 0 | 26.0 | 0.0 | 8.50 | 2 | 7.08 | 0 | 0 | 0.00% | 0 | 0.38% | 100.00% | 392 | 13 | 9 |
| 300 s | find=5 | 3 | 120.5 | 96.2 | 0 | 26.0 | 0.0 | 8.90 | 2 | 7.87 | 0 | 0 | 0.00% | 0 | 0.50% | 100.00% | 391 | 12 | 10 |

The median fps of 120.5 is the display's refresh rate: the frame loop never fell below it at the median. Sizes at 1920x1080 in every run: tags 15 px, cells 96 px (0.5x), the followed runner 192 px (1.0x).

## Against the pass bar (A-205)

| Check | Bar | Measured | Verdict |
|---|---|---|---|
| NFR-01 median fps | ≥ 55 | 120.5 in all 12 runs | pass |
| NFR-01 1% low | ≥ 45 | 96.2 to 97.1 | pass |
| A-200 (i), no pair but leader–followed over 20% | in ≥ 95% of frames | worst 0.05% of frames over (99.95% clear) | pass |
| A-200 (ii), no other pair over 50% | never | 0 frames | pass |
| A-200 (iii), leader followed: no pair over 50% | never | 0 frames | pass |
| A-200 (iv), leader–followed over 50% with another runner followed | about 1%, pass at ≤ 1.1% | 0.19% to 1.02% | pass, close to the bar at 60 s seed 3 |
| NFR-20 tag collisions | 0 frames; leader's and followed runner's tags in every frame | 0 and 0 | pass |
| NFR-21 / AC-FE-26 (d), followed runner at 35% to 45% | ≥ 95% of frames | 97.04% to 100% | pass |
| FR-27 pan | ≤ 400 ms | 391 to 393 ms | pass |
| Peak texture | ≤ 64 MB | 26.0 MB | pass |
| Scenery texture | ≤ 16 MB | 0 MB (drawn with Phaser graphics, no texture) | pass |
| NFR-02 iPhone Safari | median ≥ 30 fps | not measured | NOT PROVEN: no iPhone was named before T-FE-14 (handoff.md row 27) |

## What Virgo should decide (the Brief, §4, Task 6.a gate)

1. **Go or no-go on HTML tags and the full scenery.** Both pass NFR-01 and A-200 with room to spare on this Mac. Recommendation: go.
2. **The NFR-19 leader–followed figure.** The paced pack measured 0.19% to 1.02%, inside your "about 1%" (≤ 1.1%), so no change is proposed. It is close to the bar in one 60 s run.
3. **Drawn figures at 300 s.** The mean is 7.88 to 8.90 of 10, against the design's 9.0 to 9.3, which were measured unpaced. The minimum is 1 with the leader followed and 2 with a find. The draw rule skips figures that would cover a drawn one by more than 20%; the paced pack is tighter, so more are skipped. Keep the geometry, or ask the designer for a change (a new Brief version).
4. **Pop-in.** With the leader followed, 38 to 53 frames per race show a placeholder outside the grace after a crossing (find=5: 9 to 18). WI-02's launch check asks for 0. The likely cause is that ranks churn in the paced pack, so runners join the top 10 from outside the 30 run strips kept loaded and wait a few frames for their strip to decode. This is not a gate item in §4, but the launch row (`popInFrames` = 0) would fail as built. The next FE task should load strips for more ranks, or by distance, and re-measure.

## Screenshots

In the run's evidence folder (`evidence/fe/task6a/`), outside the repository: one frame at mid-race for seed 1 of each preset and mode (`task6a-60s-leader-racing.png`, `task6a-60s-find5-racing.png`, `task6a-300s-leader-racing.png`, `task6a-300s-find5-racing.png`).

## Not covered here

- The phone layout and NFR-02 (Epic-5; NOT PROVEN above).
- The lead-change banner, row motion in the list and the FinalStretch chrome: T-FE-15 and later, which wait for both gates. The camera's FinalStretch span (3.5%) is built and unit-tested, but the harness does not set the flow, so these runs used the 5% minimum throughout.
