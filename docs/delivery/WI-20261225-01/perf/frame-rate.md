# Frame rate with sound on, desktop (WI-20261225-01, AC-FE-07, NFR-203, 60 s clock)

Written by `e2e/app-perf.spec.ts` (PERF=1) on 2026-12-26: headed Chrome, GPU on, 1920x1080, the app page, 200 runners at the 60 s preset, sound on. Machine: Apple M4 Pro. Display rate measured: 122.0 Hz. Frames sampled by a test-only requestAnimationFrame counter from Racing to Finishing.

| Run | Seed | Theme | Frames | Median fps | 1% low fps | Audio state at GO |
|---|---|---|---|---|---|---|
| as shipped | 1 | newyear | 6444 | 120.5 | 107.5 | running, muted false, bed C4 |

## What was on screen

Commit `f35d5c8d`, app code clean. Each race started only after the app reported every strip of the picked theme loaded or fallen back, and under New Year only with no notice showing and the layers, sheets and strips answered ok (AC-FE-19). Stills: `art/work/perf-shots/60s/seed-<n>-mid.png` and `-end.png` (git-ignored). Sampling pauses while the mid-race still is taken, and no frame time spans that pause.

| Run | Seed | Art images loaded, by folder | New Year strips + layers and sheets | Roles not on the theme set | Finished count at the mid-race still | Times the page was hidden while sampling | Longest frame |
|---|---|---|---|---|---|---|---|
| as shipped | 1 | art/fallback 4, art/themes/christmas 216, art/themes/newyear 798 | 780 + 18 | 0 | Đã về đích 0 / 200 | 0 | 11 ms |

Gate: each race median ≥ 55 fps and 1% low ≥ 45 fps.

NFR-203: PASS
