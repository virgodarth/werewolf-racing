# Task 3.a report: the arena at 200 runners

**Status:** gate decided 2026-12-09. The reference laptop is measured; no iPhone is available, so the phone is not measured. · **Work item:** WI-20261204-02 · **Brief:** SB-WI-20261204-02-v2 (AC-FE-10) · **Measured:** 2026-12-09

**Why:** The gate decides whether the arena's frame rate, texture memory and download fit the targets before find, finish and lifecycle work start.
**What:** Numbers from the harness on the reference laptop, which Virgo named on 2026-12-09 as this Mac. No iPhone is available (Virgo, 2026-12-09), so the phone checks are not proven.
**Not in scope:** the gate decision itself, which is Virgo's and is recorded in `docs/discovery/werewolf-chase/handoff.md` under "Task 3.a gate".

## How it was measured

- Build: `npm run build`, served with `npx vite preview --host 127.0.0.1 --port 4173`. The code is the minified production build (A-114).
- Run: `node docs/delivery/WI-20261204-02/spike/measure.mjs docs/delivery/WI-20261204-02/spike/shots "Apple M4 Pro, not reference"`. It opens headed Chrome at 1920x1080 and loads `arena.html?n=200&seed=<1,2,3>&clock=60&lang=vi`. It reads `window.__arenaPerf` at FINISHED.
- Frame rate: each `requestAnimationFrame` interval while the state is RACING. "1% low" is the 99th-percentile frame time by nearest rank (A-110).
- Texture memory: the peak sum of width x height x 4 over Phaser's texture manager.
- Art bytes: the encoded bytes of every `/art/` resource, from Resource Timing.
- Initial download (DRV-04): the uncompressed bytes of `dist/` without `art/`.
- Device: the three laptop rows are one machine, a MacBook Pro Mac16,7 with an Apple M4 Pro (`sysctl -n machdep.cpu.brand_string`), macOS 27.2.1 and a 120 Hz display. Virgo named it the reference laptop on 2026-12-09, which changes A-120 for this run. The runs took place earlier that day, before his ruling, under the label "Apple M4 Pro, not reference". That label is still the `device` field in `shots/task-3a-mac.json`. Neither the harness nor Chrome (159.0.8154.58) has changed since, so the runs were not repeated.

The texture counters, as `src/arena/residency.ts` counts them (AC-FE-07):

| Counter | Counts |
|---|---|
| `popInFrames` | Frames in which a drawn character shows the placeholder because its own strip is not a texture yet. Countdown frames count. Roles whose art failed to load never count, and neither do the 250 ms after the winner is recorded |
| `finishPlaceholderFrames` | The same, but only in the 250 ms after the winner is recorded, while the victory and defeat strips decode |
| `uploadLongFrames` | Frames longer than 50 ms in which a strip texture was created |

## Results

| Device | Browser | Viewport | Seed | Median fps | 1% low fps | uploadLongFrames | Peak texture MB | Art MB | popInFrames | finishPlaceholderFrames | Initial download MB | Caption name px at 1080p | Leader cell px at 1080p | Non-leader cell px at 1080p |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Reference laptop (Virgo, 2026-12-09): MacBook Pro Mac16,7, Apple M4 Pro | Chrome 159.0.8154.58 | 1920x1080 | 1 | 120.5 | 95.2 | 0 | 27.3 | 1.04 | 3 | 1 | 1.77 | 25.5 | 192 | 144 |
| Reference laptop (Virgo, 2026-12-09): MacBook Pro Mac16,7, Apple M4 Pro | Chrome 159.0.8154.58 | 1920x1080 | 2 | 120.5 | 92.6 | 0 | 27.3 | 1.04 | 3 | 1 | 1.77 | 25.5 | 192 | 144 |
| Reference laptop (Virgo, 2026-12-09): MacBook Pro Mac16,7, Apple M4 Pro | Chrome 159.0.8154.58 | 1920x1080 | 3 | 120.5 | 93.5 | 0 | 27.3 | 1.04 | 3 | 1 | 1.77 | 25.5 | 192 | 144 |
| Reference iPhone | Safari | 1280x720 stage | - | NOT MEASURED: no iPhone available (Virgo, 2026-12-09) | | | | | | | | | | |

The raw rows, with `longFrames` (0 on every run) and `heapBytes` (19.9 to 21.0 MB), are in `shots/task-3a-mac.json`.

## Against the launch checks

| Check | Target | Reference laptop | Note |
|---|---|---|---|
| DRV-01 desktop frame rate | median ≥ 55, 1% low ≥ 45 | 120.5 and at least 92.6 | Pass. A pass on this machine proves less than a pass on a mid-range laptop with integrated graphics would. It is an M4 Pro on a 120 Hz display, and A-10 described the reference as mid-range with integrated graphics |
| DRV-02 phone frame rate | median ≥ 30 | not measured | NOT PROVEN: no iPhone available. The phone bar for go (`popInFrames` = 0, `uploadLongFrames` ≤ 2) is not proven either |
| DRV-03 peak texture bytes | ≤ 64 MB | 27.3 MB | The cap is 48 strips of 0.52 MB, plus the placeholder set and Phaser's own textures. The figure depends on the cap, not on the device |
| DRV-04 initial download and art | ≤ 15 MB each | 1.77 MB and 1.04 MB | `dist/art/` also holds the PNG fallbacks (about 9 MB), which the arena never requests |

## What the gate should look at

- **The lead pack overlaps.** With the spec's span (15% of the course, ending 0.8% ahead of the leader), the leaders sit within about 1% of each other for most of the race. So the 10 drawn characters stand within about 60 stage px of each other, and the four depth rows overlap heavily (`shots/filter-nearest.png`). T-FE-14 changes the span and scale constants in `src/arena/camera.ts` if Virgo names new numbers.
- **The race ends well before the clock.** The engine's movement model is frozen at a base crossing time of 20 s (A-36). Seed 1 finished with 0:42 left, after about 18 s of race time. "A 60 s race" therefore means `clock=60`, not 60 s of recorded frames.
- **The filtering comparison is texture sampling only.** The canvas renders at 1280x720 and the page scales it to 1920x1080 with `image-rendering: pixelated`. The two shots therefore differ only where Phaser samples a texture, mostly at the 0.75x characters. The switch does take effect: the sprite area holds 66 distinct colours with nearest filtering and 720 with linear. `.venv-art/bin/python -I docs/delivery/WI-20261204-02/spike/count_colours.py` repeats the count and writes it to `shots/filter-colours.txt`. The shots come from two separate page loads of seed 1, about 4 s into the race, so the characters stand in slightly different places.
- **Pop-in is small but not zero.** The Brief's recommended bar for go (section 4, gate decision 1) is `popInFrames` = 0 and `uploadLongFrames` ≤ 2 per 60 s race, on the reference phone. Above either, the OPT-2 atlas is the recommended next step. The reference laptop has `popInFrames` = 3 and `uploadLongFrames` = 0 on every run, and `finishPlaceholderFrames` = 1, which the gate also reports. These are not the reference phone's numbers. A slower device decodes strips more slowly, so I expect pop-in to be no lower there; that is unmeasured. The recorder does not say when the 3 frames fall. The likely moment is the first countdown frames: the harness starts the race in the same tick that mounts the arena, so the READY prefetch of AC-FE-07 a never gets a frame. WI-03 shows Reveal in READY, so it will have that frame.

## Gate decisions (Virgo, 2026-12-09)

Quoted from `docs/discovery/werewolf-chase/handoff.md`, "Task 3.a gate: Virgo's decisions of 2026-12-09".

| # | Decision | Answer | Effect here |
|---|---|---|---|
| 1 | Go or no-go on ADR-003 OPT-1 | "Go, phone unproven" | The build continues on OPT-1 from T-FE-10. DRV-02 and the phone bar stay NOT PROVEN, a launch risk. The 3 pop-in frames are re-checked once WI-03 gives the READY frame |
| 2 | If no-go | Not applicable | - |
| 3 | Filtering | "Nearest" | A-107 stands: `pixelArt: true` |
| 4 | Camera | "FE proposes new numbers" | T-FE-14 tries other span and scale sets, with screenshots in `shots/`; Virgo picks before the merge (FE1-02) |
| 5 | Harness in the deployed build | "Keep it deployed" | `arena.html` ships in `dist/` |

## Camera options for decision 4 (T-FE-14, FE1-02)

Virgo asked FE to propose new camera numbers. Option A, the spec, stays the default in `src/arena/camera.ts` until he picks. The harness shows any option with `arena.html?...&cam=A|B|C|D`. `node docs/delivery/WI-20261204-02/spike/camera.mjs docs/delivery/WI-20261204-02/spike/shots` takes the screenshots: seed 1, 200 runners, 1920x1080, at the countdown and 5 s into the race.

| Option | Span | Others' scale | Least gap between characters | What it fixes | Changes an AC-FE-04 number? | Screenshots |
|---|---|---|---|---|---|---|
| A (spec, default) | 15%, ending 0.8% ahead of the leader | 0.75x | none | Nothing: at the start all 10 stand on one spot; while racing the pack overlaps within about 60 stage px | No | `shots/camera-A-start.png`, `shots/camera-A-race.png` |
| B | 15% | 0.75x | 76 stage px | Spreads the start into a line and the pack across the stage. Positions inside the pack no longer map to x | No: AC-FE-04 a to g hold; the gap is a new rule the AC does not mention | `shots/camera-B-start.png`, `shots/camera-B-race.png` |
| C | 5% | 0.75x | 76 stage px | As B, and x follows position more closely, so real gaps in the pack show | Yes: a (15% becomes 5%) | `shots/camera-C-start.png`, `shots/camera-C-race.png` |
| D | 4% | 0.6x | 64 stage px | As C, with smaller non-leaders, so the leader stands out | Yes: a (15% becomes 4%) and d (0.75x becomes 0.6x; 115 px at 1080p, at the edge of NFR-15's 115 to 192 px) | `shots/camera-D-start.png`, `shots/camera-D-race.png` |

The pick is Virgo's. An option that changes an AC-FE-04 number also needs a note in the Brief.

## Screenshots

| File | What it shows |
|---|---|
| `shots/filter-nearest.png` | Nearest filtering (A-107, the current setting); leader at 1.0x, the rest at 0.75x |
| `shots/filter-linear.png` | Linear filtering (`arena.html?...&filter=linear`), same seed and moment, separate page load |
| `shots/harness-success-perf.png` | The harness page at FINISHED, with the perf result and the event log |
