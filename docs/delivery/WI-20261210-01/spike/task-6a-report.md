# Task 6.a report: the version 5 race screen on the paced engine

WI-20261210-01. The current result is the re-measure on option D (FE lane attempt 8, arena at `ada21b5`), section one below; the G3 re-measure before D follows it. Before it: the re-measure after rows 33 to 36 (FE lane attempt 4, arena at `a61a600`) and the start-line hold of row 37 (FE lane attempt 5). The attempt-2 measurement below it is superseded.

**Result (current):** on the reference Mac (MacBook Pro M4 Pro, Chrome 159, headed, 1920x1080), all 12 re-measured 200-runner races on the final engine (the G3 fixes plus option D, `ada21b5`) meet NFR-01: median 120.5 fps and 1% low 96.2 to 107.5 fps. They had 0 tag collisions, the leader's and the followed runner's tags were always shown, `popInFrames` was 0 and peak texture was 53.4 to 54.4 MB of 64 MB. The leader changed 33 to 46 times per 60 s race and 83 to 113 times per 300 s race, with 12 to 56 lead banners shown. Overlap is reported, not gated (AC-FE-26 b as amended by row 34). The iPhone row is NOT PROVEN (row 27).

**Gate:** the option D re-measure goes back to Virgo (it replaces figures he accepted, and measures the engine he chose in row 40). Before it the gate was closed. Virgo's Task 6.a answers are rows 30 to 32 and, for the rows 33 to 36 re-measure, his go of 2026-12-11 in row 37 of `handoff.md`.

## Re-measure on option D (final engine)

FE lane attempt 8, 2026-12-11. Arena at `ada21b5`: the G3 fixes plus Virgo's option D engine (handoff row 40: mild catch-up, wider speed draws, a wider final stretch; pacing recalibrated). This is the measure of the final engine; the "Re-measure after the G3 fixes" below was taken on the same arena before D and is superseded by this one.

**Result:** all 12 headed 200-runner races meet NFR-01: median 120.5 fps in every race, 1% low 96.2 to 107.5 fps. There were 0 tag collisions, the leader's and the followed runner's tags were never missing, `popInFrames` was 0 in every race, and peak texture was 53.4 to 54.4 MB of 64 MB. With `find=5` the leader–followed > 50% share is 0.00% to 1.77%.

**Lead changes and pack spread on screen** (new harness fields, counted over RACING frames before the winner):

| Preset | Leader changes per race | Lead banners shown per race | 1st-to-10th gap, mean | 1st-to-10th gap when the leader reaches 90% |
|---|---|---|---|---|
| 60 s | 33 to 46 | 12 to 15 | 0.92% to 1.04% of the track | 1.36% to 1.80% |
| 300 s | 83 to 113 | 43 to 56 | 0.41% | 0.32% to 0.45% |

- "Leader changes" counts every change of the engine's leader, including swaps a few frames apart. "Lead banners" counts what the room sees: the banner and live region at most once every 3 s, never in the first 2 s (AC-FE-12 d).
- The same seed gives the same race whichever runner is followed, so the leader and `find=5` rows of a seed share these four figures.
- The earlier measures did not record these fields, so there is no before-D figure from the arena. The study's engine-level comparison is in `task-6b-report.md`, "Re-run on option D" (for 200 runners at 60 s: 22.4 lead changes per race before D, 30.5 with D).

### How it ran

| Item | Value |
|---|---|
| Machine and browser | MacBook Pro M4 Pro, Chrome 159, headed, 1920x1080, one browser per race; no race timed out |
| Build | `pnpm build` at `ada21b5`, copied out of the worktree and served by `vite preview --outDir <copy>` on 127.0.0.1:4180 |
| Command | `caffeinate -dimsu node docs/delivery/WI-20261210-01/spike/measure-6a.mjs <out> 4180 60,300 0`, exit 0 |
| Races | 200 runners; 60 s and 300 s presets; seeds 1 to 3; once with the leader followed, once with `find=5` |
| Raw data | `task-6a-mac-option-d.json` |
| Wall time | 61 to 62 s per 60 s race, 282 to 283 s per 300 s race |
| Load | nothing else ran on the machine's CPU while it measured: no build, no test |

### Results

| Clock | Follow | Seed | Median fps | 1% low fps | Drawn mean | Drawn max | Drawn min | Over 20% share | Over 50% frames (other pairs) | Leader–followed > 50% share | Tags visible mean / max | Tag collisions | Key tag missing | x share | Longest pan ms | popInFrames | finishPlaceholderFrames | Peak texture MB | Most-covered max share | Most-covered mean share (runners) | Lead changes | Lead banners | 1st–10th gap mean | Gap at leader's 90% |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 60 s | leader | 1 | 120.5 | 106.4 | 82.2 | 200 | 13 | 99.1% | 6581 | 0.00% | 21.8 / 34 | 0 | 0 | 97.9% | 392 | 0 | 0 | 53.4 | 3.6% | 0.7% (137) | 37 | 12 | 0.92% | 1.57% |
| 60 s | leader | 2 | 120.5 | 106.4 | 89.6 | 200 | 17 | 100.0% | 6914 | 0.00% | 21.6 / 29 | 0 | 0 | 97.5% | 392 | 0 | 0 | 53.4 | 4.3% | 0.7% (150) | 33 | 15 | 0.93% | 1.36% |
| 60 s | leader | 3 | 120.5 | 106.4 | 79.7 | 200 | 11 | 99.3% | 6603 | 0.00% | 20.9 / 31 | 0 | 0 | 95.7% | 393 | 0 | 0 | 53.4 | 4.7% | 0.7% (146) | 46 | 15 | 1.04% | 1.80% |
| 60 s | find=5 | 1 | 120.5 | 106.4 | 191.2 | 200 | 161 | 100.0% | 6916 | 1.77% | 24.6 / 34 | 0 | 0 | 100.0% | 392 | 0 | 0 | 54.4 | 4.2% | 0.8% (132) | 37 | 12 | 0.92% | 1.57% |
| 60 s | find=5 | 2 | 120.5 | 98.0 | 193.1 | 200 | 159 | 100.0% | 6936 | 0.27% | 23.4 / 30 | 0 | 0 | 100.0% | 391 | 0 | 0 | 54.4 | 5.6% | 0.7% (150) | 33 | 15 | 0.93% | 1.36% |
| 60 s | find=5 | 3 | 120.5 | 96.2 | 180.9 | 200 | 138 | 100.0% | 6884 | 1.33% | 24.1 / 32 | 0 | 0 | 100.0% | 390 | 0 | 0 | 54.4 | 5.1% | 0.7% (145) | 46 | 15 | 1.04% | 1.80% |
| 300 s | leader | 1 | 120.5 | 97.1 | 194.0 | 200 | 102 | 100.0% | 33422 | 0.00% | 18.4 / 26 | 0 | 0 | 100.0% | 393 | 0 | 0 | 53.4 | 5.3% | 0.8% (120) | 83 | 43 | 0.41% | 0.45% |
| 300 s | leader | 2 | 120.5 | 107.5 | 194.5 | 200 | 138 | 100.0% | 33399 | 0.00% | 17.3 / 23 | 0 | 0 | 100.0% | 392 | 0 | 0 | 53.4 | 3.6% | 0.8% (128) | 85 | 48 | 0.41% | 0.32% |
| 300 s | leader | 3 | 120.5 | 106.4 | 196.0 | 200 | 117 | 100.0% | 33416 | 0.00% | 17.2 / 23 | 0 | 0 | 100.0% | 392 | 0 | 0 | 53.4 | 8.4% | 0.9% (114) | 113 | 56 | 0.41% | 0.39% |
| 300 s | find=5 | 1 | 120.5 | 106.4 | 199.7 | 200 | 188 | 100.0% | 33383 | 0.00% | 19.2 / 26 | 0 | 0 | 100.0% | 384 | 0 | 0 | 54.4 | 6.9% | 0.8% (121) | 83 | 43 | 0.41% | 0.45% |
| 300 s | find=5 | 2 | 120.5 | 107.5 | 200.0 | 200 | 200 | 100.0% | 33434 | 0.30% | 18.0 / 24 | 0 | 0 | 100.0% | 391 | 0 | 0 | 54.4 | 6.1% | 0.8% (126) | 85 | 48 | 0.41% | 0.32% |
| 300 s | find=5 | 3 | 120.5 | 106.4 | 200.0 | 200 | 199 | 100.0% | 33638 | 0.68% | 17.6 / 24 | 0 | 0 | 100.0% | 387 | 0 | 0 | 54.4 | 7.4% | 0.9% (117) | 113 | 56 | 0.41% | 0.39% |

The column definitions are under "Re-measure after rows 33 to 36" below.

## Re-measure after the G3 fixes (before option D; superseded by the section above)

FE lane attempt 8, 2026-12-11. Arena at `232c00f`: the fixes RV-FE-S2-01 (rank order for motion and find), RV-FE-S2-02 and RV-FE-S2-04 (span ease, scenery scroll) and RV-FE-S2-03 (follow to the line, handoff row 39). Virgo accepted the earlier figures, but they were taken with the RV-FE-S2-01 ordering bug, so these numbers go back to him.

**Result:** all 12 headed 200-runner races meet NFR-01: median 120.5 fps in every race, 1% low 96.2 to 107.5 fps. There were 0 tag collisions, the leader's and the followed runner's tags were never missing, `popInFrames` was 0 in every race, and peak texture was 53.4 to 54.4 MB of 64 MB.

**What changed against the rows 33 to 36 re-measure:**

| Measure | Rows 33 to 36 (`a61a600`) | G3 fixes (`232c00f`) | Why |
|---|---|---|---|
| Leader–followed > 50% share, `find=5` | 5.2% to 82.7% | 0.00% to 2.84% | RV-FE-S2-01: with a found runner first in the motion order, the clamp pulled the leader and everyone ranked above the found runner back onto its x, stacking them on it |
| Drawn min, leader followed | 1 | 11 to 158 | the same clamp no longer piles the drawn runners onto one x |
| x share (AC-FE-26 d) | 97.0% to 100% | 97.4% to 100% | the window now runs until the followed runner reaches the line (row 39), not until it is within 10% of it |
| `popInFrames` | 1 to 2 | 0 | the start-line hold of row 37 |

Overlap is still reported, not gated (row 34). Over 20% share stays at 96.8% to 100% of RACING frames, because every runner in view is drawn.

**Later fixes not in these numbers:** RV-FE-S3-01 (`08be407`) hides plain tags under the ranked list and moves the leader's and the followed runner's tags beside it, so tag counts can be a little lower. RV-FE-S2-06 (`e14695a`) runs the counters only in the harness, which the measure already used. Neither changes the drawing work that sets the frame rate.

### How it ran

| Item | Value |
|---|---|
| Machine and browser | MacBook Pro M4 Pro, Chrome 159, headed, 1920x1080, one browser per race; no race timed out |
| Build | `pnpm build` at `232c00f`, copied out of the worktree and served by `vite preview --outDir <copy>` on 127.0.0.1:4180, so later builds could not change it mid-run |
| Command | `caffeinate -dimsu node docs/delivery/WI-20261210-01/spike/measure-6a.mjs <out> 4180 60,300 0`, exit 0 |
| Races | 200 runners; 60 s and 300 s presets; seeds 1 to 3; once with the leader followed, once with `find=5` |
| Raw data | `task-6a-mac-g3.json` |
| Wall time | 62 s per 60 s race, 283 s per 300 s race |
| Load | while it ran, the lane edited files and ran short focused unit tests (under 1 s each); no build and no e2e ran |

### Results

| Clock | Follow | Seed | Median fps | 1% low fps | Drawn mean | Drawn max | Drawn min | Over 20% share | Over 50% frames (other pairs) | Leader–followed > 50% share | Tags visible mean / max | Tag collisions | Key tag missing | x share | Longest pan ms | popInFrames | finishPlaceholderFrames | Peak texture MB | Most-covered max share | Most-covered mean share (runners) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 60 s | leader | 1 | 120.5 | 106.4 | 76.0 | 200 | 11 | 96.8% | 5858 | 0.00% | 19.3 / 34 | 0 | 0 | 99.5% | 392 | 0 | 0 | 53.4 | 8.2% | 0.9% (106) |
| 60 s | leader | 2 | 120.5 | 106.4 | 91.8 | 200 | 12 | 99.9% | 6688 | 0.00% | 18.2 / 33 | 0 | 0 | 98.3% | 391 | 0 | 0 | 53.4 | 7.0% | 1.0% (105) |
| 60 s | leader | 3 | 120.5 | 106.4 | 84.4 | 200 | 14 | 97.7% | 6354 | 0.00% | 20.7 / 35 | 0 | 0 | 97.4% | 392 | 0 | 0 | 53.4 | 8.3% | 0.9% (109) |
| 60 s | find=5 | 1 | 120.5 | 106.4 | 181.3 | 200 | 131 | 100.0% | 6936 | 2.84% | 25.6 / 36 | 0 | 0 | 100.0% | 383 | 0 | 0 | 54.4 | 3.7% | 0.9% (116) |
| 60 s | find=5 | 2 | 120.5 | 98.0 | 199.5 | 200 | 185 | 100.0% | 6966 | 2.37% | 21.2 / 34 | 0 | 0 | 100.0% | 392 | 0 | 0 | 54.4 | 4.3% | 0.9% (111) |
| 60 s | find=5 | 3 | 120.5 | 96.2 | 172.9 | 200 | 116 | 100.0% | 6948 | 1.86% | 24.5 / 34 | 0 | 0 | 100.0% | 392 | 0 | 0 | 54.4 | 4.2% | 0.8% (126) |
| 300 s | leader | 1 | 120.5 | 97.1 | 172.4 | 200 | 57 | 100.0% | 33542 | 0.00% | 20.1 / 27 | 0 | 0 | 100.0% | 393 | 0 | 0 | 53.4 | 7.7% | 1.0% (96) |
| 300 s | leader | 2 | 120.5 | 97.1 | 189.2 | 200 | 158 | 100.0% | 33504 | 0.00% | 17.2 / 25 | 0 | 0 | 100.0% | 393 | 0 | 0 | 53.4 | 6.3% | 1.0% (104) |
| 300 s | leader | 3 | 120.5 | 97.1 | 183.2 | 200 | 134 | 100.0% | 33583 | 0.00% | 19.3 / 28 | 0 | 0 | 100.0% | 393 | 0 | 0 | 53.4 | 12.3% | 1.2% (86) |
| 300 s | find=5 | 1 | 120.5 | 107.5 | 200.0 | 200 | 200 | 100.0% | 33561 | 0.00% | 20.8 / 28 | 0 | 0 | 100.0% | 391 | 0 | 0 | 54.4 | 7.4% | 1.1% (92) |
| 300 s | find=5 | 2 | 120.5 | 97.1 | 199.8 | 200 | 199 | 100.0% | 33504 | 0.34% | 17.6 / 26 | 0 | 0 | 100.0% | 384 | 0 | 0 | 54.4 | 9.6% | 1.0% (97) |
| 300 s | find=5 | 3 | 120.5 | 96.2 | 200.0 | 200 | 200 | 100.0% | 33578 | 0.37% | 19.5 / 28 | 0 | 0 | 100.0% | 392 | 0 | 0 | 54.4 | 12.0% | 1.2% (86) |

The column definitions are under "Re-measure after rows 33 to 36" below.

## Attempt 2 measurement (superseded by the re-measure after rows 33 to 36)

FE lane attempt 2, 2026-12-11. Arena at commit `267c13a`, on the engine whose Task 6.b numbers are in `task-6b-report.md`. Its result: every measured run met NFR-01, the A-200 thresholds, NFR-20 and the texture budgets; drawn figures averaged 7.9 to 9.1 of 10, and the art popped in for 38 to 53 frames per race with the leader followed. Rows 33 to 36 changed the draw rule and the strips, so these numbers no longer describe the build.

### How it ran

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

### Results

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

### Against the pass bar (A-205)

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

### What Virgo was asked (answered in handoff.md rows 30 to 32)

1. **Go or no-go on HTML tags and the full scenery.** Both pass NFR-01 and A-200 with room to spare on this Mac. Recommendation: go.
2. **The NFR-19 leader–followed figure.** The paced pack measured 0.19% to 1.02%, inside your "about 1%" (≤ 1.1%), so no change is proposed. It is close to the bar in one 60 s run.
3. **Drawn figures at 300 s.** The mean is 7.88 to 8.90 of 10, against the design's 9.0 to 9.3, which were measured unpaced. The minimum is 1 with the leader followed and 2 with a find. The draw rule skips figures that would cover a drawn one by more than 20%; the paced pack is tighter, so more are skipped. Keep the geometry, or ask the designer for a change (a new Brief version).
4. **Pop-in.** With the leader followed, 38 to 53 frames per race show a placeholder outside the grace after a crossing (find=5: 9 to 18). WI-02's launch check asks for 0. The likely cause is that ranks churn in the paced pack, so runners join the top 10 from outside the 30 run strips kept loaded and wait a few frames for their strip to decode. This is not a gate item in §4, but the launch row (`popInFrames` = 0) would fail as built. The next FE task should load strips for more ranks, or by distance, and re-measure.

### Screenshots

In the run's evidence folder (`evidence/fe/task6a/`), outside the repository: one frame at mid-race for seed 1 of each preset and mode (`task6a-60s-leader-racing.png`, `task6a-60s-find5-racing.png`, `task6a-300s-leader-racing.png`, `task6a-300s-find5-racing.png`).

### Not covered here

- The phone layout and NFR-02 (Epic-5; NOT PROVEN above).
- The lead-change banner, row motion in the list and the FinalStretch chrome: T-FE-15 and later, which wait for both gates. The camera's FinalStretch span (3.5%) is built and unit-tested, but the harness does not set the flow, so these runs used the 5% minimum throughout.


## Re-measure after rows 33 to 36

FE lane attempt 4, 2026-12-11. Arena at `a61a600`: rows 33 (leader same size), 34 (everyone in view, 5 rows, more landscape), 35 (stagger depth) and 36 (up to 50 track tags), all from handoff.md.

**Result:**
- NFR-01 holds in all 12 races: median 120.5 fps (the display's 120 Hz), 1% low 96.2 to 106.4 fps.
- Tags (AC-FE-10 as amended by row 36): 0 collisions, and the leader's and the followed runner's tags are never missing.
- Texture: peak 53.4 to 54.4 MB, ≤ 64 MB. Scenery adds 0 MB.
- Pop-in: `popInFrames` is 1 or 2 per race, not 0. The launch check wants 0. See the note below.
- Overlap: A-200 is reported, not gated (AC-FE-26 b as amended by row 34). It is far above the old thresholds, because every runner in view is now drawn.

### How it ran

| Item | Value |
|---|---|
| Machine and browser | MacBook Pro M4 Pro, Chrome 159, headed, 1920x1080; the window was visible all through (`visibilityState` "visible" in every 10 s log line) |
| Build | `pnpm build` at `a61a600`, served by `vite preview` on 127.0.0.1:4180 |
| Command | `caffeinate -dimsu node docs/delivery/WI-20261210-01/spike/measure-6a.mjs <out> 4180 60,300 0` |
| Races | 200 runners; 60 s and 300 s presets; seeds 1 to 3; once with the leader followed, once with `find=5` |
| Raw data | `task-6a-mac-rows34-36.json` |
| Strip cap | 456 cell strips (512x64, 128 KiB each) = 57 MiB, plus the 4 full placeholder strips and a found runner's full strip; the same in every race |
| Scenery texture | 0 MB in every race: the scenery is drawn on the canvas each frame (AC-FE-13 c) |

**FE3-01, the headed stall:**
- It did not recur: 12 of 12 races completed, the longest in 4 min 44 s of wall time.
- The script now opens one browser per race, times a race out at clock + 120 s and logs frame counters every 10 s. It runs under `caffeinate`.
- The cause was not isolated: it was either the one long-lived browser or display power.

### Results

| Clock | Follow | Seed | Median fps | 1% low fps | Drawn mean | Drawn max | Drawn min | Over 20% share | Over 50% frames (other pairs) | Leader–followed > 50% share | Tags visible mean / max | Tag collisions | Key tag missing | x share | Longest pan ms | popInFrames | finishPlaceholderFrames | Peak texture MB | Most-covered max share | Most-covered mean share (runners) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 60 s | leader | 1 | 120.5 | 106.4 | 79.0 | 200 | 1 | 93.6% | 6356 | 0.00% | 18.5 / 30 | 0 | 0 | 99.4% | 392 | 1 | 0 | 53.4 | 10.2% | 1.2% (81) |
| 60 s | leader | 2 | 120.5 | 106.4 | 93.5 | 200 | 1 | 93.3% | 6320 | 0.00% | 17.8 / 34 | 0 | 0 | 98.1% | 392 | 2 | 0 | 53.4 | 8.1% | 1.4% (74) |
| 60 s | leader | 3 | 120.5 | 106.4 | 86.3 | 200 | 1 | 94.5% | 6422 | 0.00% | 19.0 / 34 | 0 | 0 | 97.0% | 392 | 2 | 0 | 53.4 | 10.9% | 1.4% (72) |
| 60 s | find=5 | 1 | 120.5 | 106.4 | 174.3 | 200 | 2 | 98.3% | 6818 | 27.63% | 22.8 / 35 | 0 | 0 | 100.0% | 383 | 1 | 0 | 54.4 | 12.8% | 1.7% (58) |
| 60 s | find=5 | 2 | 120.5 | 99.0 | 193.7 | 200 | 2 | 99.2% | 6909 | 51.58% | 22.2 / 34 | 0 | 0 | 100.0% | 391 | 2 | 0 | 54.4 | 27.3% | 3.0% (33) |
| 60 s | find=5 | 3 | 120.5 | 97.1 | 167.7 | 200 | 2 | 98.1% | 6816 | 25.70% | 21.9 / 42 | 0 | 0 | 100.0% | 390 | 2 | 0 | 54.4 | 20.0% | 2.0% (49) |
| 300 s | leader | 1 | 120.5 | 96.2 | 170.6 | 200 | 1 | 95.6% | 32002 | 0.00% | 21.9 / 31 | 0 | 0 | 100.0% | 392 | 2 | 0 | 53.4 | 16.4% | 1.8% (56) |
| 300 s | leader | 2 | 120.5 | 96.2 | 180.1 | 200 | 1 | 96.1% | 32162 | 0.00% | 20.7 / 31 | 0 | 0 | 100.0% | 392 | 2 | 0 | 53.4 | 13.7% | 1.9% (53) |
| 300 s | leader | 3 | 120.5 | 96.2 | 176.0 | 200 | 1 | 95.9% | 32054 | 0.00% | 20.9 / 31 | 0 | 0 | 100.0% | 393 | 2 | 0 | 53.4 | 14.5% | 1.9% (53) |
| 300 s | find=5 | 1 | 120.5 | 96.2 | 192.8 | 200 | 2 | 98.1% | 32896 | 82.67% | 25.4 / 36 | 0 | 0 | 100.0% | 391 | 1 | 0 | 54.4 | 21.2% | 2.3% (43) |
| 300 s | find=5 | 2 | 120.5 | 96.2 | 191.9 | 200 | 2 | 97.4% | 32602 | 16.90% | 21.5 / 36 | 0 | 0 | 100.0% | 392 | 2 | 0 | 54.4 | 26.0% | 2.3% (44) |
| 300 s | find=5 | 3 | 120.5 | 106.4 | 193.4 | 200 | 2 | 98.0% | 32930 | 5.16% | 20.4 / 27 | 0 | 0 | 100.0% | 391 | 2 | 0 | 54.4 | 19.3% | 2.6% (39) |

Column notes:
- **Drawn:** figures on screen per RACING frame. Every runner in view is drawn (row 34), so the maximum is 200 while the pack is together.
- **Most-covered:**
  - In each RACING frame, the drawn figure whose box is most covered by the figures painted after it.
  - *Max share* is the largest share of those frames that one runner held.
  - *Mean share* is 1 / the number of runners who were ever the most covered; that count is in brackets.
  - With row 35's stagger, no runner is the most covered in more than 27.3% of frames, and 33 to 81 runners share that role.
- **Tags:** visible tags per RACING frame. The cap is 50; a crowded tag shrinks to 12 px at 1080p before it hides (row 36).

### Pop-in (1 to 2 frames per race; resolved by the start-line hold, row 37)

`popInFrames` counts frames in which a drawn runner showed the faction placeholder. Before the cell-size strips, the headless 60 s run counted 1,306. With them, every run counts 1 or 2.

Where the frames fall was measured in one headless 30 s race that logged each change of the counter: all of them came before GO, 0.79 to 0.95 s after the page loaded, with the status reading "Chuẩn bị" and 0 RACING frames counted. That is while about 390 idle and run strips decode on the start line. No 4xx response was seen in that run. Two ways to reach 0 are open:
- keep the start line on READY until the drawn runners' strips are resident;
- or count those first frames apart, as `finishPlaceholderFrames` does at the finish.

Either way it is a decision for Virgo, not taken here.

### Not covered here

- The iPhone (NFR-02): NOT PROVEN, as before.
- A pixel diff of the 512x64 cell strips against full-size strips drawn at 0.5x: not made. The screenshots were checked by eye.
- Row-34-only and row-35-only runs were started and then stopped when the next amendment arrived. They are not reported.

## Start-line hold (row 37)

FE lane attempt 5, 2026-12-11. Virgo's answer "Hold start line" (handoff.md row 37): on the start line and in the countdown no runner is drawn until every drawn runner's strip for its current animation is resident (`Residency.allReady`, a role whose art failed excepted, as `popInFrames` already excepts it). Arena at `b9fbf87` plus the hold; the hold is in the commit that adds this section.

**Result:** `popInFrames` = 0 in both races, before GO and after; `finishPlaceholderFrames` = 0.

| Clock | Follow | Seed | popInFrames | finishPlaceholderFrames | Median fps | 1% low fps | Peak texture MB | Tags visible mean | Tag collisions |
|---|---|---|---|---|---|---|---|---|---|
| 60 s | leader | 1 | 0 | 0 | 120.5 | 107.5 | 53.4 | 18.5 | 0 |
| 300 s | leader | 1 | 0 | 0 | 120.5 | 107.5 | 53.4 | 21.9 | 0 |

How it ran: MacBook Pro M4 Pro, Chrome 159, headed, 1920x1080, one browser per race, `pnpm build` served by `vite preview` on 127.0.0.1:4180; `caffeinate -dimsu node docs/delivery/WI-20261210-01/spike/measure-6a.mjs <out> 4180 60,300 0 leader 1` (the script now takes the follow modes and seeds as optional arguments). Raw data: `task-6a-mac-row37.json`.

Limit: the harness presses Start at once, so the hold ran inside the 3 s countdown and the strips were resident well before GO. If a host pressed Start and the art took longer than the countdown, the runners would show with the placeholder from GO; that case was not measured.
