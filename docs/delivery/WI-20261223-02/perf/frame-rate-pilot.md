# Frame rate with sound on, desktop (WI-20261223-02, AC-FE-11, NFR-102)

Written by `e2e/app-perf.spec.ts` (PERF=1) on 2026-12-23: headed Chrome, GPU on, 1920x1080, the app page, 200 runners at the 60 s preset, sound on. Machine: Apple M4 Pro. Frames sampled by a test-only requestAnimationFrame counter from Racing to Finishing.

Run on commit `2ca1d5f` (`feat/WI-20261223-02-code`), headed on the reference Mac (Apple M4 Pro, built-in Liquid Retina XDR display, on AC power, low power mode off), not headless. The 8 pilot sets were FE/art's staging at the time of the run: outfits I149, N178, V001, W076 (two mounted), kits I156, V020, V028, W095.

Read with care: every run, Normal's landscape included, sits at the same 62.5 / 55.6 fps. The browser was held to about 60 Hz in this session (WI-20261222-01's Christmas run on this Mac reached 120.5). So these figures show the floor is met. They do not show the headroom, and they do not separate the cost of the pilot strips from the cost of the landscape. The New Year landscape measured is direction A (code-drawn night, fireworks and mist on), which Virgo's mockup has since replaced. The sprite figures still apply.

Pilot sets: `/Users/devvirgo/Workspace/primetech/werewolf-racing/art/work/staging/newyear`, served round-robin to the 195 roles (A-690). New Year cut steps applied (FR-222): none.

| Run | Seed | Theme | Frames | Median fps | 1% low fps | Audio state at GO |
|---|---|---|---|---|---|---|
| pilot strips, New Year landscape | 1 | newyear | 3354 | 62.5 | 55.6 | running, muted false, bed C4 |
| pilot strips, New Year landscape | 2 | newyear | 3386 | 62.5 | 55.6 | running, muted false, bed C4 |
| pilot strips, New Year landscape | 3 | newyear | 3354 | 62.5 | 55.6 | running, muted false, bed C4 |
| pilot strips, Normal landscape | 1 | normal | 3355 | 62.5 | 55.6 | running, muted false, bed C4 |
| pilot strips, Normal landscape | 2 | normal | 3370 | 62.5 | 55.6 | running, muted false, bed C4 |
| pilot strips, Normal landscape | 3 | normal | 3354 | 62.5 | 55.6 | running, muted false, bed C4 |
| Normal strips, New Year landscape | 1 | newyear | 3359 | 62.5 | 55.6 | running, muted false, bed C4 |
| Normal strips, New Year landscape | 2 | newyear | 3387 | 62.5 | 55.6 | running, muted false, bed C4 |
| Normal strips, New Year landscape | 3 | newyear | 3356 | 62.5 | 55.6 | running, muted false, bed C4 |

Gate: each race median ≥ 55 fps and 1% low ≥ 45 fps.

NFR-102: PASS
