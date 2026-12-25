# Throwaway measurement, 2026-12-25

Not application code. `index.html` makes 195 run strips (8 frames each) in the browser from the five sample drawings, then moves 200 characters, their shadows and 20 mist shapes over a still full-HD picture for 15 s. `run.mjs` ran it from a scratch folder in headless Chrome with the GPU on, 1920 x 1080, Apple M4 Pro, one run per size.

| Frame size | Median fps | 1% low fps | Time to make 195 run strips | Slowest role | Texture memory, run only |
|---|---|---|---|---|---|
| 96 px | 59.9 | 59.5 | 2.7 s | 29 ms | 57.5 MB |
| 128 px | 59.9 | 59.5 | 3.1 s | 216 ms | 102.2 MB |

Limits: the browser capped it at 60 fps, so the headroom is unknown. The eight frames held the same pose, because the samples have no joints yet. There was no game engine, no name tags, no leaderboard and no moving scenery. No phone and no other computer was measured.

Size of the five sample drawings: 3,696 to 4,945 B each, 979 to 1,306 B compressed (gzip), 1,156 B on average. Saved as pictures instead, 195 roles at 32 frames of 128 px come to about 32.6 MB (WebP, quality 85), scaled from the same five.

## Final stretch (`final-stretch.mjs`)

The source of RK-162. It runs the real engine for 60 s races with 200 runners on seeds 1 to 3 and applies the camera and gap rules of FR-362 and FR-363. From the repository root:

1. `node docs/discovery/werewolf-chase/wi-20261225-03/bench/build-engine.mjs /tmp/wr-engine` (an empty folder of its own: it is cleared first)
2. `node docs/discovery/werewolf-chase/wi-20261225-03/bench/final-stretch.mjs /tmp/wr-engine/index.js`

Result on 2026-12-26: 191, 190 and 191 runners in view with the leader at 90%; the lowest count of each race was 180, 190 and 174.
