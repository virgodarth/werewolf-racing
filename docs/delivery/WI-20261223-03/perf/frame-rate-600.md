# Frame rate with sound on, desktop (WI-20261223-03, AC-FE-11, NFR-122, 600 s clock)

Written by `e2e/app-perf.spec.ts` (PERF=1) on 2026-12-25: headed Chrome, GPU on, 1920x1080, the app page, 200 runners at the 600 s preset, sound on. Machine: Apple M4 Pro. Frames sampled by a test-only requestAnimationFrame counter from Racing to Finishing.

| Seed | Theme | Frames | Median fps | 1% low fps | Audio state at GO |
|---|---|---|---|---|---|
| 1 | christmas | 64665 | 120.5 | 97.1 | running, muted false, bed C4 |

## What was on screen

Commit `5b69481f`, app code clean. Each race started only after the app reported every strip of the picked theme loaded or fallen back. Stills: `art/work/perf-shots/600s/seed-<n>-mid.png` and `-end.png` (git-ignored). Sampling pauses while the mid-race still is taken, and no frame time spans that pause.

| Seed | Art images loaded, by folder | Roles not on the theme set | Finished count at the mid-race still | Times the page was hidden while sampling | Longest frame |
|---|---|---|---|---|---|
| 1 | art/fallback 4, art/themes/christmas 780 | 0 | Đã về đích 0 / 200 | 0 | 11 ms |

Gate: each race median ≥ 55 fps and 1% low ≥ 45 fps.

NFR-122: PASS

## Conditions

- Run on 2026-12-25, 13:35:29 to 13:44:41, on AC power, through the git-ignored `art/work/pw-alt.config.ts` (ports 4183/4184).
- The Mac was not idle. Mean CPU over both runs (60 samples, 100% is one core): `ApplicationsStorageExtension` 79% (peak 197%), `StorageManagementService` 73%, IntelliJ IDEA 71% (peak 142%). The pass was reached with that load running. Per-process samples are kept outside git (`art/work/perf-shots/frame-rate-cpu.log`), because they list the apps open on the Mac.
- `caffeinate` kept the Mac awake. The system log shows no sleep, and there was no keyboard or mouse input during the runs.
- One race, not three: Virgo's decision of 2026-12-25 (run ledger). The camera keeps the 180 s scale, so most of the 200 runners are outside the view for much of this race; the 30 s races are the crowded case.
