# Animation cost, decode and memory (WI-20261223-02, AC-FE-51)

## Texture memory (NFR-131)

Commit `7d41d33c`; layers /Users/devvirgo/Workspace/primetech/werewolf-racing/art/work/staging/newyear-bg; pilot sets /Users/devvirgo/Workspace/primetech/werewolf-racing/.claude/worktrees/agent-a390c6230afdb1132/public/art/themes/newyear. Layer and sheet bytes: decoded bitmaps resident (width x height x 4). Peak textures: every GPU texture so far, strips included (the ruling of 24 Dec: reported for Virgo, no total limit).

| Seed | Where | Layers and sheets (MB) | Peak textures, all (MB) |
|---|---|---|---|
| 1 | bridge | 9.9 | 63.1 |
| 1 | finish | 9.9 | 63.1 |
| 2 | bridge | 9.9 | 63.1 |
| 2 | finish | 9.9 | 63.1 |
| 3 | bridge | 9.9 | 63.1 |
| 3 | finish | 9.9 | 63.1 |

## Decode and upload long tasks (NFR-132)

Commit `7d41d33c`; the harness page, 200 runners, every switch on, layers /Users/devvirgo/Workspace/primetech/werewolf-racing/art/work/staging/newyear-bg; every main-thread long task of 50 ms or more during RACING is counted (a long task cannot be attributed to decode alone, so this is the stricter count).

| Race | Long tasks ≥ 50 ms | Durations (ms) |
|---|---|---|
| 60 s | 1 | 71 |
| 300 s | 0 | - |
