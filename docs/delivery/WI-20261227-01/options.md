# Runner crowding: measurements and options (WI-20261227-01, shaped as WI-20261225-02)

**2026-12-27: resumed.** Virgo: "don't depend on chibi, the Tet completed". The number changed because WI-20261225-02 is also the five-lane track's record. Figures on today's `main` (`a647a12f`), with the final rules, are in `evidence/figures-a647a12f.txt` and replace the smooth-start figures below; the text below is the history.

2026-12-25. Shape work only: nothing is built, and no Brief is written until Virgo picks an option. This follows the New Year release of 30 December 2026 and touches none of its branches.

**Track:** measured and photographed again on 2026-12-25 on the new five-lane track (local `main` at `40eb35d5`). All the calculated figures came out identical to those from before the track change, because at 200 runners the feet stand where they did.

**Crowding** is the share of runners on screen whose body box overlaps another's by more than half, the measure of `pack-overlap.md` in WI-20261223-02.

## What was measured

Calculated with the real engine, camera and drawing rules, 200 runners, leader followed. Checked, before the track change, against the six browser figures of `pack-overlap.md` (60 s, leader at 10%): within 3 points on every seed.

Today, mean of three seeds, Normal / New Year:

| Clock | 3 s into the race | Leader at 10% | at 30% | at 50% | at 70% | at 90% |
|---|---|---|---|---|---|---|
| 30 s | 91 / 88 * | 94 / 88 | 87 / 82 | 89 / 82 | 88 / 80 | 79 / 71 |
| 60 s | 90 / 86 * | 86 / 81 | 82 / 70 | 80 / 69 | 77 / 66 | 72 / 61 |
| 90 s | 90 / 85 | 84 / 75 | 73 / 67 | 73 / 66 | 74 / 59 | 54 / 47 |
| 120 s | 90 / 84 | 81 / 72 | 74 / 69 | 73 / 66 | 67 / 58 | 48 / 35 |
| 180 s | 90 / 84 * | 77 / 66 | 68 / 60 | 64 / 51 | 70 / 56 | 49 / 35 |
| 300 s | 90 / 83 | 73 / 57 | 56 / 48 | 49 / 44 | 59 / 47 | 22 / 15 |
| 600 s | 90 / 83 | 63 / 43 | 19 / 19 | 26 / 20 | 26 / 13 | 11 / 8 |

\* four seeds.

- **Worst:** the 30 s clock, then 60 s.
- **When:** the first second is close to 100% at every clock, because everyone starts on one line. At 30 and 60 s it is the whole race, not only the start.
- **Why:** the leader is held at 40% of the width, so the pack has only the left 40% of the screen, and at 60 s it fills only 300 to 480 of the screen's 1,280 px. The rest is empty track.

## Options

60 s clock, 200 runners. "Race mean" is the mean from 10% to 80% of the course, over four seeds (the second row: six seeds).

| Option | Crowding at 3 s, Normal / New Year | Race mean, Normal / New Year | Run speed | Runners on screen (lowest) |
|---|---|---|---|---|
| Leave it | 90 / 86 | 81 / 72 | same | 200 |
| Closer camera for the first 6 s | 69 / 56 | 77 / 68 | three times faster at the start; undoes ADR-014 there | 200 |
| Sprites 20% smaller only | 84 / 73 | 70 / 58 | same | 200 |
| **A. Spread the pack** | 55 / 43 | 51 / 43 | same | 173 |
| **B. A, with sprites 20% smaller** | 42 / 31 | 39 / 30 | same | 173 |

More space between rows is already in New Year (its lowered horizon): it is worth about 9 points. Normal could take it later, but it needs its scenery redrawn.

## How A works

1. The leader is drawn at 65% of the width instead of 40%, so the pack can use the empty part of the screen.
2. The gaps between runners are drawn wider than they are, up to 4.5 times at 60 s (1.5 × 180 ÷ clock), and only as far as about 95% of the field still fits. The scenery keeps its own scale, so run speed does not change.
3. From 85% to 97% of the course both ease back to today's view, so the finish is drawn at true distances.
4. It applies to clocks up to 180 s. At 300 and 600 s it does not help: at 600 s it raises the race mean from 32 to 46, by showing more runners.

The order on screen is always the true order. The engine, seed, result, odds and race clock are not touched.

## What A and B cost

- Virgo's rule that the followed runner stays at 35 to 45% of the width (FR-27) must change to 65% when the leader is followed.
- A runner behind the leader looks further back than it is, until the last part of the race. The progress bar still shows true positions.
- At 60 s up to 27 of the 200 runners can be off the left edge for a moment. At 30 s it is up to 52. Today all 200 are in view at 30 s, and at 60 s until the last stretch.
- The last stretch stays as crowded as today (about 66 / 54 at 60 s).
- B only: characters are drawn at 0.4x, below the 0.5x floor Virgo accepted (decision 20), and pixels are less even.

## Browser check of the prototype

60 s, seed 3, one race each:

| Leader at | Today, Normal / New Year | A | B |
|---|---|---|---|
| 10%: crowding | 83 / 84 | 48 / 47 | 39 / 32 |
| 50%: crowding | 83 / 73 | 56 / 47 | 42 / 34 |
| 75%: crowding | 78 / 70 | 58 / 46 | 49 / 29 |
| 10%: name tags shown | 10 / 14 | 26 / 27 | 26 / 27 |
| 50%: name tags shown | 14 / 20 | 20 / 25 | 20 / 25 |

Frame rate and name tags over one whole race, run one at a time (New Year, 30 s, 200 runners, this Mac, 1920 x 1080, screen limit 60 fps):

| | Median fps | 1% low | Name tags shown, mean (most) | Runners drawn, mean |
|---|---|---|---|---|
| Today | 59.9 | 59.5 | 15.5 (20) | 200 |
| A | 59.9 | 59.5 | 23.3 (33) | 193 |
| B | 59.9 | 59.5 | 23.4 (33) | 192 |

Tags overlapped in 44 frames of today's race, 44 of A's and 12 of B's.

## Pictures

`options/board-normal.png` and `options/board-newyear.png`: today, A and B at 3 s and 12 s. The single stills are beside them. They come from a throwaway copy of `40eb35d5`, outside the repository.

## Virgo's choice, and what motion showed (2026-12-25)

Virgo chose A on 2026-12-25, verbatim: "A: spread the pack". The choice was made from stills. Before writing the Brief, A was calculated and filmed in motion, and the stills had hidden a fault: widening the gaps makes slower runners **slide backwards over the ground** while their legs run forward.

A fix, "smooth start": the tail of the pack may fall back on screen at no more than half the speed of the ground.

60 s clock, 200 runners, seeds 1 to 3, leader followed, Normal / New Year:

| | Today | A as pictured | A, smooth start |
|---|---|---|---|
| Runners sliding back, first second | 0% | 48% | 4% |
| 1 to 3 s | 0% | 39% | 4% |
| 3 to 6 s | 0% | 30% | 7% |
| 6 s to 85% of the course | 0% | 8% | 5% |
| Crowding at 3 s | 90 / 85 | 54 / 41 | 79 / 67 |
| Crowding at 6 s | 85 / 80 | 50 / 40 | 66 / 52 |
| Race mean, 10% to 80% | 81 / 72 | 52 / 43 | 55 / 45 |
| Runners on screen (lowest) | 200 | 173 | 192 |

"Sliding back" is the share of runners on screen, frame by frame, that move back over the ground faster than 10 px/s. At 30 s the smooth start gives a race mean of 59 / 49 (today 89 / 83), with 4 to 13% sliding back against 16 to 59% for A as pictured. At 120 s: 54 / 45, at most 4%.

A found runner (kept at 40% of the width, the pack spread around it as in A as pictured) gives a race mean of 49 / 40 at 60 s, against 82 / 73 today. Calculated only.

Pictures: `options/motion-normal.mp4`, `options/motion-newyear.mp4` (the first 12 s, three versions one above the other) and `options/board-start-*.png`.

## Smooth start chosen, and the state of this work (2026-12-25)

Virgo chose the start of the race on 2026-12-25, verbatim: "Smooth start". No requirement change or Brief has been written.

In the WI-20261225-03 session (2.5D view, chibi characters) Virgo also answered "Pause both (Recommended)", recorded at 22:55, about the Tết outfit pilot and this work item. **State: paused.** The new angled view will replace today's side view, and nothing here is deleted. The two answers came within minutes of each other; Virgo has been asked in this session to confirm the pause and has not answered yet.

The throwaway prototype is kept in `prototype/`: the changes to `camera.ts`, `draw.ts` and `arena.ts` against `40eb35d5`, and the script behind the smooth-start figures.

Calculated for the smooth start, for whoever continues. Normal / New Year, seeds 1 to 3:

| Clock, 200 runners | Race mean, today | Smooth start | Fewest on screen | Sliding back, up to 85% of the course (range over the race's phases) |
|---|---|---|---|---|
| 30 s | 89 / 83 | 59 / 49 | 191 | 4 to 13% |
| 60 s | 81 / 72 | 55 / 45 | 192 | 4 to 7% |
| 90 s | 76 / 68 | 53 / 45 | 191 | 2 to 7% |
| 120 s | 72 / 64 | 54 / 45 | 191 | 1 to 4% |
| 180 s | 68 / 58 | 56 / 45 | 191 | 0 to 2% |

| Runners, 60 s | Race mean, today | Smooth start |
|---|---|---|
| 8 | 4 / 0 | 0 / 0 |
| 20 | 15 / 9 | 4 / 1 |
| 50 | 35 / 25 | 16 / 12 |
| 100 | 57 / 48 | 32 / 26 |

Rules these figures suggest, not yet put to Virgo:

- **Found runner:** keep today's view while a runner is followed. Spreading the pack around that runner left as few as 1 runner on screen at 30 and 180 s, and up to 20% sliding back.
- **Small fields:** start at 50 names. At 8 and 20 names crowding is already low, and the change would only add sliding (up to 12%).
- **Any view that draws gaps wider than they are has the sliding fault**, the wide road of WI-20261225-03 included (its samples use gap 2 and are stills). Limiting how fast the tail falls back is what fixed it here.

## Not checked

- Christmas: not measured or photographed. It has the same foot positions as Normal, so its figures should match Normal's.
- A found runner being followed: calculated, not seen in a browser, and not with the smooth start.
- Phones, and the motion as the view eases back near the finish: not filmed.
- The new Tết outfits (WI-20261225-01), which are wider than today's sprites.
