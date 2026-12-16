# Frame rate with sound on, desktop (WI-20261204-05, AC-FE-18, NFR-01)

Written by `e2e/app-perf.spec.ts` (PERF=1) on 2026-12-15: headed Chrome, GPU on, 1920x1080, the app page, 200 runners at the 60 s preset, sound on. Machine: Apple M4 Pro. Frames sampled by a test-only requestAnimationFrame counter from Racing to Finishing.

| Seed | Frames | Median fps | 1% low fps | Audio state at GO |
|---|---|---|---|---|
| 1 | 6430 | 120.5 | 106.4 | running, muted false, bed C4 |
| 2 | 6493 | 120.5 | 106.4 | running, muted false, bed C4 |
| 3 | 6431 | 120.5 | 106.4 | running, muted false, bed C4 |

Gate: each race median ≥ 55 fps and 1% low ≥ 45 fps.

NFR-01: PASS
