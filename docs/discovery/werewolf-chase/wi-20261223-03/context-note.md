# WI-20261223-03 context note: same run speed at every clock

Read on `main` at 8f6256a, 2026-12-23. Code facts only; no decision is recorded here.

## Virgo's request, verbatim

"the run speed should as the same when run 180s, you can increase the Marathon distance, allow 10 minutes count down"

## What the code does today

| Item | Where | Today |
|---|---|---|
| Clock presets | `src/app/options.ts` `PRESETS` | 30, 60, 90, 120, 180, 300 s. Default 60 s. `set()` refuses any other value |
| Preset label | `src/app/strings.ts` `preset` | `'{t} s'` in English and Vietnamese. No preset has a name |
| Harness presets | `src/arena/harness.ts` line 59 | A second copy of the same six values |
| Engine clock limits | `src/engine/game.ts` `CLOCK_MIN`, `CLOCK_MAX` | 22 s to 900 s. The engine already accepts 600 s |
| Clock text | `src/app/clock-text.ts` | `m:ss`, so 600 s shows `10:00` with no change |
| Track | `src/engine/race.ts` | Length 1.0 for every clock. Fixed 60 Hz step |
| Pacing | `src/engine/pacing.ts` | `baseCrossSeconds = ratio × clock`, ratio 0.90 to 0.94, calibrated per preset row (30 to 300 s) and runner count. Above 300 s the 300 s row is used |
| Camera | `src/arena/camera.ts` | Shows 5% to 15% of the track across the race area (`MIN_SPAN`, `MAX_SPAN`), 3.5% in the final stretch |
| Race area | `src/arena/scenery-draw.ts` `W` | 1280 px stage width |

## What "Marathon" is today

Nothing. No preset, string, constant or theme in `src/` is called Marathon. The word appears only in the requirements as the kind of event the game is for ("designed for marathons, company events, parties"). So "increase the Marathon distance" has to be defined with Virgo: a new named preset, the 300 s or 600 s preset renamed, or the track of long races in general.

## The 180 s speed

Because the track is always 1.0 and the base crossing time grows with the clock, a longer clock means slower runners on screen.

At 200 runners, 180 s: base crossing = 0.918300 × 180 = 165.3 s. Mean speed = 1 / 165.3 = **0.00605 track per second**.

On screen that is speed ÷ span × 1280 px:

| Clock | Base crossing (200 runners) | Track per second | px/s at 5% span | px/s at 15% span | vs 180 s |
|---|---|---|---|---|---|
| 30 s | 28.3 s | 0.0354 | 905 | 302 | 5.85× |
| 60 s | 55.8 s | 0.0179 | 458 | 153 | 2.96× |
| 180 s | 165.3 s | 0.00605 | **155** | **52** | 1.00× |
| 300 s | 274.2 s | 0.00365 | 93 | 31 | 0.60× |
| 600 s | 548.5 s (300 s row) | 0.00182 | 47 | 16 | 0.30× |

Runner speeds vary from 0.6× to 1.6× of the base, so these are means.

## What this suggests for shaping (not decided)

Same speed at every clock means the track length scales with the clock: about clock ÷ 180 of today's track (600 s ≈ 3.3 tracks, 30 s ≈ 0.17).

The arena could do this alone: keep the engine's track at 1.0 and scale the camera span (and the scenery and decor spacing) by 180 ÷ clock. The engine, pacing, fairness and replay stay untouched. That keeps the change out of trunk-tier engine code. The cost is in the arena: span limits, scenery density and the progress strip all read track shares.

Pace-to-clock already makes the race finish near the clock. With a distance scaled to the clock, pacing keeps working unchanged.

A 600 s preset needs pacing values above 300 s: today the 300 s row is reused. Calibrating a 600 s row is a ~10 minute stat run.

## Overlap with other sessions

- WI-20261223-01 (Christmas suite) is building in `src/arena/` and `src/app/` screens on `feat/WI-20261223-01-arena`, unmerged.
- WI-20261223-02 (New Year) is in shape.
- Files this change may touch: `src/app/options.ts`, `src/app/screens/setup.ts`, `src/arena/camera.ts`, `src/arena/scenery*.ts`, `src/arena/decor.ts`, `src/arena/harness.ts`. Check overlap before wave 1.

## Virgo's answers, 2026-12-23 (his own answers in this session)

1. Which clocks: **every clock**, 30 s to 600 s, runs at the 180 s speed; the distance follows the clock.
2. Marathon: **a new 600 s preset**, labelled Marathon, with the longest track.
3. Ten minutes: **600 s is the maximum and gets a preset**. Presets become 30, 60, 90, 120, 180, 300, 600; the host still picks from presets only.
4. Pace-to-clock: **keep it as is**, on by default, first finish near 90% of the clock. 600 s gets its own calibration.

## Virgo's decision after the third observer FAIL, 2026-12-23

Asked after three observer rounds failed on the speed rule. His answer: **"Measure before final zoom (Recommended)"**. The ±10% speed target (NFR-120) covers the start gun to the final stretch (the last 15% of the course). The final-stretch zoom stays as it is at every clock; its speed is reported, not gated. The remaining round-3 findings go back to the writer once more.

## Virgo's P2 answers, 2026-12-23 (his own answers in this session)

- Q-170: "Arena only (Recommended)".
- Q-171: "Yes, re-record once (Recommended)".
- Q-172: "Keep the speed (Recommended)".
- Q-173: **"Gate the last 15% instead"**. Asked with the correction that the time-based final zoom covers about 37% of a 30 s race, 19% at 60 s, 12% at 90 s, 6% at 180 s. This replaces his earlier "Measure before final zoom" decision: the ±10% speed gate runs from the gun to the leader at 85% of the course, at every clock, and the 30 s final zoom must change so 30 s meets it.
