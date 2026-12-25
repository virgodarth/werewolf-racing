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
