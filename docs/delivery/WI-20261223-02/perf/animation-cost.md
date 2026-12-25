# Animation cost, decode and memory (WI-20261223-02, AC-FE-51)

## Decode and upload long tasks (NFR-132)

Commit `d4918c21`; headed, GPU on; the harness page, 200 runners, every switch on, layers /Users/devvirgo/Workspace/primetech/werewolf-racing/.claude/worktrees/wi-20261223-02-int/public/art/themes/newyear; pilot sets none. Every main-thread long task of 50 ms or more during RACING is counted (a long task cannot be attributed to decode alone, so this is the stricter count). Marks (harness marks=1): decode start and end, strip, layer and sheet texture creation, setting changes, the lead banner.

| Race | Seed | Long tasks ≥ 50 ms | Durations (ms) |
|---|---|---|---|
| 60 s | 1 | 0 | - |
| 60 s | 2 | 0 | - |
| 60 s | 3 | 0 | - |

| Race | Seed | At (race time) | Duration (ms) | Marks from 100 ms before to its end (offset from its start) |
|---|---|---|---|---|
| - | - | - | - | none |

## Texture memory (NFR-131)

Commit `d4918c21`; layers /Users/devvirgo/Workspace/primetech/werewolf-racing/.claude/worktrees/wi-20261223-02-int/public/art/themes/newyear; pilot sets none. Layer and sheet bytes: decoded bitmaps resident (width x height x 4). Peak textures: every GPU texture so far, strips included (the ruling of 24 Dec: reported for Virgo, no total limit).

| Seed | Where | Layers and sheets (MB) | Peak textures, all (MB) |
|---|---|---|---|
| 1 | bridge | 9.9 | 63.1 |
| 1 | finish | 9.9 | 63.1 |
| 2 | bridge | 9.9 | 63.1 |
| 2 | finish | 9.9 | 63.1 |
| 3 | bridge | 9.9 | 63.1 |
| 3 | finish | 9.9 | 63.1 |

## Cost (NFR-135)

Commit `d4918c21`, 2026-12-25, headed Chrome uncapped (--disable-gpu-vsync --disable-frame-rate-limit), 1920 x 1080, the harness page, 200 runners, every New Year switch on (force=1). Machine: Apple M4 Pro. Layers: /Users/devvirgo/Workspace/primetech/werewolf-racing/.claude/worktrees/wi-20261223-02-int/public/art/themes/newyear. Pilot sets: none. Per part: the median frame time with every switch on minus the same seed with that switch off (60 s races, seed 1); the lion dance, the burst and the fireworks over their active windows in 3 30 s races per seed. uiIn is CSS on the app page and draws nothing in the harness, so its line reads near 0 here.

| Part | Median cost (ms) | Line (ms) | Samples | Flag |
|---|---|---|---|---|
| crowd | -0.000 | 0.6 | 1 |  |
| lanterns | 0.100 | 0.3 | 1 |  |
| petals | -0.000 | 0.4 | 1 |  |
| sparkles | -0.000 | 0.2 | 1 |  |
| branches | -0.000 | 0.3 | 1 |  |
| awnings | -0.000 | 0.2 | 1 |  |
| sunClouds | -0.000 | 0.2 | 1 |  |
| lionDance | 0.000 | 0.3 | 3 |  |
| uiIn | 0.100 | 0.1 | 1 |  |
| finishBurst | 0.000 | 0.3 | 3 |  |
| fireworks | 0.000 | 0.4 | 3 |  |

total on minus off: -0.000 ms (gate ≤ 3.8 ms) per seed -0.000

Cut steps applied (FR-283): 0.

## How far to trust these figures (2026-12-25)

- **Cost: inconclusive.** One seed and three repetitions, the short form Brief v4 now asks for ("Accept version 4", Virgo, 2026-12-25; `handoff.md`, "G0, Brief version 4"). At the time of the run the Brief still asked for 10 per seed on three seeds. Every part reads 0.0 or 0.1 ms and the total 0, which is not credible for eleven parts: the frame time may still have been tied to the display, or parts may not have drawn (RV-cr-1-14). Mean load average was 35, peak 115, from other programs. AC-FE-51's cost line is not proven by this run.
- **Decode:** 60 s races only. The 300 s and 600 s races are not tested (Virgo: "just test on 1 mins, no need test over 60s").
- **Memory:** 9.9 MB of layers and sheets, so the New Year layers were loaded on this build.
