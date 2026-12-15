# Task 6.a report: the race screen on the final engine (option D)

WI-20261210-01, AC-FE-14. This report measures the version 5 race screen on the final engine: the G3 fixes plus Virgo's option D speed model (handoff row 40). Earlier measurements are in `task-6a-history.md`.

## Result

On the reference Mac (MacBook Pro M4 Pro, Chrome 159, headed, 1920x1080), all 12 re-measured 200-runner races meet NFR-01. Arena at `ada21b5`, FE lane attempt 8, 2026-12-11.

| Measure | Result |
|---|---|
| Median fps | 120.5 in every race |
| 1% low fps | 96.2 to 107.5 |
| Tag collisions; leader's or followed runner's tag missing | 0; 0 |
| `popInFrames` | 0 in every race |
| Peak texture | 53.4 to 54.4 MB of 64 MB |
| Leader–followed > 50% share, `find=5` | 0.00% to 1.77% |
| Overlap | reported, not gated (AC-FE-26 b as amended by row 34) |
| iPhone (NFR-02) | NOT PROVEN (row 27) |

**Gate:** these numbers replace Task 6.a figures Virgo accepted earlier (rows 30 to 32 and 37 of `handoff.md`), and they measure the engine he chose in row 40. They go back to him at G4.

**Not covered:** V-01 to V-03 (fixed leaderboard rows of 22 px, the bottom-band labels, the separated bar labels) landed after `ada21b5`, so these numbers predate them. They change layout, not drawing work. The phone layout and NFR-02 are not covered either (Epic-5).

## Details of the option D measure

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

### Column definitions

Fields come from `window.__arenaPerf`, counted over RACING frames, from GO to the frame the race ends.

- **Drawn:** figures on screen per RACING frame. Every runner in view is drawn (row 34), so the maximum is 200 while the pack is together.
- **Over 20% share:** A-200 (i), the share of frames in which a pair other than leader and followed overlaps by more than 20% of the smaller box.
- **Over 50% frames (other pairs):** A-200 (ii), frames in which such a pair overlaps by more than 50%.
- **Leader–followed > 50% share:** A-200 (iv), the share of frames with another runner followed in which the leader and the followed runner overlap by more than 50%.
- **Tags visible:** visible tags per RACING frame. The cap is 50; a crowded tag shrinks to 12 px at 1080p before it hides (row 36).
- **Key tag missing:** frames in which the leader's or the followed runner's tag was not shown.
- **x share:** AC-FE-26 (d), the share of frames, from 2 s after GO until the followed runner reaches the line (row 39), in which its centre is at 35% to 45% of the width.
- **Longest pan:** the longest pan after a change of followed runner.
- **popInFrames:** frames in which a drawn runner showed the placeholder outside the grace that follows an animation change; **finishPlaceholderFrames** counts those inside it.
- **Most-covered:** in each RACING frame, the drawn figure whose box is most covered by the figures painted after it. *Max share* is the largest share of those frames that one runner held; *mean share* is 1 / the number of runners who were ever the most covered, with that count in brackets.
- **Lead changes, lead banners, 1st–10th gap:** see "Lead changes and pack spread on screen" above.

## Earlier measurements (superseded)

Each is kept whole in `task-6a-history.md`:

- Re-measure after the G3 fixes, before option D (attempt 8, `232c00f`): superseded by the option D measure.
- Start-line hold (row 37, attempt 5): popInFrames went to 0 before GO.
- Re-measure after rows 33 to 36 (attempt 4, `a61a600`): the layout Virgo accepted in row 37.
- Attempt 2 measurement (`267c13a`): the first measure, answered by rows 30 to 32.
