# Scene plan: the 16 pieces of Normal's road (WI-20261225-03, T-FE-12 and T-FE-13)

2026-12-26 · Plan only: no piece exists yet. Sizes come from `src/arena/road-scene.ts`; the check is `chibi_stills.py --check-scene`.

How the pieces are drawn is open since Virgo's change of direction on 26 December. This plan holds for any way of drawing them.

## Files

Each file is `public/art/themes/normal/scene/<piece>.webp`, at 1.5 px for each stage px. W is the file's width: a multiple of 10, at most 1920.

| Piece | Height, px | Rule |
|---|---|---|
| `road` | 770 + W/10, exactly | Both kerbs (18 px each) and the four row lines. Clear above the far kerb. The bottom right corner is on the near kerb's lower edge |
| `fog-road` | as `road` | Clear above the far kerb. The game draws it at 25% |
| `s1-far` to `s5-far` | at least 273 + W/10 | Opaque. The bottom right corner is on the far kerb's upper edge |
| `s1-near` to `s5-near`, `fog-near` | at least 230 + W/10 | The top left corner is on the near kerb's lower edge. Clear above that edge |
| `arch-start`, `bridge`, `arch-finish` | at least 150 | Stands on its bottom centre. The board is blank, its middle 126 px up |

`s*-near` and `fog-near` need W/10 more than the 230 px of the first hand-over note: a copy that starts left of the screen would otherwise end above its lower edge.

## Making a piece repeat

1. Paint it level, wider than W by about 100 px. Keep houses, trunks, lamps and fences out of both ends.
2. Lay the spare columns over the first ones and join them along the line where both agree best.
3. Move each column down by a tenth of its x. The right edge then continues at the left edge, W/10 lower.
4. Run the check. The step across the join may be at most 1.5 times the step inside the piece.

Use one W for all repeating pieces. 1150 px suits the road: it holds 23 dashes of 50 px.

The row lines lie 159, 307.5, 462 and 615 px below the far kerb's upper edge. Draw them in code: a painted line would not lie exactly where the runners' rows are.

The stones stay at or below #7A7A7A in brightness, so the golden ring keeps 3:1 on them.

## Order and content

Virgo approves each group before the next is drawn.

| Group | Pieces | Content |
|---|---|---|
| 1. `s1` Quảng trường làng | `road`, `s1-far`, `s1-near`, `fog-road`, `fog-near` | From `race-background.webp`: his paving and kerbs; houses, lamps and fire bowls in his order; his fence pieces and roof |
| 2. `s2` Cánh đồng lúa | `s2-far`, `s2-near` | Rice terraces under the moon, stilt hut with a lit window, scarecrow; dyke grass, low bamboo fence |
| 3. `s3` Bờ sông | `s3-far`, `s3-near` | Dark river, moored boats with lamps, bare willows; reeds, wooden posts |
| 4. `s4` Rừng tre | `s4-far`, `s4-near` | Dense bamboo, stone shrine with a cyan flame; bamboo shoots, stones |
| 5. `s5` Lễ hội đèn lồng | `s5-far`, `s5-near` | Stalls with amber and violet lanterns, gate; lantern strings on low posts |
| 6. `landmarks` | `arch-start`, `bridge`, `arch-finish` | Same timber, stone and iron as the village |

- In `race-background.webp` the generator's star covers about x 1195 to 1255, y 607 to 667. No piece may show it.
- The picture cuts off the roofs at its upper left. They must be completed for `s1-far`.
- Both fogs can be soft noise made in code.

## Approval

`docs/delivery/WI-20261225-03/art-gates.md` gets one row for each group: `| s1 | 2027-01-02 | "his words" |`. The check accepts a row only when `virgo-answers.md` holds the same quoted words.

```bash
.venv-art/bin/python tools/art/chibi_stills.py --check-scene s1
.venv-art/bin/python tools/art/chibi_stills.py --check-scene all
```
