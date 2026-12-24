# Frame rate with sound on, desktop (WI-20261223-01, AC-FE-14 a, NFR-89)

Written by `e2e/app-perf.spec.ts` (PERF=1) on 2026-12-24: headed Chrome, GPU on, 1920x1080, the app page, 200 runners at the 60 s preset, sound on. Machine: Apple M4 Pro. Frames sampled by a test-only requestAnimationFrame counter from Racing to Finishing.

| Seed | Theme | Frames | Median fps | 1% low fps | Audio state at GO |
|---|---|---|---|---|---|
| 1 | christmas | 6464 | 120.5 | 97.1 | running, muted false, bed C4 |
| 2 | christmas | 6521 | 120.5 | 96.2 | running, muted false, bed C4 |
| 3 | christmas | 6463 | 120.5 | 97.1 | running, muted false, bed C4 |

Gate: each race median ≥ 55 fps and 1% low ≥ 45 fps.

NFR-89: PASS

Measured at commit 4d7d334 on feat/WI-20261223-01-int, with the Christmas theme (the default) and all 8 parts on in its `src/styles/themes.ts` entry (sleigh, eveSky, greeting, props, setupDecor, podiumDecor, resultsDecor, wording). Run through the git-ignored `.claude/pw.local.config.ts`, ports 4573/4574, build folder dist-4573.
