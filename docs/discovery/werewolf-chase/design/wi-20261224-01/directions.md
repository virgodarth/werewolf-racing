# Fireworks and Tết suite: three directions (WI-20261224-01)

2026-12-26 · For Virgo to pick one, or mix. Open `board-directions.png` first, then `shots/direction-a.png`, `-b`, `-c`. The accepted rules (requirements version 16) are the same in all three.

**What is real.** Every frame is the game at `main` 399b8c46: 200 runners, 27 December, 30 s clock (view 6 uses 180 s). Drawn by the designer: bursts, trees, pots, cakes, stalls, câu đối, sky passes, dusk and night tints, finale pieces, screen décor, Tết wording, the Đua đêm switch, and Cảnh tĩnh on the podium. In race views the game itself draws runners, tags and panels over the new parts.

| | A. Đường hoa (Flower street) | B. Đêm giao thừa (New Year's Eve sky) | C. Gian bánh Tết (Tết cake stall) |
|---|---|---|---|
| Feels like | Walking the city flower street | Looking up at midnight | A full family table |
| Seen first | Pink and yellow blossom | The burst cluster and the red câu đối | Green cakes on red stalls |
| Props per screen (rule: 6 to 14) | 14, in thick beds | 6, each standing alone | 10, on three stalls |
| Fireworks | Round, spread across the sky, radius 17 to 20 | Palm and willow shapes, tight clusters, 16 to 20 | Small warm embers, 13 to 16 |
| Finish pieces | Mostly petals | Few, thrown upward | Mostly cakes and lì xì |
| Screens | Boughs hang from the top | Gate of câu đối (Setup) or lanterns (Podium) at the sides | A laid table along the bottom |
| Cost | Highest: 14 props, at the cut-step-1 limit | Lowest | Middle; lantern glow is extra drawing |
| Main risk | Blends with the big mai and đào trees already in the game | Depends on fireworks, which the rules keep small | Busiest strip behind the tags |

**Budget (§4a).** The ten prop drawings total about 13 KB and one dragon frame 2 KB, as lossless WebP at the size drawn here. Final art will be larger; the limits are 215 KB and 110 KB. Frame cost was not measured.

## Recommendation: C, with A's round fireworks

The game already has large mai and đào trees, so A changes the race least. Bánh chưng and bánh tét, which you asked for by name, are only faint in the grass today, and C makes them readable from across a room. A's bursts are larger than C's and fill more of the sky. The mix stays within the rules.

## The fireworks look small. This is the number to change

- The rules cap a burst at **radius 20** (NFR-174). The live game already draws **20 to 28** at the finish, so the accepted rule would make finish bursts smaller than today's.
- **Radius 24** is the most that fits the race sky with the 8 px gap above the roofs. Eight bursts would cover 66% of the flash-safety area (46% at 20).
- **Radius 28** needs that gap removed and reaches 90%. Anything larger needs a taller sky.
- The podium has no roofs. Radius 40 with at most 4 bursts close together reaches 92%.
- These are calculations. Any new number still has to pass the flash scan.

## Requirements that no longer fit the live game

1. **Sky passes hide behind NƯỚC RÚT.** The panel covers the middle of the sky. On a 30 s clock it shows from 17 s and the only pass flies from 18 to 28 s. On 120 s the kites (98 to 108 s) meet it at 98 s. View 6 uses 180 s for this reason. Fix: start the first pass earlier on short clocks.
2. **The 4 s hold starts late.** The show starts at the first finisher, the hold when the race ends. In the race measured (30 s clock, one seed) that gap was 2.5 s, so today's 1.5 s hold already fits a 4 s show, and a 4 s hold leaves about 2.5 s empty.
3. **Night leaves the track bright.** FR-311 darkens the scenery only, so the orange track, most of the screen, stays as by day.
4. **Missing data.** `anchors.json` has no `skyLine` and no prop slots, which FR-312 and FR-320 read.

## Where the live game differs from design spec 2.1

| Item | Spec | Live |
|---|---|---|
| Track top (stage px) | 181.3 | about 216 |
| Roofline for fireworks | 113 | 106 |
| Burst radius | 12 to 20 | 20 to 28 |
| Dusk tint | `#2A1A5E`, 40% to 15% | `#A02058`, 35% to 8% (used here, at the accepted 40%) |
| Sun height; lion dance feet | 76; 170 | 104; 205.3 |
| Runners | Own clothes plus Tết items | Full Tết outfits for all 195 |
| Clocks | 30 to 300 s | Also Marathon, 10 minutes |

## Not checked

Phone size, English wording, the results screen, the drum stage, motion, frame rate, the flash scan and tag contrast. Board source: `board.html` and `tools/` (`arena-hook.patch` is the hook used in a scratch copy of the game).
