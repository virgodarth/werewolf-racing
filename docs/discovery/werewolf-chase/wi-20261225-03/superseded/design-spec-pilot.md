# Design spec: chibi pilot on the wide road (WI-20261225-03)

2026-12-25 · Built on requirements version 17 (`../../wi-20261225-03/requirements-delta.md`) · Pictures: `../../wi-20261225-03/samples/`

![The chosen view with 200 runners](../../wi-20261225-03/samples/views/view-B.png)

## Design need

The race looks flat, and at 60 s most runners cover each other. Virgo asked for a 2.5D isometric view with cute 2.5-head characters in dark gothic clothes, mist and strong moonlight. The viewers are a room looking at one big screen, so they must find a name and recognise a character from several metres away.

This spec covers phase 1: the race itself, on the test page. The setup, reveal, podium and results screens keep today's design.

## Directions considered

| Direction | What it is | For | Against | Decision |
|---|---|---|---|---|
| A. Diagonal road | Classic 2:1 isometric, road to the lower right | Most dramatic, truest isometric | Up to 44 of 200 runners off screen | not chosen |
| **B. Wide road** | From above at a gentle angle, left to right | 195 or more in view, least crowding, reads like today's race | Less isometric than A | **chosen** |
| C. Whole course | The full route in one still picture | The whole race at once | 34 px characters, 97 to 99% crowded | not chosen |

The same five characters were drawn for all three, in code. Painted samples were not made: the image quota was used up.

## Chosen direction

**B. Wide road, with characters drawn in code.** Decided by Virgo on 2026-12-25: "B. Wide road (Recommended)" and "In code, this style (Recommended)".

The signature is the moonlit edge: every character, house and gravestone carries a pale blue line on its upper left. It joins the picture together and keeps dark clothes visible on a dark road.

### The ground

All measures are in stage px (1280 x 720), taken from `samples/views/views.py`.

| Part | Value |
|---|---|
| Direction along the road | 0.985 right, 0.10 down for each px |
| Direction across the road | 0.45 left, 0.89 down for each px |
| Rows | 9, over 500 px across the road; 16 fixed depths in each |
| Leader | x 850 (66% of the width) when the leader's row is in the middle; a row's slant moves it by up to 113 px (57 to 75%) |
| Race area | y 48 to 655, as in the mockup; the build uses the shipped top and bottom bars |

FR-354 measures the followed runner by its place along the road, before the row's slant is added, so 66% holds for every row.

### The characters

| Part | Rule |
|---|---|
| Proportions | 2.5 heads tall; the head is 40% of the height |
| Height | 54 stage px in the pack (81 px at full HD); a runner found by name is drawn at twice that, as today |
| Pose | Turned toward the viewer's lower right, in a light run |
| Eyes | About 30% of the head's height, one large and one small highlight, coloured iris |
| Lines | Dark ink `#0D0B18`; outer line about twice the inner line; medium detail |
| Shading | Two tones and a cool shadow at the lower right |
| Telling roles apart | A different outline first, then one signature item, then one accent colour |
| Layers for movement | Head, body, both arms, both legs, and one loose part (cape, tail, ears or item) |

Pilot characters (Q-232): Seer (hood, crystal ball), Plague Doctor (hat, beak, lantern), Alpha Wolf (ears, tail, torn red coat), Little Girl (bow, rabbit doll), Bloodhound (four legs, collar), Falcon (flies), Sasquatch (very large), Ghost (floats, no legs). The first five are drawn still; the last three are not drawn yet.

### The scene, back to front

1. Night ground with sparse grass.
2. The far side of the road: gothic houses with lit windows, lanterns.
3. The road with cobbles, row lines and pale edges; start line, finish line and distance marks lie flat on it.
4. Runner shadows, the followed runner's ring, then runners from back to front.
5. The near side: gravestones and bare trees. They stay below the road's edge and never cover a runner.
6. Mist: soft bands at most 14% opaque, drifting slowly. Over the road it lies under the runners.
7. Name tags, the Top 10 and the bars, as today.

## Screens and states

| State | What shows |
|---|---|
| Loading | The start line stays empty until all characters are ready, as today's start-line hold. The test page shows its status text |
| Empty | Not reachable: a race needs at least one runner. With 1 to 9 runners each has its own row |
| Error | A character that cannot be made shows today's placeholder figure, and the test page names the role |
| Start line and countdown | Runners stand idle in their rows; the first second is crowded, as today |
| Racing | The picture above. The leader has the ring and the yellow tag |
| Found runner | The camera moves to that runner and draws it at twice the size with the ring |
| Final stretch | The camera tightens as today |
| Success (finish) | The camera holds at the line; runners cross it in the engine's order; winner and loser animations play |
| Reduced motion | The mist is still and the camera cuts instead of panning |

## Tokens

| Token | Value | Use | Contrast |
|---|---|---|---|
| `night.road` | `#424A78` | Road | - |
| `night.cobble` | `#3B426D`, `#4A5386`, `#525C92` | Cobbles | - |
| `night.edge` | `#C9DCFF` | Road edges | 6.11:1 on the road |
| `night.row` | `#9FB2E0` at 50% | Row lines, decoration only | - |
| `night.ground` | `#12132D` to `#46588F` | Ground, lighter toward the moon | - |
| `night.rim` | `#CDE4FF` | Moonlit edge | 6.50:1 on the road |
| `night.ink` | `#0D0B18` | Outlines | - |
| `night.window` | `#FFC65C` | Windows and lanterns | - |
| `night.mist` | `#BED0F5`, at most 14% | Mist | - |
| Signal yellow | `#FFD23F` | Leader's tag and ring, unchanged (R-019) | see below |

Type stays Barlow Condensed and Be Vietnam Pro (R-019). The mockup uses a stand-in font.

## Accessibility

Target: WCAG 2.2 AA.

- Tag text: white on `#12132D`, 18.15:1, and `#12132D` on yellow, 12.57:1. The floor is 4.5:1.
- The followed runner's ring keeps today's white ring with a dark edge. White on the lightest cobble is 6.35:1. The floor is 3:1.
- The leader is never shown by colour alone: crown, ring and tag stay.
- Nothing flashes. Lantern light is steady.
- Reduced motion is honoured (FR-362).

## Known limits

- The pictures are still. How the characters move is what the pilot must show.
- Five characters repeat across 200 runners, so the real field will look more varied.
- The road is long and plain ahead of the leader. The build may move houses or marks there, inside FR-359.
- The Top 10 panel covers the road's upper right corner, as it does today.
- Not looked at: phones, and any screen other than the race.
