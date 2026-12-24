# Pilot frame rate, v2 (WI-20261223-02, AC-FE-11, NFR-102)

Written by `e2e/app-perf.spec.ts` (PERF=1 PERF_FORCE=1) on 2026-12-24 at commit `7d41d33c`: headed Chrome, GPU on, 1920 x 1080, at the display rate; the harness page with every New Year switch on (`force=1`), 200 runners, the 60 s clock. Display rate measured: 120.5 Hz. Machine: Apple M4 Pro. Frames recorded by the harness from RACING to FINISHED.

Pilot sets: `/Users/devvirgo/Workspace/primetech/werewolf-racing/.claude/worktrees/agent-a390c6230afdb1132/public/art/themes/newyear` (195 sets: each role with a staged set from it, normal strips for the rest). Layers: `/Users/devvirgo/Workspace/primetech/werewolf-racing/art/work/staging/newyear-bg` (the Layers column says what each run drew: LAYER_DIR, stand-ins or none). Cut step applied (FR-283): 0.

| Run | Seed | Layers | Median fps | 1% low fps | Peak textures (MB) |
|---|---|---|---|---|---|
| full: pilot strips, New Year layers | 1 | LAYER_DIR | 120.5 | 106.4 | 63.2 |
| full: pilot strips, New Year layers | 2 | LAYER_DIR | 120.5 | 107.5 | 63.2 |
| full: pilot strips, New Year layers | 3 | LAYER_DIR | 120.5 | 107.5 | 63.2 |
| pilot strips, Normal scenery | 1 | none | 120.5 | 107.5 | 53.4 |
| pilot strips, Normal scenery | 2 | none | 120.5 | 107.5 | 53.4 |
| pilot strips, Normal scenery | 3 | none | 120.5 | 107.5 | 53.4 |
| Normal strips, New Year layers | 1 | LAYER_DIR | 120.5 | 107.5 | 63.2 |
| Normal strips, New Year layers | 2 | LAYER_DIR | 120.5 | 107.5 | 63.2 |
| Normal strips, New Year layers | 3 | LAYER_DIR | 120.5 | 107.5 | 63.2 |

Gate: each race median ≥ 55 fps and 1% low ≥ 45 fps. If the strips-only run misses it, nothing is cut and the pilot stops at the gate (FR-283).

NFR-102: PASS
