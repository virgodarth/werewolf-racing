# Frame rate with sound on, desktop (WI-20261223-01, AC-FE-14 a, NFR-89)

Written by `e2e/app-perf.spec.ts` (PERF=1) on 2026-12-23: headed Chrome, GPU on, 1920x1080, the app page, 200 runners at the 60 s preset, sound on. Machine: Apple M4 Pro. Frames sampled by a test-only requestAnimationFrame counter from Racing to Finishing.

| Seed | Theme | Frames | Median fps | 1% low fps | Audio state at GO |
|---|---|---|---|---|---|
| 1 | christmas | 6442 | 120.5 | 106.4 | running, muted false, bed C4 |
| 2 | christmas | 6503 | 120.5 | 106.4 | running, muted false, bed C4 |
| 3 | christmas | 6441 | 120.5 | 107.5 | running, muted false, bed C4 |

Gate: each race median ≥ 55 fps and 1% low ≥ 45 fps.

NFR-89: PASS
