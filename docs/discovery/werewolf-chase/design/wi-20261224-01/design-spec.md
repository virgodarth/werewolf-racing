# Design spec: WI-20261224-01, more fireworks and the Tết suite

2026-12-26 · Against requirements version 16.1 (proposed) · Base: `main` at 399b8c46 · Canvas: pictures drawn in code over the running game · Look at `board-final.png` first, then `preview.html` for the motion.

All positions are stage px (1,280 × 720). Multiply by 1.5 for 1080p. "1,920 px of course" at 1080p is one stage width, 1,280.

**Nothing is open.** Virgo's later picks of 2026-12-26, verbatim, are folded in with the orchestrator's rulings R1 to R22:

| Question | Answer |
|---|---|
| Background | "random": all three ship, one is picked per race |
| Finish | "Let the show finish (Recommended)" |
| Dragon on a 30 s clock | "Fly at the start (Recommended)" |
| New Year stand | "Random, all three" |
| Other themes | "All three themes"; Christmas: "1. Snowy porch" |
| Second and third | "Yes, let them celebrate (Recommended)" |
| Glass | "Clearer, no blur (Recommended)" |
| Movement | "Good as it is (Recommended)" |
| Final art by the designer's code | "Yes, the same way (Recommended)" |
| Changes at the plan's acceptance | "Add track décor,Night comes sooner" (`shots/track-decor.png`) |

## Design need

Under Happy New Year the room should see fireworks from early in the race to the podium, a bigger show when the winner crosses, a night option, and hoa mai, hoa đào, bánh chưng and bánh tét in the scene and on the screens. Runners, name tags, the leader chip, Top 10, clock and buttons stay the clearest things on screen. Normal and Christmas do not change.

Who looks: a host on a laptop mirrored to a big screen, and a room watching from a distance.

| Real in the pictures | Drawn by the designer |
|---|---|
| The game: runners, tags, panels, clock, buttons, shipped S1 scene, screens and their text | Fireworks, stalls, cakes, pots, drum, dragon, dusk and night tints, finale pieces, screen décor, Tết wording, Đua đêm switch, Cảnh tĩnh on Podium and Results, night rim, the three backgrounds, victory stands, glass panels |

## Directions considered

Three were dealt (`design-deal-log.json`) and drawn (`board-directions.png`, `directions.md`):

- **A. Đường hoa (Flower street):** massed flowers, round fireworks spread across the sky.
- **B. Đêm giao thừa (New Year's Eve sky):** few props, clustered fireworks, screens framed like a gate.
- **C. Gian bánh Tết (Tết cake stall):** red stalls heaped with bánh chưng and bánh tét, glowing lanterns, screens laid like a table.

## Chosen direction

**Decided by Virgo, 2026-12-26** (`wi-20261224-01/virgo-answers.md`), verbatim:

- Look: "C with A's fireworks (Recommended)"
- Fireworks: "Bigger (Recommended)"
- Night race: "Darken the track too (Recommended)"
- Timing: "Change both (Recommended)"
- Background: "random"
- Finish: "Let the show finish (Recommended)"
- Dragon on a 30 s clock: "Fly at the start (Recommended)"

### Props (FR-320, FR-321)

A stall is one red cloth table with two or three props on it. Behind the fence there are six stalls and five tall pieces per tile, and in the near strip six single props. Any screen shows **9 to 14 props, 12.7 on average**, and always at least one mai or đào and one bánh (`tools/spec_check.py` checks every scroll position).

S1's `anchors.json` gains these keys. Each `x` is the prop's centre, each `y` its feet. S2 to S5 reuse S1's until M2.

```json
{
  "skyLine": 106,
  "stall": [
    {"x": 300, "y": 203, "kind": "pair"},   {"x": 640, "y": 203, "kind": "feast"},
    {"x": 1090, "y": 203, "kind": "garden"}, {"x": 1660, "y": 203, "kind": "pair"},
    {"x": 1980, "y": 203, "kind": "feast"}, {"x": 2430, "y": 203, "kind": "garden"}
  ],
  "decor": [
    {"x": 52, "y": 203, "kind": "treeMai"},  {"x": 900, "y": 203, "kind": "treeDao"},
    {"x": 1285, "y": 203, "kind": "cauDoi"}, {"x": 1768, "y": 203, "kind": "phao"},
    {"x": 2250, "y": 203, "kind": "cauDoi"}
  ],
  "nearProp": [
    {"x": 110, "y": 654, "kind": "tet"},   {"x": 565, "y": 654, "kind": "mai"},
    {"x": 1020, "y": 654, "kind": "chung"}, {"x": 1475, "y": 654, "kind": "dao"},
    {"x": 1930, "y": 654, "kind": "tet"},  {"x": 2385, "y": 654, "kind": "mai"}
  ],
  "drum": [{"x": 382, "y": 203}]
}
```

- `stall`, `decor` and `drum` sit in the **mid** tile (2,730.67 wide, parallax 0.6), as the crowd and lanterns do. `nearProp` sits in the **near** tile (parallax 1).
- `placed()` in `market.ts` already repeats anchors across tiles. Stalls need a pad of 102, half the widest one; `decor` needs 52.
- **Draw order:** crowd −6.6, **stalls, then `decor` and drum −6.55**, lion dance −6.5, fence, track, runners, near layer 12, **near props 12.1**, tags, panels. The lion dance passes in front of all of them.

| Stall | Cloth, w × h | On it, left to right (offset from the centre) |
|---|---|---|
| `pair` | 128 × 14 | Bánh chưng 3-2-1 (−28), bánh tét stack of 3 (+30) |
| `feast` | 204 × 14 | Bánh tét stack of 3 (−62), mâm ngũ quả (+1), bánh chưng 4-3-2-1 (+62) |
| `garden` | 138 × 14 | Bánh chưng 3-2-1 (−36), mai pot (+14), đào pot (+48) |

| Prop | Size | Notes |
|---|---|---|
| Bánh chưng, stall | Cake 15 (16 on `feast`), 1 px gap | Green leaf, cream string in a 2 × 2 lattice, a red label on every other cake |
| Bánh chưng, near strip | Cake 10, 3-2-1 | Same |
| Bánh tét, stall | 46 × 10 (50 × 11 on `feast`), 3 high | Two cut slices lean on the left: green rim, cream rice, yellow centre |
| Bánh tét, near strip | 46 × 8, 3 high | Same |
| Mai or đào pot | About 38 × 38 on a stall, 32 × 32 near | Red pot, gold band |
| Mâm ngũ quả | 50 × 39 | Footed tray, banana, pomelo, dragon fruit, oranges |
| Mai or đào tree | 84 × 104, crown y 99 to 160 | Brown trunk, three branches. Half the height of the big trees in S1's layers, so they read as a second row |
| Câu đối pair | 102 × 93 | Two red boards 40 × 72 at y 118 to 190, gold edges, on a wooden frame with two posts: "An khang thịnh vượng" left, "Vạn sự như ý" right, one word a line, Barlow Condensed 700 at 12 px. Vietnamese in both languages |
| Firecracker string | 32 × 97 | Green bamboo pole on a wooden foot; 19 pairs of red crackers with gold tips hang from its arm. Unlit and still: no bang, smoke or flash |
| Drum stage | 92 × 62 | Red drum, gold studs, hide top, wooden stage with a red cloth. Static. No drummer |

**No overlap.** `decor` stands clear of every stall and the drum, and at most 5 px over the edge of a big S1 tree crown; the second câu đối pair stands in front of a kumquat bush.

**Drum stage.** Draw it once, in the tile on screen at the start line only (mid tile offset −2,423 at scroll −512), so it stands at x 690, right of the start arch. It replaces the `pair` stall at 300 in that tile only.

### Fireworks

**One burst.** Every burst has the same round shape. For radius r (20 or more), particle i of n = round(0.8 r), at angle 2πi/n:

1. From 0.24 r to 0.86 r, a square every 2.2 px along the spoke. It is 1 px and `#FFF6DC` up to 0.42 r, 1 px in colour 1 up to 0.5 r, then 2 px in colour 1.
2. A tip at 0.94 r in colour 1, and one half a step round at 0.68 r in colour 2. Tips are 2 px, or 3 px from radius 30.
3. n/2 squares of 2 px at 0.34 r in colour 2, and a white 4 px centre.
4. No pixel leaves the circle. No glow and no sky brightening.

Colour pairs, by burst index mod 3: `#F4A93A` + `#FFADBD`; `#FFADBD` + `#F4A93A`; `#F6E3A8` + `#F27A9A`.

**Life, 1.8 s:** ring 0 to 0.3 s at 0.6 r; open to 0.9 s; fading to 1.8 s at alpha 0.45, falling up to 4.5 px. These are today's stages.

| Where | Radius | Place | Most on screen |
|---|---|---|---|
| Race, all settings but the last | 20 to 24 | Cells every **448 px** on the far layer (parallax 0.25), phase by hash, 4 s cycle | 3 |
| Last setting | 20 to 24 | Cells every 336 px, as today | 4 |
| Finale | 22 to 24 | Eight fixed stage places, below | 8 |
| Podium | 24 to 40 | Fixed places per scene, below | 5 moving, 6 still |
| Results | 28 | Three fixed places, none on scene 2 | 3 |

- **Sky band in the race:** centre y = 50 + r to 98 − r, so a radius 24 burst always sits at y 74. `skyLine` 106 less 8 px gives the 98.
- **Keep-out:** 8 px clear of the NƯỚC RÚT panel and Top 10, by the live `FW_KEEP_OUT` test. Trees and roofs may cover part of a burst.
- **Start:** bursts begin when the dusk tint reaches 0.10, 5% of the course.

**Finale**, from the first finisher, in stage px whatever the camera does:

| x | 60 | 165 | 270 | 375 | 600 | 700 | 805 | 1000 |
|---|---|---|---|---|---|---|---|---|
| y | 74 | 74 | 73 | 74 | 73 | 74 | 74 | 74 |
| r | 23 | 24 | 22 | 24 | 22 | 24 | 23 | 22 |
| Starts at (s) | 0, 2.2 | 0, 2.2 | 1.05 | 1.05 | 0, 2.2 | 1.05 | 0, 2.2 | 0, 2.2 |

All eight are open from 1.05 to 1.8 s. The show ends at 4.0 s. If the race ends early it still shows its fullest moment by 1.8 s.

**Finale pieces.** 96 pieces leave the finish arch at y 208: 21 bánh chưng (12 × 12), 14 bánh tét (18 × 8), 20 lì xì (7 × 10), 21 mai and 20 đào flowers (9 px).

- Angle 18° to 162°, speed 150 to 320 px/s, sideways speed × 1.5, gravity 220 px/s². They last 2.5 s and fade over the last 0.3 s.
- Drawn below runners and tags. If the finish arch is off screen, only the fireworks show.

**Podium**, a 2.4 s loop. Each cell is x, y, radius:

| Burst | Starts at (s) | Scene 1 | Scene 2 | Scene 3 |
|---|---|---|---|---|
| 1 | 0 | 338, 104, 34 | 150, 112, 38 | 150, 112, 38 |
| 2 | 1.2 | 420, 46, 34 | 330, 106, 34 | 330, 100, 34 |
| 3 | 0.4 | 545, 62, 40 | 545, 104, 24 | 545, 62, 40 |
| 4 | 1.6 | 735, 62, 40 | 735, 104, 24 | 735, 62, 40 |
| 5 | 0.8 | 860, 46, 34 | 948, 106, 34 | 948, 104, 34 |
| 6 | 2.0 | 942, 104, 34 | 1130, 112, 38 | 1130, 112, 38 |

- On scene 1 all six sit between the two lantern strings and touch neither.
- **Stand 1 on scene 2:** drop bursts 3 and 4, which the beam would hide. The other four start at 0, 1.2, 0.6 and 1.8 s.
- **Stand 3, every scene:** its roof fills the middle, so only two bursts: 362, 62, 30 at 0 s and 918, 62, 30 at 1.2 s.

**Results**, a 2.4 s loop: x 440, 640 and 840, y 34, radius 28, starting at 0, 0.8 and 1.6 s. Scene 2 has none, because the porch roof covers the sky there.

**Limits (NFR-174).** `tools/spec_check.py` proves at most 2 starts a second and at most 4 open bursts in any 341 px window for the finale. The podium has at most 2 starts and 3 open (scene 1), Results 2 and 2. So one window holds at most 33% of the flash area in the finale and 69% on the podium.

**Still** (reduced motion or Cảnh tĩnh): every burst fully open, no fade.

- Race: x 60 (r 24), 850 (r 24) and 990 (r 22). Hide one that meets a keep-out.
- Finale: all eight, with the pieces frozen where they are at 0.6 s, for 4 s.
- Podium and Results: every burst of that scene and stand.

### Dusk and night (FR-310, FR-311)

Tint each layer's own picture, so transparent areas stay clear. One night weight w drives every layer and the track. It rises in a straight line from 0 at the start position to 1 at 60% of the course. The start position depends on the clock (R21, requirements §4g):

| Clock | Change starts at | Full night at |
|---|---|---|
| 30 s | **28%** | 60% |
| 60, 90, 120, 180, 300 and 600 s | 40% | 60% |

| Part | Dusk (from 20% of the course) | Night (full) |
|---|---|---|
| Far sky, far roofs, clouds | `#A02058` at 0.40 | `#0E1A3A` at 0.65; the dusk tint fades out as 1 − w |
| Mid, fence, near, crowd, trees, lion, stalls, tall pieces, drum | None | `#0E1A3A` at 0.30 |
| **Track:** road, darker lanes, specks, lane lines, dashes, 10% lines, kerb | None | `#0E1A3A` at **0.40** |
| Sun | As today | Fades out with w |
| Lanterns | Glow: discs of radius 12, 18 and 26 in `#FFB04A` at alpha 0.16, 0.12 and 0.09 | Same discs at 0.31, 0.22 and 0.17. The lantern is never tinted |
| Bursts, sky passes, runners, shadows, tags, marks, chips, arches, banners, panels, petals | Never tinted | Never tinted |

- Mix the track colours in code (`road`, `roadDark`, `speck`, `laneLine`, dash white, kerb). The followed runner's ring centre must use the mixed road colour too.
- **Dusk colour.** 0.40 of the live rose, not the navy of design spec 2.1, so the sunset stays warm.
- **Night rim.** While Night race is on, tags, chips, find-list rows, marker posts and the ring use rim `#DDD9F6` in place of `#C9C3EE`, from the start line on, so it never changes mid-race. It looks right in the pictures: slightly brighter, the same lavender.
- **Rate.** Each tint moves at most 0.10 a second. With the early start, full night is drawn by 60% of the course on every clock while the camera follows the leader (the BA's simulation: 60.2% at the latest on 30 s).

### Sky passes (FR-317, requirements §4d)

`spec_check.py` proves that every start is clear of the NƯỚC RÚT panel and the lion dance.

| Clock | Starts at (s) | Kinds |
|---|---|---|
| 30 s | 0, crossing in 8 s | Dragon |
| 60 s | 18 | Dragon |
| 90 s | 18, 58 | Dragon, lanterns |
| 120 s | 18, 38, 58 | Dragon, lanterns, kites |
| 180 s | 18, 58, 98, 138 | Dragon, lanterns, kites, dragon |
| 300 s | 18 to 218, every 40 | In turn, 6 passes |
| 600 s | 18 to 498, every 40 | In turn, 13 passes |

- **Path:** left to right, from fully off the left edge to fully off the right, at a steady speed. Draw it at depth −7.5: over bursts and far roofs, behind the houses.
- **Dragon:** 290 × 50, centre y 76, y 50 to 100. Slim red body in three waves, gold fins and mane, cream belly, four short legs. 8 frames at 120 ms: the wave moves one eighth along the body each frame.
- **Paper lanterns:** 12, about 26 px apart, y 60 to 100, each 12 to 16 px, glow radius up to 17, bobbing 2 px over 3 s.
- **Kites:** 4 crescent flute kites (diều sáo), 62 × 28, 98 px apart, y 66 and 71, two short tails and a string fading down and back.
- **Still:** the dragon stands with its body from x 143 to 426, y 50 to 100. That is 65 px clear of the panel and further from Top 10. Trees may pass in front of it.

### Backgrounds (FR-412, R1, R2, R11)

**Which one.** One uniform pick when the app opens (Rules shows it), and a new pick at each new race or race again, never the same twice in a row. Podium, Results and Cancelled of one race show the same scene. The pick is made in the app layer. It never touches the engine or the race seed.

**The stand is picked the same way**, on its own: one of three per race, never the same twice in a row. Scene and stand are independent, so all nine pairs appear. `board-pairs.png` shows them.

**Frame.** Each scene is drawn on a grid of 1 unit = 2 stage px, scaled with no smoothing. The stage is 640 × 360 units. The ground starts at unit y 210 (stage 420).

| File | Units | Use |
|---|---|---|
| Wide | 800 × 360: the stage plus 80 units on each side | Screens as wide as 16:9 or wider. Centre it on the stage at the stage's scale and crop the rest |
| Tall | 640 × 1,386: the stage in the middle, 513 units above and below | Screens narrower than 16:9. Same rule |

Beyond the file's edge, fill the screen with the edge colours in the table below, the top colour above the middle and the bottom colour under it. The wide files are 2.22 times as wide as high, so they fill phones held sideways up to 20:9. `shots/phones.png` shows both shapes. `tools/bg.js` draws them (`__wide`, `__tall`).

**Scene 1 holds two pictures in one file**, one above the other: the sky, and the street with a clear sky area, so clouds can pass behind the houses.

Layers, back to front, in units:

| | 1. Phố Tết lên đèn | 2. Hiên nhà ngày Tết | 3. Bến sông hoa đăng |
|---|---|---|---|
| Sky | Shipped S1 `far-sky`, tinted `#2B1650` at 0.62 | Bands `#141238`, `#1D1846`, `#33205A`, `#5A2E66`, `#8A4668`; 46 stars | Bands `#0B1030`, `#10163E`, `#17204F`, `#24305F`, `#3B4470`; 90 stars, none behind the title or greeting |
| Far | Shipped `far-roofs`, y −34, same tint at 0.60 | Three tiled roofs, y 108 to 136, six lit windows, four areca palms | Two rows of hills, y 126 to 158; six palms |
| Middle | Shipped `mid` from x 1,010, y 72, tinted `#2B1650` at 0.42; one đào crown at x 190, y 78 | Garden wall y 165 to 210 with a tiled cap; a đào tree at x 150, a mai tree at x 500, crowns y 76 to 130 | Twelve low houses and a đình on the bank at y 172, windows `#F2A54A` |
| Ground | Paving `#2F172C`, `#361B32`, `#3D2138`, seams `#251024` | Tiles `#3A1A26`, `#41202B`, `#48252F`, seams `#2F141F` | Water `#26305E` to `#0A102A` from y 172; a pier `#33202A` at y 208 to 218 |
| Front | Two strings of three lanterns: x −8 to 128 and 512 to 648, y 36 to 49 | Roof beam y 0 to 41 in `#2E1720`; four posts at x 0, 218, 410 and 626 | Eleven floating lanterns |
| Above the stage (tall) | Sky `#1E1440` to `#4C2768`, four long lantern strings | Tiled roof 158 units high, then night sky | Night sky `#070A20` to `#0B1030`, 220 stars |
| Below the stage (tall) | More paving | More tiles | More water, 13 larger floating lanterns |
| Edge colour, top and bottom | `#4A2566`, `#2F172C` | `#2E1720`, `#3A1A26` | `#0B1030`, `#0A102A` |

- **Lanterns, scene 1**, hung at (unit x, y): 15, 41 · 60, 45 · 105, 42 · 535, 42 · 580, 45 · 625, 41, radius 6. **Scene 2:** 27 · 104 · 206 · 434 · 536 · 613 at y 41, radius 7, but 6 at x 104 and 536.
- **Floating lanterns, scene 3, the same on every screen** (unit x, y, size, colour): 20, 266, 1.1 mai · 190, 274, 1.1 đào · 224, 288, 1.4 mai · 258, 272, 1 đào · 292, 288, 1.3 mai · 326, 274, 1.1 đào · 360, 288, 1.4 mai · 392, 272, 1 đào · 424, 264, 1 mai · 590, 264, 1 đào · 622, 266, 1.1 mai. Size 1 is 14 units wide. None reaches the button row.
- Lanterns, floating lanterns and everything that moves are **not** in the picture. They are small parts drawn by code over it.
- **Stalls.** Scenes 1 and 2 stand the cakes on red stalls. On scene 3 the same cakes stand on wooden boats, and a flower boat with three pots replaces the podium's left stall.

**What moves** (switch of its own; all of it still under Cảnh tĩnh and reduced motion):

| Part | Scene | Motion |
|---|---|---|
| Hanging lanterns | 1, 2 | Swing ±5° from the cord, 3.5 to 5 s; glow 80% to 100% over 5.7 s |
| Clouds | 1 | Three thin clouds, 150 to 230 stage px long, at y 74 to 152, 3 to 5 stage px a second, alpha 0.5, behind the houses |
| Petals | 1, 2 | 26 (scene 1) or 34 (scene 2), 2 units, falling 7 to 14 units a second from y 40 to 300, fading in and out |
| Floating lanterns | 3 | Drift ±5 units over 18 s, bob 1 unit over 5 s |
| Ripples | 3 | 60 short lines sliding 1.5 to 4 units a second |

Nothing moves behind the title row (stage y 0 to 66) except clouds, bursts and lanterns, and nothing in the button row. `preview.html` is the reference for the feel.

### Victory stands (R9, R12 to R14, R18, R19)

Five stands: three for New Year, one for Christmas, one for Normal. All share one layout, so the runners and text never depend on the stand.

| Place | Step, stage px | Text plaque: x, y, w × h | Runner |
|---|---|---|---|
| 1 | x 428 to 852, top y 352 | 444, 366, 392 × 152 | 341⅓ px box, 2⅔ × the cell, feet y 352, centre x 640 |
| 2 | x 120 to 424, top y 412 | 128, 422, 288 × 96 | 256 px box, 2 × the cell, feet y 412, centre x 272 |
| 3 | x 856 to 1160, top y 412 | 864, 422, 288 × 96 | As 2, centre x 1008 |

Every step ends at y 524, its shadow at y 538. The feet are at 0.94 of the box height. At 1080p the scales are exactly 4 and 3 screen px per art px.

| Text | Winner | Second and third |
|---|---|---|
| Plaque and text colour | `#FFD23F`, text `#241B5E` | Dark plaque (table below), white text |
| Number | 50 px disc `#241B5E`, number `#FFD23F` | 54 px disc at the left: `#E6E9F5` for 2, `#E8A070` for 3, number `#241B5E` |
| Beside it | `winner`: "Người thắng" / "Winner" | None |
| Name | 35 px; 29 px over 22 characters | 25 px; 20 px over 22 characters |
| Role, then time | 16 px | 15 px |

| Stand | Whole drawing, stage px | Behind the winner | Steps | Plaque for 2 and 3 |
|---|---|---|---|---|
| NY 1. Bục sơn son thếp vàng | x 96 to 1186, y 56 to 538 | Dark red screen, gold sun disc radius 106 at (640, 236), two dragon posts x 444 to 468 and 812 to 836, carved beam y 88 to 116 with a small sun | Red lacquer, gold lip and lotus base, short lotus posts at the ends | `#3A0F1C` |
| NY 2. Bục bánh chưng | x 108 to 1172, y 102 to 538 | Gold disc radius 104 at (640, 244), nine lì xì in a fan, two bánh tét posts with red bows x 428 to 464 and 816 to 852 | Three giant cakes with string, short bánh tét posts | `#5A1220` |
| NY 3. Sân đình ngày hội | x 2 to 1280, y 44 to 538 | Wooden wall and disc radius 106 at (640, 240), tiled roof y 80 to 142 with raised corners x 380 to 900, two câu đối 48 × 168, two lanterns | Brick terrace with stone lip, a drum at each end | `#3A1420` |
| Christmas. Hiên gỗ phủ tuyết | x 100 to 1180, y 32 to 528 | Night-blue porch, wreath radius 104 at (640, 240) with lights and a warm disc, candy-cane posts x 444 to 468 and 812 to 836, log roof with snow y 56 to 116, a star | Logs with a snow cap and icicles, candy-cane end posts, a garland with lights | `#1C1548` |
| Normal | x 98 to 1182, y 72 to 538 | NY 1's shape in lavender: `#4A3E94`, `#6A5EB8`, `#2E2468`, edges `#C9C3EE` and white; disc `#5E52AC`, `#7468C4`; no dragons, no sun, a white diamond on the beam | Same colours | `#1A1346` |

- **Christmas style.** Flat shapes on the shipped village's 4 px grid, in its colours: snow `#F4F8FF`, wood `#4A3222`, tree `#1E5A36`, red `#D93A3A`, brass `#C9A24A`, lights `#FF4A4A`, `#4AD06A`, `#4AA8FF`, white.
- **Halo.** Second and third each stand in front of a soft pale disc, the same in every theme, so the darkest outfits stay visible. Centre (272, 300) and (1008, 300), colour `#C9C3EE`: radius 100 at alpha 0.46, 108 at 0.30, 116 at 0.16, not added together. It sits behind the stand. On dark blue it raises a near-black outfit from 1.15:1 to 3.46:1 (`shots/halo-before-after.png`).
- **Clips.** All three play the victory clip from their own theme's folder: celebrate under New Year, victory under Christmas and Normal, 8 frames at 120 ms. Second starts 3 frames after the winner, third 6. Until a clip loads, the runner stands idle.
- **How long (R19).** Under New Year all three loop, and Cảnh tĩnh stops them. Under Christmas and Normal, second and third celebrate for 5 s and then stand idle, while the winner loops as today. Reduced motion: frame 0.
- **Fit.** The victory clips of all 195 characters stay inside their boxes in every theme, mounts and pets included.
- **Two finishers:** leave out the third step, its halo and its runner. The other two do not move. **One finisher:** only the centre. Shown for Christmas and Normal in `board-stand-themes.png`, and one finisher for NY 1 in `board-stand.png`.
- **File.** One image per stand with three parts: left step, right step, centre with its back. Draw them in that order. Câu đối on NY 3 are part of the drawing.
- **Fallback.** If the file fails, today's three blocks show.
- **Normal and Christmas** change on the Podium only: stand, halo, runner size, clips and confetti paths. Everything else there stays as it is.

### Confetti on the podium

Today's white pieces fall behind the title and greeting, where white on white has no contrast at all. With the new stands the paths change, in all three themes:

| Pieces | Where | Falls |
|---|---|---|
| 16 | x 366 to 914 | From above the screen to y 340 |
| 10 | x 30 to 354 | From y 72 to 392 |
| 10 | x 920 to 1244 | From y 72 to 392 |

- **Clip.** Nothing is drawn in x 0 to 352 or x 944 to 1280 above y 72, in x 424 to 856 below y 340, or anywhere below y 392. So no piece can meet a title, name or button.
- Each piece takes 1.5 to 2 s, starts up to 0.5 s late, fades in over the first seventh and out over the last fifth, and drifts 8 px. It plays once.
- Draw it above the stand and below the runners. Same colours and 10 × 16 px as today.
- **Still:** all 36 pieces fixed inside the same areas.

### Glass panels (R10, R15)

| Part | Value |
|---|---|
| Panel | `#736E9E`, blend mode multiply |
| Edge | 1 px white at 38%, 1 px inner top line white at 25% |

- **No blur.** It costs more graphics work and smears the pixel art.
- Draw the panel as its own layer above the scene and stalls and below the content. The multiply mode must reach the scene, so nothing between them may start a new stacking context.
- **Text on glass:** white. That includes the role names, which are `#C9C3EE` today, the card titles, icons and the "Không phải kết quả" tag with its border.
- "Tiếp tục" on Rules and "Cuộc đua mừng Xuân mới" on Cancelled keep their solid `#241B5E` fill and gain a 2 px white border.
- "Đua lại", "Cuộc đua mới" and Cảnh tĩnh (off) get the same glass with their white border. The yellow buttons stay solid.
- **Fallback:** a solid `#241B5E` panel under `prefers-reduced-transparency: reduce`, `prefers-contrast: more`, forced colours, or no blend mode support.

## Screens and states

### Setup

| Part | Place |
|---|---|
| Header | Đào sprig x 474 to 568, five lanterns x 600 to 920, mai sprig x 948 to 1054, all inside y 0 to 64 |
| Câu đối | Two panels 48 × 112 at x 536 and 616, y 166: "An khang thịnh vượng", "Vạn sự như ý", one word a line. Vietnamese in both languages |
| Stall by the deal button | x 304 to 686, top y 592, bottom y 668: đào pot, bánh chưng, bánh tét, bánh chưng, lì xì, mai pot |
| Footer stall | x 768 to 1268, y 680 to 720: a row of cakes and four lì xì |
| Night race switch | 16 px right of the Theme picker, 44 px high, label then a 52 × 28 track |

| State | Behaviour |
|---|---|
| Loading | Text and controls show at once. Décor appears when its file is ready, with no layout shift |
| Empty (no names) | Décor shows. The deal button is disabled with its reason, as today |
| Error | With both notices showing, nothing is covered (`shots/final/setup-notices.png`). If the décor file fails, no décor and no notice |
| Success | As the pictures. Picking Normal or Christmas removes the décor, wording and switch at once |

**Switch.** `role="switch"`, `aria-checked`. Off: knob left, white track. On: knob right, track `#241B5E`, knob white. It is locked from Start the race with the other options, and it is remembered for the session only.

### Race

| State | Behaviour |
|---|---|
| Loading | Props and passes appear once decoded. The race never waits for them |
| Empty | Not reachable (at least one runner) |
| Error | A failed prop, dragon, lantern or kite file leaves that part out. On the Normal scenery fallback: no stalls, no fireworks |
| Success | As the pictures. Finish hold: 1.5 s, longer only until a running 4 s finale ends |

### Podium

| Part | Place |
|---|---|
| Background | The race's scene, moving |
| Victory stand | One of three, places in "Victory stands" |
| Branches | Đào from the left edge, mai from the right, y 70 to 196. Leave both out, with the lanterns under them, when side strips show: they hang from the screen's edge (`shots/phones.png` still shows them) |
| Lanterns | Scenes 1 and 2: one under each branch, x 36 and 1242, y 210 to 266 |
| Left stall | Scenes 1 and 2: x 16 to 456, y 540 to 622. Scene 3: the flower boat, x 142 to 330 |
| Right stall or boat | x 812 to 1268, y 560 to 708: the big heap |
| Cảnh tĩnh | 44 px high, 20 px left of the greeting, filled signal yellow when on |

| State | Behaviour |
|---|---|
| Loading | Text and buttons show at once on `#241B5E` with today's blocks. The scene, then the stand, appear when ready, with no fade |
| Empty (1 or 2 places) | Only the steps that have a runner |
| Error | Scene fails: `#241B5E`, everything else as designed. Stand fails: today's blocks. Neither shows a notice |
| Success | As `board-pairs.png` |

### Results

| Part | Place |
|---|---|
| Header | Đào sprig x 320 to 388, mai sprig x 892 to 944, lanterns x 540 and 740, three bursts between them (none on scene 2) |
| List | One glass panel x 16 to 1264, y 66 to 624, corner radius 12. The top three cards are clear with a 1 px white edge at 40% |
| Stall or boat | x 600 to 1268, y 632 to 718, right of the buttons |
| Cảnh tĩnh | As on the Podium |

| State | Behaviour |
|---|---|
| Loading | List and buttons show at once on `#241B5E`, then the scene |
| Empty | Not reachable (at least one row) |
| Error | As the Podium |
| Success | As the pictures. With 1 to 3 runners only the top cards show, and the décor stays |

### Rules

The scene, the rules card as glass in today's place and size, and two stalls: x 16 to 328 and 952 to 1264, y 510 to 660. On scene 3 they are boats, with a flower boat above the left one.

| State | Behaviour |
|---|---|
| Loading | The card shows at once on `#241B5E`, as solid as today, then the scene and glass appear together |
| Empty | Not applicable |
| Error | Scene fails: today's screen, white card included |
| Success | As the pictures |

### Cancelled

The notice for 2 s, then the standings, both glass in today's places. Two narrower stalls or boats, x 12 to 276 and 1004 to 1268, y 540 to 660: they touch neither panel. No fireworks and no confetti, because nobody won.

| State | Behaviour |
|---|---|
| Loading, error | As Rules |
| Empty | Not reachable (at least one runner) |
| Success | As the pictures. The button reads `new_race` in its Tết wording |

### Phone, 375 × 812

The game shrinks its whole 1,280 × 720 stage to 375 × 211 and centres it. The décor shrinks with it, so there is no second layout, and nothing overlaps that does not overlap at full size. Text is about 0.29 of its normal size, as today. On Rules, Podium, Results and Cancelled the tall picture fills the bars above and below. On Setup and Reveal they stay dark blue. Held sideways, the wide picture fills the bars at the sides (`shots/phones.png`).

### Every label

| Key or control | English | Vietnamese |
|---|---|---|
| `setup_title` | Tết race setup | Thiết lập cuộc đua ngày Tết |
| `deal` | Deal the Tết roles | Chia vai ngày Tết |
| `podium` | Tết podium | Bục trao giải ngày Tết |
| `race_again` | Race again for Tết | Đua lại mừng Xuân |
| `new_race` | New Tết race | Cuộc đua mừng Xuân mới |
| Night race switch | Night race | Đua đêm |
| Winner's label (exists) | Winner | Người thắng |
| Still toggle (exists) | Still scenery | Cảnh tĩnh |
| `final` (unchanged) | Final results | Kết quả chung cuộc |
| Greeting (unchanged) | Happy New Year | Chúc Mừng Năm Mới |

## Tokens

| Token | Value | Use |
|---|---|---|
| `ny.night` | `#0E1A3A` | Night tint |
| `ny.night.track` | 0.40 | Track |
| `ny.night.far` / `ny.night.scene` | 0.65 / 0.30 | Far layers / mid, fence, near and what stands in them |
| `ny.dusk` | `#A02058` at 0.40 | Far layers |
| `ny.rim.night` | `#DDD9F6` | Tag, chip, ring and marker rim while Night race is on |
| `ny.burst.pairs` | `#F4A93A`/`#FFADBD`, `#FFADBD`/`#F4A93A`, `#F6E3A8`/`#F27A9A` | Fireworks |
| `ny.burst.core` | `#FFF6DC`, centre `#FFFFFF` | Fireworks |
| `size.burst.race` / `.podium` / `.results` | 20 to 24 / 34 to 40 / 28 | Radius |
| `motion.burst` | 0.3, 0.9, 1.8 s | Ring, open and fade ends |
| `ny.leaf` | `#3E8A46`, light `#6DB45A`, dark `#27592F`, string `#F0E4B8` | Cakes |
| `ny.cloth` | `#C8323A`, light `#E8564F`, dark `#8E1F2A`, hem `#F4A93A` | Stalls, câu đối, pots |
| `ny.mai` | `#FFF0B8`, `#F9B944`, `#E8902A`, centre `#A83228` | Mai |
| `ny.dao` | `#FFE0E8`, `#FFADBD`, `#F27A9A`, centre `#C22F5A` | Đào |
| `ny.outline` | `#3B1F1A`; cakes `#17301A` | 1 px outline |
| `ny.lantern.glow` | `#FFB04A` | Lantern glow |
| `ny.glass.clear` / `ny.glass.light` | `#736E9E` multiply / `#241B5E` at 72% | Glass panels |
| `ny.glass.edge` | `#FFFFFF` at 38% | Panel edge |
| `ny.lacquer` | `#A8242C`, light `#D8484A`, dark `#6A141E`, gold `#E8A83E`, `#FFE2A0` | Stand 1 |
| `ny.scene.lit` | `#F2A54A` | Lit windows |

The closest drawing colour to the signal yellow `#FFD23F` is `#F9B944`, ΔE 15 (CIE76).

## Accessibility

Target: WCAG 2.2 AA.

**Tags against the scene.** Measured on real frames with runners and panels hidden: a tag passes where its 92% plate or its rim has 3:1 against the pixel. Needed: 99% of pixels.

| Frame | Scene, y 100 to 216 | Lowest | Track, y 217 to 613 | Lowest |
|---|---|---|---|---|
| Today, no tint | 100% | 3.03 | 100% | 3.16 |
| Dusk, today's rim | 99.65% | 2.92 | 100% | 3.16 |
| Night, track 0.10 to 0.15, `#DDD9F6` | 100% | 3.19 | 100% | 3.30 |
| Night, track 0.20, `#DDD9F6` | 100% | 3.19 | 100% | 3.57 |
| **Night, track 0.40, `#DDD9F6`** | 100% | 3.19 | 100% | 3.64 |
| Night, track 0.50, `#DDD9F6` | 100% | 3.19 | 100% | 3.36 |
| Night, track 0.40, today's rim | 99.01% | 2.90 | 100% | 3.64 |

The rows above are one moment of a 30 s race, before the tall pieces were added. With them, two more moments of a 180 s race were measured:

| Frame, all props | Scene, y 100 to 216 | Lowest | Track, y 217 to 613 | Lowest |
|---|---|---|---|---|
| Dusk, 61% of the course | 99.74% | 2.92 | 100% | 3.16 |
| Dusk, 87% of the course | 99.51% | 2.92 | 100% | 3.16 |
| Night, both moments, track 0.10 to 0.40 | 100% | 3.19 | 100% | 3.30 |

Without the tall pieces the two dusk moments give 99.71% and 99.59%. The scenery tint stayed at full night while the track tint was stepped, so steps of the scenery tint are not measured.

**Text on the backgrounds.** The brightest value each pixel reaches over 96 moments in 26 s, with bursts, lanterns, clouds and petals. Text needs 4.5, the focus ring 3.

| Lowest found | Scene 1 | Scene 2 | Scene 3 |
|---|---|---|---|
| Title and greeting on the scene | 7.61 | 10.66 | 17.41 |
| Text on clearer glass | 5.31 | 5.31 | 5.07 |
| Control borders | 6.69 | 6.69 | 8.80 |
| Focus ring | 4.35 | 4.63 | 7.14 |

- Covers Podium, Results, Rules and both Cancelled views in Vietnamese, and Podium and Results in English. Borders and rings of buttons inside a panel were measured on a more solid glass (6.52 or better for text), not on this one.
- Even a pure white pixel behind the glass leaves white text and borders 4.72, so they pass in any language. The yellow focus ring keeps 3.27 there.
- The Podium was measured with all nine scene and stand pairs and with the confetti falling. The stand changes none of the values.
- Text on every stand sits on its own plaque: winner 10.44, second and third 13.6 or better, numbers 6.96 or better.

**Rest of the checks**

- **Text.** Nothing drawn covers text or a control on Setup, Podium or Results, in both languages, with both notices (checked pixel by pixel). On the stands, 40-character names fit their plaques. Text on today's plain Podium and Results is 8.99:1 or better.
- **Câu đối.** Decorative, `aria-hidden`, about 4.3:1 at 25 px bold (1080p).
- **Motion.** Cảnh tĩnh is on the race, Podium and Results. It and reduced motion stop everything.
- **Décor.** All of it is `aria-hidden` and takes no clicks.
- **Flash.** Within the limits by construction. The scan of NFR-165 decides.
- **Vietnamese.** Every new label renders without clipping at 1920 × 1080. Virgo checks the câu đối letter by letter at the suite gate.
- **Unofficial.** No text calls a role official. The roster credit on Setup stays visible.

### Drawings to make

Drawn by the designer's code (R16), the same way as the pictures: `tools/art.js`, `tools/bg.js`, `tools/decor.js` and `tools/stand.js` hold the shapes. Lossless WebP, transparent except the scenes, each with its provenance record. Export at the grid it is drawn on and scale with no smoothing: 1 px a stage px for the race, 1 px a unit (2 stage px) for the screens.

| File | Contents | Target | Counts against |
|---|---|---|---|
| `props/stalls.webp` | 3 stalls complete: 128, 204 and 138 wide, up to 84 high | 30,000 B | Props, 215,000 B |
| `props/near.webp` | Bánh tét, bánh chưng, mai pot, đào pot, up to 52 × 32 | 10,000 B | Props |
| `props/decor.webp` | Mai tree and đào tree 84 × 104, câu đối pair 102 × 93, firecracker string 32 × 97 | 20,000 B | Props |
| `props/drum.webp` | 1 drum stage, 92 × 62 | 8,000 B | Props |
| `anim/dragon.webp` | 8 frames of 290 × 50 | 60,000 B | Passes, 150,000 B (dragon 110,000 B) |
| `anim/sky-lantern.webp` | 2 sizes, up to 34 × 34 with glow | 3,000 B | Passes |
| `anim/kite.webp` | 4 kites, 62 × 60 with tails and string | 10,000 B | Passes |
| `ui/setup.webp` | Setup's branches, lanterns, câu đối and stalls | 15,000 B | Décor, 80,000 B |
| `ui/screens.webp` | Branches and lanterns of Podium and Results | 10,000 B | Décor |
| `bg/screens/{street,porch,river}-{wide,tall}.webp` | 800 × 360 and 640 × 1,386; street doubled in height for its two layers | 120,000 B for all six | Scenes, 400,000 B, 120,000 B a file |
| `bg/screens/stalls.webp` | Every stall, boat and heap of Rules, Cancelled, Podium and Results. Shared, so it counts once, here | 30,000 B | Scenes |
| `stands/{lacquer,banhchung,dinh}.webp` | New Year stands, 640 × 270 units, three parts | 30,000 B each | New Year total |
| `stands/porch.webp` | Christmas stand | 30,000 B | Christmas total |
| `stands/plain.webp` | Normal stand | 30,000 B | Normal total |
| Fireworks, finale cakes, glows, tints, petals, clouds, ripples, halo, confetti | Drawn in code | 0 B | |

| Budget | Target | Limit |
|---|---|---|
| Props | 68,000 B | 215,000 B |
| Sky passes | 73,000 B | 150,000 B |
| Screen décor | 25,000 B | 80,000 B |
| Scenes, with their stalls and boats | 150,000 B | 400,000 B |
| Stands, five | 150,000 B | 30,000 B each |

As drawn now, the six scenes come to 81,224 B with the street in one layer, and each stand to 1,000 to 2,500 B at unit size.

### What only a running build can prove

- The flash scan with bursts, pieces, petals and podium confetti together.
- Frame rate at 200 runners with everything on, night included, and texture memory.
- How the fireworks, dragon and finale feel in motion. All pictures are still frames.
- Tag contrast through the whole race and at every step of every tint.
- Real file sizes, and how décor reads on a real phone.
- Speed on a weaker laptop. On this Mac, in a headed browser window at 1920 × 1080, `preview.html` took 8.3 ms a frame (120 a second) with every stand and scene tried, 9.4 ms at worst in 99 of 100 frames, and its own drawing about 0.3 ms.
- That Normal and Christmas are unchanged outside the Podium.

### Assumptions made in this spec

| ID | Choice |
|---|---|
| D-1 | Night track 0.40, the middle of 0.30 to 0.50: clearly night, runners still easy to see |
| D-2 | Night rim `#DDD9F6`, a little lighter than the required `#D4CFF2` |
| D-3 | Fixed prop kinds per slot, not a hash, so every screen is sure to show flowers and cakes |
| D-13 | Five tall pieces a tile: two câu đối pairs, one firecracker string, one mai and one đào tree. A sixth would put 15 props on some screens, over the limit of 14 |
| D-5 | Burst cells 448 px apart in all settings but the last, so at most 3 show without any popping |
| D-6 | Podium and Results fireworks loop every 2.4 s, so the podium shows 4 or 5 bursts at most times |
| D-7 | 96 finale pieces, under the cap of 120, so the finish line stays readable |
| D-8 | The white cards on Rules and Cancelled become dark glass with white text; a see-through white card on a dark scene turns grey |
| D-9 | Second and third at twice today's size, the winner a third larger |
| D-11 | The same pale halo behind second and third in all five stands |
| D-12 | The new confetti paths apply to Normal and Christmas too, because the old ones run behind the new stand and the title |
| D-10 | One spare strip of 80 units on each side of the wide files, for wide phones held sideways |

**Design record**

- Signature: red stalls heaped with bánh chưng and bánh tét under glowing lanterns.
- Status: DONE. Virgo still checks the câu đối letter by letter at the suite gate.
- Source: `tools/final.js` (scene), `tools/bg.js`, `tools/decor.js`, `tools/stand.js` and `tools/page.js` (screens and motion), `tools/art.js` (drawings), `tools/arena-hook.patch` (hook for a scratch copy of the game).
