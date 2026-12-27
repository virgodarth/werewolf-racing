# Design spec: Normal in Virgo's chibi dark-fantasy design (WI-20261225-03)

2026-12-25 · Built on requirements version 17, proposed (`docs/discovery/werewolf-chase/wi-20261225-03/requirements-delta.md`) · The design is Virgo's; this page turns his pictures into measures a builder can check.

![Virgo's race view](../../../discovery/werewolf-chase/wi-20261225-03/reference/race-view.webp)

## Design need

A room watches up to 200 runners on one big screen and must find a name and tell characters apart. Virgo wants Normal to look exactly like his pictures. It is right when he approves all 195 characters and the game beside his picture, crowding averages at most 65% (NFR-181) and at least 190 of 200 runners are in view (NFR-182).

## Directions considered

| Direction | What it is | Decision |
|---|---|---|
| Five new sample characters on a diagonal, wide or whole-course road | Claude's first proposals (`samples/code/`, `samples/views/view-A.png` to `view-C.png`) | Virgo picked the wide road; the new characters were dropped when he asked to keep the existing 195 |
| Today's characters converted to chibi | `samples/upgrade/all-195-design.png` | kept as stand-ins only |
| **Virgo's own design** | `reference/`, four pictures | **chosen** |

## Chosen direction

**Virgo's design.** Decided by Virgo on 2026-12-25: "use exactly my design".

- `style-catalogue.webp` decides what each character looks like. `style-rotation.webp` decides the finish.
- `race-view.webp` and `race-background.webp` decide the scene, the layout and the HUD.
- The race differs from his pictures here, each time on his word or because the game needs it:

| Difference | Why |
|---|---|
| Characters come from the catalogue, not from the race view | "Redraw from your picture" |
| Crown or triangle and role name on two tags | "Picture, plus role on two" |
| Five places, with place name, distance signs, start arch, bridge and finish arch | "Keep five places"; A-894; FR-369 |
| Percent above the skull; white triangle under the bar for a followed runner | FR-370: they carry what the plain bar would lose |
| Find, follow, stop, sound, language, status and lead message are there | FR-371: the host needs them |
| Barlow Condensed and Be Vietnam Pro | project rule R-019 (`docs/steering/conventions.md`); the picture's typeface is a stand-in from Claude's mockup |

### The road

Measured by eye on `race-background.webp` and turned into stage px (1280 x 720), to about 4 px. The builder measures again before drawing.

| Part | Value |
|---|---|
| Slope | 0.10 px down for each px to the right |
| Far kerb at x = 0 | y 54 to 66; the road surface starts at y 66 |
| Row lines at x = 0 | y 160, 259, 362, 464 |
| Near edge at x = 0 | y 555 |
| Rows | 5, between the row lines; 16 depths in a row. In the first row the depths start 8 px below the kerb |
| Slant of a row | 45 px to the left for each row nearer to the viewer, counted from the middle row (row 3) |
| Gap factor | up to 2 with the leader followed (FR-362), as in the picture; 1 with a found runner followed |
| Leader | 66% of the width, measured in the middle row; from 85% of the course it eases to 50%, where the finish line stands when the camera stops (FR-363) |
| Found runner | 50% |

### The characters

Superseded 2026-12-26 by `style-guide.md` (gate, six directions) and §7 of Brief version 3 (files), except the two rows on height in the race and the found runner.

| Part | Rule |
|---|---|
| Source | The role's figure in `style-catalogue.webp`, found by its place, not by the printed number, which is often wrong (A-891). I141 to I160 have no figure there: they are drawn from today's design of the role in the same style |
| Head to body | 1:1 to 1:1.5, so 2 to 2.5 heads tall |
| Outline | `#14101C`, clean, heavier outside |
| Light | Cool rim from the upper left, slate-indigo shade, warm, cyan or violet glow only on lamps, weapons and spells |
| File | 256 x 256 px, feet at the bottom centre on y 240, a standing adult 200 px tall, transparent, no tile, no shadow, no text, no mark |
| Height in the race | 54 stage px (81 px at full HD) for a standing adult; children, giants and wolves keep their relative size from the picture |
| Found runner | twice that, as today |

### The movement

Running is 8 poses built from the painted parts; the other states move the standing view about its feet. The moved states are continuous. Values are shares of the figure's height, checked at the first gate.

| State | Motion | One cycle |
|---|---|---|
| Run | 8 drawn poses in which the legs run, the body leaning slightly forward; no added hop | 640 ms; speed follows the runner as today |
| Idle | breath of 2% | 1,200 ms |
| Victory | jumps of 16%, tilting 4 degrees left, then right | 960 ms |
| Defeat | sinks 8%, leans back 6 degrees | 960 ms once, then holds |

### The scene, back to front

1. Dark trees and sky.
2. Houses, lamps and fire bowls.
3. Road with kerbs and row lines; start and finish lines lie flat on it. A dark steel post with a small plate ("10%", 34 x 16 px, white text) stands on the far kerb at every 10%, behind the runners.
4. Road fog: at most 25% opaque, slow.
5. Shadows, rings, then runners from back to front; a found runner, its ring and tag in front of all others.
6. Fence and roof in front, with a second fog over them. Both stay below the near kerb and never cover a runner.
7. Name tags and HUD.

The five places share the road, the kerbs and the fog. Each has its own piece behind the road and in front of it, covers a fifth of the course as today, and fades into the next with today's blend. Virgo approves each place before it is used (FR-368).

| Place | Behind the road | In front | Picture |
|---|---|---|---|
| 1 Quảng trường làng | Virgo's houses, lamps and fire bowls | his fence and roof | `race-background.webp` |
| 2 Cánh đồng lúa | rice terraces under the moon, stilt hut with a lit window, scarecrow | dyke grass, low bamboo fence | to paint |
| 3 Bờ sông | dark river, moored boats with lamps, bare willows | reeds, wooden posts | to paint |
| 4 Rừng tre | dense bamboo, stone shrine with cyan flame | bamboo shoots, stones | to paint |
| 5 Lễ hội đèn lồng | stalls with amber and violet lanterns, gate | lantern strings on low posts | to paint |

Three landmarks are painted in the same style: start arch, bridge with the 50% banner, finish arch. No piece carries the star-shaped generator mark of the source pictures.

### The HUD

| Part | As in the picture | Kept from today, same dark style |
|---|---|---|
| Top left | Title in gold, clock in white on a dark plate | status and place name on two short lines right of the clock, x 330 to 500, y 6 to 42 |
| Lead message | - | a dark plate with a gold edge in front of the near kerb, x 250 to 520, y 622 to 662, where no runner can stand; Barlow Condensed 16 px on one or two lines, always with the full name (up to 40 characters) |
| Final stretch | - | the clock grows in its own plate at the top left (type 40 to 56 px, plate y 0 to 64) with a gold edge, and "Nước rút" replaces the status text |
| Right | Top 10 in a steel frame with corner ornaments | - |
| Bottom | Golden progress bar, x 250 to 1090 at y 686, with the golden skull marker at the leader and steel ends; percent above the skull | the follow status line (y 632 to 648), the find field (y 652 to 682) and the follow button (y 686 to 716) stacked at x 16 to 236 on a dark plate left of the bar; "Xuất phát" and "Đích" under the two ends of the bar, y 698 to 714, each hidden while the triangle is within 80 px of it; the number of runners right of the bar, x 1110 to 1270, y 688 to 708; a white triangle with the number under the bar for a followed runner who is not the leader; stop, sound and language where they are |
| Tags | Top 10 and the followed runner only; one dark line each; the leader's is gold with a soft glow | crown and role name on the leader's tag, triangle and role name on the followed runner's |

## Screens and states

| State | What shows |
|---|---|
| Loading | The start line stays empty until every dealt character is ready, as today |
| Empty | Not reachable: a race needs a runner |
| Error | A still that fails shows the stand-in; if that fails too, today's placeholder. A scene piece that fails leaves the plain dark road |
| Start line and countdown | Runners breathe in their rows; the first second is crowded, as today |
| Racing | Virgo's picture in the first place; the other four follow its style |
| Found runner | The camera moves to that runner, twice the size, white ring |
| Final stretch | The camera moves closer from 85% as today, and the gap factor gives way to keep 95% of the field in view for as long as it can (FR-362). Simulated, not yet seen: about factor 1.4 at 90% of the course with 190 of 200 in view, and as few as 174 just before the finish (RK-162) |
| Success (finish) | When the followed runner finishes, the camera holds with the line at 50% of the width; a found runner stays in view until then, also after the leader has finished. Runners cross the line, run on by up to 15% of the width and stop; victory and defeat movements play |
| Clock runs out | As today: the runner picked at random stands idle, and every other runner that has not crossed plays defeat |
| Find list, podium | The SE view in today's frames; places 1 to 3 turn through all six directions |
| Reduced motion | Runners glide in one running pose, no fog drift, no light change; the camera cuts |

## Tokens

| Token | Value | Use | Contrast |
|---|---|---|---|
| `iso.ink` | `#14101C` | Outlines, tag plates | - |
| `iso.slate` | `#1E2233` | HUD plates, cool shade | white on it 15.77:1 |
| `iso.plum` | `#2A2438` | Second shade | white on it 14.92:1 |
| `iso.window` | `#FF9E44` | Windows, lamps, fire | - |
| `iso.steel` | `#8C94A6` | Frame lines | - |
| Signal gold | `#FFD23F` | Title, leader's tag, leader's ring, bar and marker (R-019) | on `iso.ink` 12.98:1 |


## Accessibility

Target: WCAG 2.2 AA.

- Text on plates is at least 4.5:1; both rings are at least 3:1 against the lightest road stone, measured on the final artwork.
- The leader has a crown and a followed runner a triangle on the tag, so the two rings never rely on colour alone.
- Light changes by at most 10% and slowly; nothing flashes.
- Reduced motion is honoured in every state.
- Controls keep their names, their order and at least today's 30 px height.

## Known limits

- His character picture is small, so fine detail is redrawn, not copied pixel for pixel.
- His background is one screen wide and shows one place. The pieces that repeat need painting beyond its edges, and four places are new.
- Nobody has seen his characters run yet. The first gate shows it.
- Phones were not looked at.
