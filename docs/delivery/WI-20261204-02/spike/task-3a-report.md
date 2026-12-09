# Task 3.a report: the arena at 200 runners

**Status:** gate decided by Virgo on 2026-12-09. · **Work item:** WI-20261204-02 · **Brief:** SB-WI-20261204-02-v2 (AC-FE-10) · **Measured:** 2026-12-09

**Decisions:**
- Go on OPT-1, textures made on demand.
- Phone NOT PROVEN: no iPhone is available.
- Nearest filtering.
- Camera A, the spec as written: characters may overlap ("Free overlap", Virgo, 2026-12-09, replacing his earlier pick of B).
- Natural movement: legs follow each runner's speed, no lockstep, eased screen x in rank order, a small stride bob.
- `arena.html` stays in the deployed build.

**Why:** The gate checked the arena's frame rate, texture memory and download against the targets on the real art. The decisions above let find, finish and lifecycle (T-FE-10 to T-FE-14) be built; they are built.
**What:** Numbers from the harness on the reference laptop, which Virgo named on 2026-12-09 as this Mac. The phone checks are not proven. The report records Virgo's decisions and the camera options he chose from.
**Not in scope:** making the decisions. They are Virgo's, and `docs/discovery/werewolf-chase/handoff.md` records them under "Task 3.a gate: Virgo's decisions of 2026-12-09" and "Virgo's decisions of 2026-12-09 on FE attempt 5".

## Where the IDs come from

| ID | Defined in |
|---|---|
| DRV-01 to DRV-05, OPT-1 and OPT-2 as gate options, A-107, A-110, A-114, A-120 | `docs/delivery/WI-20261204-02/solution-brief.md`: section 4 (drivers and gate) and section 12 (assumptions) |
| ADR-003, OPT-1, OPT-2 | `docs/architecture/adr/ADR-003-arena-renderer-strips-on-demand.md` |
| NFR-15, A-10 | `docs/discovery/werewolf-chase/discovery-package.md`, requirements and assumptions |
| A-36 | `docs/delivery/WI-20261204-01/solution-brief.md`, the engine's movement model |
| FE1-02, FE5-01 | The FE lane's envelopes for this run (findings) |
| AC-FE-07, AC-FE-10 | The Brief, section 5 |

## How it was measured

- Build: `npm run build`, served with `npx vite preview --host 127.0.0.1 --port 4173`. The code is the minified production build (A-114).
- Run: `node docs/delivery/WI-20261204-02/spike/measure.mjs docs/delivery/WI-20261204-02/spike/shots "Apple M4 Pro, not reference"`. It opens headed Chrome at 1920x1080 and loads `arena.html?n=200&seed=<1,2,3>&clock=60&lang=vi`. It reads `window.__arenaPerf` at FINISHED.
- Frame rate: each `requestAnimationFrame` interval while the state is RACING. "1% low" is the 99th-percentile frame time by nearest rank (A-110).
- Texture memory: the peak sum of width x height x 4 over Phaser's texture manager.
- Art bytes: the encoded bytes of every `/art/` resource fetched, from Resource Timing.
- Initial download (DRV-04): the uncompressed bytes of `dist/` without `art/`.
- Device: the three laptop rows are one machine, a MacBook Pro Mac16,7 with an Apple M4 Pro (`sysctl -n machdep.cpu.brand_string`), macOS 27.2.1 and a 120 Hz display. Virgo named it the reference laptop on 2026-12-09, which changes A-120 for this run. The runs took place earlier that day under the label "Apple M4 Pro, not reference", which is still the `device` field in `shots/task-3a-mac.json`. Neither the harness nor Chrome (159.0.8154.58) changed before his ruling, so the runs were not repeated. The runs used camera option A; the camera choice does not change what is measured here.

The texture counters, as `src/arena/residency.ts` counts them (AC-FE-07):

| Counter | Counts |
|---|---|
| `popInFrames` | Frames in which a drawn character shows the placeholder because its own strip is not a texture yet. Countdown frames count. Roles whose art failed to load never count, and neither do the 250 ms after the winner is recorded |
| `finishPlaceholderFrames` | The same, but only in the 250 ms after the winner is recorded, while the victory and defeat strips decode |
| `uploadLongFrames` | Frames longer than 50 ms in which a strip texture was created |

## Results

**Re-measured on 2026-12-09 after G3 fix round 1.** The first rows were measured while Phaser's own frame loop still ran beside the arena's, so every frame rendered the canvas twice (RV-FE-01). The fix-round rows are what ships: one frame loop, camera A and the natural movement Virgo chose. The old rows stay for comparison.

| Device | Browser | Viewport | Seed | Median fps | 1% low fps | uploadLongFrames | Peak texture MB | Art MB | popInFrames | finishPlaceholderFrames | Initial download MB | Caption name px at 1080p | Leader cell px at 1080p | Non-leader cell px at 1080p |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Reference laptop (Virgo, 2026-12-09): MacBook Pro Mac16,7, Apple M4 Pro | Chrome 159.0.8154.58 | 1920x1080 | 1 (first run, two loops) | 120.5 | 95.2 | 0 | 27.3 | 1.04 | 3 | 1 | 1.77 | 25.5 | 192 | 144 |
| Reference laptop (Virgo, 2026-12-09): MacBook Pro Mac16,7, Apple M4 Pro | Chrome 159.0.8154.58 | 1920x1080 | 2 (first run, two loops) | 120.5 | 92.6 | 0 | 27.3 | 1.04 | 3 | 1 | 1.77 | 25.5 | 192 | 144 |
| Reference laptop (Virgo, 2026-12-09): MacBook Pro Mac16,7, Apple M4 Pro | Chrome 159.0.8154.58 | 1920x1080 | 3 (first run, two loops) | 120.5 | 93.5 | 0 | 27.3 | 1.04 | 3 | 1 | 1.77 | 25.5 | 192 | 144 |
| Reference laptop (Virgo, 2026-12-09): MacBook Pro Mac16,7, Apple M4 Pro | Chrome 159.0.8154.58 | 1920x1080 | 1 (fix round 1, one loop, camera A, natural movement) | 120.5 | 106.4 | 0 | 27.3 | 1.04 | 2 | 1 | 1.77 | 25.5 | 192 | 144 |
| Reference laptop (Virgo, 2026-12-09): MacBook Pro Mac16,7, Apple M4 Pro | Chrome 159.0.8154.58 | 1920x1080 | 2 (fix round 1, one loop, camera A, natural movement) | 120.5 | 107.5 | 0 | 27.3 | 1.04 | 3 | 1 | 1.77 | 25.5 | 192 | 144 |
| Reference laptop (Virgo, 2026-12-09): MacBook Pro Mac16,7, Apple M4 Pro | Chrome 159.0.8154.58 | 1920x1080 | 3 (fix round 1, one loop, camera A, natural movement) | 120.5 | 106.4 | 0 | 27.3 | 1.04 | 3 | 1 | 1.77 | 25.5 | 192 | 144 |
| Reference iPhone | Safari | 1280x720 stage | - | NOT MEASURED: no iPhone available (Virgo, 2026-12-09) | | | | | | | | | | |

The raw rows, with `longFrames` (0 on every run) and `heapBytes`, are in `shots/task-3a-mac.json` (first run, 19.9 to 21.0 MB) and `shots/task-3a-mac-round1.json` (fix round 1, 17.8 to 19.3 MB). The median stays at 120.5 fps, the display's refresh rate, in both runs; the 1% low rises from 92.6 to 95.2 to 106.4 to 107.5 fps once the canvas renders once a frame, with the natural movement included. The fix-round runs used `node docs/delivery/WI-20261204-02/spike/measure.mjs docs/delivery/WI-20261204-02/spike/shots "Reference laptop (Virgo, 2026-12-09): MacBook Pro Mac16,7, Apple M4 Pro" task-3a-mac-round1.json`.

The art bytes in the raw rows, 1,036,670, are the Brief's 1,032,510 plus 4,160. The Brief's DRV-04 counts the WebP strips of the 195 roles in `public/art/sprites/`. The harness also fetches the placeholder set's four WebP strips from `public/art/fallback/PLACEHOLDER/`, which together weigh 4,160 bytes.

## Against the launch checks

| Check | Target | Reference laptop | Note |
|---|---|---|---|
| DRV-01 desktop frame rate | median ≥ 55, 1% low ≥ 45 | 120.5 and at least 106.4 (fix round 1); 120.5 and at least 92.6 (first run) | Pass. It proves less than a pass on a mid-range laptop with integrated graphics would: this is an M4 Pro on a 120 Hz display, and A-10 described the reference as mid-range with integrated graphics |
| DRV-02 phone frame rate | median ≥ 30 | not measured | NOT PROVEN: no iPhone available. The phone bar for go (`popInFrames` = 0, `uploadLongFrames` ≤ 2) is not proven either |
| DRV-03 peak texture bytes | ≤ 64 MB | 27.3 MB | The cap is 48 strips of 0.52 MB, plus the placeholder set and Phaser's own textures. The figure depends on the cap, not on the device |
| DRV-04 initial download and art | ≤ 15 MB each | 1.77 MB and 1.04 MB | `dist/art/` also holds the PNG fallbacks (about 9 MB), which the arena never requests |
| DRV-05 legibility at 1080p | names ≥ 12 px; cells 115 to 192 px, leader at 1.0x | names 25.5 px; leader cell 192 px, others 144 px | Pass. Name px is the caption's font size (17 px) times the stage scale (1.5). The cells are 128 px x 1.5 x 1.0 and x 0.75. `e2e/arena-overlay.spec.ts` also checks names ≥ 12 px and clock digits ≥ 48 px at 1080p, in both languages |

## What the gate looked at

- **The lead pack overlapped.** With the spec's camera (A), the 10 drawn characters stood within about 60 stage px of each other, and all 10 stood on one spot at the start. Virgo first picked option B below, then withdrew it for free overlap (camera A) with natural movement, so the pack reads as running rather than stacked.
- **The race ends well before the clock.** The engine's movement model is frozen at a base crossing time of 20 s (A-36). Seed 1 finished with 0:42 left, after about 18 s of race time. "A 60 s race" therefore means `clock=60`, not 60 s of recorded frames.
- **The filtering comparison is texture sampling only.**
  - The canvas renders at 1280x720, and the page scales it to 1920x1080 with `image-rendering: pixelated`. The two shots therefore differ only where Phaser samples a texture, mostly at the 0.75x characters.
  - The switch did take effect: the sprite area holds 66 distinct colours with nearest filtering and 720 with linear. `.venv-art/bin/python -I docs/delivery/WI-20261204-02/spike/count_colours.py` repeats the count and writes it to `shots/filter-colours.txt`.
  - The shots come from two separate page loads of seed 1, about 4 s into the race, so the characters stand in slightly different places.
- **Pop-in: the bar.** The Brief's recommended bar for go (section 4, gate decision 1) is `popInFrames` = 0 and `uploadLongFrames` ≤ 2 per 60 s race, on the reference phone. Above either, OPT-2 is the recommended next step.
- **Pop-in: the numbers.** On the reference laptop, `uploadLongFrames` = 0 and `finishPlaceholderFrames` = 1 on every run. `popInFrames` was 3 on every first run, and 2, 3 and 3 in fix round 1. These are not phone numbers.
- **Pop-in: the likely cause, unmeasured.** The recorder does not say when the 3 frames fall. The likely moment is the first countdown frames: the harness starts the race in the same tick that mounts the arena, so the READY prefetch of AC-FE-07 a never gets a frame. WI-03 shows Reveal in READY, so it will have that frame. A slower phone decodes strips more slowly, so pop-in is not expected to be lower there; that too is unmeasured.

## Heap over 20 races (AC-FE-14 c), re-measured

The first heap ratios (0.974, 1.001, 1.003, cycle 20 against cycle 10), on which Virgo ruled for FE5-01, were measured on cycles that never raced: each race was stopped 2 s after `startRace`, inside the 3 s countdown (RV-FE-03). Fix round 1 stops each race 2 s after it reaches RACING; all 20 cycles race (`racedCycles` = 20). Three runs of `npx playwright test e2e/arena-cycles.spec.ts -g "20 races" --repeat-each=3` gave cycle 20 against cycle 10: 0.965, 0.978 and 0.963 with camera B; then, on what ships (camera A and the natural movement), **0.992, 0.992 and 0.978**, all within 10%.

## Gate decisions (Virgo, 2026-12-09)

Quoted from `docs/discovery/werewolf-chase/handoff.md`: "Task 3.a gate: Virgo's decisions of 2026-12-09" for decisions 1 to 5, and "Virgo's decisions of 2026-12-09 on FE attempt 5" for the camera pick.

| # | Decision | Answer | Effect here |
|---|---|---|---|
| 1 | Go or no-go on ADR-003 OPT-1 | "Go, phone unproven" | The build continued on OPT-1 from T-FE-10. DRV-02 and the phone bar stay NOT PROVEN, a launch risk. The 3 pop-in frames are re-checked once WI-03 gives the READY frame |
| 2 | If no-go | Not applicable | - |
| 3 | Filtering | "Nearest" | A-107 stands: `pixelArt: true` |
| 4 | Camera | "FE proposes new numbers", then "B: minimum gap", then "Free overlap (camera A)" | Camera A ships, the spec as written; options B, C and D are removed. No AC-FE-04 number changes. Natural movement added (handoff.md, "Overlap and natural movement") |
| 5 | Harness in the deployed build | "Keep it deployed" | `arena.html` ships in `dist/` |

## Camera options for decision 4 (T-FE-14, FE1-02)

Camera A, the spec as written, is the only camera from 2026-12-09 ("Free overlap (camera A)"). The screenshots below were taken at 4dbd8a4 with a harness switch (`cam=`) and a script (`camera.mjs`) that fix round 1 removed, with the filter switch (`filter=`), once the gate had decided: seed 1, 200 runners, 1920x1080, at the countdown and 5 s into the race. They show the options as they were offered; B is no longer built.

| Option | Span | Others' scale | Least gap between characters | What it fixes | Changes an AC-FE-04 number? | Screenshots |
|---|---|---|---|---|---|---|
| A (spec; ships) | 15%, ending 0.8% ahead of the leader | 0.75x | none | Nothing: at the start all 10 stand on one spot; while racing the pack overlaps within about 60 stage px | No | `shots/camera-A-start.png`, `shots/camera-A-race.png` |
| B (picked, then withdrawn) | 15% | 0.75x | 76 stage px | Spreads the start into a line and the pack across the stage. Positions inside the pack no longer map to x | No: AC-FE-04 a to g hold; the gap is a new rule the AC does not mention | `shots/camera-B-start.png`, `shots/camera-B-race.png` |
| C | 5% | 0.75x | 76 stage px | As B, and x follows position more closely, so real gaps in the pack show | Yes: a (15% becomes 5%) | `shots/camera-C-start.png`, `shots/camera-C-race.png` |
| D | 4% | 0.6x | 64 stage px | As C, with smaller non-leaders, so the leader stands out | Yes: a (15% becomes 4%) and d (0.75x becomes 0.6x; 115 px at 1080p, at the edge of NFR-15's 115 to 192 px) | `shots/camera-D-start.png`, `shots/camera-D-race.png` |

## Screenshots

| File | What it shows |
|---|---|
| `shots/filter-nearest.png` | Nearest filtering (A-107, the current setting); leader at 1.0x, the rest at 0.75x |
| `shots/filter-linear.png` | Linear filtering (taken with the since-removed `filter=linear` switch), same seed and moment, separate page load |
| `shots/harness-success-perf.png` | The harness page at FINISHED, with the perf result and the event log |
| `shots/camera-*.png` | The four camera options at the start and while racing |
