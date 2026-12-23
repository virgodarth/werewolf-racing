# Frame rate with sound on, desktop (WI-20261222-01, AC-FE-13, NFR-79)

Written by `e2e/app-perf.spec.ts` (PERF=1) on 2026-12-23: headed Chrome, GPU on, 1920x1080, the app page, 200 runners at the 60 s preset, sound on. Machine: Apple M4 Pro. Frames sampled by a test-only requestAnimationFrame counter from Racing to Finishing.

Run on `3142dbc` (`feat/WI-20261222-01-int`, FE/code and FE/art merged), with the 195 real Christmas sets in `public/art/themes/christmas/` and every landscape part and the snow on. The report's title and last line were renamed to this item's AC and NFR after the run (the run printed WI-20261204-05, AC-FE-18, NFR-01); the figures are as generated.

| Seed | Theme | Frames | Median fps | 1% low fps | Audio state at GO |
|---|---|---|---|---|---|
| 1 | christmas | 6449 | 120.5 | 106.4 | running, muted false, bed C4 |
| 2 | christmas | 6508 | 120.5 | 106.4 | running, muted false, bed C4 |
| 3 | christmas | 6447 | 120.5 | 106.4 | running, muted false, bed C4 |

Gate: each race median ≥ 55 fps and 1% low ≥ 45 fps.

NFR-79: PASS
