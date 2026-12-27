# Samples for WI-20261225-03

Pictures and measurements made while choosing the direction, 2026-12-25. None of them is a game asset.

| File | What it shows |
|---|---|
| `game-copy-test.png` | A throwaway copy of the real game with Virgo's background and 200 converted characters: one 30 s race, seed 3, headless Chrome with the GPU, 1920 x 1080, Apple M4 Pro. Median 59.9 fps, 1% low 59.5 fps (screen cap 60), peak textures 121 MB, 0 placeholder frames. Name tags, HUD and crowd position were not adapted |
| `cut-from-picture.png` | Ten characters cut from Virgo's catalogue picture, enlarged and at their own size |
| `upgrade/before-after.png` | Twelve of today's characters: today, smooth, chibi |
| `upgrade/all-195-trial.png`, `upgrade.py` | First automatic conversion of all 195 |
| `upgrade/close-up-design.png`, `all-195-design.png`, `upgrade2.py`, `tiles.py` | Conversion matched to `../request-3.md`: the source of the stand-ins |
| `views/race-upgraded.png`, `race-design.png` | The wide road with the converted characters; Virgo's race picture repaints the first |
| `views/view-A.png` to `view-C.png`, `code/` | The first proposals, not used further |

Conversion results for the run animation: 178 of 195 passed the art tool's checks, 17 failed its loop check. Stills use one frame, so the loop check does not apply to them.

## Crowding, 60 s, 200 runners, mean of three seeds

5 rows, figures 54 px tall and 0.65 as wide, leader at 66% of the width (`views/views.py`, `view_B`).

| Gap factor | Leader at 10% | 30% | 50% | 70% | 90% | Mean | Fewest in view |
|---|---|---|---|---|---|---|---|
| 1 | 89 | 78 | 75 | 77 | 77 | 79 | 200 |
| 2 | 68 | 54 | 55 | 55 | 59 | 58 | 197 |

## Sizes

- Four strips a role of the converted characters: 6.4 MB for 195 roles (128 px, 48 colours, lossless), up to 17.8 MB (128 px, quality 90, scaled from 16 roles).
- One 256 px painted still: 6.7 KB on average over 10 enlarged cuts of `../reference/style-rotation.webp`, about 1.3 MB for 195. Real redrawn stills hold more detail and may be larger.
- Eight 256 px poses in one strip (2048 x 256, WebP, quality 80): 34.8 KB on average over the five characters of `../reference/style-rotation.webp`, whose six views stand in for running poses. That is 6.8 MB for 195 roles, or 8.1 MB with the stills. A strip compresses better than eight single pictures, because its transparent parts and colours repeat.
