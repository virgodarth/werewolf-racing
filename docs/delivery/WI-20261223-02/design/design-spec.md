# Design spec: WI-20261223-02, the Happy New Year theme (revision 2.1: Chợ Tết, lowered horizon)

2026-12-24 · Revision 2.1 of the design check, against requirements version 14 revisions 3, 3.1 and 3.2 (`../../wi-20261223-02/requirements-delta.md`, §0) · Base: `main` at 8f6256a · Canvas: spec-first, with a board (`ny-board-v21.html`, canvas and HTML) rendered by Playwright.

Earlier revisions are kept:

| Revision | Spec | Observer record |
|---|---|---|
| 2 (P3) | `design-spec.v2.md` | `design-spec.observer.v2.md` |
| 1 | `design-spec.v1.md` | `design-spec.observer.v1.md` |

Unattended run: every choice I made is an assumption, A-760 to A-794. Where revision 2's A-nn changed, the new text replaces it below.

**What changed since revision 2 (P3).**
1. **No outfits** (revision 3). All 195 roles keep their own body and clothes (FR-290). New Year adds Tết kit equipment (FR-216, NFR-152), 15 leaders seated on a kiệu or lân (FR-218), 21 auras (FR-291, Q-200) and the celebrate clip (FR-286). There are no wings or back pieces (FR-292). The costume and outfit guidance is gone.
2. **The scene is drawn in Claude Design** (revision 3.1, A-840, A-841), not with an image model (NFR-140), and exported as transparent WebP. The forge prompt guidance is now artboard guidance.
3. **The horizon is lowered** (FR-300, Virgo: "Lower the horizon (Recommended)", then "Horizon only (Recommended)" for Q-210). The track top moves up to stage y 181.3 (272 at 1080p). The layer bands shrink (A-761). The NƯỚC RÚT panel and the banner become compact and end above stage y 160. The Top 10 keeps its place and size. Fireworks sit beside the panel, and the lion dance walks behind the fence at about y 130 to 170.
4. **Pack spread and tags** (FR-300's 16 depths a band, FR-301's tag nudge) and the **dev-only plate stand-in** (FR-302).
5. **A "Still scenery" toggle** in the arena top bar (FR-293). It answers revision 2's SC 2.2.2 limit.

Files beside this spec:

| Path | What it is |
|---|---|
| `reference/virgo-tet-market-mockup.webp`, `reference/virgo-tet-market-plate.webp`, `reference/tet-adventure-prompt.md` | Virgo's references. The plate is a style reference only (FR-265) and stands in only on the dev server (FR-302) |
| `ny-board-v21.html` | The revision 2.1 board: `?v=race&scene=s1\|finish&lang=en\|vi&rm=1` and `?v=ui`. The race views paint the plate as the FR-302 stand-in, labelled with FR-302's own words. Everything else is drawn by code. Mockup code, not application code |
| `tools/shoot-v21.mjs`, `tools/shoot-v21-output.txt` | Renders the 7 `shots/v21-*.png` and prints what it measured: the tag-band share on the stand-in, and the panel, banner and Top 10 boxes |
| `ny-board-v2.html`, `tools/shoot-v2.mjs`, `shots/v2-*.png` | Revision 2's board, still used for the Setup, layers and celebrate shots, which this revision does not change (A-792) |
| `tools/contrast-v2.py`, `tools/contrast-v2-report.txt` | NFR-134 for every colour New Year adds in code (unchanged: 0 failures) |

## Design need

Under New Year the race runs through an animated Tết market at sunset, as in Virgo's mockup (G-20). The runners keep their own look and wear Tết equipment. The scene is shorter than in revision 2, because the horizon comes down to spread the pack. Normal and Christmas stay exactly as they are (NFR-100, NFR-101, NFR-136; BR-60).

This revision must settle:
- the four layers at the lowered horizon, and where every animated part sits in the shorter scene;
- a NƯỚC RÚT panel and a lead-change banner that end above stage y 160, with the Top 10 untouched;
- fireworks beside the panel;
- the lion dance behind the fence;
- the pack spread and tag rule as the viewer sees them;
- the dev stand-in;
- artboard guidance for Claude Design;
- states for every screen.

Who looks at it: a host on a laptop mirrored to a big screen, and a room watching from a distance. The runners, their tags and the leader's signal yellow stay the loudest things on screen.

Facts that shape it:
- **The pack.** FR-300 gives feet 595 px of track at 1080p (stage 216.7 to 613.3) instead of 466. A-850 estimates 9 to 19% fewer runners overlapping by more than half. NFR-150 measures it against a target of at most 90% of Normal's share.
- **Room for the scene.** The scene above the track shrinks from 213 to 133 stage px (48 to 181.3). With today's panel (52 to about 182) and banner (192 to 231) the whole sky would be covered, hence the compact pieces.
- **The plate stand-in.** FR-300 scales it to the stage width (0.7656) and crops it at the top so its fence line sits on the new track top. It then shows only its lower half: walls, stalls, crowd and fence, with no roofs or sky (A-790). The real far layer keeps a sky of about 65 px (A-762).

Material inventory. Real: the mockup, the plate, Virgo's answers, the shipped stage and strings. Pictured: the plate as a labelled stand-in, code-drawn rough runners in their own clothes with kit, the lion dance, the burst, the fireworks and the UI. Absent: the Claude Design layers and sheets, and the real kit sets. Names in the shots are sample data.

## Directions considered

**Decided by Virgo, not dealt.** On 2026-12-23 Virgo replaced the dealt directions with his own mockup: "Replace A with the mockup" (A-760). There was no deal. Since P3 he has narrowed it twice, keeping the direction: "dont change the change the chars" (no outfits), and "Lower the horizon (Recommended)" (a shorter scene, a wider track).

The direction now:
- **Chợ Tết at sunset (Virgo's mockup), at the lowered horizon.** The market street, lanterns, peach and mai trees, cheering crowd and wooden fence, in a shorter band above a deeper terracotta track. The runners keep their own clothes and carry Tết kit. The race UI is today's, with a compact navy-and-gold NƯỚC RÚT panel and banner and the flower-framed Top 10.

Retired, one line each:
- A, Phố giao thừa (night village with a midnight finish): replaced by the mockup (NG-90).
- B, Bến sông pháo hoa (water mirror): retired with A; the riverside survives as the S3 subject at M2.
- C, Tranh Đông Hồ đêm (woodblock print): retired; Đông Hồ survives only as pattern inspiration.
- Revision 2's Tết outfits (áo dài, Lion Dance and similar sets on 75 roles): retired by revision 3 (FR-290). Equipment only.

## Chosen direction (cite the A-nn)

**Chợ Tết at sunset, decided by Virgo** ("Replace A with the mockup", recorded as A-760), at the lowered horizon he chose (FR-300). The sections below give the layers, anchors, timings, UI, pack and tag rules, the stand-in and the artboard guidance.

### Composition at the lowered horizon (A-761, FR-262, FR-263, FR-300)

All values in stage px (×1.5 at 1080p). The track, lane lines, arches, bridge and markers stay code-drawn.

| Layer | Stage y | 1080p (NFR-131 cap) | Content | Parallax (A-740) |
|---|---|---|---|---|
| Far | 48 to 140 | 72 to 210, 138 px (432) | Sunset sky, distant roofs. S1 and S5 come as a sky image and a roofs image. The roofline stays at or below y 113 over at least 60% of the width, so the sky band 48 to 113 holds the sun and the fireworks (A-762) | 0.25 |
| Mid | 72 to 168 | 108 to 252, 144 px (324) | House fronts, stall frames, tree trunks, pots. The crowd strip (y 130 to 166) is left as a flat shadowed wall for the crowd sprites. No fence, no lantern bodies, sun, swaying canopies or awnings: those are sprites | 0.6 |
| Fence | 138.3 to 181.3 | 207 to 272, **65 px (64)** | The wooden fence. Its top rail is at y 168 (FR-300's fence top, 252 at 1080p), its bottom edge on the track top at 181.3. Transparent above the rail | 1.0 |
| Track | 181.3 to 619 | 272 to 928 | Code-drawn terracotta. Feet bands 216.7 to 613.3; lane lines at the inner band edges 296, 375.3, 454.7, 534 | 1.0 |
| Near | 619 to 656 | 928 to 984, 56 px (56) | Grass and flowers, bánh chưng and watermelons; unchanged | 1.0 |

FR-262's fence band is 65 px at 1080p, one more than NFR-131's 64 px cap. This is a requirements conflict, listed as OQ-1 under Open questions. Until it is settled, the artboard stays 64 px tall (1080p 208 to 272), so the rail at 252 is unaffected.

Draw order, back to front, as FR-262.
- In S2 to S4: far, then sun and clouds.
- In S1 and S5: far sky, the dusk tint when that setting is the last one, sun and clouds, fireworks, then far roofs.
- Then, in every setting: mid, lanterns, branches, awnings, crowd, lion dance, fence, track and lane lines, petals and sparkles, finish burst, runners, near, then tags, chips and panels.

The sun's anchor sits above the highest roofline, so the roofs never cover it.

### Settings at M1 and M2 (A-744, unchanged)

| Setting | Header name VI / EN (FR-268) | M1, 30 Dec | M2, 4 Feb: own layers |
|---|---|---|---|
| S1 | Chợ Tết / Tết market | Its own layers, as the mockup | Same |
| S2 | Chợ hoa / Flower market | Chợ Tết layers | Peach, mai and kumquat pots on tiered stands, flower carts |
| S3 | Bến sông / Riverside | Chợ Tết layers | River behind a low bank, a bamboo bridge, flower boats |
| S4 | Làng quê / Village fields | Chợ Tết layers | Rice fields, bamboo, spaced terracotta houses, a thinner crowd |
| S5 | Phố đèn lồng / Lantern street | Chợ Tết layers with dusk and fireworks | Lantern-lined eaves, the densest crowd at the finish; sky and roofs pair |

### Animations at the lowered horizon: anchors and timing

Seven are on at M1 (Q-180). Three are built but off. The finish fireworks have their own switch. Phases come from wall-clock time and the index, except the lion dance (race clock) and the finish burst (`finishedCount`) (FR-280, BR-50). "Still scenery" (FR-293) and reduced motion both draw the Reduced motion column.

| Part (FR) | M1 | Anchor (S1) | Timing and motion | Reduced motion and Still scenery | Cut step (FR-283) |
|---|---|---|---|---|---|
| Crowd (FR-270) | on | Groups of 3 to 5 villagers, 48 × 36 px, feet at y 166 (just behind the rail), every 56 to 72 px of the mid layer, so at most 23 on screen and never overlapping (A-794) | 6 frames at 125 ms; group k starts on frame (2k mod 6) | Frame 0 | 7 (gate) |
| Lanterns (FR-271) | on | Pivot at the cord top, y 78 to 110, ≤ 30 on screen | 6° · sin(2π t / P + φ), P 2, 3 or 4 s by hash | Upright | 9 (gate) |
| Petals (FR-272) | on | Spawn y 48, fall to 610, over the scenery and track, under the runners | ≤ 120, 2 to 3 px, 14 to 30 px/s, ±6 px sway over 3 s | Fixed places | 5 halved; 6 off (gate) |
| Sun and clouds (FR-276) | on | Sun at (920, 76), r 18, between the panel and the Top 10; ≤ 6 clouds at y 52 to 72 | Sun alpha 0.85 to 1.0 over 6 s; clouds 4 to 8 px/s plus parallax 0.1 (A-773) | Fixed | 4 |
| Lion dance (FR-277) | on | Behind the fence, feet at y 170, troupe 80 × 40 px (lân 62, drummer 16), so it shows from y 130 to the rail at 168 (A-774) | Stage x = −80 + 1,360 · (e − s) / 10 s, passes at s = 8 + 40k only if s + 10 ≤ the clock; 8 frames at 100 ms; ignores the camera | World x = finish − 520, frame 0 | 8 (gate) |
| UI animate-in (FR-278) | on | Compact panel and banner | 300 ms, `cubic-bezier(0.2, 0.8, 0.2, 1)`: panel scale 0.92 to 1, banner translateY −8 px to 0, both fading in (A-767) | At rest | 11 (gate) |
| Finish burst (FR-279) | on | Origin at the arch x, y 175 (fence line) | Once, at the first `finishedCount` ≥ 1: 40 lì xì and 20 petals, 60 to 160 px/s upward and out, gravity 220 px/s², 1.5 s with a 0.3 s fade (A-775) | Still scatter for 1.5 s | Not cut |
| Sparkles (FR-273) | off | Sky band y 52 to 108 | ≤ 40, drift up 4 px/s, constant alpha | Fixed | 1 |
| Branches (FR-274) | off | Pivot at each canopy's fork, ≤ 12 | ±3° over 4 s | Upright | 2 |
| Awnings (FR-275) | off | Awning sprites at y 100 to 112, ≤ 8 | 4 frames at 150 ms | Frame 0 | 3 |
| Finish fireworks (FR-285) | on | Last setting, between the sky and roofs images, left and right of the panel (FR-300) | Cells every 336 px at parallax 0.25, phase hash(k) mod 4,000 ms, a 4.0 s cycle; r 12 to 20; a cell bursts only if its circle stays within y 50 to the roofline (113) and at least 8 px clear of the panel box and the Top 10 box (A-763, A-788). At most 4 on screen | Open and still | 10 (gate) |

The cut steps are FR-283's. Only steps 4 and 5 run without asking (Q-193). Steps 1 to 3 and 6 to 12 run only with Virgo's quoted approval at a gate, step 12 being far and mid scrolled as one. Sprites that are off draw at rest; sparkles that are off do not draw (A-777).

**Dusk (A-764).** In the last setting the far **sky** image gets `ny.dusk` `#2A1A5E`, 40% at y 48 to 15% at y 140, under the sun, clouds, fireworks and roofs. It fades in across the 4% blend. Nothing else is tinted. Where the last setting falls back to the Normal scenery, fireworks stay off (FR-285).

**Flash (NFR-139).** A burst lights at most 153 px. Centres are at least 336 px apart, so a 341 × 256 window holds parts of at most 2 bursts, 306 px, 1.4% of a flash. There is no sky brightening, and the red share is 0.65.

**Measured on the board** (`tools/shoot-v21-output.txt`):

| Piece | EN box | VI box |
|---|---|---|
| Panel | x 491 to 789, y 52 to 116 | x 514 to 766, y 52 to 116 |
| Banner | x 526 to 754, y 122 to 155 | x 516 to 764, y 122 to 155 |
| Top 10 | x 1053 to 1269, y 56 to 300 | as EN |

The finish shots draw the cell rule: cells every 336 px from x 150 give 150, 486, 822 and 1,158. The 486 cell is skipped by the panel keep-out and the 1,158 cell by the Top 10, so 2 bursts show, one on each side of the panel. With the panel and Top 10 on screen, 2 or 3 bursts is the usual count at 1280 px.

**Greeting chips (FR-224, FR-193, FR-194).** The finish arch keeps its FINISH chip at `ARCH_TOP` (y 66.7 to 84.7), and the greeting chip sits directly below it at y 86.7 to 104.7, on plate `ny.chip`. The track banners keep version 13's board at `ARCH_TOP` with the chip on it. Each chip hides in any frame where it overlaps the panel, the banner, the Top 10, a runner, a tag or another chip (version 13's hide rule).

### Race UI at the lowered horizon (FR-281, FR-282, FR-300; `shots/v21-ui-states-{en,vi}.png`)

Same data, text and timing as Normal, from the existing overlay state. CSS and inline SVG only. Normal and Christmas render exactly as today (NFR-136).

| Piece | Today | Under New Year (revision 2.1) |
|---|---|---|
| FinalStretch panel | Stacked: label 22.67 px over a clock of 80 px; top 52, ends near 182 | **One row**: the label "NƯỚC RÚT" / "FINAL STRETCH" (22.67 px, 800, uppercase, white) then the clock (56 px, 84 at 1080p, signal, tabular figures), 14 px apart; padding 2 px 24 px; a 2 px `ny.gold` border, radius 14; top 52, **ends at 116**. A peach corner (36 × 32) overhangs the top-left by 14 px sideways and 4 px up (to y 48, the top bar's edge), and a mai corner the bottom-right by 14 px sideways and 4 px down (to y 120, 2 px above the banner) (A-785) |
| Lead-change banner | 800 20 px, padding 6 16, top 56 | 800 **18 px** (27 at 1080p), padding 4 px 14 px, 2 px `ny.gold` border, plate; **top 122, ends at 155**, centred, whether or not the panel shows (A-786). Same wrap rule (max 620 px, wraps, never cut) |
| Top 10 | Plate 92%, 216 px wide, top 56, right 11 | **Same place and size** (x 1053 to 1269, y 56 to 300, as today's box). Adds a 2 px `ny.gold` border inside the box and two blossom sprays: a peach spray mostly outside the top-left corner (left −30 px, 6 px inside the 8 px padding) and a mai spray over the empty top-right of the title row (overhang 8 px). No row is covered (A-787) |

The panel and banner end at 116 and 155, above stage y 160 and the top row's heads (about 164.7) (FR-300).

### Pack spread and tags (FR-300, FR-301, BR-60)

- **Feet depths.** Five bands of 79.33 stage px between 216.7 and 613.3. Each lane's feet sit at one of 16 fixed depths in its band, edge + 79.33 · (k + 0.5) / 16, chosen from the lane index alone. Lane lines are drawn at the 4 inner band edges in `ny.ivory`, 2 px. The board places its runners on these depths (`depth(band, k)` in `ny-board-v21.html`).
- **Tags.** When a tag would overlap a higher-ranked visible tag, it moves up or down by up to 8 stage px (12 at 1080p) within its band if that clears the overlap; otherwise it hides at once. A nudge holds at least 500 ms unless holding it would overlap, in which case the tag hides at once. A hidden tag re-shows only after its spot has been clear for 500 ms. The leader's and the followed runner's tags never hide. The nudge carries no animation: it is a jump of at most 8 px, so it needs no reduced-motion variant.
- **Drawing only.** Nothing is written back to the engine, and Normal and Christmas run neither rule.

### Equipment, mounts and auras (FR-216, FR-218, FR-286, FR-290 to FR-292; rough samples on the board)

The art lane draws these in code from each normal rig. The board shows rough samples to set the read at 64 px:
- **Kit.** Headwear (khăn đóng, khăn vấn, nón lá, blossom hairpins), an áo dài collar, a held item (lì xì, lantern, mai branch, fan, bánh chưng, scroll), and an optional pet (Goat kid, small lân, lantern companion). A part is left out where it would cover the face, the role's own headwear, an identifying detail or its signature prop. Every role keeps at least one visible kit part; if every other part is left out, it gets the pet (FR-216). The board's witch keeps her own hat and gets no headwear, and its seer keeps her hood (NFR-152, A-854).
- **Mounts.** The 15 leaders sit on a kiệu (sedan chair on a cloud) or a lân, in their own clothes, at ≥ 0.75 height, seated in every clip (A-811).
- **Auras.** One petals-and-lì-xì swirl at the feet, in front of the body no higher than 12 px above y = 120 (FR-291, A-814), on the 21 roles of Q-200's proposal.
- **Celebrate.** Revision 2's clip and board (`shots/v2-celebrate.png`) stand: rise r = min(12, headroom − 8), else 4 px at a scale of at least 0.90. Kit, mounts and auras appear in it, and leaders cheer seated.

### Dev-only plate stand-in (FR-302, NFR-153; A-790)

On the Vite dev server only, while the Chợ Tết layers are not placed:
- As FR-300 sets it, the plate is drawn at the stage width (scale 0.7656), repeating every 1,280 px, and cropped at the top, with its fence bottom (plate row 335) on the track top at 181.3. Plate rows from about 161 show above the track; the roofs and sky fall under the top bar. It scrolls with the mid layer.
- Plate rows 885 to 941 are drawn into the near strip, y 619 to 656.
- The label "Stand-in: Virgo's reference plate, not shipped" / "Ảnh tạm: ảnh tham khảo của Virgo, không phát hành" sits in a dashed box at the bottom-left of the race area, as in the shots.
- The production build has no path to it (NFR-153).
- The stand-in has no anchors, so the animated sprites draw at the S1 anchor list once it exists, and otherwise only petals, the lion dance, the burst and the fireworks draw. Because the stand-in has no sky, the board draws the dusk tint and the fireworks over its top band, with a note saying that the real layers put them in the sky behind the roofs.

### Claude Design artboard guidance (FR-262, FR-264 to FR-266, A-840, A-841, BR-41, BR-51, BR-52)

- **Route.** The ui-ux-designer-agent directs Claude Design. Each layer and sheet gets its own artboard at 2× the 1080p size on a transparent background. It is exported as PNG, converted to WebP within NFR-130's caps, and checked by `check_layers.py`. No image model is used (NFR-140).
- **Plate.** The plate sits on a separate, labelled reference artboard, never inside a layer artboard. Do not trace it, lay it under a layer, or copy its composition. Each setting's street is composed afresh from its subject (A-744, FR-265, A-751).
- **Layer artboards, at 2× of the 1080p size.**

| Layer | Artboard size | Notes |
|---|---|---|
| Far sky | 8,192 × 276 | Or two tiles of 4,096 |
| Far roofs | 8,192 × 276 | Transparent above the roofline, which stays at or below 1080p y 170 (artboard y 196) over 60% of the width |
| Mid | 8,192 × 288 | Transparent above the rooflines. The crowd strip (1080p y 195 to 249) is a flat shadowed wall |
| Fence | 8,192 × 128 | 64 px at 1080p. Top rail on 1080p y 252 (artboard y 88) |
| Near | 8,192 × 112 | |

  Each layer's left and right edges must tile seamlessly. An anchor guide layer holds the sun, cloud, lantern, branch, awning, crowd and lion-lane points; it is hidden on export, and its points are written to `anchors.json`.
- **Style.** Pixel art on a 2 px grid at 2× (1 px at 1080p), drawn as SVG rects or a pixel-grid component, side view. A Vietnamese Tết market at golden-hour sunset: ochre plaster shophouses, terracotta tile roofs, teal shutters, red lantern strings (cords only; lantern bodies are sprites), peach and mai trunks (canopies are sprites), kumquat pots, stall frames (awnings are sprites), bánh chưng and watermelons. Clean 1 px dark-brown outline `#603B32`, a limited palette, flat colour with soft cel shading.
- **Avoid.** Photorealism, gradients smoother than 4 steps, heavy texture, pan-Asian elements such as pagodas, torii or Chinese and Japanese signage, characters or animals inside a layer, a night or darkening dusk sky (the dusk is a code tint, A-764), and the sun (a sprite).
- **Text.** No painted text, except "Chúc Mừng Năm Mới" and "Tết" on a banner or sign, which Virgo checks letter by letter at the background gate (FR-266, A-743). Live text on the artboard is converted to shapes before export. The safer default is a blank red banner.
- **Colours.** Keep the crowd strip and the fence band dark (wood, shadow) or clearly light (plaster). Avoid large flat areas at relative luminance 0.157 to 0.175, where neither the tag plate nor its rim reaches 3:1. This is what lifts the 99% tag-band share (NFR-134). Golds in layers are judged at the gate.
- **Sheets and sprites (A-784, A-794).** Each is an artboard row of equal cells on transparency. Rendering style words only, no scene words; the layers' avoid list applies, minus "characters".

| Asset | Cell, 1080p | Frames | Anchor | Subject | Avoid also |
|---|---|---|---|---|---|
| Crowd groups | 72 × 54 | 6 | Bottom centre, feet | Generic villagers in Tết dress, cheering, blank red pennants or lì xì; none a role (A-753) | Lettered flags, emblems |
| Lion dance troupe | 120 × 60 | 8 | Bottom centre, feet | Vietnamese múa lân: red, gold and jade head with fur fringe; two dancers under the cloth; a drummer with a trống | Chinese dragon, shishi |
| Awnings | 72 × 24 | 4 | Top centre | Red and white striped scalloped canvas | Text |
| Lantern | 24 × 33 | 1 | Top centre | Round red paper lantern, gold caps, tassel | Characters |
| Canopies | ≤ 120 × 105 | 1 | Fork | Peach, mai, kumquat | |
| Sun, clouds | Sun 54 × 54; clouds 90 × 27 | 1 | Centre | Sunset disc with a pixel halo; peach-pink clouds | |
| Petal, lì xì, sparkle | 4 × 4, 9 × 12, 3 × 3 | 1 (lì xì 2) | Centre | Peach and mai petals; a blank red envelope with a gold band | Text |

- **Provenance.** Each export's `provenance.json` records Claude Design as the tool, the artboard's id, the date, and that the plate was a style reference only (FR-264, BR-52).

## Screens and states (loading, empty, error, success per screen)

What New Year changes on the screens:
- the greeting line on Setup, Podium and Results;
- the two Setup notices;
- in the arena: the lowered horizon, the race UI dressing, the Still scenery toggle, and the greeting chips on the track banners (25% and 75%) and on the finish arch (FR-224);
- on the podium: the celebrate clip.

Normal and Christmas keep every screen as it is today.

**Setup** (unchanged from revision 2: `v2-setup-{en,vi}.png`, `v2-setup-errors-{en,vi}.png`, `v2-setup-scenery-en.png`)

| Part | Place | Notes |
|---|---|---|
| Greeting line | Header, right edge x 1248 | Barlow Condensed 700 24 px, `ny.ivory` `#FFF2D5`, 13.57:1 on the plate |
| CR-02 notice (FR-232) | Under the Theme row | Warning icon, "Theme pictures could not load: runners show their normal look." / "Không tải được hình chủ đề: nhân vật hiện dáng thường.", and the "Try again" / "Thử lại" button; `role="alert"`. It applies to any theme with an art folder |
| Scenery notice (FR-284) | Under the CR-02 notice | One line, 38 px, no button. "Some New Year scenery could not load: a simpler scene shows instead." / "Không tải được một phần cảnh Tết: cảnh đơn giản hơn sẽ hiện thay." |
| Names box | 170 px; 110 with the CR-02 notice; 130 with the scenery notice; 85 (3 lines) with both | Deal ends at y 627, 643, 633 and 664 against the form's 670 |

| State | Greeting | Notices |
|---|---|---|
| loading | Shown from first paint | None; layers and sheets fetch behind Setup (FR-269). Deal and Start never wait |
| empty (0 names) | Shown | Independent of names; Deal disabled with its reason |
| error | Shown | CR-02 notice after the index retry fails; scenery notice after a layer, anchor list or sheet fails its retry; both can show, CR-02 first; each announced once |
| success | Shown | None |

**Arena (race)** (`v21-race-s1-{en,vi}.png`, `v21-race-finish-dusk-{en,vi}.png`, `v21-race-finish-still-en.png`)

| State | Behaviour |
|---|---|
| loading | A setting not yet decoded when the camera reaches it shows the FR-267 fallback: the S1 layers, or the Normal code-drawn scenery scaled vertically to fit the raised band (48 to 181.3) and ending at the new track top, with the New Year track (petals, lion dance, UI animate-in and burst on; fireworks off). On the dev server before any layer exists, the FR-302 stand-in shows instead. A decoded setting replaces the fallback with a 300 ms cross-fade, or at once under reduced motion or Still scenery (A-781). Runner strips still loading show the tinted placeholder |
| empty | Not reachable (at least 1 runner) |
| error | A failed layer or anchor list uses the fallback; a failed sheet leaves its animation off (FR-284). CR-02 fallback: runners in their normal look, without kit |
| success | As the shots. S1 mid-race: the crowd, lanterns, petals, the lion dance behind the fence, the banner at 122 to 155, runners on the 16-depth bands. The finish at dusk: the compact panel, fireworks beside it, the burst, the greeting chip. Still scenery or reduced motion as `v21-race-finish-still-en.png` |

**Still scenery toggle** (FR-293, A-793)

| State | Behaviour |
|---|---|
| loading | Not applicable: it is shown in the top bar under New Year from the first arena frame |
| empty | Not applicable |
| error | None; if an animation is off because its sheet failed, the toggle still works for the rest |
| success | A `role="switch"` button "Cảnh tĩnh" / "Still scenery" between Stop race and VI/EN, in the top bar's button style, `aria-checked` true or false; filled signal when on. On: every animation draws its reduced-motion form at once. It holds for the session only. Hidden under Normal and Christmas |

**Race UI pieces** (`v21-ui-states-{en,vi}.png`)

| State | Panel, banner, Top 10 |
|---|---|
| loading | Not applicable: they render from the overlay state |
| empty | Top 10 with fewer than 10 runners lists them all; the banner shows only on a lead change, the panel only in the final stretch |
| error | None of their own; they render the same over any fallback |
| success | Panel and banner animate in over 300 ms, or appear at rest under reduced motion or Still scenery |

**Podium**

| State | Behaviour |
|---|---|
| loading | `victory` plays while a celebrate strip loads, then celebrate starts from frame 0 (A-783); greeting line at the title row's right |
| empty | 1 or 2 places: celebrate plays for those runners |
| error | A failed or unapproved celebrate strip keeps `victory` for that runner (FR-286) |
| success | Podium runners play celebrate, leaders seated on their mounts; confetti and the winner's block unchanged |

**Results**

| State | Behaviour |
|---|---|
| loading | None (renders from the finished snapshot); greeting at once |
| empty | Not reachable (at least 1 row) |
| error | None on this screen |
| success | Greeting at the title row's right; list and buttons unchanged |

## Tokens

DTCG-style names. Revision 2's colour tokens are unchanged and still pass `tools/contrast-v2.py` with 0 failures. New and changed entries:

| Token | Value | Use |
|---|---|---|
| `ny.gold` | `#F4A93A` (prompt Golden Yellow `#FFCA3A` shifted, ΔE 13.4 from `#FFD23F`) | Borders, mai blossoms, lì xì band |
| `ny.peach` / `ny.peach-dark` | `#FFADBD` / `#F27A9A` | Blossoms, petals |
| `ny.red` | `#E63946` | Lì xì |
| `ny.ivory` | `#FFF2D5` | Lane lines, Setup greeting |
| `ny.outline` | `#603B32` | Stems; the layers' outline |
| `ny.track` | `#C8704F`, `#C06A4A`, speck `#B5603F` | Track bands (alternating per FR-300 band) |
| `ny.dusk` | `#2A1A5E`, 40% to 15% | Tint on the far sky image of the last setting |
| `ny.burst` | `#EBA94A`, `#C8323A`, `#4FCB95`, `#E6E9F5` | Finish fireworks |
| `ny.chip` | `#8E1F2A`, white text, rim `#C9C3EE` | Greeting chips |
| `layout.ny.track-top` | 181.3 stage px (272 at 1080p) | FR-300 |
| `layout.ny.feet-bands` | 216.7, 296, 375.3, 454.7, 534, 613.3 | Band edges; lane lines at the inner four |
| `layout.ny.fence-top` | 168 (252 at 1080p) | Fence rail |
| `size.ny.stretch` | Row layout, label 22.67 px, clock 56 px, padding 2 × 24, top 52, bottom ≤ 116 | Compact panel |
| `size.ny.banner` | 18 px 800, padding 4 × 14, top 122, bottom ≤ 155 | Compact banner |
| `size.corner` | Panel 36 × 32, overhang 14 px sideways and 4 px vertically; Top 10 36 × 32 (peach at left −30, mai overhanging 8) | Blossom sprays |
| `motion.ui-in` | 300 ms, `cubic-bezier(0.2, 0.8, 0.2, 1)`; panel scale from 0.92, banner from −8 px | Animate-in |

## Accessibility (WCAG 2.2 AA target and notes)

Target: WCAG 2.2 AA on Setup, the arena, Podium and Results.

- **Tags against the scene (SC 1.4.11, NFR-134).**
  - Track: the 92% tag plate or its rim reaches 3.88, 3.61 and 3.14:1 on the two track colours and the speck, and the leader's tag 4.22:1 (`tools/contrast-v2-report.txt`).
  - Layers, measured on the stand-in over the new tag band (y 100 to 181): 98.06% pass at S1 and 97.77% at the dusk finish (the stand-in has its tint over its top band) (`tools/shoot-v21-output.txt`). That is under the 99% target. The real artboards must do better, so the guidance steers their colours, and the background gate measures them (A-778).
- **Tags against each other (FR-301, NFR-151).** No two visible tags overlap. Nudges are at most 8 stage px. The leader's and the followed runner's tags always show. Find runner still reaches a hidden tag's runner (RK-141).
- **Text (SC 1.4.3).**

| Pair | Ratio |
|---|---|
| Panel label, white on plate | 15.07:1 |
| Panel clock, signal on plate | 10.44:1 |
| Banner, white on plate | 15.07:1 |
| Top 10 rows, white on the 92% plate | 13.84:1 |
| Greeting chip | 8.83:1 |
| Setup greeting | 13.57:1 |
| Notice text | 7.28:1 |

  The compact sizes are still large text: the banner's 18 px at 800 is 27 px at 1080p, and the panel label is 34 px at 1080p.
- **Flash (SC 2.3.1, NFR-139).** At most 306 px changes in any window, 1.4% of a flash.
- **Pause, stop, hide (SC 2.2.2).** Now met. "Still scenery" (FR-293) stops every decorative animation in the page, beside the other top-bar controls, with an accessible name equal to its visible label and `aria-checked` state.
- **Motion (SC 2.3.3, NFR-108).** Reduced motion and Still scenery draw every part still. The animate-in takes 300 ms, and appears at rest under either.
- **Target size, focus (SC 2.5.8, 2.4.11).** The toggle uses the top bar's button size, at least 24 px. The compact panel and banner contain no controls. Blossom sprays are `aria-hidden` and `pointer-events: none`, and cover no row and no text.
- **Vietnamese gate.** "NƯỚC RÚT" (uppercase Ư and Ú) in the one-row panel, "Người chạy 139 vươn lên dẫn đầu" at 18 px, "Cảnh tĩnh", "Chợ Tết", "Chúc Mừng Năm Mới" and the stand-in label all render without clipping in the VI shots, with the Vietnamese subsets loaded.
- **Not official, not copied.** The stand-in is labelled in FR-302's words. Runners, kit, lion dance and ornaments are original code drawings. No role is called official.

**Known trade-offs.**
- The race shots use the stand-in, which has no sky at the lowered horizon, so the fireworks and dusk are drawn over its top band and only placement can be judged from them (Medium).
- The runners are rough samples; the real kit comes from the art lane (Low).
- The Setup, layers and celebrate boards are revision 2's (unchanged content) (Low).
- The overlap gain of the lowered horizon is A-850's estimate; NFR-150 measures it (Medium).

**Design record**
- Direction: Chợ Tết at sunset at the lowered horizon (decided by Virgo, A-760; FR-300)
- Signature: the market band with the cheering crowd and the lion dance behind the fence, the compact gold-framed NƯỚC RÚT row, fireworks beside it at dusk
- Floor: pass for code colours, states and tokens; the tag-band share on the stand-in is 98.06% at S1 and 97.77% at the dusk finish against 99%, carried to the background gate (A-778)
- Reflexes kept: none
- Material still needed: the Claude Design S1 artboards and the crowd and lion sheets
- Status: DONE (budget: 1 look, 1 fix batch, 1 review, 1 confirm)

### Open questions

| ID | Question |
|---|---|
| OQ-1 | FR-262 gives the fence band 207 to 272 at 1080p (65 px), and NFR-131 caps it at 64 px. Which gives way? The artboard stays 64 px (208 to 272) until it is settled |

### Assumptions

| ID | Assumption |
|---|---|
| A-760 | Virgo decided the direction himself; no deal; A, B, C and the revision 2 outfits are retired |
| A-761 | (changed) Layer bands per FR-262 and FR-300: far 48 to 140, mid 72 to 168, fence 138.3 to 181.3 (artboard 64 px at 1080p until the 65 versus 64 conflict is settled), track from 181.3, near 619 to 656 |
| A-762 | (changed) The S1 and S5 far roofline stays at or below y 113 over at least 60% of the width |
| A-763 | (changed) Fireworks: cells every 336 px at parallax 0.25, r 12 to 20, inside y 50 to the roofline, phase hash(k) mod 4,000 ms, at most 4 |
| A-764 | (changed) Dusk tint on the far sky image only, 40% at y 48 to 15% at y 140 |
| A-767 | (changed) Animate-in: 300 ms; panel from scale 0.92, banner from −8 px |
| A-768 | Celebrate rise min(12, headroom − 8), else 4 px at a scale of at least 0.90 (unchanged) |
| A-769 to A-772 | Unchanged from revision 2 (celebrate timing, crowd phases, lanterns, petals) |
| A-773 | (changed) Sun at (920, 76), r 18; clouds y 52 to 72 |
| A-774 | (changed) Lion dance troupe 80 × 40 px, feet at y 170 behind the fence (rail 168); reduced motion at finish − 520 |
| A-775 | (changed) Finish burst origin at y 175 |
| A-776 to A-778, A-781 to A-783 | Unchanged from revision 2 (notices, off sprites at rest, tag share at the gate, late decode, layer width, podium fallback) |
| A-779, A-780 | Unchanged (ivory greeting, header names) |
| A-784 | (changed) Sheet and sprite cells as in the artboard table, at 1080p |
| A-785 | The FinalStretch panel becomes one row (label then clock, clock 56 px), top 52, bottom 116 |
| A-786 | The banner uses 18 px type and sits at y 122 to 155 whether or not the panel shows |
| A-787 | The Top 10 keeps today's box; its peach spray sits mostly outside the top-left, its mai spray over the empty top-right of the title row |
| A-788 | A firework cell is skipped when its circle would come within 8 px of the panel box or the Top 10 box |
| A-789 | The 16-depth bands and lane lines are drawn as FR-300 states, alternating track colours per band |
| A-790 | The dev stand-in follows FR-300: the plate at stage width (0.7656), cropped at the top, its fence on 181.3; rows 885 to 941 in the near strip |
| A-791 | Claude Design artboards at 2× of 1080p, a 2 px grid, an anchor guide layer hidden on export, live text converted to shapes |
| A-792 | The Setup, layers and celebrate boards of revision 2 still hold; this revision re-renders only the race and UI views |
| A-793 | The Still scenery toggle sits between Stop race and VI/EN, as a `role="switch"` in the top bar's button style |
| A-794 | Crowd groups are 48 × 36 stage px with feet at y 166, spaced 56 to 72 px |
